/**
 * Baut den ComfyUI-Workflow-Payload für MOSS-Image mit den lokalen int8_convrot Modellen.
 */
export function buildComfyWorkflow(params: {
  positivePrompt: string
  negativePrompt: string
  seed: number
  unetClass?: string
  clipClass?: string
  latentClass?: string
  enableSlg?: boolean
}) {
  const {
    positivePrompt,
    negativePrompt,
    seed,
    unetClass = 'UNETLoader',
    clipClass = 'CLIPLoader',
    latentClass = 'EmptyFlux2LatentImage',
    enableSlg = true,
  } = params

  const clipInputs: Record<string, unknown> = {
    clip_name: 'qwen3.5_9b_int8_convrot.safetensors',
    device: 'default',
  }
  if (clipClass === 'CLIPLoader') {
    clipInputs.type = 'moss_image'
  }

  const workflow: Record<string, unknown> = {
    // 1. Diffusion Model
    '1': {
      inputs: {
        unet_name: 'moss_image_sft_int8_convrot.safetensors',
        weight_dtype: 'default',
      },
      class_type: unetClass,
      _meta: { title: 'MOSS-Image SFT INT8' },
    },
    // 2. Text Encoder (Qwen 3.5 9B INT8)
    '2': {
      inputs: clipInputs,
      class_type: clipClass,
      _meta: { title: 'MOSS Qwen3.5 INT8' },
    },
    // 3. VAE (Flux 2 VAE)
    '3': {
      inputs: {
        vae_name: 'flux2-vae.safetensors',
      },
      class_type: 'VAELoader',
      _meta: { title: 'Flux 2 VAE' },
    },
    // 4. Positive Prompt
    '4': {
      inputs: {
        text: positivePrompt,
        clip: ['2', 0],
      },
      class_type: 'CLIPTextEncode',
      _meta: { title: 'Positive Prompt' },
    },
    // 5. Negative Prompt
    '5': {
      inputs: {
        text: negativePrompt,
        clip: ['2', 0],
      },
      class_type: 'CLIPTextEncode',
      _meta: { title: 'Negative Prompt' },
    },
    // 6. Empty Latent
    '6': {
      inputs: {
        width: 1024,
        height: 1024,
        batch_size: 1,
      },
      class_type: latentClass,
      _meta: { title: 'Empty Latent' },
    },
    // 7. Flow Sigma Shift (5.0)
    '7': {
      inputs: {
        shift: 5.0,
        model: ['1', 0],
      },
      // Native MOSS uses timestep multiplier 1, unlike the older plugin's SD3 patch.
      class_type: 'ModelSamplingAuraFlow',
      _meta: { title: 'Flow Shift 5.0' },
    },
  }

  // Model-Verbindung: Skip Layer Guidance (Layer 22) für den negativen Branch
  let modelConnection = ['7', 0]
  if (enableSlg) {
    workflow['8'] = {
      inputs: {
        double_layers: '',
        single_layers: '22',
        start_percent: 0.0,
        end_percent: 1.0,
        model: ['7', 0],
      },
      class_type: 'SkipLayerGuidanceDiTSimple',
      _meta: { title: 'SLG Layer 22 Skip' },
    }
    modelConnection = ['8', 0]
  }

  // 9. KSampler: 50 Steps, CFG 3.0, Euler / Simple
  workflow['9'] = {
    inputs: {
      seed,
      steps: 50,
      cfg: 3.0,
      sampler_name: 'euler',
      scheduler: 'simple',
      denoise: 1.0,
      model: modelConnection,
      positive: ['4', 0],
      negative: ['5', 0],
      latent_image: ['6', 0],
    },
    class_type: 'KSampler',
    _meta: { title: 'KSampler (Euler, Simple)' },
  }

  // 10. VAE Decode
  workflow['10'] = {
    inputs: {
      samples: ['9', 0],
      vae: ['3', 0],
    },
    class_type: 'VAEDecode',
    _meta: { title: 'VAE Decode' },
  }

  // 11. Save Image
  workflow['11'] = {
    inputs: {
      filename_prefix: 'moss_comfyui',
      images: ['10', 0],
    },
    class_type: 'SaveImage',
    _meta: { title: 'Save Image' },
  }

  return workflow
}

/**
 * Übermittelt den nativen MOSS-Workflow ohne inkompatible Plugin-Ausweichpfade.
 */
export async function submitComfyPrompt(
  comfyUrl: string,
  clientId: string,
  positivePrompt: string,
  negativePrompt: string,
  seed: number,
  signal: AbortSignal
): Promise<string> {
    const workflow = buildComfyWorkflow({
      positivePrompt,
      negativePrompt,
      seed,
    })

    const res = await fetch(`${comfyUrl}/prompt`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify({ prompt: workflow, client_id: clientId }),
      signal,
    })

    if (res.ok) {
      const data = await res.json()
      if (typeof data.prompt_id !== 'string' || !data.prompt_id) {
        throw new Error('Der Bildserver hat keine gültige Auftragsnummer zurückgegeben.')
      }
      return data.prompt_id
    }

    const errText = await res.text()
    throw new Error(`ComfyUI Prompt-Fehler (${res.status}): ${errText}`)
}

/**
 * Pollt /history/{promptId} bis das Rendering abgeschlossen ist
 */
export async function pollComfyHistory(
  comfyUrl: string,
  promptId: string,
  signal: AbortSignal,
  maxWaitMs: number = 105000,
  pollIntervalMs: number = 1500
): Promise<{ filename: string; subfolder: string; type: string }> {
  const startTime = Date.now()

  while (Date.now() - startTime < maxWaitMs) {
    if (signal.aborted) {
      throw new Error('Zeitüberschreitung (Timeout) bei der Bildgenerierung.')
    }

    const res = await fetch(`${comfyUrl}/history/${promptId}`, { signal })
    if (!res.ok) throw new Error(`Bildstatus konnte nicht abgefragt werden (${res.status}).`)

    const historyData = await res.json()
    const item = historyData[promptId]
    if (!item) {
      await new Promise((resolve) => setTimeout(resolve, pollIntervalMs))
      continue
    }

    // Prüfe auf Fehler im Rendering
    if (item.status?.status_str === 'error') {
      const msg = JSON.stringify(item.status.messages || 'Unbekannter ComfyUI Fehler')
      throw new Error(`ComfyUI Inferenz-Fehler: ${msg}`)
    }

    // Suche nach dem Bild im Output
    const outputs = item.outputs || {}
    for (const nodeId of Object.keys(outputs)) {
      const images = outputs[nodeId]?.images
      if (Array.isArray(images) && images.length > 0) {
        return images[0] as { filename: string; subfolder: string; type: string }
      }
    }
    await new Promise((resolve) => setTimeout(resolve, pollIntervalMs))
  }

  throw new Error('Zeitüberschreitung beim Warten auf die Fertigstellung in ComfyUI.')
}

/** Node fetch keeps socket errors in `cause`, while the outer error is "fetch failed". */
export function isComfyConnectionError(error: unknown): boolean {
  if (!error || typeof error !== 'object') return false
  const candidate = error as { message?: string; code?: string; cause?: unknown }
  return ['ECONNREFUSED', 'ENOTFOUND', 'EHOSTUNREACH', 'ECONNRESET'].includes(candidate.code || '') ||
    /fetch failed|failed to fetch|ECONNREFUSED/i.test(candidate.message || '') ||
    (candidate.cause !== error && isComfyConnectionError(candidate.cause))
}

