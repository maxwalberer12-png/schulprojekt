import { rowDensityChoices } from './taskRowDensity'
import { supportsTaskGraphicSize, taskGraphicColumns } from './taskGraphicSize'
import { isLocalLanguageType } from './generators/englisch/localTaskContract'
import { hasWorkGrid, workGridRows, workGridPrefix } from './mathWorkGrid'
import { SEPARATED_MATH_TASKS } from './separatedMathTasks'
import { balancedDemandSpans, isRelationDemandType, mathTaskDemandLevel } from './mathTaskDemandPlan'
import type { EnglishDialogueItem } from './curriculum/englisch/englisch'
import type { GeneratedTask } from '@/types/tools'

export const MATH_PAGE1_BUDGET = 900
export const MATH_SUBSEQUENT_BUDGET = 930
export const MATH_TASK_GAP = 12
export const MATH_MIN_MEANINGFUL_PAGE_HEIGHT = 500

/**
 * Verbindliche physische DIN-A4-Konstanten bei 96 CSS-DPI:
 * - A4 Hochformat: 210mm x 297mm = 794px x 1122px
 * - Druckränder (@page margin: 10mm 12mm): 38px oben/unten, 45.5px links/rechts
 * - Nutzbare Innenbreite: 186mm ≈ 703px
 * - Nutzbare Druckhöhe inkl. Kopf, Aufgaben und Fußzeile: 277mm ≈ 1040px (sicherer Netto-Satzspiegel)
 */
export const MATH_A4_WIDTH_PX = 794
export const MATH_A4_HEIGHT_PX = 1122
export const MATH_A4_INNER_WIDTH_PX = 703
export const MATH_A4_PRINTABLE_HEIGHT_PX = 1040
export const MATH_A4_DEFAULT_PAGE1_CHROME_PX = 132
export const MATH_A4_DEFAULT_SUBSEQUENT_CHROME_PX = 82
export const MATH_A4_SAFETY_BUFFER_PX = 8

/** Initial estimates must never consume the physical page budget permanently.
 * Only a residual overrun after stable DOM measurements justifies extra reserve. */
export function updateMathMeasurementSafetyBuffer(previous: number | undefined, overrunPx: number, measurementsStable: boolean): number {
  const current = previous ?? MATH_A4_SAFETY_BUFFER_PX
  return measurementsStable && overrunPx > 1 ? current + Math.ceil(overrunPx) + 2 : current
}

export type MathCompactionStage = 0 | 1 | 2

export interface MathMinSizePolicy {
  minInstructionFontPt: number
  minInstructionFontPx: number
  minDigitBoxMm: number
  minDigitBoxPx: number
  minWriteLineMm: number
  minWriteLinePx: number
  taskGapPxByStage: Record<MathCompactionStage, number>
}

export const MATH_MIN_SIZE_POLICY: Record<'k1_2' | 'k3_4', MathMinSizePolicy> = {
  k1_2: {
    minInstructionFontPt: 12,
    minInstructionFontPx: 16,
    minDigitBoxMm: 6,
    minDigitBoxPx: 24,
    minWriteLineMm: 9,
    minWriteLinePx: 34,
    taskGapPxByStage: { 0: 12, 1: 8, 2: 6 },
  },
  k3_4: {
    minInstructionFontPt: 10.5,
    minInstructionFontPx: 14,
    minDigitBoxMm: 6,
    minDigitBoxPx: 24,
    minWriteLineMm: 7.5,
    minWriteLinePx: 28,
    taskGapPxByStage: { 0: 12, 1: 8, 2: 6 },
  },
}

export function getMathMinSizePolicy(klassenstufe?: string | number): MathMinSizePolicy {
  const grade = Number.parseInt(String(klassenstufe || '1').replace(/[^\d]/g, ''), 10)
  return grade >= 3 ? MATH_MIN_SIZE_POLICY.k3_4 : MATH_MIN_SIZE_POLICY.k1_2
}

/**
 * Aufgaben mit echten Mess-/Zeichenmaßstäben (z. B. Lineal/Längen messen, Symmetriegitter,
 * Punktgitter, Zeichnen im Gitter) dürfen niemals über CSS-Transform/Zoom skaliert werden.
 */
export function isScaleExemptMathTask(task: GeneratedTask): boolean {
  if (hasWorkGrid(task)) return true
  const tType = (task.type || '').trim().toLowerCase()
  const tTitle = (task.title || '').trim().toLowerCase()
  const tInstr = (task.instruction || '').trim().toLowerCase()
  const meta = `${tType} ${tTitle} ${tInstr}`

  return (
    tType === 'laengen_messen' ||
    tType === 'achsensymmetrie' ||
    tType === 'achsensymmetrie_k3' ||
    tType === 'rechte_winkel_parallelen' ||
    tType === 'raum_gitter_zeichnen' ||
    /laengen_messen|lineal|miss mit dem lineal|achsensymmetrie|spiegelachse|punktgitter|geobrett|zeichne.*gitter/i.test(
      meta
    )
  )
}


const STRUCTURED_DEUTSCH_TYPE_RE = /^(anlaute|reimwoerter|silbenboegen|lueckenwoerter|buchstaben_training|lautverbindungen|erstlese_saetze|lese_mal_auftrag|artikel_zuordnen|einzahl_mehrzahl|wortarten_einfach|gross_kleinschreibung|abschreib_uebung|satzzeichen|schlangensaetze|purzelwoerter|silben_k2|lautbuchstabe_k2|silbentrennung_k2|wortbausteine_k2|gross_kleinschreibung_k2|nomen_verb_adjektiv_k2|artikel_k2|satzarten_k2|satzzeichen_k2|subjekt_praedikat_k2|komposita_k2|zeitformen_k2|woerterbuch_abc_k2|wortstamm_bausteine|zeitformen_3|vier_faelle_3|umstellprobe_3|subjekt_praedikat|dehnung_schaerfung_3|lesetext_3klasse|rechtschreib_strategien_3|aufsatz_vorgang_3|satzglieder_4_komplett|woertliche_rede_4|das_oder_dass|s_laute_4|futur_zeitstufen_4|adjektive_steigern_4|pronomen_praepositionen_4|lesetext_4klasse|aufsatz_brief_4|woerterbuch_profi_4|literatur_gedicht_3|text_ueberarbeiten_3|literatur_maerchen_4)$/

/** Reuse physical A4 measurement without relabelling German tasks as mathematics.
 * The hook's historical math* state/DOM names refer to this shared layout engine. */
export function usesMeasuredWorksheetLayout(formValues?: Record<string, string>, tasks?: GeneratedTask[]): boolean {
  if (/sach|hsu|heimat/i.test(formValues?.fach || '')) return !!tasks?.length && tasks.every(t=>/^hsu_(zuordnung|beschriftung|quiz|zeitstrahl|lueckentext)$/.test(t.type||''))
  if (/englisch/i.test(formValues?.fach || '')) return !!tasks?.length && tasks.every(t=>isLocalLanguageType(t.type))
  if (/deutsch/i.test(formValues?.fach || '')) {
    // Only the integrated structured sections are accepted here; legacy free-text
    // German output retains its separate renderer/layout contract.
    return !tasks?.length || tasks.every(task => (task.type==='raetsel_suchsel'||task.type==='raetsel_kreuzwort') || STRUCTURED_DEUTSCH_TYPE_RE.test(task.type || ''))
  }
  return isMathWorksheet(formValues, tasks)
}

const NON_MATH_TYPE_PATTERN =
  /^(?:silbenboegen|silbenbogen|anlaute|anlaut|purzelwoerter|purzelwort|lueckenwoerter|koenigsbuchstabe|lesespur|erstlesen|schlangensaetze|schlangensatz|artikel_nomen|wortarten|satzglieder|zeitformen|lesetext|rechtschreibung|schuettelsaetze|satzzeichen|reimwoerter|wortschlange|stolperwoerter|abschreibtext|pronomen|adjektive|verben|nomen|vorsilben|satzarten)$/i

/**
 * Prüft, ob ein Arbeitsblatt zum Fach Mathematik gehört.
 * Deutsch-, Sachunterricht- und Englisch-Blätter bleiben dadurch unangetastet.
 */
export function isMathWorksheet(
  formValues?: Record<string, string>,
  tasks?: GeneratedTask[]
): boolean {
  const rawFach = (formValues?.fach || '').trim().toLowerCase()
  if (rawFach) {
    if (
      rawFach.includes('deutsch') ||
      rawFach.includes('sach') ||
      rawFach.includes('hsu') ||
      rawFach.includes('heimat') ||
      rawFach.includes('natur') ||
      rawFach.includes('engl')
    ) {
      return false
    }
    if (rawFach.includes('mathe') || rawFach.includes('rechnen')) {
      return true
    }
  }

  if (Array.isArray(tasks) && tasks.length > 0) {
    const hasNonMathTask = tasks.some((t) =>
      NON_MATH_TYPE_PATTERN.test((t.type || '').trim())
    )
    if (hasNonMathTask) return false
  }

  return true
}

/**
 * Erkennt Aufgabenblöcke, deren `items`-Einträge Teil einer einzigen zusammenhängenden
 * Grafik oder Tabelle sind (z. B. Diagramm, Tabelle, Zahlenstrahl, Suchbild, Würfelnetze)
 * und deshalb nicht mitten im Block aufgeteilt werden dürfen.
 */
export function isCompositeSingleMathTask(task: GeneratedTask): boolean {
  if (hasWorkGrid(task)) return false
  const tType = (task.type || '').trim().toLowerCase()
  // Each item contains its own number line. The title-based fallback below is
  // reserved for tasks whose items belong to a single shared diagram.
  if (tType === 'zahlenstrahl_20' || tType === 'zahlenfolgen_entdecken_k2') return false
  const tTitle = (task.title || '').trim().toLowerCase()
  const tInstr = (task.instruction || '').trim().toLowerCase()
  const meta = `${tType} ${tTitle} ${tInstr}`

  if (
    tType === 'strichliste_zaehlen' ||
    tType === 'geometrie_formen_zaehlen' ||
    tType === 'raum_gitter_orientierung' ||
    tType === 'raum_pfeile_zaehlen' ||
    tType === 'raum_gitter_zeichnen' ||
    tType === 'zahlenstrahl_1000' ||
    tType === 'zahlenstrahl' ||
    tType === 'balkendiagramm_k3' ||
    tType === 'diagramm_k2' ||
    tType === 'diagramm' ||
    tType === 'tabelle_k2' ||
    tType === 'tabellen' ||
    tType === 'kombinatorik_k2' ||
    tType === 'wuerfelnetze'
  ) {
    return true
  }

  if (
    /säulendiagramm|balkendiagramm|zahlenstrahl|zählen und häufigkeiten|formen im kasten|formen (?:erkennen und )?zählen|wo befinden sich die formen|3x3-gitter|pfeile (?:zählen|erkennen)|zeichne an die richtige stelle|würfelnetz|wuerfelnetz/i.test(
      meta
    )
  ) {
    return true
  }

  return false
}

/**
 * Prüft, ob eine Rechengeschichte/Sachaufgabe im kompakten 2-Spalten-Kartenformat
 * (`RechengeschichteCard` mit `num1`, `num2`, `result`) gerendert wird oder als
 * vollbreite strukturierte Karte (`SachaufgabeStructuredCard` mit Rechen- und Antwortzeilen).
 */
function getWordProblemLayout(
  task: GeneratedTask,
  itemCount: number
): { isStructuredFullWidth: boolean; cols: number; rowHeight: number } {
  const tType = (task.type || '').trim().toLowerCase()
  const items = Array.isArray(task.items) ? task.items : []

  const hasCompactRechengeschichteItems =
    (tType === 'rechengeschichten' || tType === 'rechengeschichte') &&
    items.length > 0 &&
    items.every((it) => {
      if (!it || typeof it !== 'object') return false
      const obj = it as Record<string, unknown>
      return (
        typeof obj.num1 === 'number' &&
        typeof obj.num2 === 'number' &&
        typeof obj.result === 'number'
      )
    })

  if (hasCompactRechengeschichteItems) {
    const hasLargeNumbers = items.some((it) => {
      const obj = it as Record<string, unknown>
      return (
        Number(obj.num1) >= 100 ||
        Number(obj.num2) >= 100 ||
        Number(obj.result) >= 100
      )
    })
    const cols = itemCount === 1 || hasLargeNumbers ? 1 : 2
    return {
      isStructuredFullWidth: false,
      cols,
      rowHeight: 170,
    }
  }

  // `SachaufgabeStructuredCard` (1 Spalte, Frage + 3 Rechenzeilen + 2 Antwortzeilen)
  const isComplexK4 = tType === 'sachaufgaben_k4'
  return {
    isStructuredFullWidth: true,
    cols: 1,
    rowHeight: isComplexK4 ? 240 : 230,
  }
}

/**
 * Liefert die Spaltenanzahl des Aufgabenrasters im Mathematik-Schülerblatt,
 * damit Teilaufgaben-Splits bevorzugt an vollständigen Rasterzeilen erfolgen.
 */
export function getMathTaskGridCols(task: GeneratedTask, countOverride?: number): number {
  if (task.items.some(mathTaskDemandLevel)) return 1
  if (supportsTaskGraphicSize(task.type || '')) return taskGraphicColumns(task)
  if (task.rowDensity && rowDensityChoices(task.type || '').includes(task.rowDensity)) return task.rowDensity
  if (task.paginationGridCols) return task.paginationGridCols
  if (/^hsu_/.test(task.type || '') || isLocalLanguageType(task.type)) return 1
  // German sections use independent exercises, never the math fallback's three-item rows.
  if (STRUCTURED_DEUTSCH_TYPE_RE.test(task.type || '')) return 1
  if (task.type === 'laengen_messen') return 1
  if (task.type === 'zahlenraetsel') return 1
  if (task.type === 'zeit_entdecken') return 1
  if (task.type === 'sachaufgaben_entdecken_k2') return 1
  if (task.type === 'daten_entdecken_k2') return 1
  if (task.type === 'daten_entdecken') return 1
  if (task.type === 'sachaufgaben_entdecken') return 1
  if (task.type === 'stellenwerte_entdecken_k2') return 1
  if (task.type === 'orientierung_entdecken_k3') return 1
  if (task.type === 'geometrie_entdecken_k3') return 1
  if ((task.type === 'daten_entdecken_k4' || task.type === 'raum_entdecken_k4' || task.type === 'laengen_entdecken_k4' || task.type === 'gewichte_entdecken_k4' || task.type === 'hohlmasse_entdecken_k4' || task.type === 'sachaufgaben_entdecken_k4' || task.type === 'flaechen_entdecken_k4' || task.type === 'division_entdecken_k4' || task.type === 'multiplikation_entdecken_k4' || task.type === 'schriftlich_entdecken_k4' || task.type === 'orientierung_entdecken_k4' || task.type === 'sachaufgaben_entdecken_k3' || task.type === 'daten_entdecken_k3' || task.type === 'geld_entdecken_k3' || task.type === 'zeit_entdecken_k3' || task.type === 'hohlmasse_entdecken_k3' || task.type === 'gewichte_entdecken_k3' || task.type === 'laengen_entdecken_k3' || task.type === 'mult_div_entdecken_k3' || task.type === 'schriftlich_entdecken_k3' || task.type === 'plusminus_entdecken_k3')) return 1
  if (task.type === 'zahlenfolgen_entdecken_k2') return 1
  if (task.type === 'plusminus_entdecken_k2') return 1
  if (task.type === 'geld_entdecken_k2') return 1
  if (task.type === 'laengen_entdecken_k2') return 1
  if (task.type === 'zeit_entdecken_k2') return 1
  if (task.type === 'flaechen_rand_entdecken_k2') return 1
  if (task.type === 'koerper_symmetrie_entdecken_k2') return 1
  if (task.type === 'einmaleins_entdecken_k2' || task.type === 'division_entdecken_k2') return 1
  if (task.type === 'formen_entdecken' || task.type === 'lage_entdecken') return 1
  if (task.type === 'geld_entdecken') return 1
  if (task.type === 'verdoppeln_entdecken' || task.type === 'zehneruebergang_entdecken') return 1
  if (task.type === 'ohne_uebergang_entdecken') return 1
  if (task.type === 'orientierung_entdecken' || task.type === 'zahlenstrahl_20') return 1
  if (task.type === 'zerlegung_entdecken' || task.type === 'plusminus_entdecken') return 1
  if (hasWorkGrid(task)) return 1
  const separated = SEPARATED_MATH_TASKS[task.type || '']
  if (separated) return separated.renderer === 'verdoppeln_halbieren' ? 3 : 2
  const itemCount =
    countOverride !== undefined
      ? countOverride
      : Array.isArray(task.items)
      ? task.items.length
      : 3
  const tType = (task.type || '').trim().toLowerCase()
  const tTitle = (task.title || '').trim().toLowerCase()
  const tInstr = (task.instruction || '').trim().toLowerCase()
  const meta = `${tType} ${tTitle} ${tInstr}`

  if (/rechengeschicht|sachaufgabe|textaufgabe/i.test(meta)) {
    return getWordProblemLayout(task, itemCount).cols
  }

  if (
    tType === 'stellenwert_million' ||
    tType === 'flaeche_umfang' ||
    tType === 'kombinatorik_baumdiagramm' ||
    tType === 'wuerfelgebaeude_bauplan' ||
    tType === 'wahrscheinlichkeit_k3' ||
    tType === 'geometrie_muster_fortsetzen' ||
    tType === 'nachbarzahlen_k3' ||
    tType === 'nachbarzahlen_k2' ||
    tType === 'wochentage' ||
    tType === 'rechnen_gewichte_k4' ||
    (tType === 'geometrie_koerper' && !/koerpernetz|körpernetz/i.test(meta)) ||
    /flächeninhalt|umfang|baumdiagramm|würfelgebäude|wuerfelgebaeude|bauplan|wahrscheinlichkeit|muster (?:fortsetzen|fortführen)|nachbarhunderter|wochentag|gestern.*heute.*morgen/i.test(
      meta
    )
  ) {
    return 1
  }

  if (/schriftlich|ueberschlag/i.test(meta)) {
    const hasUeberschlag =
      /ueberschlag/i.test(meta) ||
      (Array.isArray(task.items) &&
        task.items.some(
          (it) =>
            typeof it === 'object' &&
            it !== null &&
            Boolean((it as Record<string, unknown>).ueberschlag)
        ))
    const isDivision =
      /division/i.test(meta) ||
      (Array.isArray(task.items) &&
        task.items.some(
          (it) =>
            (typeof it === 'object' &&
              it !== null &&
              (it as Record<string, unknown>).operation === ':') ||
            (typeof it === 'string' && it.includes(':'))
        ))
    return isDivision ? 1 : hasUeberschlag ? 2 : 3
  }

  if (
    tType === 'dienes_tausender' ||
    tType === 'hundertertafel' ||
    tType === 'hunderterfeld_punkte' ||
    tType === 'stellenwert_ze' ||
    tType === 'einmaleins_punktefeld' ||
    tType === 'einmaleins_tauschaufgaben' ||
    tType === 'einmaleins_umkehr' ||
    tType === 'halbschriftlich' ||
    tType === 'halbschriftlich_k3' ||
    tType === 'halbschriftlich_multiplikation' ||
    tType === 'halbschriftlich_division' ||
    tType === 'runden_k3' ||
    tType === 'runden' ||
    tType === 'runden_k4' ||
    tType === 'laengen_messen' ||
    tType === 'messbecher_ablesen' ||
    tType === 'waagen_ablesen' ||
    tType === 'achsensymmetrie' ||
    tType === 'achsensymmetrie_k3' ||
    tType === 'rechte_winkel_parallelen' ||
    tType === 'kalender_datum' ||
    tType === 'zahlenfolgen' ||
    tType === 'zeitspannen_k2' ||
    tType === 'uhrzeit_rechnen' ||
    tType === 'strichliste_ablesen' ||
    tType === 'strichliste_zeichnen' ||
    tType === 'geld_zaehlen' ||
    tType === 'geld_rechnen' ||
    tType === 'geld_vergleich' ||
    tType === 'geld_vergleich_k2' ||
    tType === 'laengen_umrechnen' ||
    tType === 'laengen_vergleich' ||
    tType === 'laengen_umrechnen_k3' ||
    tType === 'laengen_komma_k3' ||
    tType === 'rechnen_laengen' ||
    tType === 'laengen_komma_k4' ||
    tType === 'laengen_umrechnen_k4' ||
    tType === 'rechnen_laengen_k4' ||
    tType === 'gewichte_umrechnen_k3' ||
    tType === 'gewichte_umrechnen_k4' ||
    tType === 'bruchteile_groessen_k4' ||
    tType === 'zeiteinheiten_k3' ||
    tType === 'gewichte_hohlmasse' ||
    tType === 'rechnen_einheiten' ||
    tType === 'kopfrechnen_million' ||
    tType === 'nachbarzahlen' ||
    /dienes_tausender|tausenderbuch|hunderterplatten|hundertertafel|hunderterfeld|stellenwert_ze|einmaleins_punktefeld|einmaleins_tauschaufgaben|einmaleins_umkehr|halbschriftlich|runden|laengen_messen|lineal|messbecher|waage|achsensymmetrie|rechte_winkel|parallelen|kalender|datum|zahlenfolge|zeitspanne|strichliste|nachbarzahl|vorgänger|nachfolger/i.test(
      meta
    )
  ) {
    return 2
  }

  if (
    tType === 'uhrzeit_ablesen' ||
    tType === 'uhrzeit_zeichnen' ||
    (/uhrzeit|uhr/i.test(meta) && !/rechnen|zeitspanne|dauer/i.test(meta))
  ) {
    return 4
  }

  if (tType === 'schuettelboxen' || tType === 'schuettelbox' || /schüttelbox|schuettelbox/i.test(meta)) {
    return itemCount === 5 || itemCount >= 10 ? 5 : 4
  }

  if (tType === 'rechenhaeuser' || tType === 'rechenhaus' || /rechenhaus|rechenhäuser/i.test(meta)) {
    return itemCount >= 4 && itemCount !== 6 ? 4 : 3
  }

  if (tType === 'zahlenmauern' || tType === 'zahlenmauern_k3' || /zahlenmauer|rechenmauer/i.test(meta)) {
    if (task.items?.some(item => typeof item === 'object' && item !== null && 'rows' in item && Number(item.rows) >= 4)) return 2
    if (tType === 'zahlenmauern_k3') return 3
    return itemCount >= 4 && itemCount !== 6 ? 4 : 3
  }

  if (
    tType === 'rechendreiecke' ||
    tType === 'rechendreieck' ||
    tType === 'zwanzigerfeld' ||
    tType === 'zehnerfeld' ||
    tType === 'zehnerstopp' ||
    tType === 'analogie' ||
    tType === 'analogieaufgaben' ||
    tType === 'aufgabenfamilien' ||
    tType === 'aufgabenfamilie' ||
    tType === 'tausch_umkehraufgaben' ||
    /rechendreieck|zwanzigerfeld|zehnerfeld|zehnerstopp|stopp bei der 10|analogie|aufgabenfamilie/i.test(
      meta
    )
  ) {
    return itemCount === 4 ? 4 : 3
  }

  if (
    tType === 'zehnerstangen_einer' ||
    tType === 'dienes_blocks' ||
    tType === 'stellenwert_hze' ||
    tType === 'koerpernetze' ||
    /zehnerstangen|zehnerstange|einerw[uü]rfel|dienes_block|bündeln.*zehner|stellenwert_hze|hze|h-z-e|rechendreieck|zahlenmauer|zwanzigerfeld|zehnerfeld/i.test(
      meta
    ) ||
    (/dienes/i.test(meta) && !/tausend/i.test(meta))
  ) {
    return 3
  }

  return 3
}

/**
 * Teilaufgaben- und darstellungsabhängige Höhenschätzung (in CSS-Pixeln bei 96 DPI)
 * für Mathematik-Aufgabenblöcke auf DIN A4.
 */
export function estimateMathTaskHeight(
  task: GeneratedTask,
  countOverride?: number
): number {
  const itemCount =
    countOverride !== undefined
      ? countOverride
      : Array.isArray(task.items)
      ? task.items.length
      : 3
  if (itemCount <= 0) return 0

  if (hasWorkGrid(task)) {
    return 64 + task.items.slice(0, itemCount).reduce<number>((height, _, index) => {
      const single = { ...task, workGridRows: undefined, items: [task.items[index]], solutionItems: task.solutionItems ? [task.solutionItems[index]] : undefined }
      return height + estimateMathTaskHeight(single) + (workGridRows(task, index) ? (workGridRows(task, index) * 5 + 3) * 96 / 25.4 : 0) + 16
    }, 0)
  }
  const tType = (task.type || '').trim().toLowerCase()
  const tTitle = (task.title || '').trim().toLowerCase()
  const tInstr = (task.instruction || '').trim().toLowerCase()
  const meta = `${tType} ${tTitle} ${tInstr}`

  let h = 24
  if (tType === 'zahlenraetsel') return 80 + itemCount * 600
  if (tType === 'geometrie_entdecken_k3') return 80 + itemCount * 850
  if (tType === 'daten_entdecken_k4' || tType === 'raum_entdecken_k4' || tType === 'laengen_entdecken_k4' || tType === 'gewichte_entdecken_k4' || tType === 'hohlmasse_entdecken_k4' || tType === 'sachaufgaben_entdecken_k4' || tType === 'flaechen_entdecken_k4' || tType === 'division_entdecken_k4' || tType === 'multiplikation_entdecken_k4' || tType === 'schriftlich_entdecken_k4' || tType === 'orientierung_entdecken_k4' || tType === 'sachaufgaben_entdecken_k3' || tType === 'daten_entdecken_k3' || tType === 'geld_entdecken_k3' || tType === 'zeit_entdecken_k3' || tType === 'hohlmasse_entdecken_k3' || tType === 'gewichte_entdecken_k3' || tType === 'laengen_entdecken_k3') return 80 + (task.items.slice(0, itemCount) as Array<{ level?: string }>).reduce((height, item) => height + (item.level === 'AB_I' ? 160 : item.level === 'AB_II' ? 650 : 800), 0)
  if ((tType === 'mult_div_entdecken_k3' || tType === 'schriftlich_entdecken_k3' || tType === 'plusminus_entdecken_k3')) return 80 + (task.items.slice(0, itemCount) as Array<{ level?: string }>).reduce((height, item) => height + (item.level === 'AB_I' ? 300 : item.level === 'AB_II' ? 650 : 800), 0)
  if (tType === 'orientierung_entdecken_k3') return 80 + (task.items.slice(0, itemCount) as Array<{ level?: string }>).reduce((height, item) => height + (item.level === 'AB_I' ? 220 : item.level === 'AB_II' ? 560 : 750), 0)
  if (tType === 'sachaufgaben_entdecken_k2') return 80 + (task.items.slice(0, itemCount) as Array<{ level?: string }>).reduce((height, item) => height + (item.level === 'AB_I' ? 450 : item.level === 'AB_II' ? 650 : 800), 0)
  if (tType === 'daten_entdecken_k2') return 80 + (task.items.slice(0, itemCount) as Array<{ level?: string }>).reduce((height, item) => height + (item.level === 'AB_I' ? 580 : item.level === 'AB_II' ? 600 : 800), 0)
  if (tType === 'daten_entdecken') return 80 + (task.items.slice(0, itemCount) as Array<{ level?: string }>).reduce((height, item) => height + (item.level === 'AB_I' ? 260 : item.level === 'AB_II' ? 480 : 620), 0)
  if (tType === 'sachaufgaben_entdecken') return 80 + (task.items.slice(0, itemCount) as Array<{ level?: string }>).reduce((height, item) => height + (item.level === 'AB_I' ? 200 : item.level === 'AB_II' ? 480 : 600), 0)
  if (tType === 'stellenwerte_entdecken_k2') return 80 + (task.items.slice(0, itemCount) as Array<{ level?: string }>).reduce((height, item) => height + (item.level === 'AB_I' ? 400 : item.level === 'AB_II' ? 460 : 650), 0)
  if (tType === 'zahlenfolgen_entdecken_k2') return 80 + (task.items.slice(0, itemCount) as Array<{ level?: string }>).reduce((height, item) => height + (item.level === 'AB_I' ? 200 : item.level === 'AB_II' ? 420 : 650), 0)
  if (tType === 'plusminus_entdecken_k2') return 80 + (task.items.slice(0, itemCount) as Array<{ level?: string }>).reduce((height, item) => height + (item.level === 'AB_I' ? 160 : item.level === 'AB_II' ? 450 : 650), 0)
  if (tType === 'geld_entdecken_k2') return 80 + (task.items.slice(0, itemCount) as Array<{ level?: string }>).reduce((height, item) => height + (item.level === 'AB_I' ? 200 : item.level === 'AB_II' ? 460 : 700), 0)
  if (tType === 'laengen_entdecken_k2') return 80 + (task.items.slice(0, itemCount) as Array<{ level?: string }>).reduce((height, item) => height + (item.level === 'AB_I' ? 300 : item.level === 'AB_II' ? 600 : 800), 0)
  if (tType === 'zeit_entdecken_k2') return 80 + (task.items.slice(0, itemCount) as Array<{ level?: string }>).reduce((height, item) => height + (item.level === 'AB_I' ? 780 : item.level === 'AB_II' ? 600 : 800), 0)
  if (tType === 'flaechen_rand_entdecken_k2') return 80 + (task.items.slice(0, itemCount) as Array<{ level?: string }>).reduce((height, item) => height + (item.level === 'AB_I' ? 400 : item.level === 'AB_II' ? 650 : 850), 0)
  if (tType === 'koerper_symmetrie_entdecken_k2') return 80 + (task.items.slice(0, itemCount) as Array<{ level?: string }>).reduce((height, item) => height + (item.level === 'AB_I' ? 360 : item.level === 'AB_II' ? 750 : 850), 0)
  if (tType === 'einmaleins_entdecken_k2' || tType === 'division_entdecken_k2') return 80 + (task.items.slice(0, itemCount) as Array<{ level?: string }>).reduce((height, item) => height + (item.level === 'AB_I' ? 200 : item.level === 'AB_II' ? 460 : 650), 0)
  if (tType === 'formen_entdecken' || tType === 'lage_entdecken') return 80 + (task.items.slice(0, itemCount) as Array<{ level?: string }>).reduce((height, item) => height + (item.level === 'AB_I' ? (tType === 'lage_entdecken' ? 350 : 260) : item.level === 'AB_II' ? (tType === 'lage_entdecken' ? 650 : 480) : (tType === 'lage_entdecken' ? 800 : 650)), 0)
  if (tType === 'zeit_entdecken') return 80 + (task.items.slice(0, itemCount) as Array<{ level?: string }>).reduce((height, item) => height + (item.level === 'AB_I' ? 240 : item.level === 'AB_II' ? 380 : 650), 0)
  if (tType === 'geld_entdecken') return 80 + (task.items.slice(0, itemCount) as Array<{ level?: string }>).reduce((height, item) => height + (item.level === 'AB_I' ? 170 : item.level === 'AB_II' ? 330 : 600), 0)
  if (tType === 'verdoppeln_entdecken' || tType === 'zehneruebergang_entdecken') return 80 + (task.items.slice(0, itemCount) as Array<{ level?: string }>).reduce((height, item) => height + (item.level === 'AB_I' ? (tType === 'zehneruebergang_entdecken' ? 240 : 170) : item.level === 'AB_II' ? 350 : 570), 0)
  if (tType === 'ohne_uebergang_entdecken') return 80 + (task.items.slice(0, itemCount) as Array<{ level?: string }>).reduce((height, item) => height + (item.level === 'AB_I' ? 140 : item.level === 'AB_II' ? 350 : 580), 0)
  if (tType === 'zahlenstrahl_20') return 65 + itemCount * 170
  if (tType === 'orientierung_entdecken') return 80 + (task.items.slice(0, itemCount) as Array<{ level?: string; variant?: string }>).reduce((height, item) => height + (item.variant === 'estimateQuantity' ? 650 : item.variant === 'meanings' ? 430 : item.level === 'AB_I' ? 170 : item.level === 'AB_II' ? 300 : 470), 0)
  if (tType === 'zerlegung_entdecken' || tType === 'plusminus_entdecken') {
    // One column, generous writing/drawing room. DOM measurements refine this estimate.
    return 80 + (task.items.slice(0, itemCount) as Array<{ level?: string }>).reduce(
      (height, item) => height + (item.level === 'AB_I' ? 140 : item.level === 'AB_II' ? 330 : tType === 'plusminus_entdecken' ? 560 : 480), 0)
  }
  if (task.instruction && task.instruction.trim().length > 0) {
    const instrLen = task.instruction.trim().length
    if (instrLen > 120 || (/rechendreieck/i.test(meta) && instrLen > 80)) {
      h += 38
    } else {
      h += 14
    }
  }
  if (tType === 'raetsel_suchsel') {
    const cols = task.rowDensity || 1
    return h + Math.ceil(itemCount / cols) * 440
  }
  if (tType === 'raetsel_kreuzwort') return h + itemCount * 620
  if (tType === 'english_matching') return h + itemCount * 240
  if (tType === 'english_reading') return h + 170 + itemCount * 42
  if (tType === 'english_dialogue') return h + 60 + Math.ceil(itemCount / 2) * 140
  if (tType === 'english_listening') return h + 70 + itemCount * 65
  if (tType === 'english_sentences') return h + 60 + itemCount * 48
  if (tType === 'hsu_beschriftung') return h + itemCount * 360
  if (tType === 'hsu_zuordnung' || tType === 'hsu_quiz' || tType === 'hsu_zeitstrahl' || tType === 'hsu_lueckentext') return h + itemCount * 110

  // 1. Sachaufgaben & Rechengeschichten (nach tatsächlicher Teilaufgabenanzahl und Kartenform)
  if (/rechengeschicht|sachaufgabe|textaufgabe/i.test(meta)) {
    const layout = getWordProblemLayout(task, itemCount)
    const rows = Math.max(1, Math.ceil(itemCount / layout.cols))
    return h + rows * layout.rowHeight
  }

  // 2. Zusammenhängende Einzelgrafiken / Tabellen
  if (tType === 'diagramm_k2' || tType === 'balkendiagramm_k3' || /säulendiagramm|balkendiagramm|diagramm_k2/i.test(meta)) {
    return h + 300
  }
  if (tType === 'tabelle_k2' || /tabelle_k2/i.test(meta)) {
    return h + 290
  }
  if (tType === 'kombinatorik_k2' || /kombinatorik_k2/i.test(meta)) {
    return h + 320
  }
  if (tType === 'zahlenstrahl_1000' || tType === 'zahlenstrahl' || /zahlenstrahl/i.test(meta)) {
    return h + 205
  }
  if (tType === 'strichliste_zaehlen' || /zählen und häufigkeiten|formen im kasten/i.test(meta)) {
    return h + 180
  }
  if (tType === 'geometrie_formen_zaehlen' || /formen (?:erkennen und )?zählen/i.test(meta)) {
    return h + 220
  }
  if (tType === 'raum_gitter_orientierung' || /wo befinden sich die formen|3x3-gitter/i.test(meta)) {
    return h + 220
  }
  if (tType === 'raum_pfeile_zaehlen' || /pfeile (?:zählen|erkennen)|richtungen erkennen/i.test(meta)) {
    return h + 190
  }
  if (tType === 'raum_gitter_zeichnen' || /zeichne an die richtige stelle/i.test(meta)) {
    return h + 210
  }
  if (tType === 'wuerfelnetze' || /wuerfelnetz|würfelnetz/i.test(meta)) {
    const rows = Math.max(1, Math.ceil(itemCount / 2))
    return h + 28 + rows * 90
  }
  if (tType === 'zeitpunkt_zeitdauer') {
    return h + 40 + itemCount * 36
  }

  // 3. Einspaltige Karten- und Zeilenblöcke (skalieren linear mit itemCount)
  if (tType === 'stellenwert_million' || /stellenwert.*million/i.test(meta)) {
    return h + itemCount * 112
  }
  if (tType === 'flaeche_umfang' || /flaeche_umfang|flächeninhalt|umfang/i.test(meta)) {
    return h + itemCount * 105
  }
  if (tType === 'kombinatorik_baumdiagramm' || /baumdiagramm/i.test(meta)) {
    return h + itemCount * 185
  }
  if (tType === 'wuerfelgebaeude_bauplan' || /wuerfelgebaeude|würfelgebäude|bauplan/i.test(meta)) {
    return h + itemCount * 170
  }
  if (tType === 'wahrscheinlichkeit_k3' || /wahrscheinlichkeit/i.test(meta)) {
    return h + itemCount * 155
  }
  if (
    (tType === 'geometrie_koerper' || /geometrie_koerper|geometrische körper|körper & symmetrie/i.test(meta)) &&
    tType !== 'koerpernetze' &&
    !/koerpernetz|körpernetz/i.test(meta)
  ) {
    return h + itemCount * 95
  }
  if (tType === 'geometrie_muster_fortsetzen' || /muster (?:fortsetzen|fortführen)/i.test(meta)) {
    return h + itemCount * 75
  }
  if (tType === 'nachbarzahlen_k3' || /nachbarzahlen_k3|nachbarhunderter/i.test(meta)) {
    return h + itemCount * 62
  }
  if (tType === 'nachbarzahlen_k2') {
    return h + itemCount * 88
  }
  if (tType === 'wochentage' || /wochentag|gestern.*heute.*morgen/i.test(meta)) {
    return h + itemCount * 65
  }
  if (tType === 'rechnen_gewichte_k4') {
    return h + itemCount * 42
  }

  // 4. Schriftliches Rechnen & Überschlag (2 oder 3 Spalten mit Kästchengitter)
  if (/schriftlich|ueberschlag/i.test(meta)) {
    const hasUeberschlag =
      /ueberschlag/i.test(meta) ||
      (Array.isArray(task.items) &&
        task.items.some(
          (it) =>
            typeof it === 'object' &&
            it !== null &&
            Boolean((it as Record<string, unknown>).ueberschlag)
        ))
    const isDivision =
      /division/i.test(meta) ||
      (Array.isArray(task.items) &&
        task.items.some(
          (it) =>
            (typeof it === 'object' &&
              it !== null &&
              (it as Record<string, unknown>).operation === ':') ||
            (typeof it === 'string' && it.includes(':'))
        ))
    const cols = hasUeberschlag || isDivision ? 2 : 3
    const rows = Math.max(1, Math.ceil(itemCount / cols))
    const rowHeight = hasUeberschlag
      ? 155
      : isDivision
      ? 170
      : /subtraktion/i.test(meta)
      ? 140
      : 125
    return h + rows * rowHeight
  }

  // 5. Zweispaltige Grafik- und Strukturkarten (rows = Math.ceil(itemCount / 2))
  const rows2 = Math.max(1, Math.ceil(itemCount / 2))
  if (tType === 'einmaleins_punktefeld' || /einmaleins_punktefeld|multiplicationarray/i.test(meta)) {
    return h + rows2 * 190
  }
  if (tType === 'einmaleins_tauschaufgaben' || /einmaleins_tauschaufgaben/i.test(meta)) {
    return h + rows2 * 100
  }
  if (tType === 'einmaleins_umkehr' || /einmaleins_umkehr/i.test(meta)) {
    return h + rows2 * 145
  }
  if (/dienes_tausender|tausenderbuch|hunderterplatten/i.test(meta)) {
    return h + rows2 * 170
  }
  if (
    tType === 'hunderterfeld_punkte' ||
    /hunderterfeld|punktefeld.*10x10|10x10.*punkte/i.test(meta)
  ) {
    return h + rows2 * 275
  }
  if (tType === 'stellenwert_ze' || /stellenwert_ze/i.test(meta)) {
    return h + rows2 * 270
  }
  if (/hundertertafel/i.test(meta)) {
    return h + rows2 * 210
  }
  if (/halbschriftlich/i.test(meta)) {
    return h + rows2 * 130
  }
  if (tType === 'runden_k3') {
    return h + rows2 * 130
  }
  if (/runden/i.test(meta)) {
    return h + rows2 * 75
  }
  if (/laengen_messen|lineal/i.test(meta)) {
    return h + Math.ceil(itemCount / getMathTaskGridCols(task)) * 135
  }
  if (/messbecher|waage|waagen/i.test(meta)) {
    return h + rows2 * 150
  }
  if (/achsensymmetrie/i.test(meta)) {
    return h + rows2 * 175
  }
  if (/rechte_winkel|parallelen/i.test(meta)) {
    return h + rows2 * 145
  }
  if (/kalender|datum/i.test(meta)) {
    return h + rows2 * 90
  }
  if (/zahlenfolge/i.test(meta)) {
    return h + rows2 * 75
  }
  if (/zeitspanne|dauer|uhrzeit_rechnen/i.test(meta)) {
    return h + rows2 * 115
  }
  if (/strichliste/i.test(meta)) {
    return h + rows2 * 70
  }
  if (tType === 'geld_zaehlen' || /wie viel geld|münzen und scheine/i.test(meta)) {
    return h + rows2 * 85
  }
  if (
    tType === 'laengen_umrechnen' ||
    tType === 'laengen_vergleich' ||
    tType === 'laengen_umrechnen_k3' ||
    tType === 'laengen_komma_k3' ||
    tType === 'rechnen_laengen'
  ) {
    return h + rows2 * 85
  }
  if (
    tType === 'laengen_komma_k4' ||
    tType === 'laengen_umrechnen_k4' ||
    tType === 'rechnen_laengen_k4' ||
    tType === 'gewichte_umrechnen_k3' ||
    tType === 'gewichte_umrechnen_k4' ||
    tType === 'bruchteile_groessen_k4' ||
    tType === 'zeiteinheiten_k3' ||
    tType === 'gewichte_hohlmasse' ||
    tType === 'rechnen_einheiten' ||
    tType === 'geld_rechnen' ||
    tType === 'geld_vergleich' ||
    tType === 'geld_vergleich_k2' ||
    tType === 'kopfrechnen_million'
  ) {
    return h + rows2 * 52
  }
  if (tType === 'nachbarzahlen' || /nachbarzahl|vorgänger|nachfolger/i.test(meta)) {
    return h + rows2 * 50
  }

  // 6. Vier- und fünfspaltige Spezialraster
  if (/uhrzeit|uhr/i.test(meta)) {
    const rows4 = Math.max(1, Math.ceil(itemCount / 4))
    return h + rows4 * 135
  }
  if (/schüttelbox|schuettelbox/i.test(meta)) {
    const cols = itemCount === 5 || itemCount >= 10 ? 5 : 4
    const rows = Math.max(1, Math.ceil(itemCount / cols))
    return h + rows * 120
  }

  // 7. Dreispaltige Grafik- und Strukturkarten (rows = Math.ceil(itemCount / 3))
  const rows3 = Math.max(1, Math.ceil(itemCount / 3))
  if (
    tType === 'zehnerstangen_einer' ||
    tType === 'dienes_blocks' ||
    /zehnerstangen|zehnerstange|einerw[uü]rfel|dienes_block|bündeln.*zehner/i.test(meta) ||
    (/dienes/i.test(meta) && !/tausend/i.test(meta))
  ) {
    return h + rows3 * 165
  }
  if (/stellenwert_hze|hze|h-z-e/i.test(meta)) {
    return h + rows3 * 160
  }
  if (tType === 'koerpernetze' || /koerpernetz|körpernetz/i.test(meta)) {
    return h + rows3 * 115
  }
  if (/geld_komma|geld_rueckgeld|rückgeld/i.test(meta)) {
    return h + rows3 * 115
  }
  if (/rechendreieck/i.test(meta)) {
    return h + rows3 * 150
  }
  if (/zahlenmauer/i.test(meta)) {
    const wallRows = Math.max(3, ...(task.items || []).map(item => typeof item === 'object' && item !== null && 'rows' in item ? Number(item.rows) || 3 : 3))
    const cols = wallRows >= 4 ? 2 : tType !== 'zahlenmauern_k3' && itemCount >= 4 && itemCount !== 6 ? 4 : 3
    const rows = Math.ceil(itemCount / cols)
    return h + rows * (wallRows >= 4 ? wallRows * 26 + 32 : 110)
  }
  if (/rechenhaus|rechenhäuser/i.test(meta)) {
    const cols = itemCount >= 4 && itemCount !== 6 ? 4 : 3
    const rows = Math.ceil(itemCount / cols)
    return h + rows * 140
  }
  if (/zwanzigerfeld|zehnerfeld|punktefeld/i.test(meta)) {
    return h + rows3 * 105
  }
  if (/zehnerstopp|stopp bei der 10|in zwei schritten/i.test(meta)) {
    return h + rows3 * 105
  }
  if (/tausch|umkehr|aufgabenfamilie/i.test(meta)) {
    return h + rows3 * 110
  }
  if (/punktgitter|geobrett/i.test(meta)) {
    return h + rows3 * 115
  }
  if (/form|geometrie/i.test(meta)) {
    return h + rows3 * 110
  }
  if (/links|rechts|richtung/i.test(meta)) {
    return h + rows3 * 105
  }
  if (/einmaleins|malreihen|kernaufgaben|quadratzahlen/i.test(meta)) {
    return h + rows3 * 52
  }
  if (/geld|euro|cent/i.test(meta)) {
    return h + rows3 * 50
  }
  if (/größer|kleiner|gleich|< > =/i.test(meta)) {
    return h + rows3 * 45
  }
  if (/kopfrechnen|grundrechenart/i.test(meta)) {
    return h + rows3 * 45
  }

  return h + rows3 * 48
}

export function estimateMathPageHeight(tasks: GeneratedTask[]): number {
  let total = 0
  for (let i = 0; i < tasks.length; i++) {
    if (i > 0) total += MATH_TASK_GAP
    total += estimateMathTaskHeight(tasks[i])
  }
  return total
}

function usesUniformPaginationGrid(task: GeneratedTask): boolean {
  if (Array.isArray(task.items) && task.items.some(mathTaskDemandLevel)) return false
  if (supportsTaskGraphicSize(task.type || '')) return false
  if (hasWorkGrid(task)) return false
  if (task.rowDensity) return false
  if (/^hsu_/.test(task.type || '') || isLocalLanguageType(task.type)) return false
  if (STRUCTURED_DEUTSCH_TYPE_RE.test(task.type || '')) return false
  return getMathTaskGridCols(task) > 1
}

function createTaskSlice(
  task: GeneratedTask,
  start: number,
  end: number,
  isContinuation: boolean
): GeneratedTask {
  const { paginationGridCols: _prevPaginationGridCols, ...baseTask } = task
  const items = Array.isArray(task.items) ? task.items.slice(start, end) : []
  const hasSolutions = Array.isArray(task.solutionItems)
  const solutionItems = hasSolutions ? task.solutionItems!.slice(start, end) : undefined
  const baseTitle = (task.title || '').replace(/\s*\(Fortsetzung\)\s*$/i, '').trim()

  const dialogueWordBank = task.type === 'english_dialogue' && start > 0
    ? task.dialogueWordBank ?? (task.items as EnglishDialogueItem[]).find(item => item.wordBank?.length)?.wordBank
    : undefined

  return {
    ...baseTask,
    title: isContinuation ? `${baseTitle} (Fortsetzung)` : task.title,
    ...(usesUniformPaginationGrid(task) ? { paginationGridCols: getMathTaskGridCols(task) } : {}),
    instruction: isContinuation ? '' : task.instruction,
    items,
    ...(dialogueWordBank ? { dialogueWordBank } : {}),
    ...(task.workGridRows ? { workGridRows: task.workGridRows.slice(start, end), workGridItemOffset: (task.workGridItemOffset || 0) + start } : {}),
    ...(task.graphicStyleKeys ? { graphicStyleKeys: task.graphicStyleKeys.slice(start, end) } : {}),
    ...(hasSolutions ? { solutionItems } : {}),
  }
}

/**
 * Bestimmt die maximale Teilaufgabenanzahl `k` (`1 <= k < totalItems`),
 * die in das verfügbare Höhenbudget `availableBudget` passt.
 * Bevorzugt vollständige Rasterzeilen (Vielfache von `cols`), sofern dadurch
 * mindestens eine komplette Zeile gefüllt wird.
 */
function findFittingItemCount(
  task: GeneratedTask,
  availableBudget: number,
  allowSingleItemFallback: boolean
): number {
  const items = Array.isArray(task.items) ? task.items : []
  const total = items.length
  if (total <= 1) {
    const singleH = estimateMathTaskHeight(task, 1)
    return singleH <= availableBudget ? total : (allowSingleItemFallback ? 1 : 0)
  }

  let maxFitting = 0
  for (let k = 1; k < total; k++) {
    const h = estimateMathTaskHeight(task, k)
    if (h <= availableBudget) {
      maxFitting = k
    } else {
      break
    }
  }

  if (maxFitting === 0) {
    return allowSingleItemFallback ? 1 : 0
  }

  const cols = getMathTaskGridCols(task, maxFitting)
  if (cols > 1 && maxFitting >= cols) {
    const rowAligned = Math.floor(maxFitting / cols) * cols
    if (rowAligned >= 1) {
      return rowAligned
    }
  }

  return maxFitting
}

function isSplitContinuationPair(
  lastOfPrev: GeneratedTask | undefined,
  firstOfNext: GeneratedTask | undefined
): boolean {
  return Boolean(
    lastOfPrev &&
      firstOfNext &&
      lastOfPrev.id === firstOfNext.id &&
      /\(Fortsetzung\)/i.test(firstOfNext.title || '')
  )
}

/**
 * Rückwärts gerichteter Ausgleich über benachbarte Seitenpaare (von der letzten
 * Seite Richtung Seite 1):
 * 1) Verschiebt bei einer deutlich unterfüllten Folgeseite (`< minPageHeight`)
 *    zunächst ganze Aufgabenblöcke vom Ende der Vorgängerseite an den Anfang der
 *    Folgeseite, solange die Vorgängerseite sinnvoll gefüllt bleibt (`>= minPageHeight`)
 *    und sich die Höhendifferenz verbessert.
 * 2) Falls die Folgeseite danach weiterhin unterfüllt ist (`< minPageHeight`) und
 *    ein merklicher Höhenüberhang auf der Vorgängerseite besteht, darf der letzte
 *    teilbare mehrzeilige Aufgabenblock der Vorgängerseite entlang vollständiger
 *    Rasterzeilen (`cols`) zwischen beiden Seiten aufgeteilt werden (mit wiederholtem
 *    Abschnittstitel `(Fortsetzung)` auf der Folgeseite).
 */
function rebalanceMathPages(
  pages: GeneratedTask[][],
  page1Budget: number,
  subsequentBudget: number,
  minPageHeight: number
): GeneratedTask[][] {
  if (pages.length < 2) return pages

  const result = pages.map((p) => [...p])
  const minSplitPageHeight = Math.min(minPageHeight, 440)

  for (let pass = 0; pass < 2; pass++) {
    let changedInPass = false

    for (let idx = result.length - 1; idx >= 1; idx--) {
      let prevPage = result[idx - 1]
      let nextPage = result[idx]
      if (prevPage.length === 0 || nextPage.length === 0) continue

      const prevBudget = idx - 1 === 0 ? page1Budget : subsequentBudget
      const nextBudget = subsequentBudget

      if (isSplitContinuationPair(prevPage[prevPage.length - 1], nextPage[0])) {
        continue
      }

      // 1) Ganze Aufgabenblöcke rückwärts verschieben, solange sinnvoll
      while (prevPage.length > 1) {
        const lastTask = prevPage[prevPage.length - 1]
        const firstOfNext = nextPage[0]
        if (
          isSplitContinuationPair(lastTask, firstOfNext) ||
          (firstOfNext && lastTask.id === firstOfNext.id)
        ) {
          break
        }

        const hPrev = estimateMathPageHeight(prevPage)
        const hNext = estimateMathPageHeight(nextPage)
        if (hNext >= minPageHeight || hPrev <= hNext) {
          break
        }

        const candidatePrev = prevPage.slice(0, -1)
        const candidateNext = [lastTask, ...nextPage]
        const newHPrev = estimateMathPageHeight(candidatePrev)
        const newHNext = estimateMathPageHeight(candidateNext)

        if (
          newHPrev >= minPageHeight &&
          newHNext <= nextBudget &&
          Math.abs(newHPrev - newHNext) < Math.abs(hPrev - hNext)
        ) {
          prevPage = candidatePrev
          nextPage = candidateNext
          result[idx - 1] = prevPage
          result[idx] = nextPage
          changedInPass = true
        } else {
          break
        }
      }

      // 2) Zeilenbündige Teilung des letzten mehrzeiligen Aufgabenblocks der Vorgängerseite,
      //    falls die Folgeseite weiterhin deutlich unterfüllt ist und ein ganzer Blockwechsel
      //    nicht möglich oder ungünstiger wäre.
      const hPrev = estimateMathPageHeight(prevPage)
      const hNext = estimateMathPageHeight(nextPage)
      const lastTask = prevPage[prevPage.length - 1]
      const firstOfNext = nextPage[0]

      if (
        hNext < minPageHeight &&
        hPrev - hNext >= 160 &&
        lastTask &&
        Array.isArray(lastTask.items) &&
        lastTask.items.length > 1 &&
        !isCompositeSingleMathTask(lastTask) &&
        !isSplitContinuationPair(lastTask, firstOfNext) &&
        !(firstOfNext && firstOfNext.id === lastTask.id)
      ) {
        const totalItems = lastTask.items.length
        const cols = Math.max(1, getMathTaskGridCols(lastTask, totalItems))
        const totalRows = Math.ceil(totalItems / cols)

        if (totalRows >= 2) {
          const isLastAlreadyCont = /\(Fortsetzung\)/i.test(lastTask.title || '')
          let bestPrev: GeneratedTask[] | null = null
          let bestNext: GeneratedTask[] | null = null
          let bestDiff = Math.abs(hPrev - hNext)

          for (let keepRows = 1; keepRows < totalRows; keepRows++) {
            const keepCount = keepRows * cols
            if (keepCount < 1 || keepCount >= totalItems) continue

            const firstPart = createTaskSlice(
              lastTask,
              0,
              keepCount,
              isLastAlreadyCont
            )
            const secondPart = createTaskSlice(
              lastTask,
              keepCount,
              totalItems,
              true
            )

            const candidatePrev = [...prevPage.slice(0, -1), firstPart]
            const candidateNext = [secondPart, ...nextPage]
            const newHPrev = estimateMathPageHeight(candidatePrev)
            const newHNext = estimateMathPageHeight(candidateNext)
            const newDiff = Math.abs(newHPrev - newHNext)

            if (
              newHPrev <= prevBudget &&
              newHNext <= nextBudget &&
              Math.min(newHPrev, newHNext) >= minSplitPageHeight &&
              Math.min(newHPrev, newHNext) > Math.min(hPrev, hNext) + 60 &&
              newDiff + 60 < Math.abs(hPrev - hNext) &&
              newDiff < bestDiff
            ) {
              bestDiff = newDiff
              bestPrev = candidatePrev
              bestNext = candidateNext
            }
          }

          if (bestPrev && bestNext) {
            result[idx - 1] = bestPrev
            result[idx] = bestNext
            changedInPass = true
          }
        }
      }
    }

    if (!changedInPass) break
  }

  return result
}

export interface MathPaginationOptions {
  isTwoPageMode?: boolean
  /** Fill each page before continuing; never rebalance rows backwards. */
  fillPagesSequentially?: boolean

  page1Budget?: number
  subsequentBudget?: number
  minMeaningfulPageHeight?: number
}

/**
 * Dynamische, höhenbewusste Paginierung für Mathematik-Arbeitsblätter:
 * - Teilt überhohe Aufgabenblöcke wiederholt an Teilaufgaben-Grenzen (`items`),
 *   bis jeder Abschnitt in das Seitenbudget passt (`solutionItems` bleibt strikt parallel).
 * - Füllt eine noch spärlich belegte Seite sinnvoll auf, bevor ein großer mehrteiliger
 *   Block komplett auf die nächste Seite geschoben wird.
 * - Verhindert im 2-Seiten-Modus das blinde Halbieren einer einzelnen bereits passenden
 *   Seite nach Aufgabenblockanzahl in zwei halbleere Seiten.
 */
export function paginateMathTasks(
  allTasks: GeneratedTask[],
  options: MathPaginationOptions = {}
): GeneratedTask[][] {
  if (!Array.isArray(allTasks) || allTasks.length === 0) return [[]]

  const PAGE1_BUDGET = options.page1Budget ?? MATH_PAGE1_BUDGET
  const SUBSEQUENT_BUDGET = options.subsequentBudget ?? MATH_SUBSEQUENT_BUDGET
  const MIN_PAGE_HEIGHT = options.minMeaningfulPageHeight ?? MATH_MIN_MEANINGFUL_PAGE_HEIGHT
  const isTwoPageMode = Boolean(options.isTwoPageMode)

  const resultPages: GeneratedTask[][] = []
  let currentPage: GeneratedTask[] = []
  let currentHeight = 0
  let isFirstPage = true

  const getBudget = () => (isFirstPage ? PAGE1_BUDGET : SUBSEQUENT_BUDGET)

  for (let i = 0; i < allTasks.length; i++) {
    const originalTask = allTasks[i]
    const taskH = estimateMathTaskHeight(originalTask)
    const gap = currentPage.length > 0 ? MATH_TASK_GAP : 0
    const budget = getBudget()

    // Fall 1: Passt komplett auf die aktuelle Seite
    if (currentHeight + gap + taskH <= budget) {
      currentPage.push(originalTask)
      currentHeight += gap + taskH
      continue
    }

    const canSplitTask =
      Array.isArray(originalTask.items) &&
      originalTask.items.length > 1 &&
      !isCompositeSingleMathTask(originalTask)

    let remainingTask: GeneratedTask = originalTask
    let isContinuation = false

    // Fall 2a: Aktuelle Seite hat bereits Inhalt. Prüfe, ob Teilaufgaben noch auf die Seite passen,
    // um den verfügbaren Platz auf der Seite optimal auszunutzen.
    if (currentPage.length > 0 && canSplitTask) {
      const remainingBudgetOnPage = budget - currentHeight - gap
      const fitCount = findFittingItemCount(remainingTask, remainingBudgetOnPage, false)

      let shouldSplitInFall2a = fitCount > 0
      if (!options.fillPagesSequentially && shouldSplitInFall2a && i === allTasks.length - 1 && taskH <= SUBSEQUENT_BUDGET) {
        const remSlice = createTaskSlice(remainingTask, fitCount, remainingTask.items.length, true)
        const remH = estimateMathTaskHeight(remSlice)
        if (currentHeight >= MIN_PAGE_HEIGHT && remH < Math.min(MIN_PAGE_HEIGHT, 440)) {
          shouldSplitInFall2a = false
        }
      }

      if (shouldSplitInFall2a) {
        const firstPart = createTaskSlice(remainingTask, 0, fitCount, false)
        currentPage.push(firstPart)
        resultPages.push(currentPage)

        currentPage = []
        currentHeight = 0
        isFirstPage = false

        remainingTask = createTaskSlice(
          remainingTask,
          fitCount,
          remainingTask.items.length,
          true
        )
        isContinuation = true
      } else {
        resultPages.push(currentPage)
        currentPage = []
        currentHeight = 0
        isFirstPage = false
      }
    } else if (currentPage.length > 0) {
      resultPages.push(currentPage)
      currentPage = []
      currentHeight = 0
      isFirstPage = false
    }

    // Fall 2b: Auf frischer Seite wiederholt an Teilaufgaben-Grenzen teilen,
    // solange der verbleibende Block das Seitenbudget überschreitet.
    while (
      Array.isArray(remainingTask.items) &&
      remainingTask.items.length > 1 &&
      !isCompositeSingleMathTask(remainingTask) &&
      estimateMathTaskHeight(remainingTask) > getBudget()
    ) {
      const pageBudget = getBudget()
      const fitCount = findFittingItemCount(remainingTask, pageBudget, false)
      if (fitCount === 0) {
        // Even a single item/row cannot fit within budget — cannot split further
        break
      }
      const safeCount = Math.max(1, Math.min(fitCount, remainingTask.items.length - 1))

      const chunk = createTaskSlice(remainingTask, 0, safeCount, isContinuation)
      resultPages.push([chunk])

      remainingTask = createTaskSlice(
        remainingTask,
        safeCount,
        remainingTask.items.length,
        true
      )
      isContinuation = true
      isFirstPage = false
    }

    currentPage.push(remainingTask)
    currentHeight = estimateMathTaskHeight(remainingTask)
  }

  if (currentPage.length > 0) {
    resultPages.push(currentPage)
  }

  // Additional pages are created only by actual overflow, never by the mode alone.

  // Optional backward balancing for legacy callers; the interactive preview
  // fills pages sequentially instead of moving already fitting rows away.
  // Rückwärts gerichteter Ausgleich über alle benachbarten Seitenpaare
  //    (verhindert fast leere Restseiten am Ende mehrseitiger Blätter, sowohl durch
  //    Verschieben ganzer Aufgabenblöcke als auch durch zeilenbündige Teilung mehrzeiliger
  //    teilbarer Blöcke unter Wahrung von Reihenfolge, Lösungszuordnung und Abschnittstiteln).
  if (!options.fillPagesSequentially && resultPages.length >= 2) {
      return rebalanceMathPages(
      resultPages,
      PAGE1_BUDGET,
      SUBSEQUENT_BUDGET,
      MIN_PAGE_HEIGHT
    )
  }

  return resultPages
}

export interface TaskDomMeasurement {
  taskId: string
  totalHeightPx: number
  headerHeightPx?: number
  continuationHeaderHeightPx?: number
  bodyHeightPx?: number
  itemCount?: number
  gridCols?: number
  rowHeightsPx?: number[]
  /** Individual one-column investigations, keyed by their stable exercise prefix. */
  itemHeightsByPrefixPx?: Record<string, number>
  systematicRowExtraPx?: number
}

export interface MathDomMeasurementSnapshot {
  innerWidthPx?: number
  printableHeightPx?: number
  page1ChromeHeightPx?: number
  subsequentChromeHeightPx?: number
  footerHeightPx?: number
  safetyBufferPx?: number
  compactionStage?: MathCompactionStage
  tasks: Record<string, TaskDomMeasurement>
}

export interface OversizedMathTaskInfo {
  taskId: string
  title: string
  type: string
  measuredHeightPx: number
  budgetPx: number
  scaleExempt: boolean
}

export interface MathPaginationIntegrityReport {
  valid: boolean
  expectedTaskIds: string[]
  actualTaskIds: string[]
  expectedTotalItems: number
  actualTotalItems: number
  solutionAlignmentValid: boolean
  mismatches: string[]
}

export interface MathPaginationLayoutResult {
  pages: GeneratedTask[][]
  compactionStage: MathCompactionStage
  taskGapPx: number
  page1BudgetPx: number
  subsequentBudgetPx: number
  pageHeightsPx: number[]
  singlePageOverflow: boolean
  singlePageOverflowPageCount: number
  oversizedTasks: OversizedMathTaskInfo[]
  usedDomMeasurements: boolean
  integrity: MathPaginationIntegrityReport
}

export function resolveMathBudgetsFromSnapshot(
  snapshot?: MathDomMeasurementSnapshot | null,
  options: MathPaginationOptions = {},
  compactionStage: MathCompactionStage = 0
): { page1Budget: number; subsequentBudget: number; taskGap: number } {
  const stageGapMap: Record<MathCompactionStage, number> = { 0: 12, 1: 8, 2: 6 }
  const taskGap = stageGapMap[compactionStage] ?? MATH_TASK_GAP
  const stageChromeBonus = 0 // Only actual task gaps change; never invent extra physical page height.

  if (options.page1Budget !== undefined && options.subsequentBudget !== undefined) {
    return {
      page1Budget: options.page1Budget + stageChromeBonus,
      subsequentBudget: options.subsequentBudget + stageChromeBonus,
      taskGap,
    }
  }

  const hasChromeMeasurements =
    snapshot &&
    (snapshot.printableHeightPx !== undefined ||
      snapshot.page1ChromeHeightPx !== undefined ||
      snapshot.subsequentChromeHeightPx !== undefined ||
      snapshot.footerHeightPx !== undefined)

  if (!hasChromeMeasurements) {
    return {
      page1Budget: (options.page1Budget ?? MATH_PAGE1_BUDGET) + stageChromeBonus,
      subsequentBudget: (options.subsequentBudget ?? MATH_SUBSEQUENT_BUDGET) + stageChromeBonus,
      taskGap,
    }
  }

  const printableH = snapshot?.printableHeightPx ?? MATH_A4_PRINTABLE_HEIGHT_PX
  const footerH = snapshot?.footerHeightPx ?? 28
  const safetyPx = snapshot?.safetyBufferPx ?? MATH_A4_SAFETY_BUFFER_PX
  const p1Chrome =
    snapshot?.page1ChromeHeightPx ?? MATH_A4_DEFAULT_PAGE1_CHROME_PX - footerH
  const subChrome =
    snapshot?.subsequentChromeHeightPx ?? MATH_A4_DEFAULT_SUBSEQUENT_CHROME_PX - footerH

  const computedP1 = Math.max(
    240,
    Math.floor(printableH - p1Chrome - footerH - safetyPx + stageChromeBonus)
  )
  const computedSub = Math.max(
    240,
    Math.floor(printableH - subChrome - footerH - safetyPx + stageChromeBonus)
  )

  return {
    page1Budget: options.page1Budget ?? computedP1,
    subsequentBudget: options.subsequentBudget ?? computedSub,
    taskGap,
  }
}

export function measureMathTaskHeightWithSnapshot(
  task: GeneratedTask,
  snapshot?: MathDomMeasurementSnapshot | null,
  countOverride?: number,
  _compactionStage: MathCompactionStage = 0
): number {
  const totalItems = Array.isArray(task.items) ? task.items.length : 3
  const targetCount = countOverride !== undefined ? countOverride : totalItems
  if (targetCount <= 0) return 0

  const taskKey = String(task.id ?? '')
  const measured = snapshot?.tasks?.[taskKey]
  const stageHeaderSaved = 0 // Headers and writing fields retain their physical size.

  if (!measured || !(measured.totalHeightPx > 0)) {
    const est = estimateMathTaskHeight(task, targetCount)
    return Math.max(24, est - stageHeaderSaved)
  }

  const measuredItemCount =
    measured.itemCount && measured.itemCount > 0 ? measured.itemCount : totalItems
  const isCont =
    /\(Fortsetzung\)/i.test(task.title || '') &&
    !(task.instruction && task.instruction.trim().length > 0)

  const defaultHeader =
    task.instruction && task.instruction.trim().length > 0
      ? task.instruction.trim().length > 120
        ? 62
        : 38
      : 24
  const baseHeaderH =
    measured.headerHeightPx !== undefined && measured.headerHeightPx >= 0
      ? measured.headerHeightPx
      : Math.min(defaultHeader, Math.max(20, Math.round(measured.totalHeightPx * 0.18)))
  const contHeaderH =
    measured.continuationHeaderHeightPx !== undefined && measured.continuationHeaderHeightPx >= 0
      ? measured.continuationHeaderHeightPx
      : Math.min(26, baseHeaderH)
  const headerH = Math.max(16, (isCont ? contHeaderH : baseHeaderH) - stageHeaderSaved)

  const bodyH =
    measured.bodyHeightPx !== undefined && measured.bodyHeightPx > 0
      ? measured.bodyHeightPx
      : Math.max(16, measured.totalHeightPx - baseHeaderH)

  const sizedGraphics = supportsTaskGraphicSize(task.type || '')
  if ((sizedGraphics || task.items.some(mathTaskDemandLevel)) && targetCount === measuredItemCount && !isCont) return Math.ceil(measured.totalHeightPx)
  const individualHeights = measured.itemHeightsByPrefixPx
  if (individualHeights && task.items.length) {
    const resolveHeight = (item: unknown, index: number): number | undefined => {
      if (hasWorkGrid(task)) return individualHeights[workGridPrefix(task, index)]
      const prefix = typeof item === 'object' && item !== null ? ((item as { prefix?: string }).prefix || ((/^hsu_/.test(task.type||'') || isLocalLanguageType(task.type)) ? (item as {id?:string}).id : undefined)) : undefined
      return prefix ? individualHeights[prefix] : undefined
    }
    const heights = task.items.slice(0, targetCount).map(resolveHeight)
    if (heights.length === targetCount && heights.every(height => typeof height === 'number' && height > 0)) {
      const computeSectionHeight = (itemHeights: number[], itemSlice: unknown[]): number => {
        if (itemSlice.some(mathTaskDemandLevel) || task.type === 'zahlenraetsel') {
          const rows: number[] = []
          let used = 0
          const carry = (itemSlice[0] as {carryPlan?:boolean})?.carryPlan
          const capacity = 12
          const spans = balancedDemandSpans(task.type || '', itemSlice, task.rowDensity)
          const effectiveSpans = task.type === 'zahlenraetsel' && !itemSlice.some(mathTaskDemandLevel)
            ? itemSlice.map(() => 6)
            : task.type === 'zwanzigerfeld'
            ? itemSlice.map(x => mathTaskDemandLevel(x) === 'AB_I' ? 4 : 12)
            : spans
          itemHeights.forEach((height, index) => {
            const span = effectiveSpans[index]
            if (!used || used + span > capacity) {
              rows.push(height)
              used = span
            } else {
              rows[rows.length - 1] = Math.max(rows[rows.length - 1], height)
              used += span
            }
          })
          const rowGap = !carry && task.type && isRelationDemandType(task.type) ? 4 : 8
          return rows.reduce((sum, height) => sum + height, 0) + Math.max(0, rows.length - 1) * rowGap
        }
        const separatedGrid = Boolean(SEPARATED_MATH_TASKS[task.type || ''] && !SEPARATED_MATH_TASKS[task.type || ''].renderer)
        if (task.rowDensity || sizedGraphics || separatedGrid) {
          const columns = getMathTaskGridCols(task)
          let rowsHeight = 0
          for (let i = 0; i < itemHeights.length; i += columns) rowsHeight += Math.max(...itemHeights.slice(i, i + columns))
          const graphicSpacing = sizedGraphics || separatedGrid ? 12 + Math.max(0, Math.ceil(itemHeights.length / columns) - 1) * 12 : 0
          return rowsHeight + graphicSpacing
        }
        return itemHeights.reduce<number>((sum, height) => sum + height, 0)
      }

      const hasSharedBodyOverhead = /^english_(reading|listening|dialogue|sentences)$/.test(task.type || '')
      const computedHeight = computeSectionHeight(heights as number[], task.items.slice(0, targetCount))
      if (!hasSharedBodyOverhead) {
        return Math.ceil(headerH + computedHeight)
      }
      const allHeights = task.items.map(resolveHeight)
      const hasAllHeights = allHeights.every(height => typeof height === 'number' && height > 0)
      const fullIndividualHeight = hasAllHeights
        ? computeSectionHeight(allHeights as number[], task.items)
        : computedHeight
      const fixedBodyOverhead = Math.max(0, bodyH - fullIndividualHeight)

      if (targetCount === measuredItemCount && !isCont && measured.totalHeightPx > 0) {
        return Math.max(Math.ceil(headerH + computedHeight + fixedBodyOverhead), Math.ceil(measured.totalHeightPx))
      }
      return Math.ceil(headerH + computedHeight + fixedBodyOverhead)
    }
  }

  if (
    targetCount === measuredItemCount &&
    !isCont &&
    stageHeaderSaved === 0
  ) {
    return Math.ceil(measured.totalHeightPx)
  }

  const cols =
    measured.gridCols && measured.gridCols > 0
      ? measured.gridCols
      : Math.max(1, getMathTaskGridCols(task, measuredItemCount))
  const measuredRows = Math.max(1, Math.ceil(measuredItemCount / cols))
  const targetRows = Math.max(1, Math.ceil(targetCount / cols))

  // A discovery house has more floors and a prompt. Its extra height belongs
  // only to the chunk containing that item, rather than every average row.
  if ((measured.systematicRowExtraPx || 0) > 0) {
    const extra = measured.systematicRowExtraPx!
    const regularRow = Math.max(16, (bodyH - extra) / measuredRows)
    const containsDiscovery = task.items.some(item => typeof item === 'object' && item !== null && (item as Record<string, unknown>).systematic === true)
    return Math.ceil(headerH + targetRows * regularRow + (containsDiscovery ? extra : 0))
  }

  if (Array.isArray(measured.rowHeightsPx) && measured.rowHeightsPx.length >= targetRows) {
    let rowSum = 0
    for (let r = 0; r < targetRows; r++) {
      rowSum += measured.rowHeightsPx[r]
    }
    return Math.ceil(headerH + rowSum)
  }

  const perRowHeight = bodyH / measuredRows
  return Math.ceil(headerH + targetRows * perRowHeight)
}

export function measureMathPageHeightWithSnapshot(
  tasks: GeneratedTask[],
  snapshot?: MathDomMeasurementSnapshot | null,
  compactionStage: MathCompactionStage = 0
): number {
  const stageGapMap: Record<MathCompactionStage, number> = { 0: 12, 1: 8, 2: 6 }
  const gap = stageGapMap[compactionStage] ?? MATH_TASK_GAP
  let total = 0
  for (let i = 0; i < tasks.length; i++) {
    if (i > 0) total += gap
    total += measureMathTaskHeightWithSnapshot(tasks[i], snapshot, undefined, compactionStage)
  }
  return total
}

function worksheetRowSpans(task: GeneratedTask) {
  if (task.type === 'zahlenraetsel' && !task.items.some(mathTaskDemandLevel)) return task.items.map(() => 6)
  if (task.type === 'zwanzigerfeld') return task.items.map(x => mathTaskDemandLevel(x) === 'AB_I' ? 4 : 12)
  return balancedDemandSpans(task.type || '', task.items, task.rowDensity)
}

function findFittingItemCountWithSnapshot(
  task: GeneratedTask,
  availableBudget: number,
  allowSingleItemFallback: boolean,
  snapshot?: MathDomMeasurementSnapshot | null,
  compactionStage: MathCompactionStage = 0
): number {
  const items = Array.isArray(task.items) ? task.items : []
  const total = items.length
  if (total <= 1) {
    const singleH = measureMathTaskHeightWithSnapshot(task, snapshot, 1, compactionStage)
    return singleH <= availableBudget ? total : (allowSingleItemFallback ? 1 : 0)
  }

  let maxFitting = 0
  for (let k = 1; k < total; k++) {
    const h = measureMathTaskHeightWithSnapshot(task, snapshot, k, compactionStage)
    if (h <= availableBudget) {
      maxFitting = k
    } else {
      break
    }
  }

  if (maxFitting === 0) {
    return allowSingleItemFallback ? 1 : 0
  }

  // Keep complete visual rows together when a page ends between two neighbours.
  if (task.items.some(mathTaskDemandLevel) || task.type === 'zahlenraetsel') {
    const spans = worksheetRowSpans(task)
    let used = 0, end = 0
    for (let i = 0; i < maxFitting; i++) {
      if (used + spans[i] > 12) used = 0
      used += spans[i]
      if (used + spans[i + 1] > 12) end = i + 1
    }
    return end || (allowSingleItemFallback ? 1 : 0)
  }
  const measuredCols = snapshot?.tasks?.[String(task.id ?? '')]?.gridCols
  const cols =
    measuredCols && measuredCols > 0 ? measuredCols : getMathTaskGridCols(task, maxFitting)
  if (cols > 1 && maxFitting >= cols) {
    const rowAligned = Math.floor(maxFitting / cols) * cols
    if (rowAligned >= 1) {
      return rowAligned
    }
  }

  return maxFitting
}

function rebalanceMathPagesWithSnapshot(
  pages: GeneratedTask[][],
  page1Budget: number,
  subsequentBudget: number,
  minPageHeight: number,
  snapshot?: MathDomMeasurementSnapshot | null,
  compactionStage: MathCompactionStage = 0
): GeneratedTask[][] {
  if (pages.length < 2) return pages

  const result = pages.map((p) => [...p])
  const minSplitPageHeight = Math.min(minPageHeight, 440)

  for (let pass = 0; pass < 2; pass++) {
    let changedInPass = false

    for (let idx = result.length - 1; idx >= 1; idx--) {
      let prevPage = result[idx - 1]
      let nextPage = result[idx]
      if (prevPage.length === 0 || nextPage.length === 0) continue

      const prevBudget = idx - 1 === 0 ? page1Budget : subsequentBudget
      const nextBudget = subsequentBudget

      if (isSplitContinuationPair(prevPage[prevPage.length - 1], nextPage[0])) {
        // A nearly empty last page should keep the whole task together when it fits.
        // Merge only the adjacent slices, preserving their item/solution order.
        if (prevPage.length > 1) {
          const first = prevPage[prevPage.length - 1]
          const second = nextPage[0]
          const merged: GeneratedTask = {
            ...first,
            items: [...first.items, ...second.items],
            ...(first.workGridRows || second.workGridRows ? { workGridRows: [...(first.workGridRows || first.items.map(() => 0)), ...(second.workGridRows || second.items.map(() => 0))] } : {}),
            ...(first.solutionItems && second.solutionItems
              ? { solutionItems: [...first.solutionItems, ...second.solutionItems] }
              : {}),
          }
          const candidatePrev = prevPage.slice(0, -1)
          const candidateNext = [merged, ...nextPage.slice(1)]
          const oldPrev = measureMathPageHeightWithSnapshot(prevPage, snapshot, compactionStage)
          const oldNext = measureMathPageHeightWithSnapshot(nextPage, snapshot, compactionStage)
          const newPrev = measureMathPageHeightWithSnapshot(candidatePrev, snapshot, compactionStage)
          const newNext = measureMathPageHeightWithSnapshot(candidateNext, snapshot, compactionStage)
          if (oldNext < minPageHeight && newPrev >= minSplitPageHeight && newNext <= nextBudget &&
              Math.abs(newPrev - newNext) + 60 < Math.abs(oldPrev - oldNext)) {
            result[idx - 1] = candidatePrev
            result[idx] = candidateNext
            changedInPass = true
          }
        }
        continue
      }

      while (prevPage.length > 1) {
        const lastTask = prevPage[prevPage.length - 1]
        const firstOfNext = nextPage[0]
        if (
          isSplitContinuationPair(lastTask, firstOfNext) ||
          (firstOfNext && lastTask.id === firstOfNext.id)
        ) {
          break
        }

        const hPrev = measureMathPageHeightWithSnapshot(prevPage, snapshot, compactionStage)
        const hNext = measureMathPageHeightWithSnapshot(nextPage, snapshot, compactionStage)
        if (hNext >= minPageHeight || hPrev <= hNext) {
          break
        }

        const candidatePrev = prevPage.slice(0, -1)
        const candidateNext = [lastTask, ...nextPage]
        const newHPrev = measureMathPageHeightWithSnapshot(candidatePrev, snapshot, compactionStage)
        const newHNext = measureMathPageHeightWithSnapshot(candidateNext, snapshot, compactionStage)

        if (
          newHPrev >= minPageHeight &&
          newHNext <= nextBudget &&
          Math.abs(newHPrev - newHNext) < Math.abs(hPrev - hNext)
        ) {
          prevPage = candidatePrev
          nextPage = candidateNext
          result[idx - 1] = prevPage
          result[idx] = candidateNext
          changedInPass = true
        } else {
          break
        }
      }

      const hPrev = measureMathPageHeightWithSnapshot(prevPage, snapshot, compactionStage)
      const hNext = measureMathPageHeightWithSnapshot(nextPage, snapshot, compactionStage)
      const lastTask = prevPage[prevPage.length - 1]
      const firstOfNext = nextPage[0]

      if (
        hNext < minPageHeight &&
        hPrev - hNext >= 160 &&
        lastTask &&
        Array.isArray(lastTask.items) &&
        lastTask.items.length > 1 &&
        !isCompositeSingleMathTask(lastTask) &&
        !isSplitContinuationPair(lastTask, firstOfNext) &&
        !(firstOfNext && firstOfNext.id === lastTask.id)
      ) {
        const totalItems = lastTask.items.length
        const measuredCols = snapshot?.tasks?.[String(lastTask.id ?? '')]?.gridCols
        const cols = Math.max(
          1,
          measuredCols && measuredCols > 0
            ? measuredCols
            : getMathTaskGridCols(lastTask, totalItems)
        )
        const totalRows = Math.ceil(totalItems / cols)

        if (totalRows >= 2) {
          const isLastAlreadyCont = /\(Fortsetzung\)/i.test(lastTask.title || '')
          let bestPrev: GeneratedTask[] | null = null
          let bestNext: GeneratedTask[] | null = null
          let bestDiff = Math.abs(hPrev - hNext)

          for (let keepRows = 1; keepRows < totalRows; keepRows++) {
            const keepCount = keepRows * cols
            if (keepCount < 1 || keepCount >= totalItems) continue

            const firstPart = createTaskSlice(lastTask, 0, keepCount, isLastAlreadyCont)
            const secondPart = createTaskSlice(lastTask, keepCount, totalItems, true)

            const candidatePrev = [...prevPage.slice(0, -1), firstPart]
            const candidateNext = [secondPart, ...nextPage]
            const newHPrev = measureMathPageHeightWithSnapshot(
              candidatePrev,
              snapshot,
              compactionStage
            )
            const newHNext = measureMathPageHeightWithSnapshot(
              candidateNext,
              snapshot,
              compactionStage
            )
            const newDiff = Math.abs(newHPrev - newHNext)

            if (
              newHPrev <= prevBudget &&
              newHNext <= nextBudget &&
              Math.min(newHPrev, newHNext) >= minSplitPageHeight &&
              Math.min(newHPrev, newHNext) > Math.min(hPrev, hNext) + 60 &&
              newDiff + 60 < Math.abs(hPrev - hNext) &&
              newDiff < bestDiff
            ) {
              bestDiff = newDiff
              bestPrev = candidatePrev
              bestNext = candidateNext
            }
          }

          if (bestPrev && bestNext) {
            result[idx - 1] = bestPrev
            result[idx] = bestNext
            changedInPass = true
          }
        }
      }
    }

    if (!changedInPass) break
  }

  return result
}

/**
 * DOM-Messwert-gestützter Seitenumbruch für Mathematik-Arbeitsblätter:
 * Nutzt reale gemessene Block-/Zeilenhöhen (`snapshot`), sobald diese aus dem Browser-DOM
 * vorliegen, und fällt andernfalls nahtlos auf die deterministische Höhenschätzung zurück.
 */
export function reflowMathPagesFromMeasurements(
  allTasks: GeneratedTask[],
  snapshot?: MathDomMeasurementSnapshot | null,
  options: MathPaginationOptions = {},
  compactionStage: MathCompactionStage = 0
): GeneratedTask[][] {
  if (!Array.isArray(allTasks) || allTasks.length === 0) return [[]]

  const hasTaskMeasurements =
    Boolean(snapshot?.tasks) && Object.keys(snapshot!.tasks).length > 0
  const hasChromeMeasurements =
    Boolean(snapshot) &&
    (snapshot!.printableHeightPx !== undefined ||
      snapshot!.page1ChromeHeightPx !== undefined ||
      snapshot!.subsequentChromeHeightPx !== undefined ||
      snapshot!.footerHeightPx !== undefined)

  if (!hasTaskMeasurements && !hasChromeMeasurements && compactionStage === 0) {
    return paginateMathTasks(allTasks, options)
  }

  const { page1Budget: PAGE1_BUDGET, subsequentBudget: SUBSEQUENT_BUDGET, taskGap: GAP } =
    resolveMathBudgetsFromSnapshot(snapshot, options, compactionStage)
  const MIN_PAGE_HEIGHT = options.minMeaningfulPageHeight ?? MATH_MIN_MEANINGFUL_PAGE_HEIGHT
  const isTwoPageMode = Boolean(options.isTwoPageMode)

  const resultPages: GeneratedTask[][] = []
  let currentPage: GeneratedTask[] = []
  let currentHeight = 0
  let isFirstPage = true

  const getBudget = () => (isFirstPage ? PAGE1_BUDGET : SUBSEQUENT_BUDGET)

  for (let i = 0; i < allTasks.length; i++) {
    const originalTask = allTasks[i]
    const taskH = measureMathTaskHeightWithSnapshot(
      originalTask,
      snapshot,
      undefined,
      compactionStage
    )
    const gap = currentPage.length > 0 ? GAP : 0
    const budget = getBudget()

    if (currentHeight + gap + taskH <= budget) {
      currentPage.push(originalTask)
      currentHeight += gap + taskH
      continue
    }

    const canSplitTask =
      Array.isArray(originalTask.items) &&
      originalTask.items.length > 1 &&
      !isCompositeSingleMathTask(originalTask)

    let remainingTask: GeneratedTask = originalTask
    let isContinuation = false

    // Fall 2a: Aktuelle Seite hat bereits Inhalt. Prüfe anhand der DOM-Messungen,
    // ob Teilaufgaben noch auf die Seite passen, um den verfügbaren Platz maximal zu nutzen.
    if (currentPage.length > 0 && canSplitTask) {
      const remainingBudgetOnPage = budget - currentHeight - gap
      const fitCount = findFittingItemCountWithSnapshot(
        remainingTask,
        remainingBudgetOnPage,
        false,
        snapshot,
        compactionStage
      )

      let shouldSplitInFall2a = fitCount > 0
      if (!options.fillPagesSequentially && shouldSplitInFall2a && i === allTasks.length - 1 && taskH <= SUBSEQUENT_BUDGET) {
        const remSlice = createTaskSlice(remainingTask, fitCount, remainingTask.items.length, true)
        const remH = measureMathTaskHeightWithSnapshot(
          remSlice,
          snapshot,
          undefined,
          compactionStage
        )
        if (currentHeight >= MIN_PAGE_HEIGHT && remH < Math.min(MIN_PAGE_HEIGHT, 440)) {
          shouldSplitInFall2a = false
        }
      }

      if (shouldSplitInFall2a) {
        const firstPart = createTaskSlice(remainingTask, 0, fitCount, false)
        currentPage.push(firstPart)
        resultPages.push(currentPage)

        currentPage = []
        currentHeight = 0
        isFirstPage = false

        remainingTask = createTaskSlice(
          remainingTask,
          fitCount,
          remainingTask.items.length,
          true
        )
        isContinuation = true
      } else {
        resultPages.push(currentPage)
        currentPage = []
        currentHeight = 0
        isFirstPage = false
      }
    } else if (currentPage.length > 0) {
      resultPages.push(currentPage)
      currentPage = []
      currentHeight = 0
      isFirstPage = false
    }

    while (
      Array.isArray(remainingTask.items) &&
      remainingTask.items.length > 1 &&
      !isCompositeSingleMathTask(remainingTask) &&
      measureMathTaskHeightWithSnapshot(
        remainingTask,
        snapshot,
        undefined,
        compactionStage
      ) > getBudget()
    ) {
      const pageBudget = getBudget()
      const fitCount = findFittingItemCountWithSnapshot(
        remainingTask,
        pageBudget,
        false,
        snapshot,
        compactionStage
      )
      if (fitCount === 0) {
        // Even a single item/row cannot fit within budget — cannot split further
        break
      }
      const safeCount = Math.max(1, Math.min(fitCount, remainingTask.items.length - 1))

      const chunk = createTaskSlice(remainingTask, 0, safeCount, isContinuation)
      resultPages.push([chunk])

      remainingTask = createTaskSlice(
        remainingTask,
        safeCount,
        remainingTask.items.length,
        true
      )
      isContinuation = true
      isFirstPage = false
    }

    currentPage.push(remainingTask)
    currentHeight = measureMathTaskHeightWithSnapshot(
      remainingTask,
      snapshot,
      undefined,
      compactionStage
    )
  }

  if (currentPage.length > 0) {
    resultPages.push(currentPage)
  }

  // Additional pages are created only by actual overflow, never by the mode alone.

  if (!options.fillPagesSequentially && resultPages.length >= 2) {
      return rebalanceMathPagesWithSnapshot(
      resultPages,
      PAGE1_BUDGET,
      SUBSEQUENT_BUDGET,
      MIN_PAGE_HEIGHT,
      snapshot,
      compactionStage
    )
  }

  return resultPages
}

/**
 * Prüft, ob die Paginierung alle Aufgaben, Teilaufgaben (`items`) und Lösungen
 * (`solutionItems`) vollständig, verlustfrei und in unveränderter Reihenfolge erhält.
 */
export function verifyMathPaginationIntegrity(
  originalTasks: GeneratedTask[],
  pages: GeneratedTask[][]
): MathPaginationIntegrityReport {
  const expectedTaskIds: string[] = []
  const actualTaskIds: string[] = []
  let expectedTotalItems = 0
  let actualTotalItems = 0
  let solutionAlignmentValid = true
  const mismatches: string[] = []

  const origItemsByTask = new Map<string, unknown[]>()
  const origSolutionsByTask = new Map<string, unknown[]>()

  const seenOrigIds = new Set<string>()
  for (const t of originalTasks || []) {
    const id = String(t.id ?? '')
    if (!t.id || id.trim() === '') {
      mismatches.push(`Duplicate or missing task id: ${id}`)
    } else if (seenOrigIds.has(id)) {
      mismatches.push(`Duplicate or missing task id: ${id}`)
    } else {
      seenOrigIds.add(id)
    }
    if (!expectedTaskIds.includes(id)) {
      expectedTaskIds.push(id)
    }
    const items = Array.isArray(t.items) ? t.items : []
    expectedTotalItems += items.length
    origItemsByTask.set(id, [...(origItemsByTask.get(id) || []), ...items])
    if (Array.isArray(t.solutionItems)) {
      origSolutionsByTask.set(id, [
        ...(origSolutionsByTask.get(id) || []),
        ...t.solutionItems,
      ])
    }
  }

  const pagedItemsByTask = new Map<string, unknown[]>()
  const pagedSolutionsByTask = new Map<string, unknown[]>()
  let lastSeenChunkId: string | null = null
  const completedChunkIds = new Set<string>()
  const seenChunkIdCount = new Map<string, number>()

  for (const page of pages || []) {
    for (const chunk of page || []) {
      const id = String(chunk.id ?? '')
      const chunkCount = (seenChunkIdCount.get(id) || 0) + 1
      seenChunkIdCount.set(id, chunkCount)

      if (lastSeenChunkId !== null && lastSeenChunkId !== id) {
        completedChunkIds.add(lastSeenChunkId)
      }
      if (completedChunkIds.has(id)) {
        mismatches.push(`Non-contiguous task chunk sequence for task id: ${id}`)
      }
      lastSeenChunkId = id

      if (chunkCount > 1) {
        const chunkTitle = chunk.title || ''
        if (!chunkTitle.includes('(Fortsetzung)')) {
          mismatches.push(
            `Continuation chunk for task ${id} missing (Fortsetzung) in title: ${chunkTitle}`
          )
        }
      }

      if (!actualTaskIds.includes(id)) {
        actualTaskIds.push(id)
      }
      const items = Array.isArray(chunk.items) ? chunk.items : []
      actualTotalItems += items.length
      pagedItemsByTask.set(id, [...(pagedItemsByTask.get(id) || []), ...items])

      if (Array.isArray(chunk.solutionItems)) {
        if (chunk.solutionItems.length !== items.length && !isCompositeSingleMathTask(chunk)) {
          solutionAlignmentValid = false
          mismatches.push(
            `Task ${id}: chunk solutionItems (${chunk.solutionItems.length}) !== chunk items (${items.length})`
          )
        }
        pagedSolutionsByTask.set(id, [
          ...(pagedSolutionsByTask.get(id) || []),
          ...chunk.solutionItems,
        ])
      }
    }
  }

  if (expectedTaskIds.join('|') !== actualTaskIds.join('|')) {
    mismatches.push(
      `Task order mismatch: expected [${expectedTaskIds.join(', ')}], got [${actualTaskIds.join(', ')}]`
    )
  }

  if (expectedTotalItems !== actualTotalItems) {
    mismatches.push(
      `Total item count mismatch: expected ${expectedTotalItems}, got ${actualTotalItems}`
    )
  }

  for (const id of expectedTaskIds) {
    const origItems = origItemsByTask.get(id) || []
    const pagedItems = pagedItemsByTask.get(id) || []
    if (origItems.length !== pagedItems.length) {
      mismatches.push(
        `Task ${id} item count mismatch: expected ${origItems.length}, got ${pagedItems.length}`
      )
    } else if (JSON.stringify(origItems) !== JSON.stringify(pagedItems)) {
      mismatches.push(`Task ${id} item sequence changed during pagination`)
    }

    if (origSolutionsByTask.has(id)) {
      const origSols = origSolutionsByTask.get(id) || []
      const pagedSols = pagedSolutionsByTask.get(id) || []
      if (JSON.stringify(origSols) !== JSON.stringify(pagedSols)) {
        solutionAlignmentValid = false
        mismatches.push(`Task ${id} solutionItems sequence mismatch after pagination`)
      }
    }
  }

  return {
    valid: mismatches.length === 0 && solutionAlignmentValid,
    expectedTaskIds,
    actualTaskIds,
    expectedTotalItems,
    actualTotalItems,
    solutionAlignmentValid,
    mismatches,
  }
}

/**
 * Gesamtauswertung des Mathematik-A4-Layouts inkl. begrenzter Kompaktierungsstufen (0..2),
 * Erkennung von Einblatt-Überläufen (`singlePageOverflow`) und unteilbaren Übergrößenblöcken
 * (`oversizedTasks`) sowie Integritätsprüfung.
 */
export function inspectMathWorksheetLayout(
  allTasks: GeneratedTask[],
  options: MathPaginationOptions | MathDomMeasurementSnapshot | null | undefined = {},
  snapshotParam?: MathDomMeasurementSnapshot | null
): MathPaginationLayoutResult {
  let optionsObj: MathPaginationOptions = {}
  let snapshot: MathDomMeasurementSnapshot | null | undefined = snapshotParam
  if (options && ('tasks' in options || 'printableHeightPx' in options || 'page1ChromeHeightPx' in options)) {
    snapshot = options as MathDomMeasurementSnapshot
    optionsObj = (snapshotParam as MathPaginationOptions) || {}
  } else if (options) {
    optionsObj = options as MathPaginationOptions
  }
  const isTwoPageMode = Boolean(optionsObj.isTwoPageMode)
  const usedDomMeasurements =
    Boolean(snapshot?.tasks && Object.keys(snapshot.tasks).length > 0) ||
    Boolean(
      snapshot &&
        (snapshot.printableHeightPx !== undefined ||
          snapshot.page1ChromeHeightPx !== undefined ||
          snapshot.subsequentChromeHeightPx !== undefined)
    )

  let chosenStage: MathCompactionStage = 0
  let chosenPages = reflowMathPagesFromMeasurements(allTasks, snapshot, optionsObj, 0)

  if (usedDomMeasurements && !isTwoPageMode && chosenPages.length > 1) {
    // Im Einblatt-Modus begrenzte Abstands-Kompaktierung (Stufe 1..2) prüfen,
    // ob dadurch alle Aufgaben ohne Unterschreitung der Mindestgrößen auf 1 A4-Seite passen.
    for (const candidateStage of [1, 2] as MathCompactionStage[]) {
      const candidatePages = reflowMathPagesFromMeasurements(
        allTasks,
        snapshot,
        optionsObj,
        candidateStage
      )
      if (candidatePages.length === 1) {
        chosenStage = candidateStage
        chosenPages = candidatePages
        break
      }
    }
  }

  const {
    page1Budget: page1BudgetPx,
    subsequentBudget: subsequentBudgetPx,
    taskGap: taskGapPx,
  } = resolveMathBudgetsFromSnapshot(snapshot, optionsObj, chosenStage)


  const pageHeightsPx = chosenPages.map((page) =>
    measureMathPageHeightWithSnapshot(page, snapshot, chosenStage)
  )

  const oversizedTasks: OversizedMathTaskInfo[] = []
  const recordedOversizedIds = new Set<string>()
  const maxPageBudget = Math.max(page1BudgetPx, subsequentBudgetPx)

  for (const origTask of allTasks || []) {
    const origTaskId = String(origTask.id ?? '')
    const measuredH = measureMathTaskHeightWithSnapshot(
      origTask,
      snapshot,
      undefined,
      chosenStage
    )
    const isIndivisible =
      isCompositeSingleMathTask(origTask) ||
      !Array.isArray(origTask.items) ||
      origTask.items.length <= 1
    const cannotFitAny =
      isIndivisible ||
      findFittingItemCountWithSnapshot(origTask, maxPageBudget, false, snapshot, chosenStage) === 0

    if (measuredH > maxPageBudget && (cannotFitAny || !isTwoPageMode)) {
      recordedOversizedIds.add(origTaskId)
      oversizedTasks.push({
        taskId: origTaskId,
        title: origTask.title || '',
        type: origTask.type || '',
        measuredHeightPx: measuredH,
        budgetPx: maxPageBudget,
        scaleExempt: isScaleExemptMathTask(origTask),
      })
    }
  }

  for (let pIdx = 0; pIdx < chosenPages.length; pIdx++) {
    const pageBudget = pIdx === 0 ? page1BudgetPx : subsequentBudgetPx
    for (const task of chosenPages[pIdx]) {
      const taskId = String(task.id ?? '')
      if (recordedOversizedIds.has(taskId)) {
        continue
      }
      const measuredH = measureMathTaskHeightWithSnapshot(
        task,
        snapshot,
        undefined,
        chosenStage
      )
      const isIndivisible =
        isCompositeSingleMathTask(task) ||
        !Array.isArray(task.items) ||
        task.items.length <= 1
      const maxAllowed = Math.max(pageBudget, subsequentBudgetPx)
      const cannotFitAny =
        isIndivisible ||
        findFittingItemCountWithSnapshot(task, maxAllowed, false, snapshot, chosenStage) === 0
      if (measuredH > maxAllowed && (cannotFitAny || chosenPages.length === 1)) {
        recordedOversizedIds.add(taskId)
        oversizedTasks.push({
          taskId,
          title: task.title || '',
          type: task.type || '',
          measuredHeightPx: measuredH,
          budgetPx: maxAllowed,
          scaleExempt: isScaleExemptMathTask(task),
        })
      }
    }
  }

  const singlePageOverflow =
    !isTwoPageMode &&
    (chosenPages.length > 1 ||
      (pageHeightsPx.length > 0 && pageHeightsPx[0] > page1BudgetPx) ||
      oversizedTasks.length > 0)

  const integrity = verifyMathPaginationIntegrity(allTasks, chosenPages)

  return {
    pages: chosenPages,
    compactionStage: chosenStage,
    taskGapPx,
    page1BudgetPx,
    subsequentBudgetPx,
    pageHeightsPx,
    singlePageOverflow,
    singlePageOverflowPageCount: chosenPages.length,
    oversizedTasks,
    usedDomMeasurements,
    integrity,
  }
}

