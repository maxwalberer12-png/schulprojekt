import { mathSeed, mathPick } from './mathSeed'
import type { MathTaskDemandLevel } from '@/lib/mathTaskDemandPlan'
import type { GeneratedTask } from '@/types/tools'

export type K3BatchDType =
  | 'wuerfelnetze'
  | 'wuerfelgebaeude_bauplan'
  | 'achsensymmetrie_k3'
  | 'rechte_winkel_parallelen'
  | 'balkendiagramm_k3'
  | 'wahrscheinlichkeit_k3'
  | 'kombinatorik_baumdiagramm'
  | 'sachaufgaben_k3'

export const K3_BATCH_D_TYPES: readonly K3BatchDType[] = [
  'wuerfelnetze',
  'wuerfelgebaeude_bauplan',
  'achsensymmetrie_k3',
  'rechte_winkel_parallelen',
  'balkendiagramm_k3',
  'wahrscheinlichkeit_k3',
  'kombinatorik_baumdiagramm',
  'sachaufgaben_k3',
] as const

export function isK3BatchDType(type: string): type is K3BatchDType {
  return (K3_BATCH_D_TYPES as readonly string[]).includes(type)
}

export interface K3BatchDItem {
  k3BatchDPlan: true
  prefix: string
  plannedDemandLevel: MathTaskDemandLevel
  kind: K3BatchDType
  variant: string
  prompt: string
  /** Cube net cells [row, col] in 4x4 grid */
  cubeNet?: {
    cells: [number, number][]
    valid: boolean
    baseCell?: [number, number]
    oppositeCell?: [number, number]
    reason: string
  }
  /** 3x3 building plan heights (0 = empty) */
  bauplan?: {
    grid: (number | null)[][]
    solutionGrid: number[][]
    totalCubes: number
    targetCuboid?: { rows: number; cols: number; height: number; missing: number }
  }
  /** Symmetry grid 8x6 with vertical axis at x=4 */
  symmetry?: {
    leftPoints: [number, number][]
    rightPoints: [number, number][]
    gridW: number
    gridH: number
  }
  /** Right angles & parallel lines SVG */
  angles?: {
    shape: 'rect' | 'tri_right' | 'trap' | 'parallel_pair' | 'perp_pair' | 'skew_pair'
    rightAngleCount?: number
    relation?: 'parallel' | 'senkrecht' | 'weder noch'
  }
  /** Bar chart */
  barChart?: {
    title: string
    unit: string
    maxY: number
    stepY: number
    bars: { label: string; value: number }[]
  }
  /** Probability marble bag */
  marbles?: {
    dark: number
    light: number
    striped: number
    eventText: string
    category: 'sicher' | 'möglich' | 'unmöglich' | 'wahrscheinlicher'
  }
  /** Combinatorics tree */
  tree?: {
    groupA: string[]
    groupB: string[]
    total: number
  }
  /** Word problem */
  story?: {
    text: string
    question: string
    calc: string
    answer: string
  }
  statement?: string
  solution: string
}

const VALID_NETS: { cells: [number, number][]; base: [number, number]; opp: [number, number] }[] = [
  // Classic cross (1-4-1)
  { cells: [[0, 1], [1, 0], [1, 1], [1, 2], [1, 3], [2, 1]], base: [1, 1], opp: [1, 3] },
  // T-net (1-4-1 shifted)
  { cells: [[0, 0], [1, 0], [1, 1], [1, 2], [1, 3], [2, 2]], base: [1, 1], opp: [1, 3] },
  // Z-net (1-4-1)
  { cells: [[0, 0], [1, 0], [1, 1], [1, 2], [1, 3], [2, 3]], base: [1, 0], opp: [1, 2] },
  // 2-3-1 stair net
  { cells: [[0, 0], [0, 1], [1, 1], [1, 2], [1, 3], [2, 2]], base: [1, 1], opp: [1, 3] },
]

const INVALID_NETS: { cells: [number, number][]; reason: string }[] = [
  // Both flaps on top
  { cells: [[0, 1], [0, 2], [1, 0], [1, 1], [1, 2], [1, 3]], reason: 'Beide Deckelflächen liegen auf derselben Seite (oben) – unten bleibt der Würfel offen.' },
  // 2x2 block + tail
  { cells: [[0, 0], [0, 1], [1, 0], [1, 1], [1, 2], [2, 2]], reason: 'Vier Quadrate bilden ein 2×2-Paket, das beim Falten aufeinanderklappt.' },
  // 5 in a row
  { cells: [[0, 1], [1, 0], [1, 1], [1, 2], [1, 3], [1, 4]], reason: 'Fünf Quadrate in einer Reihe überlappen sich beim Falten.' },
]

export function buildK3BatchDItem(
  type: K3BatchDType,
  level: MathTaskDemandLevel,
  index: number,
  seedOffset = 0
): K3BatchDItem {
  const core = buildK3BatchDItemCore(type, level, index, seedOffset)
  return { ...core, prefix: `${String.fromCharCode(97 + (index % 26))})` }
}

function buildK3BatchDItemCore(
  type: K3BatchDType,
  level: MathTaskDemandLevel,
  index: number,
  seedOffset = 0
): Omit<K3BatchDItem, 'prefix'> {
  const rng = mathSeed(`k3d|${type}|${level}|${index}|${seedOffset}`)
  const int = (min: number, max: number) => min + Math.floor(rng() * (max - min + 1))

  switch (type) {
    case 'wuerfelnetze': {
      if (level === 'AB_I') {
        const isValid = index % 2 === 0
        if (isValid) {
          const net = VALID_NETS[index % VALID_NETS.length]
          return {
            k3BatchDPlan: true,
            plannedDemandLevel: level,
            kind: type,
            variant: 'net_check_yes',
            prompt: 'Ist das ein gültiges Würfelnetz? Kreuze an:  [ ] Ja   [ ] Nein',
            cubeNet: { cells: net.cells, valid: true, reason: 'Ja, lässt sich lückenlos zum Würfel falten.' },
            solution: 'Ja (gültiges Würfelnetz)',
          }
        }
        const bad = INVALID_NETS[index % INVALID_NETS.length]
        return {
          k3BatchDPlan: true,
          plannedDemandLevel: level,
          kind: type,
          variant: 'net_check_no',
          prompt: 'Ist das ein gültiges Würfelnetz? Kreuze an:  [ ] Ja   [ ] Nein',
          cubeNet: { cells: bad.cells, valid: false, reason: bad.reason },
          solution: `Nein (${bad.reason})`,
        }
      }
      if (level === 'AB_II') {
        const net = VALID_NETS[index % VALID_NETS.length]
        return {
          k3BatchDPlan: true,
          plannedDemandLevel: level,
          kind: type,
          variant: 'net_opposite',
          prompt: 'Falte im Kopf: Markiere mit einem D die Deckfläche gegenüber der Grundfläche G.',
          cubeNet: {
            cells: net.cells,
            valid: true,
            baseCell: net.base,
            oppositeCell: net.opp,
            reason: 'Die Deckfläche liegt beim 4er-Streifen genau zwei Felder weiter.',
          },
          solution: `Gegenüber von G (${net.base[0] + 1}/${net.base[1] + 1}) liegt D (${net.opp[0] + 1}/${net.opp[1] + 1}).`,
        }
      }
      const bad = INVALID_NETS[index % INVALID_NETS.length]
      return {
        k3BatchDPlan: true,
        plannedDemandLevel: level,
        kind: type,
        variant: 'net_explain_error',
        prompt: 'Dieses Netz aus 6 Quadraten ergibt KEINEN Würfel. Erkläre genau, warum es nicht klappt.',
        cubeNet: { cells: bad.cells, valid: false, reason: bad.reason },
        statement: `Begründung: ______________________________________________________`,
        solution: bad.reason,
      }
    }

    case 'wuerfelgebaeude_bauplan': {
      const g = [
        [int(1, 3), int(1, 2), int(0, 2)],
        [int(2, 3), int(1, 3), int(1, 2)],
        [int(0, 2), int(1, 2), int(0, 1)],
      ]
      const total = g.flat().reduce((a, b) => a + b, 0)
      if (level === 'AB_I') {
        return {
          k3BatchDPlan: true,
          plannedDemandLevel: level,
          kind: type,
          variant: 'bauplan_count',
          prompt: 'Wie viele Würfel wurden laut Bauplan verbaut?',
          bauplan: { grid: g, solutionGrid: g, totalCubes: total },
          statement: `Anzahl Würfel: _______`,
          solution: `${total} Würfel`,
        }
      }
      if (level === 'AB_II') {
        const blankGrid = g.map((row, r) => row.map((v, c) => (r === 1 && c === 1 ? null : v)))
        return {
          k3BatchDPlan: true,
          plannedDemandLevel: level,
          kind: type,
          variant: 'bauplan_missing_cell',
          prompt: `Das Gebäude besteht aus genau ${total} Würfeln. Welche Zahl fehlt im mittleren Feld?`,
          bauplan: { grid: blankGrid, solutionGrid: g, totalCubes: total },
          statement: `Fehlende Zahl in der Mitte: _______`,
          solution: `${g[1][1]} (Summe ohne Mitte: ${total - g[1][1]} → ${total} − ${total - g[1][1]} = ${g[1][1]})`,
        }
      }
      const fullCuboid = 3 * 3 * 3
      const missing = fullCuboid - total
      return {
        k3BatchDPlan: true,
        plannedDemandLevel: level,
        kind: type,
        variant: 'bauplan_fill_cuboid',
        prompt: `Ergänze das Gebäude aus dem Bauplan zu einem vollen 3×3×3-Würfel (27 Würfel). Wie viele Würfel fehlen noch?`,
        bauplan: { grid: g, solutionGrid: g, totalCubes: total, targetCuboid: { rows: 3, cols: 3, height: 3, missing } },
        statement: `Aktuell: _____ Würfel   ·   Es fehlen bis 27: _____ Würfel`,
        solution: `Aktuell ${total} Würfel → 27 − ${total} = ${missing} Würfel fehlen.`,
      }
    }

    case 'achsensymmetrie_k3': {
      const shapes: [number, number][][] = [
        [[4, 1], [2, 1], [2, 3], [1, 3], [1, 5], [4, 5]],
        [[4, 1], [1, 2], [2, 4], [1, 5], [4, 5]],
        [[4, 1], [3, 1], [2, 2], [2, 4], [3, 5], [4, 5]],
      ]
      const leftPts = shapes[index % shapes.length]
      const rightPts: [number, number][] = leftPts.map(([x, y]) => [8 - x, y])
      if (level === 'AB_I') {
        return {
          k3BatchDPlan: true,
          plannedDemandLevel: level,
          kind: type,
          variant: 'sym_mirror_basic',
          prompt: 'Spiegle die Figur genau an der gestrichelten Spiegelachse.',
          symmetry: { leftPoints: leftPts, rightPoints: rightPts, gridW: 8, gridH: 6 },
          solution: 'Spiegelbild mit gleichem Kästchenabstand rechts der Achse.',
        }
      }
      if (level === 'AB_II') {
        const diagPts: [number, number][] = [[4, 1], [2, 2], [3, 3], [1, 4], [3, 5], [4, 5]]
        const diagRight: [number, number][] = diagPts.map(([x, y]) => [8 - x, y])
        return {
          k3BatchDPlan: true,
          plannedDemandLevel: level,
          kind: type,
          variant: 'sym_mirror_diag',
          prompt: 'Spiegle die Figur mit schrägen Kanten exakt am Gitternetz.',
          symmetry: { leftPoints: diagPts, rightPoints: diagRight, gridW: 8, gridH: 6 },
          solution: 'Alle Eckpunkte liegen genau im gleichen Abstand zur Spiegelachse.',
        }
      }
      return {
        k3BatchDPlan: true,
        plannedDemandLevel: level,
        kind: type,
        variant: 'sym_explain',
        prompt: 'Spiegle die Figur und prüfe: Ein Punkt liegt 3 Kästchen links der Achse. Wie weit sind Punkt und Spiegelpunkt voneinander entfernt?',
        symmetry: { leftPoints: leftPts, rightPoints: rightPts, gridW: 8, gridH: 6 },
        statement: `Abstand zueinander: ______ Kästchen   ·   Warum? ____________________________`,
        solution: '6 Kästchen (3 Kästchen bis zur Achse + 3 Kästchen auf der anderen Seite).',
      }
    }

    case 'rechte_winkel_parallelen': {
      if (level === 'AB_I') {
        const modes = [
          { shape: 'rect' as const, count: 4, label: 'Rechteck' },
          { shape: 'tri_right' as const, count: 1, label: 'rechtwinkliges Dreieck' },
          { shape: 'trap' as const, count: 2, label: 'rechtwinkliges Trapez' },
        ]
        const m = modes[index % modes.length]
        return {
          k3BatchDPlan: true,
          plannedDemandLevel: level,
          kind: type,
          variant: 'count_right_angles',
          prompt: 'Prüfe mit dem Geodreieck: Markiere alle rechten Winkel und zähle sie.',
          angles: { shape: m.shape, rightAngleCount: m.count },
          statement: `Anzahl rechter Winkel: ______`,
          solution: `${m.count} rechte Winkel (${m.label})`,
        }
      }
      if (level === 'AB_II') {
        const rels = [
          { shape: 'parallel_pair' as const, relation: 'parallel' as const },
          { shape: 'perp_pair' as const, relation: 'senkrecht' as const },
          { shape: 'skew_pair' as const, relation: 'weder noch' as const },
        ]
        const r = rels[index % rels.length]
        return {
          k3BatchDPlan: true,
          plannedDemandLevel: level,
          kind: type,
          variant: 'classify_lines',
          prompt: 'Wie liegen die beiden Geraden zueinander? (parallel / senkrecht / weder noch)',
          angles: { shape: r.shape, relation: r.relation },
          statement: `Antwort: ____________________`,
          solution: r.relation,
        }
      }
      return {
        k3BatchDPlan: true,
        plannedDemandLevel: level,
        kind: type,
        variant: 'geo_reason_rect',
        prompt: 'Prüfe die Aussage: „Jedes Rechteck hat genau 4 rechte Winkel und 2 Paare paralleler Seiten.“ Stimmt das? Begründe kurz.',
        angles: { shape: 'rect', rightAngleCount: 4 },
        statement: `Stimmt? [ ] Ja  [ ] Nein   ·   Begründung: ________________________________`,
        solution: 'Ja! Gegenüberliegende Seiten sind parallel, benachbarte Seiten stehen senkrecht (4 rechte Winkel).',
      }
    }

    case 'balkendiagramm_k3': {
      const datasets = [
        {
          title: 'Lieblingssport in Klasse 3',
          unit: 'Kinder',
          maxY: 20,
          stepY: 5,
          bars: [
            { label: 'Fußball', value: 16 },
            { label: 'Turnen', value: 10 },
            { label: 'Schwimm.', value: 14 },
            { label: 'Tanzen', value: 8 },
          ],
        },
        {
          title: 'Ausgeliehene Bücher pro Woche',
          unit: 'Bücher',
          maxY: 40,
          stepY: 10,
          bars: [
            { label: 'Mo', value: 25 },
            { label: 'Di', value: 15 },
            { label: 'Mi', value: 35 },
            { label: 'Do', value: 20 },
          ],
        },
      ]
      const ds = datasets[index % datasets.length]
      const sorted = [...ds.bars].sort((a, b) => b.value - a.value)
      const total = ds.bars.reduce((s, b) => s + b.value, 0)
      if (level === 'AB_I') {
        return {
          k3BatchDPlan: true,
          plannedDemandLevel: level,
          kind: type,
          variant: 'bar_read',
          prompt: `Lies aus dem Säulendiagramm ab: Welche Säule ist am höchsten und wie groß ist der Wert?`,
          barChart: ds,
          statement: `Höchste Säule: ______________   ·   Wert: _______ ${ds.unit}`,
          solution: `${sorted[0].label} mit ${sorted[0].value} ${ds.unit}`,
        }
      }
      if (level === 'AB_II') {
        const diff = sorted[0].value - sorted[sorted.length - 1].value
        return {
          k3BatchDPlan: true,
          plannedDemandLevel: level,
          kind: type,
          variant: 'bar_calc',
          prompt: `Berechne die Gesamtzahl aller ${ds.unit} und den Unterschied zwischen höchstem und niedrigstem Wert.`,
          barChart: ds,
          statement: `Gesamt: ______ ${ds.unit}   ·   Unterschied: ______ ${ds.unit}`,
          solution: `Gesamt: ${total} ${ds.unit}; Unterschied: ${sorted[0].value} − ${sorted[sorted.length - 1].value} = ${diff} ${ds.unit}`,
        }
      }
      const wrongClaim = Math.round(total / 2) + 12
      return {
        k3BatchDPlan: true,
        plannedDemandLevel: level,
        kind: type,
        variant: 'bar_critique',
        prompt: `Aussage prüfen: „Die beiden größten Säulen zusammen sind größer als ${wrongClaim}.“ Stimmt das? Begründe mit Rechnung.`,
        barChart: ds,
        statement: `Rechnung: ______________________   ·   Antwort: ________________________`,
        solution: `${sorted[0].value} + ${sorted[1].value} = ${sorted[0].value + sorted[1].value} → ${sorted[0].value + sorted[1].value > wrongClaim ? 'Ja, stimmt' : 'Nein, stimmt nicht'}.`,
      }
    }

    case 'wahrscheinlichkeit_k3': {
      if (level === 'AB_I') {
        const cases = [
          { dark: 6, light: 0, striped: 0, ev: 'eine dunkle Kugel ziehen', cat: 'sicher' as const },
          { dark: 4, light: 3, striped: 0, ev: 'eine weiße Kugel ziehen', cat: 'möglich' as const },
          { dark: 5, light: 3, striped: 0, ev: 'eine gestreifte Kugel ziehen', cat: 'unmöglich' as const },
        ]
        const c = cases[index % cases.length]
        return {
          k3BatchDPlan: true,
          plannedDemandLevel: level,
          kind: type,
          variant: 'prob_classify',
          prompt: `Du ziehst blind eine Kugel. Ereignis: „${c.ev}“. Kreuze an: sicher / möglich / unmöglich.`,
          marbles: { dark: c.dark, light: c.light, striped: c.striped, eventText: c.ev, category: c.cat },
          statement: `Antwort: ____________________`,
          solution: `${c.cat}`,
        }
      }
      if (level === 'AB_II') {
        const dark = int(5, 7)
        const light = int(1, 3)
        return {
          k3BatchDPlan: true,
          plannedDemandLevel: level,
          kind: type,
          variant: 'prob_compare',
          prompt: `Im Säckchen sind ${dark} dunkle und ${light} helle Kugeln. Welche Farbe ziehst du wahrscheinlicher? Begründe kurz.`,
          marbles: { dark, light, striped: 0, eventText: 'dunkel vs. hell', category: 'wahrscheinlicher' },
          statement: `Wahrscheinlicher: ____________   ·   Grund: ____________________________`,
          solution: `Dunkel ist wahrscheinlicher, weil mehr dunkle (${dark}) als helle (${light}) Kugeln im Säckchen sind.`,
        }
      }
      return {
        k3BatchDPlan: true,
        plannedDemandLevel: level,
        kind: type,
        variant: 'prob_design',
        prompt: 'Fülle ein Säckchen mit genau 8 Kugeln (dunkel und hell), sodass „dunkel“ möglich, aber unwahrscheinlicher als „hell“ ist. Gib eine passende Verteilung an.',
        marbles: { dark: 2, light: 6, striped: 0, eventText: 'eigene Verteilung', category: 'möglich' },
        statement: `Dunkle Kugeln: _____   ·   Helle Kugeln: _____`,
        solution: 'Jede Verteilung mit 1, 2 oder 3 dunklen und 7, 6 oder 5 hellen Kugeln (z. B. 2 dunkel, 6 hell).',
      }
    }

    case 'kombinatorik_baumdiagramm': {
      if (level === 'AB_I') {
        const a = ['Rot', 'Blau', 'Grün']
        const b = ['Mütze', 'Schal']
        return {
          k3BatchDPlan: true,
          plannedDemandLevel: level,
          kind: type,
          variant: 'tree_3x2',
          prompt: 'Wie viele verschiedene Kombinationen aus Farbe und Kleidungsstück gibt es?',
          tree: { groupA: a, groupB: b, total: a.length * b.length },
          statement: `Malaufgabe: _____ · _____ = _____ Möglichkeiten`,
          solution: `3 · 2 = 6 Möglichkeiten`,
        }
      }
      if (level === 'AB_II') {
        const a = ['Vanille', 'Schoko', 'Erdbeere']
        const b = ['Streusel', 'Soße', 'Sahne', 'Waffel']
        return {
          k3BatchDPlan: true,
          plannedDemandLevel: level,
          kind: type,
          variant: 'tree_3x4',
          prompt: 'Eisdiele: 3 Eissorten und 4 Toppings. Wie viele verschiedene Eisbecher (1 Sorte + 1 Topping) sind möglich?',
          tree: { groupA: a, groupB: b, total: a.length * b.length },
          statement: `Rechnung: _____ · _____ = _____ Möglichkeiten`,
          solution: `3 · 4 = 12 Möglichkeiten`,
        }
      }
      const mains = mathPick(rng, [3, 4, 5])
      const desserts = mathPick(rng, [4, 5, 6])
      const total = mains * desserts
      return {
        k3BatchDPlan: true,
        plannedDemandLevel: level,
        kind: type,
        variant: 'tree_reverse',
        prompt: `In der Schulkantine gibt es genau ${total} verschiedene Menüs aus 1 Hauptgericht und 1 Nachtisch. Es stehen ${mains} Hauptgerichte zur Wahl. Wie viele Nachtische gibt es?`,
        statement: `Rechnung: _____________________   ·   Nachtische: _______`,
        solution: `${total} : ${mains} = ${desserts} Nachtische`,
      }
    }

    case 'sachaufgaben_k3': {
      if (level === 'AB_I') {
        const a = int(185, 465)
        const b = int(125, 345)
        return {
          k3BatchDPlan: true,
          plannedDemandLevel: level,
          kind: type,
          variant: 'story_k3_one_step',
          prompt: 'Löse die Sachaufgabe mit Rechnung und Antwortsatz.',
          story: {
            text: `In der Schulbücherei stehen ${a} Sachbücher und ${b} Geschichtenbücher.`,
            question: 'Wie viele Bücher stehen insgesamt in der Bücherei?',
            calc: `${a} + ${b} = ${a + b}`,
            answer: `Insgesamt stehen ${a + b} Bücher in der Bücherei.`,
          },
          solution: `${a} + ${b} = ${a + b} Bücher`,
        }
      }
      if (level === 'AB_II') {
        const classes = int(3, 5)
        const perClass = int(22, 26)
        const teachers = 6
        const total = classes * perClass + teachers
        return {
          k3BatchDPlan: true,
          plannedDemandLevel: level,
          kind: type,
          variant: 'story_k3_two_step',
          prompt: 'Zweischrittige Sachaufgabe: Schreibe Frage, Rechnung und Antwort.',
          story: {
            text: `Beim Ausflug fahren ${classes} dritte Klassen mit jeweils ${perClass} Kindern und ${teachers} Begleitpersonen im Reisebus mit.`,
            question: 'Wie viele Personen fahren insgesamt mit?',
            calc: `${classes} · ${perClass} = ${classes * perClass}; ${classes * perClass} + ${teachers} = ${total}`,
            answer: `Insgesamt fahren ${total} Personen mit.`,
          },
          solution: `${classes} · ${perClass} + ${teachers} = ${total} Personen`,
        }
      }
      const budget = 500
      const cost1 = 185
      const cost2 = 240
      const kids = 24
      const rest = budget - cost1 - cost2
      return {
        k3BatchDPlan: true,
        plannedDemandLevel: level,
        kind: type,
        variant: 'story_k3_distractor',
        prompt: 'Achtung überflüssige Angabe! Streiche die unwichtige Zahl durch und löse die Aufgabe.',
        story: {
          text: `Die Klasse 3a (${kids} Kinder) hat ${budget} € in der Klassenkasse. Für den Ausflug bezahlt sie ${cost1} € für den Bus und ${cost2} € für den Eintritt.`,
          question: 'Wie viel Euro bleiben in der Klassenkasse übrig?',
          calc: `${cost1} + ${cost2} = ${cost1 + cost2}; ${budget} − ${cost1 + cost2} = ${rest}`,
          answer: `Es bleiben ${rest} € übrig (Angabe „${kids} Kinder“ wird nicht gebraucht).`,
        },
        solution: `${budget} − (${cost1} + ${cost2}) = ${rest} € (überflüssig: ${kids} Kinder)`,
      }
    }
  }
}

const K3_BATCH_D_META: Record<K3BatchDType, { title: string; instruction: string }> = {
  wuerfelnetze: { title: 'Würfelnetze erkennen', instruction: 'Prüfe, welche Netze sich zu einem Würfel falten lassen und finde Gegenüberflächen.' },
  wuerfelgebaeude_bauplan: { title: 'Würfelgebäude & Baupläne (Wie viele Würfel?)', instruction: 'Lies die Baupläne genau ab und bestimme die Anzahl der Würfel.' },
  achsensymmetrie_k3: { title: 'Achsensymmetrie (am Gitternetz)', instruction: 'Spiegle die Figuren sauber Kästchen für Kästchen an der Spiegelachse.' },
  rechte_winkel_parallelen: { title: 'Rechte Winkel & Parallele Linien', instruction: 'Untersuche Figuren und Geraden auf rechte Winkel und Parallelität.' },
  balkendiagramm_k3: { title: 'Säulendiagramme auswerten (Klasse 3)', instruction: 'Lies die Werte am Säulendiagramm ab und beantworte die Fragen.' },
  wahrscheinlichkeit_k3: { title: 'Wahrscheinlichkeit (sicher, möglich, unmöglich)', instruction: 'Beurteile die Zufallsexperimente mit sicher, möglich, unmöglich oder wahrscheinlicher.' },
  kombinatorik_baumdiagramm: { title: 'Kombinatorik (Baumdiagramm / Möglichkeiten)', instruction: 'Finde systematisch alle möglichen Kombinationen.' },
  sachaufgaben_k3: { title: 'Text-/Sachaufgaben (ZR 1.000)', instruction: 'Lies genau, notiere die Rechnung und schreibe einen vollständigen Antwortsatz.' },
}

export function buildK3BatchDPlan(
  type: K3BatchDType,
  levels: MathTaskDemandLevel[],
  seedOffset = 0
): K3BatchDItem[] {
  return levels.map((level, index) => buildK3BatchDItem(type, level, index, seedOffset))
}

export function generateK3BatchDPlan(
  type: K3BatchDType,
  levels: MathTaskDemandLevel[],
  seedOffset?: number
): GeneratedTask {
  const safeLevels: MathTaskDemandLevel[] = levels.length ? levels.slice(0, 24) : ['AB_I']
  const seed = seedOffset ?? Math.floor(Math.random() * 17)
  const items = buildK3BatchDPlan(type, safeLevels, seed)
  return {
    id: 1,
    type,
    title: K3_BATCH_D_META[type].title,
    instruction: K3_BATCH_D_META[type].instruction,
    items,
    solutionItems: items.map(item => `${item.prefix} ${item.solution}`),
  }
}
