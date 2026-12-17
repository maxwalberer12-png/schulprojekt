import { mathSeed, mathPick } from './mathSeed'
import type { MathTaskDemandLevel } from '@/lib/mathTaskDemandPlan'
import type { GeneratedTask } from '@/types/tools'

export type K3BatchCType =
  | 'laengen_umrechnen_einzeln_k3'
  | 'laengen_ergaenzen_km'
  | 'laengen_komma_k3'
  | 'rechnen_laengen'
  | 'gewichte_umrechnen_einzeln_k3'
  | 'gewichte_ergaenzen_kg'
  | 'waagen_gewicht'
  | 'waagen_ergaenzen_kg'
  | 'messbecher_fuellstand'
  | 'hohlmasse_ergaenzen_liter'
  | 'zeitpunkt_zeitdauer'
  | 'zeiteinheiten_k3'
  | 'geld_schriftlich'

export const K3_BATCH_C_TYPES: readonly K3BatchCType[] = [
  'laengen_umrechnen_einzeln_k3',
  'laengen_ergaenzen_km',
  'laengen_komma_k3',
  'rechnen_laengen',
  'gewichte_umrechnen_einzeln_k3',
  'gewichte_ergaenzen_kg',
  'waagen_gewicht',
  'waagen_ergaenzen_kg',
  'messbecher_fuellstand',
  'hohlmasse_ergaenzen_liter',
  'zeitpunkt_zeitdauer',
  'zeiteinheiten_k3',
  'geld_schriftlich',
] as const

export function isK3BatchCType(type: string): type is K3BatchCType {
  return (K3_BATCH_C_TYPES as readonly string[]).includes(type)
}

export interface K3BatchCItem {
  k3BatchCPlan: true
  prefix: string
  plannedDemandLevel: MathTaskDemandLevel
  kind: K3BatchCType
  variant: string
  prompt: string
  /** Compact conversion/completion line */
  equation?: { left: string; answer: string; unit?: string }
  /** SVG dial scale 0..1000 g */
  scaleSvg?: { grams: number; maxGrams: number }
  /** SVG measuring jug 0..1000 ml */
  jugSvg?: { ml: number; maxMl: number }
  /** Written Euro money grid (cents integer) */
  moneyGrid?: {
    op: '+' | '-'
    aCents: number
    bCents: number
    resCents: number
  }
  /** Time span display */
  timeSpan?: {
    start: string
    end: string
    durationMin: number
    hide: 'duration' | 'end'
  }
  statement?: string
  solution: string
}

function fmtTime(totalMin: number): string {
  const h = Math.floor(totalMin / 60) % 24
  const m = totalMin % 60
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')} Uhr`
}

function fmtEuro(cents: number): string {
  const euros = Math.floor(cents / 100)
  const ct = cents % 100
  return `${euros},${String(ct).padStart(2, '0')} €`
}

export function buildK3BatchCItem(
  type: K3BatchCType,
  level: MathTaskDemandLevel,
  index: number,
  seedOffset = 0
): K3BatchCItem {
  const core = buildK3BatchCItemCore(type, level, index, seedOffset)
  return { ...core, prefix: `${String.fromCharCode(97 + (index % 26))})` }
}

function buildK3BatchCItemCore(
  type: K3BatchCType,
  level: MathTaskDemandLevel,
  index: number,
  seedOffset = 0
): Omit<K3BatchCItem, 'prefix'> {
  const rng = mathSeed(`k3c|${type}|${level}|${index}|${seedOffset}`)
  const int = (min: number, max: number) => min + Math.floor(rng() * (max - min + 1))

  switch (type) {
    case 'laengen_umrechnen_einzeln_k3': {
      if (level === 'AB_I') {
        const mode = index % 3
        if (mode === 0) {
          const cm = int(2, 9)
          const mm = int(1, 9)
          return {
            k3BatchCPlan: true,
            plannedDemandLevel: level,
            kind: type,
            variant: 'cm_mm',
            prompt: 'Rechne in mm um.',
            equation: { left: `${cm} cm ${mm} mm =`, answer: `${cm * 10 + mm} mm` },
            solution: `${cm * 10 + mm} mm`,
          }
        }
        if (mode === 1) {
          const m = int(2, 8)
          const cm = int(1, 9) * 10
          return {
            k3BatchCPlan: true,
            plannedDemandLevel: level,
            kind: type,
            variant: 'm_cm',
            prompt: 'Rechne in cm um.',
            equation: { left: `${m} m ${cm} cm =`, answer: `${m * 100 + cm} cm` },
            solution: `${m * 100 + cm} cm`,
          }
        }
        const km = int(1, 5)
        const m = int(1, 9) * 100
        return {
          k3BatchCPlan: true,
          plannedDemandLevel: level,
          kind: type,
          variant: 'km_m',
          prompt: 'Rechne in m um.',
          equation: { left: `${km} km ${m} m =`, answer: `${km * 1000 + m} m` },
          solution: `${km * 1000 + m} m`,
        }
      }
      if (level === 'AB_II') {
        const km = int(1, 4)
        const m = mathPick(rng, [25, 40, 50, 75, 80, 90])
        return {
          k3BatchCPlan: true,
          plannedDemandLevel: level,
          kind: type,
          variant: 'km_m_zero',
          prompt: 'Achtung Nullstelle! Rechne in m um.',
          equation: { left: `${km} km ${m} m =`, answer: `${km * 1000 + m} m` },
          solution: `${km * 1000 + m} m (1 km = 1.000 m)`,
        }
      }
      const km = int(1, 3)
      const m = mathPick(rng, [40, 50, 60, 80])
      const wrong = km * 100 + m
      const exact = km * 1000 + m
      return {
        k3BatchCPlan: true,
        plannedDemandLevel: level,
        kind: type,
        variant: 'len_error',
        prompt: `Fehlersuche: Jonas schreibt „${km} km ${m} m = ${wrong} m“. Stimmt das? Verbessere und begründe.`,
        statement: `Richtig: __________   ·   Begründung: ____________________________________`,
        solution: `Falsch! Richtig ist ${exact} m, denn 1 km hat 1.000 m (nicht 100 m).`,
      }
    }

    case 'laengen_ergaenzen_km': {
      if (level === 'AB_I') {
        const m = int(2, 8) * 100 + mathPick(rng, [0, 50])
        const miss = 1000 - m
        return {
          k3BatchCPlan: true,
          plannedDemandLevel: level,
          kind: type,
          variant: 'km_comp_round',
          prompt: 'Ergänze auf 1 km.',
          equation: { left: `${m} m + _____ m = 1 km`, answer: `${miss} m` },
          solution: `${m} m + ${miss} m = 1.000 m = 1 km`,
        }
      }
      if (level === 'AB_II') {
        const m = int(21, 78) * 10 + 5
        const miss = 1000 - m
        return {
          k3BatchCPlan: true,
          plannedDemandLevel: level,
          kind: type,
          variant: 'km_comp_exact',
          prompt: 'Ergänze genau auf 1 km (1.000 m).',
          equation: { left: `${m} m + _____ m = 1 km`, answer: `${miss} m` },
          solution: `${m} m + ${miss} m = 1.000 m = 1 km`,
        }
      }
      const p1 = int(22, 42) * 10
      const p2 = int(24, 38) * 10
      const miss = 1000 - p1 - p2
      return {
        k3BatchCPlan: true,
        plannedDemandLevel: level,
        kind: type,
        variant: 'km_comp_multi',
        prompt: `Schulweg: Zuerst geht Mira ${p1} m bis zum Bäcker, dann ${p2} m bis zur Ampel. Wie viele Meter fehlen noch bis zu 1 km?`,
        statement: `Rechnung: __________________________   ·   Es fehlen: _______ m`,
        solution: `${p1} m + ${p2} m = ${p1 + p2} m → 1.000 m − ${p1 + p2} m = ${miss} m`,
      }
    }

    case 'laengen_komma_k3': {
      if (level === 'AB_I') {
        const m = int(1, 6)
        const cm = int(12, 89)
        return {
          k3BatchCPlan: true,
          plannedDemandLevel: level,
          kind: type,
          variant: 'comma_to_cm',
          prompt: 'Schreibe in cm.',
          equation: { left: `${m},${cm} m =`, answer: `${m * 100 + cm} cm` },
          solution: `${m},${cm} m = ${m} m ${cm} cm = ${m * 100 + cm} cm`,
        }
      }
      if (level === 'AB_II') {
        const m = int(1, 5)
        const cm = int(2, 9)
        return {
          k3BatchCPlan: true,
          plannedDemandLevel: level,
          kind: type,
          variant: 'comma_zero',
          prompt: 'Achtung Null nach dem Komma! Schreibe in m und cm.',
          equation: { left: `${m},0${cm} m =`, answer: `${m} m ${cm} cm (${m * 100 + cm} cm)` },
          solution: `${m} m ${cm} cm = ${m * 100 + cm} cm`,
        }
      }
      const m = int(1, 4)
      const d = int(3, 8)
      return {
        k3BatchCPlan: true,
        plannedDemandLevel: level,
        kind: type,
        variant: 'comma_compare_reason',
        prompt: `Vergleiche ${m},${d}0 m und ${m},0${d} m. Welche Länge ist größer und um wie viele Zentimeter?`,
        statement: `Größer ist: ________   ·   Unterschied: ________ cm`,
        solution: `${m},${d}0 m (${m * 100 + d * 10} cm) ist größer als ${m},0${d} m (${m * 100 + d} cm), Unterschied: ${d * 10 - d} cm.`,
      }
    }

    case 'rechnen_laengen': {
      if (level === 'AB_I') {
        const a = int(15, 48) * 10
        const b = int(12, 39) * 10
        return {
          k3BatchCPlan: true,
          plannedDemandLevel: level,
          kind: type,
          variant: 'calc_len_same',
          prompt: 'Rechne mit Längen.',
          equation: { left: `${a} m + ${b} m =`, answer: `${a + b} m` },
          solution: `${a + b} m`,
        }
      }
      if (level === 'AB_II') {
        const m1 = int(1, 3)
        const cm1 = int(45, 85)
        const cm2 = int(35, 75)
        const total = m1 * 100 + cm1 + cm2
        return {
          k3BatchCPlan: true,
          plannedDemandLevel: level,
          kind: type,
          variant: 'calc_len_mixed',
          prompt: 'Rechne aus und gib in m und cm an.',
          equation: { left: `${m1} m ${cm1} cm + ${cm2} cm =`, answer: `${Math.floor(total / 100)} m ${total % 100} cm` },
          solution: `${total} cm = ${Math.floor(total / 100)} m ${total % 100} cm`,
        }
      }
      const rope = int(3, 5) * 100
      const cut = int(45, 75)
      const pieces = 3
      const rest = rope - cut * pieces
      return {
        k3BatchCPlan: true,
        plannedDemandLevel: level,
        kind: type,
        variant: 'calc_len_story',
        prompt: `Von einem ${rope / 100} m langen Seil werden ${pieces} Stücke zu je ${cut} cm abgeschnitten. Wie viel Seil bleibt übrig?`,
        statement: `Rechnung: __________________________   ·   Rest: _______ cm`,
        solution: `${pieces} · ${cut} cm = ${pieces * cut} cm; ${rope} cm − ${pieces * cut} cm = ${rest} cm (${Math.floor(rest / 100)} m ${rest % 100} cm).`,
      }
    }

    case 'gewichte_umrechnen_einzeln_k3': {
      if (level === 'AB_I') {
        const isTon = index % 2 === 1
        if (isTon) {
          const t = int(1, 6)
          const kg = int(1, 9) * 100
          return {
            k3BatchCPlan: true,
            plannedDemandLevel: level,
            kind: type,
            variant: 't_kg',
            prompt: 'Rechne in kg um.',
            equation: { left: `${t} t ${kg} kg =`, answer: `${t * 1000 + kg} kg` },
            solution: `${t * 1000 + kg} kg`,
          }
        }
        const kg = int(1, 5)
        const g = int(1, 9) * 100
        return {
          k3BatchCPlan: true,
          plannedDemandLevel: level,
          kind: type,
          variant: 'kg_g',
          prompt: 'Rechne in g um.',
          equation: { left: `${kg} kg ${g} g =`, answer: `${kg * 1000 + g} g` },
          solution: `${kg * 1000 + g} g`,
        }
      }
      if (level === 'AB_II') {
        const kg = int(1, 4)
        const g = mathPick(rng, [25, 40, 50, 75, 80])
        return {
          k3BatchCPlan: true,
          plannedDemandLevel: level,
          kind: type,
          variant: 'kg_g_zero',
          prompt: 'Achtung Nullstelle! Rechne in g um.',
          equation: { left: `${kg} kg ${g} g =`, answer: `${kg * 1000 + g} g` },
          solution: `${kg * 1000 + g} g (1 kg = 1.000 g)`,
        }
      }
      const kg = int(1, 3)
      const g = mathPick(rng, [50, 60, 80])
      return {
        k3BatchCPlan: true,
        plannedDemandLevel: level,
        kind: type,
        variant: 'weight_error',
        prompt: `Fehlersuche: Emma behauptet „${kg} kg ${g} g = ${kg * 100 + g} g“. Erkläre den Fehler und korrigiere.`,
        statement: `Richtig: __________   ·   Erklärung: ____________________________________`,
        solution: `Falsch! 1 kg = 1.000 g → ${kg} kg ${g} g = ${kg * 1000 + g} g.`,
      }
    }

    case 'gewichte_ergaenzen_kg': {
      if (level === 'AB_I') {
        const g = int(2, 8) * 100 + mathPick(rng, [0, 50])
        const miss = 1000 - g
        return {
          k3BatchCPlan: true,
          plannedDemandLevel: level,
          kind: type,
          variant: 'kg_comp_round',
          prompt: 'Ergänze auf 1 kg.',
          equation: { left: `${g} g + _____ g = 1 kg`, answer: `${miss} g` },
          solution: `${g} g + ${miss} g = 1.000 g = 1 kg`,
        }
      }
      if (level === 'AB_II') {
        const g = int(23, 76) * 10 + 5
        const miss = 1000 - g
        return {
          k3BatchCPlan: true,
          plannedDemandLevel: level,
          kind: type,
          variant: 'kg_comp_exact',
          prompt: 'Ergänze genau auf 1 kg (1.000 g).',
          equation: { left: `${g} g + _____ g = 1 kg`, answer: `${miss} g` },
          solution: `${g} g + ${miss} g = 1.000 g = 1 kg`,
        }
      }
      const p1 = 250
      const p2 = mathPick(rng, [350, 400, 450])
      const miss = 1000 - p1 - p2
      return {
        k3BatchCPlan: true,
        plannedDemandLevel: level,
        kind: type,
        variant: 'kg_comp_multi',
        prompt: `Im Einkaufskorb liegen ${p1} g Butter und ${p2} g Käse. Wie viel Gramm Mehl passen noch dazu, bis es genau 1 kg sind?`,
        statement: `Rechnung: __________________________   ·   Mehl: _______ g`,
        solution: `${p1} g + ${p2} g = ${p1 + p2} g → 1.000 g − ${p1 + p2} g = ${miss} g`,
      }
    }

    case 'waagen_gewicht': {
      if (level === 'AB_I') {
        const grams = mathPick(rng, [150, 250, 300, 450, 600, 750, 850])
        return {
          k3BatchCPlan: true,
          plannedDemandLevel: level,
          kind: type,
          variant: 'scale_read',
          prompt: 'Lies das Gewicht an der Waage ab.',
          scaleSvg: { grams, maxGrams: 1000 },
          equation: { left: 'Gewicht:', answer: `${grams} g` },
          solution: `${grams} g`,
        }
      }
      if (level === 'AB_II') {
        const grams = mathPick(rng, [350, 550, 650, 800])
        const miss = 1000 - grams
        return {
          k3BatchCPlan: true,
          plannedDemandLevel: level,
          kind: type,
          variant: 'scale_read_diff',
          prompt: 'Lies ab und berechne, wie viel bis 1 kg fehlt.',
          scaleSvg: { grams, maxGrams: 1000 },
          equation: { left: 'Abgelesen / bis 1 kg:', answer: `${grams} g / ${miss} g` },
          solution: `Waage: ${grams} g, bis 1 kg fehlen ${miss} g`,
        }
      }
      const grams = mathPick(rng, [400, 600, 700])
      const bowl = 150
      return {
        k3BatchCPlan: true,
        plannedDemandLevel: level,
        kind: type,
        variant: 'scale_tare',
        prompt: `Die Schüssel mit Äpfeln wiegt laut Waage ${grams} g. Die leere Schüssel allein wiegt ${bowl} g. Wie schwer sind nur die Äpfel?`,
        scaleSvg: { grams, maxGrams: 1000 },
        statement: `Rechnung: ______________________   ·   Äpfel: _______ g`,
        solution: `${grams} g − ${bowl} g = ${grams - bowl} g`,
      }
    }

    case 'waagen_ergaenzen_kg': {
      if (level === 'AB_I') {
        const w1 = mathPick(rng, [250, 500, 200])
        const w2 = mathPick(rng, [250, 100, 200])
        const miss = 1000 - w1 - w2
        return {
          k3BatchCPlan: true,
          plannedDemandLevel: level,
          kind: type,
          variant: 'weights_sum',
          prompt: 'Ergänze die Gewichtssteine auf 1 kg.',
          equation: { left: `${w1} g + ${w2} g + _____ g = 1 kg`, answer: `${miss} g` },
          solution: `${w1} g + ${w2} g + ${miss} g = 1.000 g`,
        }
      }
      if (level === 'AB_II') {
        const w1 = 500
        const w2 = mathPick(rng, [150, 180, 220, 240])
        const miss = 1000 - w1 - w2
        return {
          k3BatchCPlan: true,
          plannedDemandLevel: level,
          kind: type,
          variant: 'weights_exact',
          prompt: 'Wie viel Gramm fehlen auf der rechten Waagschale bis 1 kg?',
          equation: { left: `${w1} g + ${w2} g + _____ g = 1 kg`, answer: `${miss} g` },
          solution: `${miss} g (${w1 + w2} g + ${miss} g = 1.000 g)`,
        }
      }
      const target = mathPick(rng, [750, 850, 650])
      return {
        k3BatchCPlan: true,
        plannedDemandLevel: level,
        kind: type,
        variant: 'weights_combine',
        prompt: `Du hast die Gewichtssteine 500 g, 200 g, 100 g, 100 g und 50 g. Welche Steine legst du auf, um genau ${target} g abzuwiegen?`,
        statement: `Ausgewählte Steine: ____________________________________`,
        solution:
          target === 750
            ? '500 g + 200 g + 50 g = 750 g'
            : target === 850
            ? '500 g + 200 g + 100 g + 50 g = 850 g'
            : '500 g + 100 g + 50 g = 650 g',
      }
    }

    case 'messbecher_fuellstand': {
      if (level === 'AB_I') {
        const ml = mathPick(rng, [200, 300, 450, 600, 750, 850])
        return {
          k3BatchCPlan: true,
          plannedDemandLevel: level,
          kind: type,
          variant: 'jug_read',
          prompt: 'Lies den Füllstand in ml ab.',
          jugSvg: { ml, maxMl: 1000 },
          equation: { left: 'Füllstand:', answer: `${ml} ml` },
          solution: `${ml} ml`,
        }
      }
      if (level === 'AB_II') {
        const ml = mathPick(rng, [350, 550, 650, 800])
        const miss = 1000 - ml
        return {
          k3BatchCPlan: true,
          plannedDemandLevel: level,
          kind: type,
          variant: 'jug_diff',
          prompt: 'Lies ab und berechne, wie viel bis 1 l fehlt.',
          jugSvg: { ml, maxMl: 1000 },
          equation: { left: 'Stand / bis 1 l:', answer: `${ml} ml / ${miss} ml` },
          solution: `${ml} ml; bis 1 l (1.000 ml) fehlen ${miss} ml`,
        }
      }
      const ml = mathPick(rng, [650, 750])
      const add = 400
      const total = ml + add
      return {
        k3BatchCPlan: true,
        plannedDemandLevel: level,
        kind: type,
        variant: 'jug_overflow',
        prompt: `Im 1-Liter-Messbecher sind ${ml} ml Saft. Lea möchte noch ${add} ml Wasser dazugießen. Läuft der Becher über? Begründe mit Rechnung.`,
        jugSvg: { ml, maxMl: 1000 },
        statement: `Rechnung: ______________________   ·   Antwort: ________________________`,
        solution: `Ja! ${ml} ml + ${add} ml = ${total} ml → ${total - 1000} ml zu viel (über 1.000 ml).`,
      }
    }

    case 'hohlmasse_ergaenzen_liter': {
      if (level === 'AB_I') {
        const ml = int(2, 8) * 100 + mathPick(rng, [0, 50])
        const miss = 1000 - ml
        return {
          k3BatchCPlan: true,
          plannedDemandLevel: level,
          kind: type,
          variant: 'liter_comp',
          prompt: 'Ergänze auf 1 l.',
          equation: { left: `${ml} ml + _____ ml = 1 l`, answer: `${miss} ml` },
          solution: `${ml} ml + ${miss} ml = 1.000 ml = 1 l`,
        }
      }
      if (level === 'AB_II') {
        const a = mathPick(rng, [250, 300, 350])
        const b = mathPick(rng, [200, 250, 350])
        const miss = 1000 - a - b
        return {
          k3BatchCPlan: true,
          plannedDemandLevel: level,
          kind: type,
          variant: 'liter_comp_two',
          prompt: 'Ergänze auf 1 Liter (1.000 ml).',
          equation: { left: `${a} ml + ${b} ml + _____ ml = 1 l`, answer: `${miss} ml` },
          solution: `${a} ml + ${b} ml = ${a + b} ml → es fehlen ${miss} ml`,
        }
      }
      const glass = mathPick(rng, [200, 250])
      const count = 1000 / glass
      return {
        k3BatchCPlan: true,
        plannedDemandLevel: level,
        kind: type,
        variant: 'liter_glasses',
        prompt: `Ein Glas fasst ${glass} ml. Wie viele volle Gläser ergeben genau 1 Liter? Und wie viele ml sind in ${count + 2} Gläsern?`,
        statement: `Für 1 l: _____ Gläser   ·   In ${count + 2} Gläsern: _______ ml`,
        solution: `${count} Gläser ergeben 1 l (1.000 ml); ${count + 2} Gläser = ${(count + 2) * glass} ml.`,
      }
    }

    case 'zeitpunkt_zeitdauer': {
      if (level === 'AB_I') {
        const startH = int(8, 15)
        const startM = mathPick(rng, [5, 10, 15, 20])
        const dur = mathPick(rng, [20, 25, 30, 35])
        const startTotal = startH * 60 + startM
        const endTotal = startTotal + dur
        return {
          k3BatchCPlan: true,
          plannedDemandLevel: level,
          kind: type,
          variant: 'time_dur_same_h',
          prompt: 'Berechne die Zeitdauer.',
          timeSpan: { start: fmtTime(startTotal), end: fmtTime(endTotal), durationMin: dur, hide: 'duration' },
          solution: `${dur} min`,
        }
      }
      if (level === 'AB_II') {
        const startH = int(8, 16)
        const startM = mathPick(rng, [35, 40, 45, 50])
        const dur = mathPick(rng, [30, 35, 40, 45])
        const startTotal = startH * 60 + startM
        const endTotal = startTotal + dur
        return {
          k3BatchCPlan: true,
          plannedDemandLevel: level,
          kind: type,
          variant: 'time_end_cross_h',
          prompt: 'Wann endet die Stunde? (Über die volle Stunde!)',
          timeSpan: { start: fmtTime(startTotal), end: fmtTime(endTotal), durationMin: dur, hide: 'end' },
          solution: `${fmtTime(endTotal)} (${fmtTime(startTotal)} + ${dur} min)`,
        }
      }
      const busStart = 14 * 60 + 25
      const ride = 48
      const arrive = busStart + ride
      return {
        k3BatchCPlan: true,
        plannedDemandLevel: level,
        kind: type,
        variant: 'time_timetable',
        prompt: `Fahrplan: Der Bus fährt um ${fmtTime(busStart)} ab und braucht ${ride} Minuten bis zum Freibad. Um 15:20 Uhr beginnt der Schwimmkurs. Schafft Tim es rechtzeitig?`,
        statement: `Ankunft: __________   ·   Antwort: ____________________________________`,
        solution: `Ankunft: ${fmtTime(arrive)} → Ja, Tim hat noch ${15 * 60 + 20 - arrive} Minuten Zeit.`,
      }
    }

    case 'zeiteinheiten_k3': {
      if (level === 'AB_I') {
        const isMinSec = index % 2 === 0
        if (isMinSec) {
          const min = int(2, 6)
          return {
            k3BatchCPlan: true,
            plannedDemandLevel: level,
            kind: type,
            variant: 'min_to_s',
            prompt: 'Rechne in Sekunden um.',
            equation: { left: `${min} min =`, answer: `${min * 60} s` },
            solution: `${min * 60} s`,
          }
        }
        const h = int(1, 3)
        const min = mathPick(rng, [15, 20, 30, 45])
        return {
          k3BatchCPlan: true,
          plannedDemandLevel: level,
          kind: type,
          variant: 'h_min_to_min',
          prompt: 'Rechne in Minuten um.',
          equation: { left: `${h} h ${min} min =`, answer: `${h * 60 + min} min` },
          solution: `${h * 60 + min} min`,
        }
      }
      if (level === 'AB_II') {
        const totalMin = mathPick(rng, [95, 110, 135, 145, 160, 195])
        const h = Math.floor(totalMin / 60)
        const m = totalMin % 60
        return {
          k3BatchCPlan: true,
          plannedDemandLevel: level,
          kind: type,
          variant: 'min_to_h_min',
          prompt: 'Rechne in Stunden und Minuten um.',
          equation: { left: `${totalMin} min =`, answer: `${h} h ${m} min` },
          solution: `${h} h ${m} min`,
        }
      }
      const h = 1
      const m = mathPick(rng, [25, 30, 40])
      return {
        k3BatchCPlan: true,
        plannedDemandLevel: level,
        kind: type,
        variant: 'time_60_error',
        prompt: `Fehlersuche: Ali schreibt „${h} h ${m} min = 1${m} min“. Warum ist das falsch? Korrigiere.`,
        statement: `Richtig: _______ min   ·   Begründung: ________________________________`,
        solution: `Falsch! 1 Stunde hat 60 Minuten (nicht 100) → ${h} h ${m} min = ${60 + m} min.`,
      }
    }

    case 'geld_schriftlich': {
      if (level === 'AB_I') {
        const a = int(12, 45) * 100 + mathPick(rng, [25, 30, 45, 50, 65])
        const b = int(11, 38) * 100 + mathPick(rng, [15, 20, 35, 40])
        return {
          k3BatchCPlan: true,
          plannedDemandLevel: level,
          kind: type,
          variant: 'money_add',
          prompt: 'Addiere schriftlich (Komma unter Komma!).',
          moneyGrid: { op: '+', aCents: a, bCents: b, resCents: a + b },
          solution: `${fmtEuro(a)} + ${fmtEuro(b)} = ${fmtEuro(a + b)}`,
        }
      }
      if (level === 'AB_II') {
        const a = int(35, 85) * 100 + mathPick(rng, [20, 35, 40])
        const b = int(12, 29) * 100 + mathPick(rng, [65, 75, 85])
        return {
          k3BatchCPlan: true,
          plannedDemandLevel: level,
          kind: type,
          variant: 'money_sub_carry',
          prompt: 'Subtrahiere schriftlich (Rückgeld berechnen).',
          moneyGrid: { op: '-', aCents: a, bCents: b, resCents: a - b },
          solution: `${fmtEuro(a)} − ${fmtEuro(b)} = ${fmtEuro(a - b)}`,
        }
      }
      const item1 = 1485
      const item2 = 760
      const paid = 2500
      const sum = item1 + item2
      const change = paid - sum
      return {
        k3BatchCPlan: true,
        plannedDemandLevel: level,
        kind: type,
        variant: 'money_shopping_two_step',
        prompt: `Einkauf: Ein Buch kostet ${fmtEuro(item1)}, ein Stifteset ${fmtEuro(item2)}. Du bezahlst mit ${fmtEuro(paid)}. Wie viel Rückgeld bekommst du?`,
        moneyGrid: { op: '+', aCents: item1, bCents: item2, resCents: sum },
        statement: `Gesamtpreis: ________   ·   Rückgeld von ${fmtEuro(paid)}: ________`,
        solution: `Gesamt: ${fmtEuro(sum)} → Rückgeld: ${fmtEuro(paid)} − ${fmtEuro(sum)} = ${fmtEuro(change)}`,
      }
    }
  }
}

const K3_BATCH_C_META: Record<K3BatchCType, { title: string; instruction: string }> = {
  laengen_umrechnen_einzeln_k3: { title: 'Längeneinheiten umrechnen (mm, cm, m, km)', instruction: 'Rechne die Längenangaben sicher in die gesuchte Einheit um.' },
  laengen_ergaenzen_km: { title: 'Auf 1 km ergänzen', instruction: 'Ergänze die Meterangaben auf genau 1 km (1.000 m).' },
  laengen_komma_k3: { title: 'Kommaschreibweise bei Längen (z.B. 1,45 m)', instruction: 'Wandle Längen zwischen Kommaschreibweise, m/cm und cm um.' },
  rechnen_laengen: { title: 'Rechnen mit Längen', instruction: 'Rechne mit den Längenangaben und achte auf gleiche Einheiten.' },
  gewichte_umrechnen_einzeln_k3: { title: 'Gewichte umrechnen (g, kg, t)', instruction: 'Rechne die Gewichtsangaben sicher in die gesuchte Einheit um.' },
  gewichte_ergaenzen_kg: { title: 'Auf 1 kg ergänzen', instruction: 'Ergänze die Grammangaben auf genau 1 kg (1.000 g).' },
  waagen_gewicht: { title: 'Gewicht an der Waage bestimmen', instruction: 'Lies das Gewicht an der Waage genau ab.' },
  waagen_ergaenzen_kg: { title: 'Gewichtsangaben auf 1 kg ergänzen', instruction: 'Ergänze die Gewichtssteine auf genau 1 kg (1.000 g).' },
  messbecher_fuellstand: { title: 'Messbecher ablesen (ml)', instruction: 'Lies den Füllstand am Messbecher in Millilitern ab.' },
  hohlmasse_ergaenzen_liter: { title: 'Auf 1 Liter ergänzen', instruction: 'Ergänze die Milliliterangaben auf genau 1 Liter (1.000 ml).' },
  zeitpunkt_zeitdauer: { title: 'Zeitpunkt & Zeitdauer berechnen', instruction: 'Berechne Zeitdauer oder Endzeitpunkt sicher über die volle Stunde.' },
  zeiteinheiten_k3: { title: 'Zeiteinheiten umrechnen (s, min, h)', instruction: 'Rechne Sekunden, Minuten und Stunden richtig um (1 h = 60 min, 1 min = 60 s).' },
  geld_schriftlich: { title: 'Schriftliches Rechnen mit Geldbeträgen (€ mit Komma)', instruction: 'Rechne schriftlich mit Euro und Cent – schreibe Komma unter Komma!' },
}

export function buildK3BatchCPlan(
  type: K3BatchCType,
  levels: MathTaskDemandLevel[],
  seedOffset = 0
): K3BatchCItem[] {
  return levels.map((level, index) => buildK3BatchCItem(type, level, index, seedOffset))
}

export function generateK3BatchCPlan(
  type: K3BatchCType,
  levels: MathTaskDemandLevel[],
  seedOffset?: number
): GeneratedTask {
  const safeLevels: MathTaskDemandLevel[] = levels.length ? levels.slice(0, 24) : ['AB_I']
  const seed = seedOffset ?? Math.floor(Math.random() * 17)
  const items = buildK3BatchCPlan(type, safeLevels, seed)
  return {
    id: 1,
    type,
    title: K3_BATCH_C_META[type].title,
    instruction: K3_BATCH_C_META[type].instruction,
    items,
    solutionItems: items.map(item => `${item.prefix} ${item.solution}`),
  }
}
