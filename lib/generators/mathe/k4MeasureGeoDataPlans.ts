import { mathSeed, mathPick } from './mathSeed'
import type { MathTaskDemandLevel } from '@/lib/mathTaskDemandPlan'
import type { GeneratedTask } from '@/types/tools'
import { fmtDE } from './k4ArithmeticPlans'

export type K4BatchBType =
  | 'flaecheninhalt_einzeln'
  | 'umfang_einzeln'
  | 'geometrie_koerper'
  | 'laengen_komma_k4'
  | 'laengen_umrechnen_k4'
  | 'rechnen_laengen_k4'
  | 'gewichte_umrechnen_k4'
  | 'bruchteile_groessen_k4'
  | 'rechnen_gewichte_k4'
  | 'gewichte_hohlmasse'
  | 'tabellen'
  | 'sachaufgaben_k4'

export const K4_BATCH_B_TYPES: readonly K4BatchBType[] = [
  'flaecheninhalt_einzeln',
  'umfang_einzeln',
  'geometrie_koerper',
  'laengen_komma_k4',
  'laengen_umrechnen_k4',
  'rechnen_laengen_k4',
  'gewichte_umrechnen_k4',
  'bruchteile_groessen_k4',
  'rechnen_gewichte_k4',
  'gewichte_hohlmasse',
  'tabellen',
  'sachaufgaben_k4',
] as const

export const K4_BATCH_B_DEDICATED_TYPES = [
  'flaecheninhalt_einzeln',
  'umfang_einzeln',
  'laengen_komma_k4',
  'laengen_umrechnen_k4',
  'rechnen_laengen_k4',
  'gewichte_umrechnen_k4',
  'bruchteile_groessen_k4',
  'rechnen_gewichte_k4',
  'gewichte_hohlmasse',
  'tabellen',
  'sachaufgaben_k4',
] as const

export function isK4BatchBType(type: string): type is K4BatchBType {
  return (K4_BATCH_B_TYPES as readonly string[]).includes(type)
}

export function isK4BatchBDedicatedType(type: string): type is (typeof K4_BATCH_B_DEDICATED_TYPES)[number] {
  return (K4_BATCH_B_DEDICATED_TYPES as readonly string[]).includes(type)
}

export interface K4BatchBItem {
  k4BatchBPlan: true
  prefix: string
  plannedDemandLevel: MathTaskDemandLevel
  kind: K4BatchBType
  variant: string
  prompt: string
  /** Rectangle/Square SVG for area & perimeter */
  rectSvg?: {
    a: number
    b: number
    unit: 'cm' | 'm'
    hideB?: boolean
    area: number
    perimeter: number
  }
  /** Compact conversion / fraction / equation */
  equation?: { left: string; answer: string }
  /** Body properties card */
  bodyCard?: {
    name: string
    vertices: number
    edges: number
    faces: number
    ask: 'stats' | 'guess'
  }
  /** Data table */
  table?: {
    title: string
    headers: string[]
    rows: string[][]
  }
  /** Complex multi-step word problem */
  story?: {
    text: string
    question: string
    calc: string
    answer: string
  }
  statement?: string
  solution: string
}

export function buildK4BatchBItem(
  type: K4BatchBType,
  level: MathTaskDemandLevel,
  index: number,
  seedOffset = 0
): K4BatchBItem {
  const core = buildK4BatchBItemCore(type, level, index, seedOffset)
  return { ...core, prefix: `${String.fromCharCode(97 + (index % 26))})` }
}

function buildK4BatchBItemCore(
  type: K4BatchBType,
  level: MathTaskDemandLevel,
  index: number,
  seedOffset = 0
): Omit<K4BatchBItem, 'prefix'> {
  const rng = mathSeed(`k4b|${type}|${level}|${index}|${seedOffset}`)
  const int = (min: number, max: number) => min + Math.floor(rng() * (max - min + 1))

  switch (type) {
    case 'flaecheninhalt_einzeln': {
      const a = int(4, 12)
      const b = level === 'AB_I' && index % 3 === 0 ? a : int(3, 9)
      const area = a * b
      const perim = 2 * (a + b)
      if (level === 'AB_I') {
        return {
          k4BatchBPlan: true,
          plannedDemandLevel: level,
          kind: type,
          variant: 'area_basic',
          prompt: `Berechne den Flächeninhalt A (${a === b ? 'Quadrat' : 'Rechteck'}).`,
          rectSvg: { a, b, unit: 'cm', area, perimeter: perim },
          equation: { left: 'A =', answer: `${area} cm²` },
          solution: `A = ${a} cm · ${b} cm = ${area} cm²`,
        }
      }
      if (level === 'AB_II') {
        return {
          k4BatchBPlan: true,
          plannedDemandLevel: level,
          kind: type,
          variant: 'area_missing_side',
          prompt: `Der Flächeninhalt beträgt A = ${area} cm². Wie lang ist die fehlende Seite b?`,
          rectSvg: { a, b, unit: 'cm', hideB: true, area, perimeter: perim },
          equation: { left: 'b =', answer: `${b} cm` },
          solution: `b = ${area} : ${a} = ${b} cm`,
        }
      }
      return {
        k4BatchBPlan: true,
        plannedDemandLevel: level,
        kind: type,
        variant: 'area_compare_perimeter',
        prompt: 'Zwei Rechtecke haben beide den Umfang U = 20 cm: Rechteck 1 ist 8 cm × 2 cm, Rechteck 2 ist 6 cm × 4 cm. Haben sie denselben Flächeninhalt? Begründe mit Rechnung.',
        statement: `A₁ = ______ cm²   ·   A₂ = ______ cm²   ·   Antwort: _____________________`,
        solution: 'Nein! A₁ = 16 cm², A₂ = 24 cm². Gleicher Umfang bedeutet nicht gleicher Flächeninhalt.',
      }
    }

    case 'umfang_einzeln': {
      const a = int(5, 14)
      const b = int(3, 9)
      const perim = 2 * (a + b)
      const area = a * b
      if (level === 'AB_I') {
        return {
          k4BatchBPlan: true,
          plannedDemandLevel: level,
          kind: type,
          variant: 'perim_basic',
          prompt: 'Berechne den Umfang U.',
          rectSvg: { a, b, unit: 'cm', area, perimeter: perim },
          equation: { left: 'U =', answer: `${perim} cm` },
          solution: `U = 2 · (${a} cm + ${b} cm) = ${perim} cm`,
        }
      }
      if (level === 'AB_II') {
        return {
          k4BatchBPlan: true,
          plannedDemandLevel: level,
          kind: type,
          variant: 'perim_missing_side',
          prompt: `Der Umfang beträgt U = ${perim} m. Wie lang ist die Seite b?`,
          rectSvg: { a, b, unit: 'm', hideB: true, area, perimeter: perim },
          equation: { left: 'b =', answer: `${b} m` },
          solution: `Halber Umfang = ${perim / 2} m → b = ${perim / 2} − ${a} = ${b} m`,
        }
      }
      const gate = 2
      return {
        k4BatchBPlan: true,
        plannedDemandLevel: level,
        kind: type,
        variant: 'perim_fence_gate',
        prompt: `Ein rechteckiger Schulgarten (${a} m × ${b} m) bekommt einen Zaun. Für das Gartentor bleiben ${gate} m offen. Wie viele Meter Zaun werden gebraucht?`,
        rectSvg: { a, b, unit: 'm', area, perimeter: perim },
        statement: `Rechnung: __________________________   ·   Zaun: _______ m`,
        solution: `U = ${perim} m → ${perim} m − ${gate} m = ${perim - gate} m Zaun`,
      }
    }

    case 'geometrie_koerper': {
      const bodies = [
        { name: 'Würfel', vertices: 8, edges: 12, faces: 6 },
        { name: 'Quader', vertices: 8, edges: 12, faces: 6 },
        { name: 'Quadratische Pyramide', vertices: 5, edges: 8, faces: 5 },
        { name: 'Dreiecksprisma', vertices: 6, edges: 9, faces: 5 },
        { name: 'Zylinder', vertices: 0, edges: 2, faces: 3 },
        { name: 'Kegel', vertices: 1, edges: 1, faces: 2 },
      ]
      const b = bodies[index % bodies.length]
      if (level === 'AB_I') {
        return {
          k4BatchBPlan: true,
          plannedDemandLevel: level,
          kind: type,
          variant: 'body_stats_k4',
          prompt: `Steckbrief für ${b.name}: Trage Ecken, Kanten und Flächen ein.`,
          bodyCard: { ...b, ask: 'stats' },
          solution: `${b.name}: ${b.vertices} Ecken, ${b.edges} Kanten, ${b.faces} Flächen`,
        }
      }
      if (level === 'AB_II') {
        return {
          k4BatchBPlan: true,
          plannedDemandLevel: level,
          kind: type,
          variant: 'body_guess_k4',
          prompt: `Welcher Körper wird gesucht? Ich habe ${b.vertices} Ecken, ${b.edges} Kanten und ${b.faces} Flächen.`,
          bodyCard: { ...b, ask: 'guess' },
          statement: `Gesuchter Körper: ________________________`,
          solution: b.name,
        }
      }
      return {
        k4BatchBPlan: true,
        plannedDemandLevel: level,
        kind: type,
        variant: 'body_compare_k4',
        prompt: 'Kopfgeometrie: Nenne eine Gemeinsamkeit und einen Unterschied zwischen Würfel und Quader.',
        statement: `Gemeinsamkeit: ______________________   ·   Unterschied: ______________________`,
        solution: 'Gemeinsamkeit: beide 8 Ecken, 12 Kanten, 6 Rechteckflächen. Unterschied: beim Würfel sind alle 12 Kanten gleich lang (6 Quadrate).',
      }
    }

    case 'laengen_komma_k4': {
      if (level === 'AB_I') {
        const km = int(1, 7)
        const m = int(12, 89) * 10
        return {
          k4BatchBPlan: true,
          plannedDemandLevel: level,
          kind: type,
          variant: 'km_comma_m',
          prompt: 'Schreibe in m.',
          equation: { left: `${km},${String(m).padStart(3, '0')} km =`, answer: `${fmtDE(km * 1000 + m)} m` },
          solution: `${fmtDE(km * 1000 + m)} m`,
        }
      }
      if (level === 'AB_II') {
        const km = int(1, 6)
        const m = mathPick(rng, [25, 40, 50, 75, 80])
        return {
          k4BatchBPlan: true,
          plannedDemandLevel: level,
          kind: type,
          variant: 'km_comma_zero',
          prompt: 'Achtung Nullstelle nach dem Komma! Schreibe in m.',
          equation: { left: `${km},${String(m).padStart(3, '0')} km =`, answer: `${fmtDE(km * 1000 + m)} m` },
          solution: `${fmtDE(km * 1000 + m)} m`,
        }
      }
      const km = int(2, 5)
      return {
        k4BatchBPlan: true,
        plannedDemandLevel: level,
        kind: type,
        variant: 'km_comma_error',
        prompt: `Fehlersuche: Nico schreibt „${km},5 km = ${km}.050 m“. Stimmt das? Verbessere und begründe.`,
        statement: `Richtig: _________ m   ·   Grund: ____________________________________`,
        solution: `Falsch! ${km},5 km = ${km},500 km = ${fmtDE(km * 1000 + 500)} m (die 5 steht an der Hunderterstelle!).`,
      }
    }

    case 'laengen_umrechnen_k4': {
      if (level === 'AB_I') {
        const dm = int(2, 9)
        const cm = int(1, 9)
        return {
          k4BatchBPlan: true,
          plannedDemandLevel: level,
          kind: type,
          variant: 'dm_cm',
          prompt: 'Rechne in cm um (1 dm = 10 cm).',
          equation: { left: `${dm} dm ${cm} cm =`, answer: `${dm * 10 + cm} cm` },
          solution: `${dm * 10 + cm} cm`,
        }
      }
      if (level === 'AB_II') {
        const m = int(2, 8)
        const dm = int(1, 9)
        const cm = int(1, 9)
        return {
          k4BatchBPlan: true,
          plannedDemandLevel: level,
          kind: type,
          variant: 'm_dm_cm',
          prompt: 'Rechne in cm um.',
          equation: { left: `${m} m ${dm} dm ${cm} cm =`, answer: `${m * 100 + dm * 10 + cm} cm` },
          solution: `${m * 100 + dm * 10 + cm} cm`,
        }
      }
      const vals = ['1,45 m', '14 dm', '1.480 mm', '142 cm']
      return {
        k4BatchBPlan: true,
        plannedDemandLevel: level,
        kind: type,
        variant: 'len_order_k4',
        prompt: `Wandle zuerst in mm um und ordne von klein nach groß:  ${vals.join('  ·  ')}`,
        statement: `Reihenfolge: _________ < _________ < _________ < _________`,
        solution: '14 dm (1.400 mm) < 142 cm (1.420 mm) < 1,45 m (1.450 mm) < 1.480 mm',
      }
    }

    case 'rechnen_laengen_k4': {
      if (level === 'AB_I') {
        const a = int(12, 45) * 100
        const b = int(14, 38) * 100
        return {
          k4BatchBPlan: true,
          plannedDemandLevel: level,
          kind: type,
          variant: 'calc_len_km',
          prompt: 'Rechne aus und gib in km und m an.',
          equation: { left: `${fmtDE(a)} m + ${fmtDE(b)} m =`, answer: `${Math.floor((a + b) / 1000)} km ${(a + b) % 1000} m` },
          solution: `${fmtDE(a + b)} m = ${Math.floor((a + b) / 1000)} km ${(a + b) % 1000} m`,
        }
      }
      if (level === 'AB_II') {
        const laps = int(4, 8)
        const len = 400
        const total = laps * len
        return {
          k4BatchBPlan: true,
          plannedDemandLevel: level,
          kind: type,
          variant: 'calc_len_mult',
          prompt: `Sportplatz: ${laps} Runden zu je ${len} m. Gib die Gesamtstrecke in km und m an.`,
          equation: { left: `${laps} · ${len} m =`, answer: `${Math.floor(total / 1000)} km ${total % 1000} m` },
          solution: `${fmtDE(total)} m = ${Math.floor(total / 1000)} km ${total % 1000} m`,
        }
      }
      const totalKm = 12
      const done = 4750
      const rest = totalKm * 1000 - done
      return {
        k4BatchBPlan: true,
        plannedDemandLevel: level,
        kind: type,
        variant: 'calc_len_hike',
        prompt: `Eine Radtour ist ${totalKm} km lang. Nach ${fmtDE(done)} m macht die Klasse eine Pause. Wie viele km und m fehlen noch?`,
        statement: `Rechnung: __________________________   ·   Rest: ______________`,
        solution: `12.000 m − ${fmtDE(done)} m = ${fmtDE(rest)} m = ${Math.floor(rest / 1000)} km ${rest % 1000} m`,
      }
    }

    case 'gewichte_umrechnen_k4': {
      if (level === 'AB_I') {
        const t = int(1, 6)
        const kg = int(12, 85) * 10
        return {
          k4BatchBPlan: true,
          plannedDemandLevel: level,
          kind: type,
          variant: 't_comma_kg',
          prompt: 'Schreibe in kg.',
          equation: { left: `${t},${String(kg).padStart(3, '0')} t =`, answer: `${fmtDE(t * 1000 + kg)} kg` },
          solution: `${fmtDE(t * 1000 + kg)} kg`,
        }
      }
      if (level === 'AB_II') {
        const kg = int(1, 5)
        const g = mathPick(rng, [25, 40, 50, 80])
        return {
          k4BatchBPlan: true,
          plannedDemandLevel: level,
          kind: type,
          variant: 'kg_comma_zero',
          prompt: 'Achtung Nullstelle! Schreibe in g.',
          equation: { left: `${kg},${String(g).padStart(3, '0')} kg =`, answer: `${fmtDE(kg * 1000 + g)} g` },
          solution: `${fmtDE(kg * 1000 + g)} g`,
        }
      }
      return {
        k4BatchBPlan: true,
        plannedDemandLevel: level,
        kind: type,
        variant: 'weight_order_k4',
        prompt: 'Ordne der Größe nach (leichtestes zuerst):  2,5 t  ·  2.050 kg  ·  2 t 500 kg  ·  2.480 kg',
        statement: `Reihenfolge: __________________________________________________`,
        solution: '2.050 kg < 2.480 kg < 2,5 t = 2 t 500 kg (beide 2.500 kg)',
      }
    }

    case 'bruchteile_groessen_k4': {
      const items = [
        { frac: '1/2', unit: 'kg', ans: '500 g' },
        { frac: '1/4', unit: 'kg', ans: '250 g' },
        { frac: '3/4', unit: 'kg', ans: '750 g' },
        { frac: '1/2', unit: 'km', ans: '500 m' },
        { frac: '1/4', unit: 'km', ans: '250 m' },
        { frac: '3/4', unit: 'l', ans: '750 ml' },
        { frac: '1/4', unit: 'h', ans: '15 min' },
        { frac: '3/4', unit: 'h', ans: '45 min' },
        { frac: '1/2', unit: 't', ans: '500 kg' },
      ]
      if (level === 'AB_I') {
        const it = items[index % items.length]
        return {
          k4BatchBPlan: true,
          plannedDemandLevel: level,
          kind: type,
          variant: 'frac_size_basic',
          prompt: 'Wandle den Bruchteil um.',
          equation: { left: `${it.frac} ${it.unit} =`, answer: it.ans },
          solution: `${it.frac} ${it.unit} = ${it.ans}`,
        }
      }
      if (level === 'AB_II') {
        const combos = [
          { left: '1 1/2 kg =', ans: '1.500 g' },
          { left: '2 1/4 km =', ans: '2.250 m' },
          { left: '1 3/4 l =', ans: '1.750 ml' },
          { left: '1 1/4 h =', ans: '75 min' },
        ]
        const c = combos[index % combos.length]
        return {
          k4BatchBPlan: true,
          plannedDemandLevel: level,
          kind: type,
          variant: 'frac_size_mixed',
          prompt: 'Gemischte Bruchteile umwandeln.',
          equation: { left: c.left, answer: c.ans },
          solution: `${c.left} ${c.ans}`,
        }
      }
      return {
        k4BatchBPlan: true,
        plannedDemandLevel: level,
        kind: type,
        variant: 'frac_size_reason',
        prompt: 'Warum ist 1/4 h genau 15 min, aber 1/4 kg genau 250 g? Erkläre den Unterschied.',
        statement: `Erklärung: ______________________________________________________`,
        solution: '1 Stunde hat 60 min (60 : 4 = 15 min), aber 1 Kilogramm hat 1.000 g (1.000 : 4 = 250 g).',
      }
    }

    case 'rechnen_gewichte_k4': {
      if (level === 'AB_I') {
        const a = int(12, 45) * 100
        const b = int(12, 35) * 100
        return {
          k4BatchBPlan: true,
          plannedDemandLevel: level,
          kind: type,
          variant: 'calc_weight_basic',
          prompt: 'Addiere und gib in t und kg an.',
          equation: { left: `${fmtDE(a)} kg + ${fmtDE(b)} kg =`, answer: `${Math.floor((a + b) / 1000)} t ${(a + b) % 1000} kg` },
          solution: `${fmtDE(a + b)} kg = ${Math.floor((a + b) / 1000)} t ${(a + b) % 1000} kg`,
        }
      }
      if (level === 'AB_II') {
        const crates = int(5, 8)
        const each = 350
        const total = crates * each
        return {
          k4BatchBPlan: true,
          plannedDemandLevel: level,
          kind: type,
          variant: 'calc_weight_crates',
          prompt: `Ein Lieferwagen lädt ${crates} Paletten zu je ${each} kg. Wie schwer ist die Ladung (in t und kg)?`,
          equation: { left: `${crates} · ${each} kg =`, answer: `${Math.floor(total / 1000)} t ${total % 1000} kg` },
          solution: `${fmtDE(total)} kg = ${Math.floor(total / 1000)} t ${total % 1000} kg`,
        }
      }
      const empty = 2800
      const load = 1650
      const maxBridge = 4000
      return {
        k4BatchBPlan: true,
        plannedDemandLevel: level,
        kind: type,
        variant: 'calc_weight_bridge',
        prompt: `Ein leerer LKW wiegt 2 t 800 kg und lädt ${fmtDE(load)} kg Sand. Darf er über eine Brücke mit dem Schild „Max. 4 t“ fahren? Begründe mit Rechnung.`,
        statement: `Gesamtgewicht: ____________   ·   Antwort: ________________________`,
        solution: `2.800 kg + ${fmtDE(load)} kg = ${fmtDE(empty + load)} kg (4 t 450 kg) > 4.000 kg → Nein, ${empty + load - maxBridge} kg zu schwer!`,
      }
    }

    case 'gewichte_hohlmasse': {
      if (level === 'AB_I') {
        const l = int(1, 6)
        const ml = mathPick(rng, [250, 500, 750, 200, 400])
        return {
          k4BatchBPlan: true,
          plannedDemandLevel: level,
          kind: type,
          variant: 'vol_comma',
          prompt: 'Wandle in ml um.',
          equation: { left: `${l},${String(ml).padStart(3, '0')} l =`, answer: `${fmtDE(l * 1000 + ml)} ml` },
          solution: `${fmtDE(l * 1000 + ml)} ml`,
        }
      }
      if (level === 'AB_II') {
        const bottles = int(4, 8)
        const each = 750
        const total = bottles * each
        return {
          k4BatchBPlan: true,
          plannedDemandLevel: level,
          kind: type,
          variant: 'vol_bottles',
          prompt: `${bottles} Saftflaschen enthalten je ${each} ml. Wie viele Liter sind das insgesamt?`,
          equation: { left: `${bottles} · ${each} ml =`, answer: `${total / 1000} l (${fmtDE(total)} ml)` },
          solution: `${fmtDE(total)} ml = ${total / 1000} l`,
        }
      }
      const tub = 6000
      const cup = 250
      return {
        k4BatchBPlan: true,
        plannedDemandLevel: level,
        kind: type,
        variant: 'vol_pour',
        prompt: `Für das Schulfest werden 6 Liter Apfelschorle in Becher zu je ${cup} ml ausgeschenkt. Wie viele volle Becher ergeben sich?`,
        statement: `Rechnung: __________________________   ·   Becher: _______`,
        solution: `6.000 ml : ${cup} ml = ${tub / cup} Becher`,
      }
    }

    case 'tabellen': {
      const table = {
        title: 'Eintrittspreise Freizeitpark',
        headers: ['Tarif', 'Einzelkarte', 'Gruppenkarte (ab 10 Pers.)'],
        rows: [
          ['Kind (bis 12 J.)', '14 €', '11 €'],
          ['Erwachsener', '22 €', '18 €'],
          ['Familienkarte (2 E + 2 K)', '62 €', '—'],
        ],
      }
      if (level === 'AB_I') {
        return {
          k4BatchBPlan: true,
          plannedDemandLevel: level,
          kind: type,
          variant: 'table_read_k4',
          prompt: 'Lies aus der Preistabelle ab: Wie viel kosten 2 Erwachsene und 2 Kinder mit Einzelkarten?',
          table,
          statement: `Rechnung: ________________________   ·   Gesamt: _______ €`,
          solution: `2 · 22 € + 2 · 14 € = 44 € + 28 € = 72 €`,
        }
      }
      if (level === 'AB_II') {
        return {
          k4BatchBPlan: true,
          plannedDemandLevel: level,
          kind: type,
          variant: 'table_save_k4',
          prompt: 'Wie viel Euro spart eine Familie (2 Erwachsene, 2 Kinder) mit der Familienkarte gegenüber Einzelkarten?',
          table,
          statement: `Ersparnis: ________________________`,
          solution: `72 € − 62 € = 10 € Ersparnis`,
        }
      }
      return {
        k4BatchBPlan: true,
        plannedDemandLevel: level,
        kind: type,
        variant: 'table_class_k4',
        prompt: 'Eine 4. Klasse (22 Kinder, 2 Lehrkräfte) besucht den Park. Berechne den Gesamtpreis mit Gruppentarif.',
        table,
        statement: `Rechnung: __________________________   ·   Gesamt: _______ €`,
        solution: `22 · 11 € + 2 · 18 € = 242 € + 36 € = 278 €`,
      }
    }

    case 'sachaufgaben_k4': {
      if (level === 'AB_I') {
        const kids = int(22, 28)
        const fee = int(14, 19)
        const total = kids * fee
        return {
          k4BatchBPlan: true,
          plannedDemandLevel: level,
          kind: type,
          variant: 'story_k4_mult',
          prompt: 'Löse die Sachaufgabe mit Rechnung und Antwortsatz.',
          story: {
            text: `Die Klasse 4b (${kids} Kinder) bestellt neue Arbeitshefte. Jedes Heft kostet ${fee} €.`,
            question: 'Wie viel Euro muss die Klasse insgesamt bezahlen?',
            calc: `${kids} · ${fee} € = ${total} €`,
            answer: `Die Klasse muss insgesamt ${total} € bezahlen.`,
          },
          solution: `${kids} · ${fee} € = ${total} €`,
        }
      }
      if (level === 'AB_II') {
        const variants = [
          { bus: 480, kids: 24, entry: 9, ort: 'Klassenfahrt ins Naturkundemuseum' },
          { bus: 500, kids: 25, entry: 8, ort: 'Ausflug in den Tierpark' },
          { bus: 440, kids: 22, entry: 11, ort: 'Schulausflug ins Planetarium' },
        ]
        const v = variants[int(0, variants.length - 1)]
        const total = v.bus + v.kids * v.entry
        const perKid = total / v.kids
        return {
          k4BatchBPlan: true,
          plannedDemandLevel: level,
          kind: type,
          variant: 'story_k4_two_step',
          prompt: 'Mehrschrittige Sachaufgabe mit Preistabelle: Berechne zuerst die Gesamtkosten und dann den Preis pro Kind.',
          table: {
            title: `Kostenübersicht: ${v.ort}`,
            headers: ['Posten', 'Angabe'],
            rows: [
              ['Teilnehmende Kinder', `${v.kids} Kinder`],
              ['Bus (pauschal)', `${v.bus} €`],
              ['Eintritt pro Kind', `${v.entry} €`],
            ],
          },
          story: {
            text: `Nutze die Preistabelle für die ${v.ort}.`,
            question: 'Wie viel Euro muss jedes Kind insgesamt bezahlen?',
            calc: `${v.kids} · ${v.entry} € = ${v.kids * v.entry} €; ${v.bus} € + ${v.kids * v.entry} € = ${total} €; ${total} € : ${v.kids} = ${perKid} €`,
            answer: `Jedes Kind bezahlt insgesamt ${perKid} €.`,
          },
          solution: `Gesamt ${total} € → pro Kind ${perKid} €`,
        }
      }
      const budgets = [
        { total: 12500, p1Label: 'Kletterwand', part1: 4850, p2Label: 'Schaukeln', part2: 3900, unitPrice: 750, itemName: 'Sitzbänke' },
        { total: 14000, p1Label: 'Fußballtore', part1: 5200, p2Label: 'Tischtennisplatten', part2: 4300, unitPrice: 900, itemName: 'Hochbeete' },
      ]
      const b = budgets[int(0, budgets.length - 1)]
      const rest = b.total - b.part1 - b.part2
      return {
        k4BatchBPlan: true,
        plannedDemandLevel: level,
        kind: type,
        variant: 'story_k4_budget',
        prompt: 'Mehrschrittige Planungsaufgabe mit Budgettabelle: Notiere alle Zwischenschritte.',
        table: {
          title: 'Budgetplan Förderverein (Schulhof)',
          headers: ['Position', 'Betrag'],
          rows: [
            ['Gesamtbudget', `${fmtDE(b.total)} €`],
            [b.p1Label, `${fmtDE(b.part1)} €`],
            [b.p2Label, `${fmtDE(b.part2)} €`],
            [`Preis pro Stück (${b.itemName})`, `${fmtDE(b.unitPrice)} €`],
          ],
        },
        story: {
          text: `Der Förderverein plant neue Geräte für den Schulhof laut Tabelle.`,
          question: `Wie viel Geld bleibt übrig, und wie viele ${b.itemName} können davon gekauft werden?`,
          calc: `${fmtDE(b.part1)} + ${fmtDE(b.part2)} = ${fmtDE(b.part1 + b.part2)} €; Rest: ${fmtDE(rest)} €; ${fmtDE(rest)} : ${b.unitPrice} = ${rest / b.unitPrice} Stück`,
          answer: `Es bleiben ${fmtDE(rest)} € übrig; damit können genau ${rest / b.unitPrice} ${b.itemName} gekauft werden.`,
        },
        solution: `Rest ${fmtDE(rest)} € → ${rest / b.unitPrice} ${b.itemName}`,
      }
    }
  }
}

const K4_BATCH_B_META: Record<K4BatchBType, { title: string; instruction: string }> = {
  flaecheninhalt_einzeln: { title: 'Flächeninhalt (Rechteck & Quadrat)', instruction: 'Berechne den Flächeninhalt A = a · b oder bestimme die fehlende Seitenlänge.' },
  umfang_einzeln: { title: 'Umfang (Rechteck & Quadrat)', instruction: 'Berechne den Umfang U = 2 · (a + b) oder bestimme die fehlende Seitenlänge.' },
  geometrie_koerper: { title: 'Körperformen & Raumvorstellung (Klasse 4)', instruction: 'Bestimme Ecken, Kanten und Flächen der Körper und löse die Steckbriefe.' },
  laengen_komma_k4: { title: 'Längen mit Komma (km, m, dm, cm, mm)', instruction: 'Wandle Längen mit Kommaschreibweise sicher um.' },
  laengen_umrechnen_k4: { title: 'Längeneinheiten umrechnen (inkl. dm)', instruction: 'Rechne zwischen km, m, dm, cm und mm um.' },
  rechnen_laengen_k4: { title: 'Rechnen mit Längen (Klasse 4)', instruction: 'Rechne mit großen Längen und gib das Ergebnis in passenden Einheiten an.' },
  gewichte_umrechnen_k4: { title: 'Gewichte umrechnen (t, kg, g mit Komma)', instruction: 'Wandle Gewichte zwischen Tonnen, Kilogramm und Gramm sicher um.' },
  bruchteile_groessen_k4: { title: 'Bruchteile von Größen (1/2, 1/4, 3/4)', instruction: 'Berechne die Bruchteile von Kilogramm, Kilometer, Liter, Tonne und Stunde.' },
  rechnen_gewichte_k4: { title: 'Rechnen mit Gewichten (Klasse 4)', instruction: 'Löse Rechen- und Sachaufgaben rund um Tonnen und Kilogramm.' },
  gewichte_hohlmasse: { title: 'Hohlmaße & gemischte Einheiten (l, ml)', instruction: 'Wandle Liter und Milliliter um und löse die Umfüllaufgaben.' },
  tabellen: { title: 'Daten & Tabellen auswerten', instruction: 'Entnimm die Werte aus der Tabelle und berechne die gesuchten Beträge.' },
  sachaufgaben_k4: { title: 'Komplexe mehrschrittige Sachaufgaben', instruction: 'Lies genau, notiere Zwischenrechnungen und schreibe einen Antwortsatz.' },
}

export function buildK4BatchBPlan(
  type: K4BatchBType,
  levels: MathTaskDemandLevel[],
  seedOffset = 0
): K4BatchBItem[] {
  return levels.map((level, index) => buildK4BatchBItem(type, level, index, seedOffset))
}

export function generateK4BatchBPlan(
  type: K4BatchBType,
  levels: MathTaskDemandLevel[],
  seedOffset?: number
): GeneratedTask {
  const safeLevels: MathTaskDemandLevel[] = levels.length ? levels.slice(0, 24) : ['AB_I']
  const seed = seedOffset ?? Math.floor(Math.random() * 17)
  const items = buildK4BatchBPlan(type, safeLevels, seed)
  return {
    id: 1,
    type,
    title: K4_BATCH_B_META[type].title,
    instruction: K4_BATCH_B_META[type].instruction,
    items,
    solutionItems: items.map(item => `${item.prefix} ${item.solution}`),
  }
}
