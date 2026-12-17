import type { GeneratedTask } from '@/types/tools'
import type { MathTaskDemandLevel } from '@/lib/mathTaskDemandPlan'

export const K2_GEO_DATA_STORY_PLAN_TYPES = [
  'geometrie_koerper',
  'koerpernetze',
  'achsensymmetrie',
  'diagramm_k2',
  'tabelle_k2',
  'kombinatorik_k2',
  'sachaufgaben_k2',
] as const

export type K2GeoDataStoryPlanType = (typeof K2_GEO_DATA_STORY_PLAN_TYPES)[number]

export function isK2GeoDataStoryPlanType(type: string): type is K2GeoDataStoryPlanType {
  return K2_GEO_DATA_STORY_PLAN_TYPES.some(candidate => candidate === type)
}

export interface K2GeoDataStoryPlanItem {
  prefix: string
  level: MathTaskDemandLevel
  plannedDemandLevel: MathTaskDemandLevel
  k2GeoDataStoryPlan: true
  cardType: K2GeoDataStoryPlanType
  variant:
    | 'solidProps'
    | 'solidCompare'
    | 'solidRiddle'
    | 'netValid'
    | 'netOpposite'
    | 'netFix'
    | 'symMirrorGrid'
    | 'symAxisCheck'
    | 'symAxisCount'
    | 'barRead'
    | 'barDiffTotal'
    | 'barClaim'
    | 'tableRead'
    | 'tableMissing'
    | 'tableClaim'
    | 'comboBasic'
    | 'comboList'
    | 'comboDelta'
    | 'story100OneStep'
    | 'story100TwoStep'
    | 'story100ExtraInfo'
  prompt: string
  solution: string
  space: number
  // Körper
  solidName?: string
  ecken?: number
  kanten?: number
  flaechen?: number
  // Netze (4x3 grid coordinates of squares)
  netCells?: Array<[number, number]>
  netValidFlag?: boolean
  markedCell?: [number, number]
  oppositeCell?: [number, number]
  // Symmetrie (5x4 half-grid left cells to mirror across col=4)
  symCells?: Array<[number, number]>
  isSymmetric?: boolean
  // Diagramm / Tabelle
  bars?: Array<{ label: string; value: number }>
  missingRowIndex?: number
  totalSum?: number
  // Kombinatorik & Sachaufgaben
  groupA?: string[]
  groupB?: string[]
  equationText?: string
  answerText?: string
  answerText2?: string
}

function randInt(maxExclusive: number): number {
  return Math.floor(Math.random() * maxExclusive)
}

function pick<T>(arr: readonly T[], index: number, seed: number): T {
  return arr[(index + seed) % arr.length]
}

// ── 1. Geometrische Körper ──────────────────────────────────────────────────
const SOLIDS = [
  { name: 'Würfel', ecken: 8, kanten: 12, flaechen: 6, riddle: 'Ich habe 6 gleich große quadratische Flächen, 8 Ecken und 12 gleich lange Kanten.' },
  { name: 'Quader', ecken: 8, kanten: 12, flaechen: 6, riddle: 'Ich habe 6 rechteckige Flächen (wie ein Schuhkarton), 8 Ecken und 12 Kanten.' },
  { name: 'Kugel', ecken: 0, kanten: 0, flaechen: 1, riddle: 'Ich habe 0 Ecken, 0 Kanten und kann in jede Richtung rollen.' },
  { name: 'Zylinder', ecken: 0, kanten: 2, flaechen: 3, riddle: 'Ich habe 2 kreisförmige Flächen, 1 gekrümmte Fläche und 0 Ecken (wie eine Dose).' },
  { name: 'Pyramide', ecken: 5, kanten: 8, flaechen: 5, riddle: 'Meine Grundfläche ist ein Quadrat und meine 4 Seitenflächen sind Dreiecke (5 Ecken).' },
] as const

function buildKoerper(prefix: string, level: MathTaskDemandLevel, index: number, seed: number): K2GeoDataStoryPlanItem {
  const base = { prefix, level, plannedDemandLevel: level, k2GeoDataStoryPlan: true as const, cardType: 'geometrie_koerper' as const }
  const s = pick(SOLIDS, index, seed)
  if (level === 'AB_I') {
    return {
      ...base, variant: 'solidProps', prompt: `Trage die Eigenschaften für den Körper „${s.name}“ ein.`,
      solidName: s.name, ecken: s.ecken, kanten: s.kanten, flaechen: s.flaechen, space: 0,
      solution: `${s.name}: ${s.ecken} Ecken, ${s.kanten} Kanten, ${s.flaechen} Flächen.`,
    }
  }
  if (level === 'AB_II') {
    const pairs = [
      { q: 'Was haben Würfel und Quader gemeinsam, und was ist verschieden?', a: 'Beide: 8 Ecken, 12 Kanten, 6 Flächen. Würfel: alle Flächen Quadrate.' },
      { q: 'Warum kann ein Zylinder rollen, ein Würfel aber nicht?', a: 'Der Zylinder hat eine gekrümmte Mantelfläche; der Würfel hat nur ebene Flächen und Kanten.' },
      { q: 'Wie viele Ecken hat eine Pyramide mit quadratischer Grundfläche mehr als ein Zylinder?', a: '5 Ecken mehr (5 − 0 = 5).' },
    ] as const
    const p = pick(pairs, index, seed)
    return { ...base, variant: 'solidCompare', prompt: p.q, answerText: p.a, space: 0, solution: p.a }
  }
  return {
    ...base, variant: 'solidRiddle', prompt: `Körper-Rätsel: „${s.riddle}“ Welcher Körper bin ich?`,
    solidName: s.name, answerText: s.name, space: 0, solution: s.name,
  }
}

// ── 2. Körpernetze (Würfelnetze) ────────────────────────────────────────────
const NET_CASES: Array<{ cells: Array<[number, number]>; valid: boolean; reason: string }> = [
  { cells: [[1,0],[1,1],[1,2],[1,3],[0,1],[2,1]], valid: true, reason: 'Klassisches Kreuz-Würfelnetz (gültig).' },
  { cells: [[1,0],[1,1],[1,2],[1,3],[0,0],[2,2]], valid: true, reason: 'Gültiges 1-4-1-Würfelnetz.' },
  { cells: [[0,0],[0,1],[1,1],[1,2],[2,2],[2,3]], valid: true, reason: 'Gültiges Treppen-Würfelnetz.' },
  { cells: [[1,0],[1,1],[1,2],[1,3],[0,1],[0,2]], valid: false, reason: 'Ungültig: Beide Deckelflächen liegen auf derselben Seite.' },
  { cells: [[0,0],[0,1],[0,2],[1,0],[1,1],[1,2]], valid: false, reason: 'Ungültig: Ein 2×3-Block lässt sich nicht zu einem Würfel falten.' },
]

function buildNetze(prefix: string, level: MathTaskDemandLevel, index: number, seed: number): K2GeoDataStoryPlanItem {
  const base = { prefix, level, plannedDemandLevel: level, k2GeoDataStoryPlan: true as const, cardType: 'koerpernetze' as const }
  const c = pick(NET_CASES, index, seed)
  if (level === 'AB_I') {
    return {
      ...base, variant: 'netValid', prompt: 'Lässt sich dieses Netz zu einem Würfel falten? Kreuze an.',
      netCells: c.cells, netValidFlag: c.valid, answerText: c.valid ? 'Ja' : 'Nein', space: 0,
      solution: `${c.valid ? 'Ja' : 'Nein'}: ${c.reason}`,
    }
  }
  if (level === 'AB_II') {
    // Classic cross net: mark [1,1] (bottom), opposite is [1,3] (top)
    return {
      ...base, variant: 'netOpposite',
      prompt: 'Das graue Feld ist unten. Male die gegenüberliegende Fläche (oben) farbig an.',
      netCells: [[1,0],[1,1],[1,2],[1,3],[0,1],[2,1]],
      markedCell: [1, 1], oppositeCell: [1, 3], space: 0,
      solution: 'Gegenüber von Feld (Zeile 2, Spalte 2) liegt das Feld ganz rechts (Zeile 2, Spalte 4).',
    }
  }
  return {
    ...base, variant: 'netFix',
    prompt: 'Warum ergibt ein 2×3-Block aus 6 Quadraten KEIN Würfelnetz?',
    netCells: [[0,0],[0,1],[0,2],[1,0],[1,1],[1,2]], netValidFlag: false,
    answerText: 'Vier Quadrate treffen sich an einer Ecke und überlappen beim Falten.', space: 0,
    solution: 'Beim Falten klappen Flächen aufeinander – es fehlen gegenüberliegende Seiten für Deckel und Boden.',
  }
}

// ── 3. Achsensymmetrie ──────────────────────────────────────────────────────
const SYM_SHAPES: Array<Array<[number, number]>> = [
  [[0,2],[1,1],[1,2],[2,2],[3,1],[3,2]],
  [[0,1],[0,2],[1,2],[2,1],[2,2],[3,2]],
  [[1,0],[1,1],[1,2],[2,1],[2,2]],
  [[0,2],[1,2],[2,1],[2,2],[3,0],[3,1],[3,2]],
]

function buildSymmetrie(prefix: string, level: MathTaskDemandLevel, index: number, seed: number): K2GeoDataStoryPlanItem {
  const base = { prefix, level, plannedDemandLevel: level, k2GeoDataStoryPlan: true as const, cardType: 'achsensymmetrie' as const }
  const cells = pick(SYM_SHAPES, index, seed)
  if (level === 'AB_I') {
    return {
      ...base, variant: 'symMirrorGrid', prompt: 'Spiegle die grauen Kästchen sauber an der Spiegelachse.',
      symCells: cells, space: 0,
      solution: 'Alle Kästchen spiegelgleich rechts der Mittelachse ausmalen.',
    }
  }
  if (level === 'AB_II') {
    const shapes = [
      { name: 'Quadrat', axes: 4 },
      { name: 'Rechteck (kein Quadrat)', axes: 2 },
      { name: 'Kreis', axes: 99, label: 'unendlich viele' },
      { name: 'Gleichseitiges Dreieck', axes: 3 },
    ] as const
    const sh = pick(shapes, index, seed)
    const ans = 'label' in sh ? sh.label : String(sh.axes)
    return {
      ...base, variant: 'symAxisCount',
      prompt: `Wie viele Spiegelachsen hat die Figur „${sh.name}“?`,
      answerText: ans, space: 0,
      solution: `${sh.name}: ${ans} Spiegelachsen.`,
    }
  }
  return {
    ...base, variant: 'symAxisCheck',
    prompt: 'Tom sagt: „Die schräge Diagonale in einem langen Rechteck ist immer eine Spiegelachse.“ Stimmt das?',
    isSymmetric: false, answerText: 'Falsch', space: 0,
    solution: 'Falsch! Beim Falten entlang der Diagonale passen die Ecken nur beim Quadrat genau aufeinander, nicht beim langen Rechteck.',
  }
}

// ── 4. Säulendiagramm K2 ────────────────────────────────────────────────────
const BAR_DATASETS = [
  { title: 'Lieblingssport', bars: [{ label: 'Fußball', value: 8 }, { label: 'Schwimmen', value: 5 }, { label: 'Turnen', value: 4 }, { label: 'Tanzen', value: 6 }] },
  { title: 'Haustiere', bars: [{ label: 'Hund', value: 7 }, { label: 'Katze', value: 9 }, { label: 'Hase', value: 3 }, { label: 'Fisch', value: 5 }] },
  { title: 'Lieblingsobst', bars: [{ label: 'Apfel', value: 6 }, { label: 'Banane', value: 8 }, { label: 'Birne', value: 4 }, { label: 'Beere', value: 7 }] },
]

function buildDiagrammK2(prefix: string, level: MathTaskDemandLevel, index: number, seed: number): K2GeoDataStoryPlanItem {
  const base = { prefix, level, plannedDemandLevel: level, k2GeoDataStoryPlan: true as const, cardType: 'diagramm_k2' as const }
  const ds = pick(BAR_DATASETS, index, seed)
  const maxBar = ds.bars.reduce((a, b) => (b.value > a.value ? b : a))
  const minBar = ds.bars.reduce((a, b) => (b.value < a.value ? b : a))
  const total = ds.bars.reduce((s, b) => s + b.value, 0)

  if (level === 'AB_I') {
    return {
      ...base, variant: 'barRead', prompt: `Umfrage „${ds.title}“: Was wurde am häufigsten gewählt, und wie oft?`,
      bars: ds.bars, answerText: maxBar.label, answerText2: String(maxBar.value), space: 0,
      solution: `${maxBar.label} (${maxBar.value} Stimmen).`,
    }
  }
  if (level === 'AB_II') {
    const diff = maxBar.value - minBar.value
    return {
      ...base, variant: 'barDiffTotal',
      prompt: `Umfrage „${ds.title}“: Wie viele Kinder haben insgesamt abgestimmt? Wie groß ist der Unterschied zwischen größter und kleinster Säule?`,
      bars: ds.bars, totalSum: total, answerText: String(total), answerText2: String(diff), space: 0,
      solution: `Gesamt: ${total} Kinder; Unterschied: ${maxBar.value} − ${minBar.value} = ${diff}.`,
    }
  }
  return {
    ...base, variant: 'barClaim',
    prompt: `Behauptung zur Umfrage „${ds.title}“: „Es haben genau ${total + 3} Kinder mitgemacht.“ Stimmt das? Verbessere.`,
    bars: ds.bars, totalSum: total, answerText: String(total), space: 0,
    solution: `Falsch! Zusammen sind es ${ds.bars.map(b => b.value).join(' + ')} = ${total} Kinder.`,
  }
}

// ── 5. Tabelle K2 ───────────────────────────────────────────────────────────
function buildTabelleK2(prefix: string, level: MathTaskDemandLevel, index: number, seed: number): K2GeoDataStoryPlanItem {
  const base = { prefix, level, plannedDemandLevel: level, k2GeoDataStoryPlan: true as const, cardType: 'tabelle_k2' as const }
  const ds = pick(BAR_DATASETS, index, seed)
  const total = ds.bars.reduce((s, b) => s + b.value, 0)

  if (level === 'AB_I') {
    return {
      ...base, variant: 'tableRead', prompt: `Tabelle „${ds.title}“: Berechne die Gesamtzahl aller Stimmen.`,
      bars: ds.bars, totalSum: total, answerText: String(total), space: 0,
      solution: `${ds.bars.map(b => b.value).join(' + ')} = ${total}.`,
    }
  }
  if (level === 'AB_II') {
    const missIdx = 2
    return {
      ...base, variant: 'tableMissing',
      prompt: `In der Tabelle „${ds.title}“ fehlt ein Wert. Insgesamt sind es ${total} Kinder. Ergänze die fehlende Zahl.`,
      bars: ds.bars, missingRowIndex: missIdx, totalSum: total, answerText: String(ds.bars[missIdx].value), space: 0,
      solution: `${ds.bars[missIdx].label}: ${ds.bars[missIdx].value} (denn ${total} − ${total - ds.bars[missIdx].value} = ${ds.bars[missIdx].value}).`,
    }
  }
  const top2 = [...ds.bars].sort((a, b) => b.value - a.value).slice(0, 2)
  const sum2 = top2[0].value + top2[1].value
  return {
    ...base, variant: 'tableClaim',
    prompt: `Haben die beiden beliebtesten Gruppen (${top2[0].label} & ${top2[1].label}) zusammen mehr als die Hälfte aller ${total} Stimmen?`,
    bars: ds.bars, totalSum: total, answerText: sum2 > total / 2 ? 'Ja' : 'Nein', answerText2: String(sum2), space: 0,
    solution: `${sum2 > total / 2 ? 'Ja' : 'Nein'}: ${top2[0].value} + ${top2[1].value} = ${sum2} von ${total}.`,
  }
}

// ── 6. Kombinatorik K2 ──────────────────────────────────────────────────────
const COMBO_SCENARIOS = [
  { title: 'Eis-Becher', aLabel: 'Kugel', a: ['Vanille', 'Schoko'], bLabel: 'Topping', b: ['Streusel', 'Soße', 'Keks'] },
  { title: 'Sport-Outfit', aLabel: 'T-Shirt', a: ['Rot', 'Blau', 'Grün'], bLabel: 'Hose', b: ['Schwarz', 'Weiß'] },
  { title: 'Pausenbrot', aLabel: 'Brot', a: ['Brötchen', 'Toast'], bLabel: 'Belag', b: ['Käse', 'Gurke', 'Tomate', 'Ei'] },
]

function buildKombinatorikK2(prefix: string, level: MathTaskDemandLevel, index: number, seed: number): K2GeoDataStoryPlanItem {
  const base = { prefix, level, plannedDemandLevel: level, k2GeoDataStoryPlan: true as const, cardType: 'kombinatorik_k2' as const }
  const sc = pick(COMBO_SCENARIOS, index, seed)
  const total = sc.a.length * sc.b.length

  if (level === 'AB_I') {
    return {
      ...base, variant: 'comboBasic',
      prompt: `${sc.title}: Wähle 1 ${sc.aLabel} (${sc.a.join(', ')}) und 1 ${sc.bLabel} (${sc.b.join(', ')}). Wie viele Kombinationen gibt es?`,
      groupA: sc.a, groupB: sc.b, answerText: String(total), equationText: `${sc.a.length} · ${sc.b.length} = ${total}`, space: 0,
      solution: `${sc.a.length} · ${sc.b.length} = ${total} Kombinationen.`,
    }
  }
  if (level === 'AB_II') {
    return {
      ...base, variant: 'comboList',
      prompt: `Schreibe alle Kombinationen aus (${sc.a.join(', ')}) und (${sc.b.slice(0, 3).join(', ')}) geordnet auf.`,
      groupA: sc.a, groupB: sc.b.slice(0, 3), answerText: String(sc.a.length * 3), space: 0,
      solution: `${sc.a.length * 3} Paare: ${sc.a.flatMap(x => sc.b.slice(0, 3).map(y => `${x}–${y}`)).join(', ')}.`,
    }
  }
  const extra = sc.b.length
  return {
    ...base, variant: 'comboDelta',
    prompt: `Bei ${sc.a.length} ${sc.aLabel}-Sorten und ${sc.b.length} ${sc.bLabel}-Sorten gibt es ${total} Kombinationen. Wie viele neue Kombinationen kommen dazu, wenn 1 neue ${sc.aLabel}-Sorte dazukommt?`,
    answerText: String(extra), answerText2: String(total + extra), space: 0,
    solution: `${extra} neue Kombinationen (insgesamt ${total + extra}).`,
  }
}

// ── 7. Sachaufgaben im ZR 100 ───────────────────────────────────────────────
function buildSachaufgabenK2(prefix: string, level: MathTaskDemandLevel, index: number, seed: number): K2GeoDataStoryPlanItem {
  const base = { prefix, level, plannedDemandLevel: level, k2GeoDataStoryPlan: true as const, cardType: 'sachaufgaben_k2' as const }
  if (level === 'AB_I') {
    const stories = [
      { text: 'In der Kiste liegen 36 Äpfel. Der Bauer legt 28 Äpfel dazu. Wie viele Äpfel sind es jetzt?', eq: '36 + 28 = 64', ans: '64 Äpfel' },
      { text: 'Im Bus sitzen 42 Kinder. An der Haltestelle steigen 17 Kinder aus. Wie viele Kinder bleiben im Bus?', eq: '42 − 17 = 25', ans: '25 Kinder' },
      { text: 'Auf 6 Tischen stehen jeweils 4 Bücher. Wie viele Bücher sind das zusammen?', eq: '6 · 4 = 24', ans: '24 Bücher' },
      { text: 'Lisa sammelt 54 Kastanien und findet noch 29 dazu. Wie viele Kastanien hat sie insgesamt?', eq: '54 + 29 = 83', ans: '83 Kastanien' },
    ] as const
    const st = pick(stories, index, seed)
    return { ...base, variant: 'story100OneStep', prompt: st.text, equationText: st.eq, answerText: st.ans, space: 0, solution: `${st.eq} → Antwort: ${st.ans}.` }
  }
  if (level === 'AB_II') {
    const stories = [
      { text: 'Paul hat 50 €. Er kauft ein Buch für 14 € und ein Spiel für 19 €. Wie viel Geld bleibt ihm übrig?', eq: '50 − 14 − 19 = 17', ans: '17 €' },
      { text: 'Im Garten blühen 28 Blumen. Mia pflückt 9 Blumen, danach gehen 15 neue Blumen auf. Wie viele blühen jetzt?', eq: '28 − 9 + 15 = 34', ans: '34 Blumen' },
      { text: 'In 4 Packungen sind je 6 Bleistifte. 5 Bleistifte werden verschenkt. Wie viele Bleistifte bleiben übrig?', eq: '4 · 6 − 5 = 19', ans: '19 Bleistifte' },
    ] as const
    const st = pick(stories, index, seed)
    return { ...base, variant: 'story100TwoStep', prompt: st.text, equationText: st.eq, answerText: st.ans, space: 0, solution: `${st.eq} → Antwort: ${st.ans}.` }
  }
  const stories = [
    { text: 'Die 8-jährige Mia hat 24 Murmeln in 2 Beuteln. Ihr Bruder schenkt ihr 18 neue Murmeln. Welche Zahl brauchst du NICHT? Wie viele Murmeln hat Mia jetzt?', eq: '24 + 18 = 42', ans: '42 Murmeln (8 Jahre / 2 Beutel unwichtig)' },
    { text: 'Um 14 Uhr startet die Klasse 2b mit 23 Kindern zum Ausflug. 19 Kinder aus der 2a kommen mit. Welche Zahl brauchst du NICHT? Wie viele Kinder fahren mit?', eq: '23 + 19 = 42', ans: '42 Kinder (14 Uhr unwichtig)' },
  ] as const
  const st = pick(stories, index, seed)
  return { ...base, variant: 'story100ExtraInfo', prompt: st.text, equationText: st.eq, answerText: st.ans, space: 0, solution: `${st.eq} → ${st.ans}.` }
}

const META: Record<K2GeoDataStoryPlanType, { title: string; instruction: string }> = {
  geometrie_koerper: { title: 'Geometrische Körper (Ecken, Kanten, Flächen)', instruction: 'Untersuche die Körper genau und ordne ihre Eigenschaften zu.' },
  koerpernetze: { title: 'Würfelnetze erkennen & prüfen', instruction: 'Stelle dir das Falten im Kopf vor und prüfe jedes Netz genau.' },
  achsensymmetrie: { title: 'Achsensymmetrie & Spiegelachsen', instruction: 'Spiegle genau Kästchen für Kästchen an der Spiegelachse.' },
  diagramm_k2: { title: 'Säulendiagramme lesen & auswerten', instruction: 'Lies die Werte aus den Säulen genau ab und vergleiche sie.' },
  tabelle_k2: { title: 'Häufigkeitstabellen auswerten', instruction: 'Nutze die Tabelle zum Addieren, Ergänzen und Vergleichen.' },
  kombinatorik_k2: { title: 'Kombinatorik (Alle Möglichkeiten finden)', instruction: 'Finde alle Kombinationen systematisch, ohne eine zu vergessen.' },
  sachaufgaben_k2: { title: 'Rechengeschichten & Sachaufgaben im ZR 100', instruction: 'Lies genau, schreibe die Rechnung auf und formuliere die Antwort.' },
}

export function generateK2GeoDataStoryPlan(
  type: K2GeoDataStoryPlanType,
  levels: MathTaskDemandLevel[]
): GeneratedTask {
  const safeLevels: MathTaskDemandLevel[] = levels.length ? levels.slice(0, 24) : ['AB_I']
  const seed = randInt(11)

  const items: K2GeoDataStoryPlanItem[] = safeLevels.map((level, index) => {
    const prefix = `${String.fromCharCode(97 + index)})`
    switch (type) {
      case 'geometrie_koerper': return buildKoerper(prefix, level, index, seed)
      case 'koerpernetze': return buildNetze(prefix, level, index, seed)
      case 'achsensymmetrie': return buildSymmetrie(prefix, level, index, seed)
      case 'diagramm_k2': return buildDiagrammK2(prefix, level, index, seed)
      case 'tabelle_k2': return buildTabelleK2(prefix, level, index, seed)
      case 'kombinatorik_k2': return buildKombinatorikK2(prefix, level, index, seed)
      case 'sachaufgaben_k2': return buildSachaufgabenK2(prefix, level, index, seed)
    }
  })

  return {
    id: 1,
    type,
    title: META[type].title,
    instruction: META[type].instruction,
    items,
    solutionItems: items.map(item => `${item.prefix} ${item.solution}`),
  }
}
