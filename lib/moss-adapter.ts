/**
 * lib/moss-adapter.ts
 *
 * Schul-Prompt-Adapter und Client für die lokale MOSS-Image-SFT Inferenz.
 * Unterstützt sowohl optimierte Kinder-Textprompts als auch strukturiertes
 * MOSS-Layout-JSON (mit abs_centralized yxyx Bounding Boxes für Zähl-/Mengen-Aufgaben).
 */

export interface MossLayoutItem {
  label: 'object' | 'character' | 'text'
  caption: string
  bbox: [number, number, number, number] // [ymin, xmin, ymax, xmax] im Bereich -512..+512 (bei 1024x1024)
  text?: string
  tags?: string[]
  palette?: string[]
}

export interface MossLayoutJson {
  summary: {
    caption: string
    canvas?: 'single' | 'multi_panel' | 'collage'
    meta?: string[]
    palette?: string[]
  }
  items: MossLayoutItem[]
  bbox_coord_space: 'abs_centralized'
  bbox_format: 'yxyx'
}

export interface MossGenerateParams {
  thema: string
  fach?: string
  motiv?: string
  stil?: 'vektor' | 'sketch'
  width?: number
  height?: number
  anzahlObjekte?: number
}

/**
 * Erzeugt ein exakt positioniertes MOSS-Layout-JSON für Zähl- und Mengenaufgaben im Grundschulunterricht.
 * Platziert N Objekte auf einem 1024x1024-Raster ohne Überlappung.
 */
export function createMossCountingLayout(
  objectName: string,
  count: number,
  canvasCaption: string
): MossLayoutJson {
  const safeCount = Math.max(1, Math.min(count, 10))
  const items: MossLayoutItem[] = []

  // Erzeuge ein harmonisches 1- oder 2-reihiges Raster im zentrierten Bereich (-512 bis +512)
  const cols = safeCount <= 4 ? safeCount : Math.ceil(safeCount / 2)
  const rows = safeCount <= 4 ? 1 : 2

  const cellW = Math.floor(800 / cols)
  const cellH = Math.floor(600 / rows)
  const boxW = Math.min(140, Math.floor(cellW * 0.75))
  const boxH = Math.min(140, Math.floor(cellH * 0.75))

  for (let i = 0; i < safeCount; i++) {
    const r = Math.floor(i / cols)
    const c = i % cols

    // Berechne Mitte der Zelle relative to center (0, 0)
    const centerX = -400 + c * cellW + Math.floor(cellW / 2)
    const centerY = (rows === 1 ? 0 : -180 + r * cellH + Math.floor(cellH / 2))

    const xmin = Math.floor(centerX - boxW / 2)
    const xmax = Math.floor(centerX + boxW / 2)
    const ymin = Math.floor(centerY - boxH / 2)
    const ymax = Math.floor(centerY + boxH / 2)

    items.push({
      label: 'object',
      caption: `one single cute red ${objectName}, clean outlines, clearly countable`,
      bbox: [ymin, xmin, ymax, xmax],
      tags: ['countable', 'educational', 'crisp outlines'],
    })
  }

  return {
    summary: {
      caption: `${canvasCaption}, exactly ${safeCount} ${objectName}s neatly arranged on a clean white background, minimalist primary school textbook style`,
      canvas: 'single',
      meta: ['children textbook', 'math counting task', 'vector line art'],
      palette: ['white background', 'vibrant educational colors'],
    },
    items,
    bbox_coord_space: 'abs_centralized',
    bbox_format: 'yxyx',
  }
}

/**
 * Baut den MOSS-Prompt oder das MOSS-Layout-JSON für das angefragte Thema.
 */
export function buildMossPrompt(
  params: MossGenerateParams
): { prompt: string | MossLayoutJson; isLayout: boolean } {
  const { thema, fach = '', motiv = '', stil = 'vektor' } = params
  const lowerThema = thema.toLowerCase()
  const lowerFach = fach.toLowerCase()

  // 1. Spezieller Zähl- und Mengenfall für Mathematik
  const countMatch = lowerThema.match(/(\d+)\s*(äpfel|birnen|punkte|sterne|bälle|blumen|tiere)/i) ||
    motiv.match(/(\d+)\s*(äpfel|birnen|punkte|sterne|bälle|blumen|tiere)/i)

  if (countMatch) {
    const num = parseInt(countMatch[1], 10)
    const obj = countMatch[2].toLowerCase()
    const englishObj =
      obj.startsWith('äpf') || obj.startsWith('apf')
        ? 'apple'
        : obj.startsWith('birn')
        ? 'pear'
        : obj.startsWith('stern')
        ? 'star'
        : obj.startsWith('ball') || obj.startsWith('bäll')
        ? 'ball'
        : obj.startsWith('blum')
        ? 'flower'
        : 'toy'

    const layout = createMossCountingLayout(
      englishObj,
      num,
      `Counting exercise for primary school children with ${num} ${englishObj}s`
    )
    return { prompt: layout, isLayout: true }
  }

  // 2. Reguläre Prompt-Synthese für MOSS-Image
  let subject = motiv.trim()
  if (!subject) {
    if (lowerFach.includes('deutsch') || /buchstabe|anlaut|lesen|schreiben|silbe/i.test(lowerThema)) {
      subject = 'a friendly cute little owl wearing glasses and reading a colorful picture book, cheerful mascot'
    } else if (lowerFach.includes('mathe') || /rechnen|zahlen|geometrie|plus|minus/i.test(lowerThema)) {
      subject = 'two happy young elementary school children sitting together solving a puzzle, friendly atmosphere'
    } else {
      subject = `children textbook illustration of ${thema}`
    }
  }

  // Stil-Differenzierung (Sketch vs. Vektor)
  if (stil === 'sketch') {
    const promptStr = `classic black and white line art coloring page illustration for children textbook, ${subject}, pure black ink outlines, completely transparent or pure white background, isolated, minimalist contour drawing, no color, no grayscale shading, high quality vector art`
    return { prompt: promptStr, isLayout: false }
  }

  const promptStr = `friendly clean primary school textbook vector illustration, ${subject}, crisp outlines, bright warm gentle colors, isolated on pure white background, minimalist educational art, charming and child-friendly, no messy details, no 3d render`
  return { prompt: promptStr, isLayout: false }
}
