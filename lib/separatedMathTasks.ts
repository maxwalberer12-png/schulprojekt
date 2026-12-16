import type { GeneratedTask } from '@/types/tools'

export interface SeparatedMathSpec {
  source: string
  label: string
  instruction: string
  mode: string
  renderer?: string
  selector?: string
  maxCount?: number
}

/** Independent practice cards; historical combined keys remain readable. */
export const SEPARATED_MATH_TASKS: Record<string, SeparatedMathSpec> = {
  flaecheninhalt_einzeln: {"source": "flaeche_umfang", "mode": "area", "label": "Flächeninhalt berechnen (Rechteck und Quadrat)", "instruction": "Berechne nur den Flächeninhalt A. Notiere die passende Flächeneinheit."},
  umfang_einzeln: {"source": "flaeche_umfang", "mode": "perimeter", "label": "Umfang berechnen (Rechteck und Quadrat)", "instruction": "Berechne nur den Umfang u. Notiere die passende Längeneinheit."},

  messbecher_fuellstand: {"source": "messbecher_ablesen", "mode": "cupRead", "maxCount": 5, "label": "Messbecher ablesen (ml)", "instruction": "Lies den Füllstand am Messbecher in Millilitern ab."},
  hohlmasse_ergaenzen_liter: {"source": "messbecher_ablesen", "mode": "cupComplement", "maxCount": 4, "label": "Auf 1 Liter ergänzen", "instruction": "Der Füllstand ist angegeben. Ergänze auf 1 Liter (1.000 ml)."},

  waagen_gewicht: {"source": "waagen_ablesen", "mode": "scaleRead", "label": "Gewicht an der Waage bestimmen", "instruction": "Zähle die Gewichtsstücke zusammen. Trage das Gesamtgewicht in Gramm ein."},
  waagen_ergaenzen_kg: {"source": "waagen_ablesen", "mode": "scaleComplement", "label": "Gewichtsangaben auf 1 kg ergänzen", "instruction": "Das Gesamtgewicht ist gegeben. Berechne, wie viel bis 1 kg fehlt."},

  runden_zehner_k3: {"source": "runden_k3", "mode": "round10", "label": "Auf Zehner runden (bis 1.000)", "instruction": "Runde jede Zahl auf den nächsten Zehner. Ab 5 wird aufgerundet."},
  runden_hunderter_k3: {"source": "runden_k3", "mode": "round100", "label": "Auf Hunderter runden (bis 1.000)", "instruction": "Runde jede Zahl auf den nächsten Hunderter. Ab 50 wird aufgerundet."},

  stellenwert_hze_einzeln: {"source": "stellenwert_hze", "mode": "hze", "label": "Stellenwerttafel (H | Z | E)", "instruction": "Trage Hunderter, Zehner und Einer ein und zerlege die Zahl nach Stellenwerten."},
  zahlwoerter_k3: {"source": "stellenwert_hze", "mode": "word", "label": "Zahlwörter schreiben (bis 1.000)", "instruction": "Schreibe jede Zahl als Zahlwort auf."},

  zahlenkreuz_k2: {"source": "hundertertafel", "mode": "cross", "selector": "type:kreuz", "label": "Zahlenkreuze an der Hundertertafel", "instruction": "Trage die vier fehlenden Nachbarzahlen in das Zahlenkreuz ein."},
  stellenwertraetsel_k2: {"source": "hundertertafel", "mode": "filter", "selector": "type:raetsel", "renderer": "hundertertafel", "label": "Zehner-Einer-Zahlenrätsel", "instruction": "Welche Zahl ist aus Zehnern und Einern zusammengesetzt?"},
  nachbarzehner_einzeln_k2: {"source": "hundertertafel", "mode": "filter", "selector": "type:nachbarzehner", "renderer": "hundertertafel", "label": "Nachbarzehner bestimmen", "instruction": "Trage den kleineren und den größeren Nachbarzehner ein."},

  hunderterfeld_zaehlen: {"source": "hunderterfeld_punkte", "mode": "dotCount", "label": "Punkte am Hunderterfeld zählen", "instruction": "Zähle die gefärbten Punkte. Trage die Anzahl ein."},
  hunderterfeld_ergaenzen100: {"source": "hunderterfeld_punkte", "mode": "dotComplement", "label": "Am Hunderterfeld auf 100 ergänzen", "instruction": "Wie viele Punkte fehlen bis 100? Trage die Ergänzung ein."},

  punktgitter_figuren: {"source": "geometrie_punktgitter", "label": "Figuren am Punktgitter zeichnen", "instruction": "Verbinde die Punkte mit dem Lineal zur angegebenen Figur.", "mode": "filter", "selector": "!isSymmetry:true", "renderer": "geometrie_punktgitter", "maxCount": 3},
  punktgitter_spiegeln: {"source": "geometrie_punktgitter", "label": "Spiegelbilder am Punktgitter zeichnen", "instruction": "Spiegle die vorgegebene Figur an der eingezeichneten Achse.", "mode": "filter", "selector": "isSymmetry:true", "renderer": "geometrie_punktgitter", "maxCount": 1},

  gewichte_umrechnen_einzeln_k3: {"source": "gewichte_umrechnen_k3", "label": "Gewichte umrechnen (g, kg, t)", "instruction": "Wandle die Gewichte in die gesuchte Einheit um.", "mode": "filter", "selector": "!text:+"},
  gewichte_ergaenzen_kg: {"source": "gewichte_umrechnen_k3", "label": "Auf 1 kg ergänzen", "instruction": "Ergänze auf 1 kg. 1 kg = 1.000 g.", "mode": "filter", "selector": "text:+"},

  laengen_umrechnen_einzeln_k3: {"source": "laengen_umrechnen_k3", "label": "Längeneinheiten umrechnen (mm, cm, m, km)", "instruction": "Wandle jede Länge in die gesuchte Einheit um.", "mode": "filter", "selector": "!text:+"},
  laengen_ergaenzen_km: {"source": "laengen_umrechnen_k3", "label": "Auf 1 km ergänzen", "instruction": "Ergänze jede Länge auf 1 km. 1 km = 1.000 m.", "mode": "filter", "selector": "text:+"},

  zahlen_vergleichen_k3: {"source": "groesser_kleiner_ordnen_k3", "label": "Zahlen vergleichen (<, >, =) bis 1.000", "instruction": "Setze das richtige Zeichen <, > oder = ein.", "mode": "filter", "selector": "!text:Ordne"},
  zahlen_ordnen_k3: {"source": "groesser_kleiner_ordnen_k3", "label": "Zahlen ordnen bis 1.000", "instruction": "Ordne die Zahlen vom kleinsten zum größten Wert. Verwende <.", "mode": "filter", "selector": "text:Ordne"},

  halbschriftlich_addition_k3: {"source": "halbschriftlich_k3", "label": "Halbschriftliche Addition (ZR 1.000)", "instruction": "Addiere in drei Schritten: Hunderter, Zehner, Einer.", "mode": "filter", "selector": "op:+", "renderer": "halbschriftlich_k3"},
  halbschriftlich_subtraktion_k3: {"source": "halbschriftlich_k3", "label": "Halbschriftliche Subtraktion (ZR 1.000)", "instruction": "Subtrahiere in drei Schritten: Hunderter, Zehner, Einer.", "mode": "filter", "selector": "op:-", "renderer": "halbschriftlich_k3"},

  halbschriftlich_addition_k2: {"source": "halbschriftlich", "label": "Halbschriftliche Addition (ZR 100)", "instruction": "Addiere in zwei Schritten: zuerst die Zehner, dann die Einer.", "mode": "filter", "selector": "op:+", "renderer": "halbschriftlich"},
  halbschriftlich_subtraktion_k2: {"source": "halbschriftlich", "label": "Halbschriftliche Subtraktion (ZR 100)", "instruction": "Subtrahiere in zwei Schritten: zuerst die Zehner, dann die Einer.", "mode": "filter", "selector": "op:-", "renderer": "halbschriftlich"},

  verdoppeln_einzeln: { source: 'verdoppeln_halbieren', label: 'Verdoppeln', instruction: 'Verdopple jede Zahl. Ergänze die Plusaufgabe.', mode: 'filter', selector: 'mode:verdoppeln', renderer: 'verdoppeln_halbieren' },
  halbieren_einzeln: { source: 'verdoppeln_halbieren', label: 'Halbieren', instruction: 'Halbiere jede Zahl. Ergänze zwei gleich große Teile.', mode: 'filter', selector: 'mode:halbieren', renderer: 'verdoppeln_halbieren' },
  stellenwert_ze_einzeln: { source: 'stellenwert_ze', label: 'Zehner und Einer bestimmen', instruction: 'Trage zu jeder Zahl die Zehner und Einer ein.', mode: 'ze' },
  ergaenzen100: { source: 'stellenwert_ze', label: 'Auf 100 ergänzen', instruction: 'Ergänze jede Zahl auf 100.', mode: 'complement100' },
}

export function expandSeparatedMathTypes(types: string[]): string[] {
  return Array.from(new Set(types.flatMap(type => {
    const split = Object.entries(SEPARATED_MATH_TASKS).filter(([, spec]) => spec.source === type).map(([key]) => key)
    return split.length ? split : [type]
  })))
}

const object = (item: unknown): Record<string, unknown> => item && typeof item === 'object' ? item as Record<string, unknown> : {}
const stripPrefix = (value: unknown) => String(value).replace(/^\S+[).]\s*/, '')

/** Finite batches retain requested quantities even with bounded legacy pools/RNG. */
export function generateSeparatedMathTask(type: string, count: number, generateSource: (count: number) => GeneratedTask): GeneratedTask {
  const spec = SEPARATED_MATH_TASKS[type]
  if (!spec) throw new Error(`Unbekannter einzelner Aufgabentyp: ${type}`)
  const items: unknown[] = [], solutions: string[] = []
  for (let batch = 0; items.length < count && batch < count; batch++) {
    const source = spec.mode === 'round10' || spec.mode === 'round100'
      ? (() => {
          const pool = Array.from({ length: 891 }, (_, i) => i + 105).filter(n => n % 10 !== 0)
          for (let i = pool.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [pool[i], pool[j]] = [pool[j], pool[i]] }
          return { items: pool.slice(0, 24).map(n => `${n} ≈ [___] (auf Zehner) | ${n} ≈ [___] (auf Hunderter)`), solutionItems: pool.slice(0, 24).map(n => `${n} ≈ ${Math.round(n / 10) * 10} (auf Zehner) | ${n} ≈ ${Math.round(n / 100) * 100} (auf Hunderter)`) }
        })()
      : generateSource(24)
    let added = 0
    source.items.forEach((raw, index) => {
      if (items.length >= count) return
      const data = object(raw)
      if (spec.selector) {
        const inverse = spec.selector.startsWith('!')
        const [field, value] = spec.selector.replace(/^!/, '').split(':')
        const matches = field === 'text' ? String(raw).includes(value) : String(data[field]) === value
        if (inverse ? matches : !matches) return
      }
      const prefix = `${items.length + 1})`
      let item: unknown = typeof raw === 'string' ? `${prefix} ${stripPrefix(raw)}` : { ...data, prefix }
      let solution = `${prefix} ${stripPrefix(source.solutionItems?.[index] ?? '')}`
      switch (spec.mode) {
        case 'round10':
        case 'round100': {
          const part = spec.mode === 'round10' ? 0 : 1
          item = `${prefix} ${stripPrefix(String(raw).split(/\s*\|\s*/)[part])}`
          solution = `${prefix} ${stripPrefix(String(source.solutionItems?.[index]).split(/\s*\|\s*/)[part])}`
          break
        }
        case 'cupRead':
          item = { ...data, prefix, exercisePrompt: `${prefix} Füllstand: [___] ml` }
          solution = `${prefix} Füllstand: ${data.fillMl} ml`
          break
        case 'cupComplement':
          if (Number(data.fillMl) >= 1000) return
          item = `${prefix} ${data.fillMl} ml + [___] ml = 1 l`
          solution = `${prefix} ${data.fillMl} ml + ${1000 - Number(data.fillMl)} ml = 1 l`
          break
        case 'scaleRead':
          item = { ...data, prefix, exercisePrompt: `${prefix} Gewicht: [___] g` }
          solution = `${prefix} Gewicht: ${data.totalGrams} g`
          break
        case 'scaleComplement':
          item = `${prefix} ${data.totalGrams} g + [___] g = 1 kg`
          solution = `${prefix} ${data.totalGrams} g + ${1000 - Number(data.totalGrams)} g = 1 kg`
          break
        case 'area':
        case 'perimeter':
          solution = `${prefix} ${spec.mode === 'area' ? `A = ${data.flaeche} ${data.unit}²` : `u = ${data.umfang} ${data.unit}`}`
          break
        case 'hze':
          solution = `${prefix} ${data.num} = ${data.h} H + ${data.z} Z + ${data.e} E | ${data.zerlegung}`
          break
        case 'word':
          item = { ...data, prefix, exercisePrompt: `${prefix} ${data.num}: [________________________]` }
          solution = `${prefix} ${data.num}: ${data.zahlwort}`
          break
        case 'cross':
          solution = `${prefix} Oben: ${data.top}, unten: ${data.bottom}, links: ${data.left}, rechts: ${data.right}`
          break
        case 'dotCount':
        case 'dotComplement': {
          const num = Number(data.count)
          const complement = spec.mode === 'dotComplement'
          item = { ...data, prefix, exercisePrompt: `${prefix} ${complement ? 'Bis 100 fehlen' : 'Anzahl der Punkte'}: [___]` }
          solution = `${prefix} ${complement ? 'Bis 100 fehlen' : 'Anzahl der Punkte'}: ${complement ? 100 - num : num}`
          break
        }
        case 'ze': {
          const num = Number(data.num ?? data.count)
          item = { ...data, prefix, num }
          solution = `${prefix} ${num} = ${Math.floor(num / 10)} Z + ${num % 10} E`
          break
        }
        case 'complement100': {
          const num = Number(data.num ?? data.count)
          item = `${prefix} ${num} + [___] = 100`
          solution = `${prefix} ${num} + ${100 - num} = 100`
          break
        }
      }
      items.push(item); solutions.push(solution); added++
    })
    if (!added) throw new Error(`Keine passenden Einzelaufgaben für ${type}`)
  }
  if (items.length !== count) throw new Error(`Unvollständiger Aufgabensatz für ${type}`)
  return { id: 1, type, title: spec.label, instruction: spec.instruction, items, solutionItems: solutions }
}
