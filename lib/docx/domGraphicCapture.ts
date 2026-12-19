/**
 * Browser-only capture of rendered worksheet SVG diagrams & illustrations as PNG bytes
 * for embedding into Word (.docx) documents. External <image href="/..."> tags inside SVGs
 * (e.g. HSU MOSS 2D diagrams) are inlined as data URIs before rasterizing so the SVG-in-<img>
 * sandbox does not strip them.
 */

export interface CapturedTaskGraphic {
  data: Uint8Array
  width: number
  height: number
  alt?: string
}

async function blobToDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onloadend = () => {
      if (typeof reader.result === 'string') resolve(reader.result)
      else reject(new Error('Failed to read blob as data URL'))
    }
    reader.onerror = () => reject(reader.error || new Error('FileReader error'))
    reader.readAsDataURL(blob)
  })
}

async function fetchAsDataUrl(url: string): Promise<string | null> {
  try {
    const absoluteUrl = new URL(url, window.location.href).href
    const res = await fetch(absoluteUrl)
    if (!res.ok) return null
    const blob = await res.blob()
    return await blobToDataUrl(blob)
  } catch {
    return null
  }
}

export async function fetchImageAsPngBytes(url: string): Promise<CapturedTaskGraphic | null> {
  if (typeof window === 'undefined' || !url) return null
  try {
    const absoluteUrl = url.startsWith('data:') ? url : new URL(url, window.location.href).href
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image()
      el.crossOrigin = 'anonymous'
      el.onload = () => resolve(el)
      el.onerror = () => reject(new Error(`Image load failed: ${url}`))
      el.src = absoluteUrl
    })
    const natW = img.naturalWidth || img.width
    const natH = img.naturalHeight || img.height
    if (!natW || !natH) return null

    const maxPx = 900
    const scale = Math.min(1, maxPx / Math.max(natW, natH))
    const canvas = document.createElement('canvas')
    canvas.width = Math.max(1, Math.round(natW * scale))
    canvas.height = Math.max(1, Math.round(natH * scale))
    const ctx = canvas.getContext('2d')
    if (!ctx) return null
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height)

    const blob = await new Promise<Blob | null>(resolve => canvas.toBlob(resolve, 'image/png'))
    if (!blob) return null
    const buffer = await blob.arrayBuffer()
    const logicalMaxW = 180
    const displayScale = Math.min(1, logicalMaxW / natW)
    return {
      data: new Uint8Array(buffer),
      width: Math.max(24, Math.round(natW * displayScale)),
      height: Math.max(24, Math.round(natH * displayScale)),
      alt: img.alt || undefined,
    }
  } catch {
    return null
  }
}

async function inlineSvgImages(clone: SVGSVGElement): Promise<void> {
  const images = Array.from(clone.querySelectorAll('image'))
  for (const img of images) {
    const rawHref =
      img.getAttribute('href') ||
      img.getAttributeNS('http://www.w3.org/1999/xlink', 'href')
    if (!rawHref || rawHref.startsWith('data:')) continue
    const dataUrl = await fetchAsDataUrl(rawHref)
    if (dataUrl) {
      img.setAttribute('href', dataUrl)
      img.removeAttributeNS('http://www.w3.org/1999/xlink', 'href')
    }
  }
}

function isVisualWorksheetSvg(svg: SVGSVGElement): boolean {
  if (svg.classList.contains('lucide')) return false
  const rect = svg.getBoundingClientRect()
  if (rect.width < 40 || rect.height < 30) return false
  if (svg.getAttribute('aria-hidden') === 'true' && svg.getAttribute('role') !== 'img') {
    const graphicCount = svg.querySelectorAll('path, circle, ellipse, rect, polygon, line, image').length
    if (graphicCount < 2) return false
  }
  return true
}

function computeSvgLogicalDimensions(svg: SVGSVGElement): { srcW: number; srcH: number } {
  const viewBox = svg.getAttribute('viewBox')
  if (viewBox) {
    const parts = viewBox.trim().split(/[\s,]+/).map(Number)
    if (parts.length === 4 && parts[2] > 0 && parts[3] > 0) {
      return { srcW: parts[2], srcH: parts[3] }
    }
  }
  const rect = svg.getBoundingClientRect()
  if (rect.width > 0 && rect.height > 0) {
    return { srcW: rect.width, srcH: rect.height }
  }
  const attrW = Number(svg.getAttribute('width'))
  const attrH = Number(svg.getAttribute('height'))
  return {
    srcW: Number.isFinite(attrW) && attrW > 0 ? attrW : 240,
    srcH: Number.isFinite(attrH) && attrH > 0 ? attrH : 160,
  }
}

async function rasterizeSvgToPng(svg: SVGSVGElement): Promise<CapturedTaskGraphic | null> {
  try {
    const { srcW, srcH } = computeSvgLogicalDimensions(svg)
    const clone = svg.cloneNode(true) as SVGSVGElement
    clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg')
    clone.setAttribute('xmlns:xlink', 'http://www.w3.org/1999/xlink')
    clone.setAttribute('width', String(Math.round(srcW)))
    clone.setAttribute('height', String(Math.round(srcH)))
    if (!clone.getAttribute('viewBox')) {
      clone.setAttribute('viewBox', `0 0 ${Math.round(srcW)} ${Math.round(srcH)}`)
    }

    await inlineSvgImages(clone)

    const serialized = new XMLSerializer().serializeToString(clone)
    const svgBlob = new Blob([serialized], { type: 'image/svg+xml;charset=utf-8' })
    const svgUrl = URL.createObjectURL(svgBlob)
    try {
      const img = await new Promise<HTMLImageElement>((resolve, reject) => {
        const el = new Image()
        el.onload = () => resolve(el)
        el.onerror = () => reject(new Error('SVG rasterize failed'))
        el.src = svgUrl
      })
      const targetMaxPx = 1000
      const rasterScale = Math.min(2, targetMaxPx / Math.max(srcW, srcH))
      const canvas = document.createElement('canvas')
      canvas.width = Math.max(1, Math.round(srcW * rasterScale))
      canvas.height = Math.max(1, Math.round(srcH * rasterScale))
      const ctx = canvas.getContext('2d')
      if (!ctx) return null
      ctx.fillStyle = '#ffffff'
      ctx.fillRect(0, 0, canvas.width, canvas.height)
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height)

      const pngBlob = await new Promise<Blob | null>(resolve => canvas.toBlob(resolve, 'image/png'))
      if (!pngBlob) return null
      const buffer = await pngBlob.arrayBuffer()

      const isLargeDiagram = srcW >= 400 || svg.getAttribute('role') === 'img'
      const wordMaxWidth = isLargeDiagram ? 440 : 190
      const wordScale = Math.min(1, wordMaxWidth / srcW)
      const wordW = Math.max(36, Math.round(srcW * wordScale))
      const wordH = Math.max(24, Math.round(srcH * wordScale))
      const titleEl = svg.querySelector('title')
      return {
        data: new Uint8Array(buffer),
        width: wordW,
        height: wordH,
        alt: svg.getAttribute('aria-label') || titleEl?.textContent?.trim() || undefined,
      }
    } finally {
      URL.revokeObjectURL(svgUrl)
    }
  } catch {
    return null
  }
}

export async function captureWorksheetGraphicsFromDom(
  printArea: HTMLElement | null,
  view: 'student' | 'solution'
): Promise<Map<string, CapturedTaskGraphic[]>> {
  const map = new Map<string, CapturedTaskGraphic[]>()
  if (typeof window === 'undefined' || !printArea) return map

  const viewRoot = printArea.querySelector<HTMLElement>(`[data-math-view="${view}"]`) || printArea
  const blocks = Array.from(viewRoot.querySelectorAll<HTMLElement>('.task-block'))

  for (let i = 0; i < blocks.length; i++) {
    const block = blocks[i]
    const key = block.getAttribute('data-task-id') || String(i)
    const captured: CapturedTaskGraphic[] = map.get(key) ? [...(map.get(key) as CapturedTaskGraphic[])] : []

    const svgs = Array.from(block.querySelectorAll<SVGSVGElement>('svg')).filter(isVisualWorksheetSvg)
    for (const svg of svgs) {
      const png = await rasterizeSvgToPng(svg)
      if (png) captured.push(png)
    }

    const standaloneImgs = Array.from(block.querySelectorAll<HTMLImageElement>('img')).filter(img => {
      const src = img.getAttribute('src') || ''
      return Boolean(src) && !img.closest('svg') && !img.closest('[data-task-header="true"] .task-type-illustration')
    })
    for (const imgEl of standaloneImgs) {
      const src = imgEl.getAttribute('src') || ''
      if (src.startsWith('/illustrations/') || src.startsWith('data:image/')) {
        const png = await fetchImageAsPngBytes(src)
        if (png) captured.push(png)
      }
    }

    if (captured.length > 0) {
      map.set(key, captured)
    }
  }

  return map
}
