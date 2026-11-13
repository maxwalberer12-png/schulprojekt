export interface IllustrationAsset {
  id: string
  title: string
  category: string
  tags: string[]
  src: string
}

/** Local, bundled catalogue; adding an entry requires no image-generation service. */
export const ILLUSTRATION_LIBRARY: IllustrationAsset[] = [
  {"id": "schmetterling", "title": "Schmetterling", "category": "Tiere", "tags": ["Insekt", "Tier", "orange", "Einzelobjekt", "transparent"], "src": "/illustrations/moss/10-schmetterling.png"},
  {"id": "katze", "title": "Katze", "category": "Tiere", "tags": ["Haustier", "Katze", "Kater", "Einzelobjekt", "transparent"], "src": "/illustrations/moss/11-katze.png"},
  {"id": "hund", "title": "Hund", "category": "Tiere", "tags": ["Haustier", "Hund", "Einzelobjekt", "transparent"], "src": "/illustrations/moss/12-hund.png"},
  {"id": "hase", "title": "Hase", "category": "Tiere", "tags": ["Kaninchen", "Hase", "Einzelobjekt", "transparent"], "src": "/illustrations/moss/13-hase.png"},
  {"id": "fuchs", "title": "Fuchs", "category": "Tiere", "tags": ["Wald", "Fuchs", "Einzelobjekt", "transparent"], "src": "/illustrations/moss/14-fuchs.png"},
  {"id": "igel", "title": "Igel", "category": "Tiere", "tags": ["Wald", "Igel", "Einzelobjekt", "transparent"], "src": "/illustrations/moss/15-igel.png"},
  {"id": "eichhoernchen", "title": "Eichhörnchen", "category": "Tiere", "tags": ["Wald", "Eichhörnchen", "Einzelobjekt", "transparent"], "src": "/illustrations/moss/16-eichhoernchen.png"},
  {"id": "eule", "title": "Eule", "category": "Tiere", "tags": ["Wald", "Vogel", "Eule", "Einzelobjekt", "transparent"], "src": "/illustrations/moss/17-eule.png"},
  {"id": "frosch", "title": "Frosch", "category": "Tiere", "tags": ["Teich", "Amphibie", "Frosch", "Einzelobjekt", "transparent"], "src": "/illustrations/moss/18-frosch.png"},
  {"id": "schildkroete", "title": "Schildkröte", "category": "Tiere", "tags": ["Reptil", "Schildkröte", "Einzelobjekt", "transparent"], "src": "/illustrations/moss/19-schildkroete.png"},
  {"id": "fisch", "title": "Fisch", "category": "Tiere", "tags": ["Wasser", "Goldfisch", "Fisch", "Einzelobjekt", "transparent"], "src": "/illustrations/moss/20-fisch.png"},
  {"id": "biene", "title": "Biene", "category": "Tiere", "tags": ["Insekt", "Biene", "Einzelobjekt", "transparent"], "src": "/illustrations/moss/21-biene.png"},
  {"id": "marienkaefer", "title": "Marienkäfer", "category": "Tiere", "tags": ["Insekt", "Käfer", "Marienkäfer", "Einzelobjekt", "transparent"], "src": "/illustrations/moss/22-marienkaefer.png"},
  {"id": "blatt", "title": "Blatt", "category": "Pflanzen & Natur", "tags": ["Ahorn", "Baum", "Pflanze", "grün", "Einzelobjekt", "transparent"], "src": "/illustrations/moss/09-blatt.png"},
  {"id": "sonnenblume", "title": "Sonnenblume", "category": "Pflanzen & Natur", "tags": ["Blume", "Pflanze", "gelb", "Einzelobjekt", "transparent"], "src": "/illustrations/moss/23-sonnenblume.png"},
  {"id": "apfel", "title": "Apfel", "category": "Essen", "tags": ["Obst", "Apfel", "rot", "Einzelobjekt", "transparent"], "src": "/illustrations/moss/06-apfel.png"},
  {"id": "karotte", "title": "Karotte", "category": "Essen", "tags": ["Gemüse", "Möhre", "Karotte", "orange", "Einzelobjekt", "transparent"], "src": "/illustrations/moss/24-karotte.png"},
  {"id": "bleistift", "title": "Bleistift", "category": "Schulmaterial", "tags": ["Stift", "Schreiben", "gelb", "Einzelobjekt", "transparent"], "src": "/illustrations/moss/07-bleistift.png"},
  {"id": "schulranzen", "title": "Schulranzen", "category": "Schulmaterial", "tags": ["Rucksack", "Schultasche", "blau", "Einzelobjekt", "transparent"], "src": "/illustrations/moss/08-schulranzen.png"},
  {"id": "buch", "title": "Buch", "category": "Schulmaterial", "tags": ["Lesen", "Deutsch", "Buch", "rot", "Einzelobjekt", "transparent"], "src": "/illustrations/moss/25-buch.png"},
  {"id": "schere", "title": "Schere", "category": "Schulmaterial", "tags": ["Schere", "Schulmaterial", "Einzelobjekt", "transparent"], "src": "/illustrations/moss/26-schere.png"},
  {"id": "klebestift", "title": "Klebestift", "category": "Schulmaterial", "tags": ["Klebestift", "Schulmaterial", "Einzelobjekt", "transparent"], "src": "/illustrations/moss/27-klebestift.png"},
  {"id": "radiergummi", "title": "Radiergummi", "category": "Schulmaterial", "tags": ["Radiergummi", "Schulmaterial", "Einzelobjekt", "transparent"], "src": "/illustrations/moss/28-radiergummi.png"},
  {"id": "pinsel", "title": "Pinsel", "category": "Schulmaterial", "tags": ["Pinsel", "Schulmaterial", "Einzelobjekt", "transparent"], "src": "/illustrations/moss/29-pinsel.png"},
  {"id": "farbkasten", "title": "Farbkasten", "category": "Schulmaterial", "tags": ["Farbkasten", "Schulmaterial", "Einzelobjekt", "transparent"], "src": "/illustrations/moss/30-farbkasten.png"},
  {"id": "lupe", "title": "Lupe", "category": "Schulmaterial", "tags": ["Lupe", "Schulmaterial", "Einzelobjekt", "transparent", "Untersuchen", "Forschen"], "src": "/illustrations/moss/31-lupe.png"},
  {"id": "gluehbirne", "title": "Glühbirne", "category": "Schulmaterial", "tags": ["Glühbirne", "Schulmaterial", "Einzelobjekt", "transparent", "Idee", "Tipp", "Nachdenken"], "src": "/illustrations/moss/32-gluehbirne.png"},
  {"id": "sanduhr", "title": "Sanduhr", "category": "Schulmaterial", "tags": ["Sanduhr", "Schulmaterial", "Einzelobjekt", "transparent", "Zeit", "Warten"], "src": "/illustrations/moss/33-sanduhr.png"},
  {"id": "puzzleteil", "title": "Puzzleteil", "category": "Schulmaterial", "tags": ["Puzzleteil", "Schulmaterial", "Einzelobjekt", "transparent", "Knobeln", "Zuordnen"], "src": "/illustrations/moss/34-puzzleteil.png"},
  {"id": "sprechblase", "title": "Sprechblase", "category": "Schulmaterial", "tags": ["Sprechblase", "Schulmaterial", "Einzelobjekt", "transparent", "Sprechen", "Dialog", "Deutsch"], "src": "/illustrations/moss/35-sprechblase.png"},
  {"id": "wolke", "title": "Wolke", "category": "Pflanzen & Natur", "tags": ["Wolke", "Pflanzen & Natur", "Einzelobjekt", "transparent"], "src": "/illustrations/moss/36-wolke.png"},
  {"id": "sonne", "title": "Sonne", "category": "Pflanzen & Natur", "tags": ["Sonne", "Pflanzen & Natur", "Einzelobjekt", "transparent"], "src": "/illustrations/moss/37-sonne.png"},
  {"id": "baum", "title": "Baum", "category": "Pflanzen & Natur", "tags": ["Baum", "Pflanzen & Natur", "Einzelobjekt", "transparent"], "src": "/illustrations/moss/38-baum.png"},
  {"id": "haus", "title": "Haus", "category": "Alltag & Dinge", "tags": ["Haus", "Alltag & Dinge", "Einzelobjekt", "transparent"], "src": "/illustrations/moss/39-haus.png"},
  {"id": "auto", "title": "Auto", "category": "Alltag & Dinge", "tags": ["Auto", "Alltag & Dinge", "Einzelobjekt", "transparent"], "src": "/illustrations/moss/40-auto.png"},
  {"id": "luftballon", "title": "Luftballon", "category": "Alltag & Dinge", "tags": ["Luftballon", "Alltag & Dinge", "Einzelobjekt", "transparent"], "src": "/illustrations/moss/41-luftballon.png"},
  {"id": "pfeil-rechts", "title": "Pfeil rechts", "category": "Pfeile & Verbindungen", "tags": ["Pfeil", "Richtung", "rechts", "Verbinden", "Einzelobjekt", "transparent", "Vektorgrafik"], "src": "/illustrations/symbols/pfeil-rechts.svg"},
  {"id": "pfeil-links", "title": "Pfeil links", "category": "Pfeile & Verbindungen", "tags": ["Pfeil", "Richtung", "links", "Verbinden", "Einzelobjekt", "transparent", "Vektorgrafik"], "src": "/illustrations/symbols/pfeil-links.svg"},
  {"id": "pfeil-oben", "title": "Pfeil oben", "category": "Pfeile & Verbindungen", "tags": ["Pfeil", "Richtung", "oben", "Einzelobjekt", "transparent", "Vektorgrafik"], "src": "/illustrations/symbols/pfeil-oben.svg"},
  {"id": "pfeil-unten", "title": "Pfeil unten", "category": "Pfeile & Verbindungen", "tags": ["Pfeil", "Richtung", "unten", "Einzelobjekt", "transparent", "Vektorgrafik"], "src": "/illustrations/symbols/pfeil-unten.svg"},
  {"id": "doppelpfeil-waagerecht", "title": "Doppelpfeil waagerecht", "category": "Pfeile & Verbindungen", "tags": ["Pfeil", "Doppelpfeil", "waagerecht", "Vergleichen", "Einzelobjekt", "transparent", "Vektorgrafik"], "src": "/illustrations/symbols/doppelpfeil-waagerecht.svg"},
  {"id": "doppelpfeil-senkrecht", "title": "Doppelpfeil senkrecht", "category": "Pfeile & Verbindungen", "tags": ["Pfeil", "Doppelpfeil", "senkrecht", "Einzelobjekt", "transparent", "Vektorgrafik"], "src": "/illustrations/symbols/doppelpfeil-senkrecht.svg"},
  {"id": "bogenpfeil-rechts", "title": "Bogenpfeil rechts", "category": "Pfeile & Verbindungen", "tags": ["Pfeil", "Bogen", "gebogen", "rechts", "Rechenweg", "Einzelobjekt", "transparent", "Vektorgrafik"], "src": "/illustrations/symbols/bogenpfeil-rechts.svg"},
  {"id": "bogenpfeil-links", "title": "Bogenpfeil links", "category": "Pfeile & Verbindungen", "tags": ["Pfeil", "Bogen", "gebogen", "links", "Rechenweg", "Einzelobjekt", "transparent", "Vektorgrafik"], "src": "/illustrations/symbols/bogenpfeil-links.svg"},
  {"id": "winkelpfeil", "title": "Winkelpfeil rechts", "category": "Pfeile & Verbindungen", "tags": ["Pfeil", "Winkel", "rechts", "Zuordnen", "Einzelobjekt", "transparent", "Vektorgrafik"], "src": "/illustrations/symbols/winkelpfeil.svg"},
  {"id": "pfeil-gestrichelt", "title": "Pfeil gestrichelt", "category": "Pfeile & Verbindungen", "tags": ["Pfeil", "gestrichelt", "Verbinden", "Einzelobjekt", "transparent", "Vektorgrafik"], "src": "/illustrations/symbols/pfeil-gestrichelt.svg"},
  {"id": "haken", "title": "Häkchen", "category": "Symbole & Markierungen", "tags": ["richtig", "fertig", "Haken", "Kontrolle", "Einzelobjekt", "transparent", "Vektorgrafik"], "src": "/illustrations/symbols/haken.svg"},
  {"id": "kreuz", "title": "Kreuz", "category": "Symbole & Markierungen", "tags": ["falsch", "Kreuz", "Kontrolle", "Einzelobjekt", "transparent", "Vektorgrafik"], "src": "/illustrations/symbols/kreuz.svg"},
  {"id": "ausrufezeichen", "title": "Ausrufezeichen", "category": "Symbole & Markierungen", "tags": ["wichtig", "Achtung", "Hinweis", "Einzelobjekt", "transparent", "Vektorgrafik"], "src": "/illustrations/symbols/ausrufezeichen.svg"},
  {"id": "fragezeichen", "title": "Fragezeichen", "category": "Symbole & Markierungen", "tags": ["Frage", "nachdenken", "Hilfe", "Einzelobjekt", "transparent", "Vektorgrafik"], "src": "/illustrations/symbols/fragezeichen.svg"},
  {"id": "stern", "title": "Stern", "category": "Symbole & Markierungen", "tags": ["Stern", "Zusatzaufgabe", "Belohnung", "Einzelobjekt", "transparent", "Vektorgrafik"], "src": "/illustrations/symbols/stern.svg"},
  {"id": "herz", "title": "Herz", "category": "Symbole & Markierungen", "tags": ["Herz", "Lob", "Lieblingsaufgabe", "Einzelobjekt", "transparent", "Vektorgrafik"], "src": "/illustrations/symbols/herz.svg"},
]

export interface PlacedIllustration {
  id: string
  assetId: string
  page: string
  x: number
  y: number
  size: number
  /** Explicit dimensions after resizing; legacy placements use size for both. */
  width?: number
  height?: number
  rotation?: number
}

const finite = (value: number | undefined, fallback: number) => typeof value === 'number' && Number.isFinite(value) ? value : fallback
const clamp = (value: number, low: number, high: number) => Math.max(low, Math.min(high, value))

export function illustrationDimensions(item: PlacedIllustration) {
  const size = finite(item.size, 150)
  return { width: finite(item.width, size), height: finite(item.height, size) }
}

export type IllustrationResizeHandle = 'nw' | 'n' | 'ne' | 'e' | 'se' | 's' | 'sw' | 'w'
export const ILLUSTRATION_RESIZE_HANDLES: { handle: IllustrationResizeHandle; x: number; y: number; label: string }[] = [
  { handle: 'se', x: 1, y: 1, label: 'unten rechts' },
  { handle: 's', x: 0, y: 1, label: 'unten' },
  { handle: 'sw', x: -1, y: 1, label: 'unten links' },
  { handle: 'w', x: -1, y: 0, label: 'links' },
  { handle: 'nw', x: -1, y: -1, label: 'oben links' },
  { handle: 'n', x: 0, y: -1, label: 'oben' },
  { handle: 'ne', x: 1, y: -1, label: 'oben rechts' },
  { handle: 'e', x: 1, y: 0, label: 'rechts' },
]

export function illustrationResizeCursor(handle: IllustrationResizeHandle, rotation = 0) {
  const grip = ILLUSTRATION_RESIZE_HANDLES.find(entry => entry.handle === handle)!
  const angle = Math.atan2(grip.y, grip.x) * 180 / Math.PI + rotation
  const index = ((Math.round(angle / 45) % 4) + 4) % 4
  return ['ew-resize', 'nwse-resize', 'ns-resize', 'nesw-resize'][index]
}

export function constrainIllustration(item: PlacedIllustration): PlacedIllustration {
  const rotation = ((finite(item.rotation, 0) + 180) % 360 + 360) % 360 - 180
  const angle = rotation * Math.PI / 180, c = Math.abs(Math.cos(angle)), s = Math.abs(Math.sin(angle))
  const dimensions = illustrationDimensions(item)
  let width = clamp(dimensions.width, 48, 500), height = clamp(dimensions.height, 48, 500)
  const fit = Math.min(1, 703 / (c * width + s * height), 1032 / (s * width + c * height))
  width *= fit; height *= fit
  const insetX = (c * width + s * height - width) / 2, insetY = (s * width + c * height - height) / 2
  return { ...item, width, height, size: Math.max(width, height), rotation,
    x: clamp(finite(item.x, 45.5), 45.5 + insetX, 748.5 - width - insetX),
    y: clamp(finite(item.y, 38), 38 + insetY, 1070 - height - insetY) }
}

/** The size slider keeps the current (possibly stretched) aspect ratio. */
export function scaleIllustration(item: PlacedIllustration, size: number): PlacedIllustration {
  const base = constrainIllustration(item), { width, height } = illustrationDimensions(base)
  const factor = clamp(finite(size, base.size) / base.size, Math.max(48 / width, 48 / height), Math.min(500 / width, 500 / height))
  return constrainIllustration({ ...base, width: width * factor, height: height * factor })
}

/** Resize in the image's rotated local axes, keeping the opposite corner/edge fixed. */
export function resizeIllustration(item: PlacedIllustration, dx: number, dy: number, handle: IllustrationResizeHandle = 'se'): PlacedIllustration {
  const base = constrainIllustration(item), { width, height } = illustrationDimensions(base)
  const grip = ILLUSTRATION_RESIZE_HANDLES.find(entry => entry.handle === handle)!
  const angle = base.rotation! * Math.PI / 180, cos = Math.cos(angle), sin = Math.sin(angle)
  const localX = cos * finite(dx, 0) + sin * finite(dy, 0), localY = -sin * finite(dx, 0) + cos * finite(dy, 0)
  let nextWidth = width, nextHeight = height
  if (grip.x && grip.y) {
    const factor = clamp(1 + (grip.x * width * localX + grip.y * height * localY) / (width * width + height * height), Math.max(48 / width, 48 / height), Math.min(500 / width, 500 / height))
    nextWidth *= factor; nextHeight *= factor
  } else if (grip.x) nextWidth = clamp(width + grip.x * localX, 48, 500)
  else nextHeight = clamp(height + grip.y * localY, 48, 500)
  const candidate = (fraction: number): PlacedIllustration => {
    const w = width + (nextWidth - width) * fraction, h = height + (nextHeight - height) * fraction
    const lx = grip.x * (w - width) / 2, ly = grip.y * (h - height) / 2
    return { ...base, width: w, height: h, size: Math.max(w, h),
      x: base.x + (width - w) / 2 + cos * lx - sin * ly,
      y: base.y + (height - h) / 2 + sin * lx + cos * ly }
  }
  const fits = (value: PlacedIllustration) => {
    const w = value.width!, h = value.height!
    const ix = (Math.abs(cos) * w + Math.abs(sin) * h - w) / 2, iy = (Math.abs(sin) * w + Math.abs(cos) * h - h) / 2
    return value.x - ix >= 45.5 - 1e-8 && value.x + w + ix <= 748.5 + 1e-8 && value.y - iy >= 38 - 1e-8 && value.y + h + iy <= 1070 + 1e-8
  }
  const target = candidate(1)
  if (fits(target)) return target
  // Stop at the printable edge instead of moving the supposedly fixed anchor.
  let low = 0, high = 1
  for (let i = 0; i < 36; i++) { const middle = (low + high) / 2; if (fits(candidate(middle))) low = middle; else high = middle }
  return candidate(low)
}

export function illustrationPageKeys(owners: string[]): string[] {
  const counts = new Map<string, number>()
  return owners.map(owner => {
    const index = counts.get(owner) || 0
    counts.set(owner, index + 1)
    return `${owner}:${index}`
  })
}
