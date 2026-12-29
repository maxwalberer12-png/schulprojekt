import { generateBasicTablesTask, type BasicTablesSettings } from './basicTimesTables'
import { NUMBER_RIDDLES, generateNumberRiddles, generateFirstGradePuzzlePlan } from './numberRiddles'
import { generateGeometryFormsPlan, isGeometryFormsPlanType } from './geometryFormsPlans'
import { generateGeometrySpacePlan, isGeometrySpacePlanType } from './geometrySpacePlans'
import { generateMoneyPlan, isMoneyPlanType } from './moneyPlans'
import { generateTimePlan, isTimePlanType } from './timePlans'
import { generateTallyPlan, isTallyPlanType } from './tallyPlans'
import { generateZr100OrientationPlan, isZr100OrientationPlanType } from './zr100OrientationPlans'
import { generateZr100SeqComparePlan, isZr100SeqComparePlanType } from './zr100SequencesComparePlans'
import { generateK2ArithmeticPlan, isK2ArithmeticPlanType } from './k2ArithmeticPlans'
import { generateK2MeasurePlan, isK2MeasurePlanType } from './k2MeasurePlans'
import { generateK2GeoDataStoryPlan, isK2GeoDataStoryPlanType } from './k2GeometryDataStoryPlans'
import { generateK3BatchAPlan, isK3BatchAType } from './k3OrientationArithmeticPlans'
import { generateK3BatchBPlan, isK3BatchBType, isK3BatchBDedicatedType } from './k3WrittenMultDivPlans'
import { generateK3BatchCPlan, isK3BatchCType } from './k3MeasurePlans'
import { generateK3BatchDPlan, isK3BatchDType } from './k3GeoDataStoryPlans'
import { generateK4BatchAPlan, isK4BatchAType, isK4BatchADedicatedType } from './k4ArithmeticPlans'
import { generateK4BatchBPlan, isK4BatchBType, isK4BatchBDedicatedType } from './k4MeasureGeoDataPlans'
import { WORD_PROBLEM_4_REASONING, generateWordProblem4Reasoning } from './wordProblem4Reasoning'
import { DATA_4_REASONING, generateData4Reasoning } from './data4Reasoning'
import { MEASURE_4_TYPES, generateMeasure4Reasoning } from './measure4Reasoning'
import { SPACE_4_REASONING, generateSpace4Reasoning } from './space4Reasoning'
import { AREA_4_REASONING, generateArea4Reasoning } from './area4Reasoning'
import { DIVISION_4_REASONING, generateDivision4Reasoning } from './division4Reasoning'
import { MULTIPLICATION_4_REASONING, generateMultiplication4Reasoning } from './multiplication4Reasoning'
import { WRITTEN_MILLION_REASONING, generateWrittenMillionReasoning } from './writtenMillionReasoning'
import { ORIENTATION_MILLION_REASONING, generateOrientationMillionReasoning } from './orientationMillionReasoning'
import { WORD_PROBLEM_3_REASONING, generateWordProblem3Reasoning } from './wordProblem3Reasoning'
import { DATA_3_REASONING, generateData3Reasoning } from './data3Reasoning'
import { MONEY_3_REASONING, generateMoney3Reasoning } from './money3Reasoning'
import { TIME_3_REASONING, generateTime3Reasoning } from './time3Reasoning'
import { VOLUME_3_REASONING, generateVolume3Reasoning } from './volume3Reasoning'
import { WEIGHT_3_REASONING, generateWeight3Reasoning } from './weight3Reasoning'
import { LENGTH_3_REASONING, generateLength3Reasoning } from './length3Reasoning'
import { WORD_PROBLEM_100_REASONING, generateWordProblem100Reasoning } from './wordProblem100Reasoning'
import { DATA_100_REASONING, generateData100Reasoning } from './data100Reasoning'
/**
 * lib/generators/mathe/universalMathGenerator.ts
 *
 * Universeller, 100 % deterministischer Task-Type-Mapper für ALLE 4 Klassenstufen (1–4)
 * und sämtliche bayerischen LehrplanPLUS-Themen.
 *
 * ARCHITEKTUR-PRINZIPIEN:
 * 1. ENTKOPPLUNG: Thema vs. Aufgabentyp-Chips:
 *    - `getTopicConfig(grade, topic)` leitet mathematische Parameter ab:
 *      maxNumber, allowCarry, defaultTaskTypes.
 * 2. CHIP-STRIKTHEIT (`buildSectionsFromSelectedTypes`):
 *    - Wenn `selectedTaskTypes.length > 0` ist, wird JEDER einzelne aktive Chip direkt
 *      auf genau 1 Sektion gemappt (fortlaufend nummeriert: 1., 2., 3., ...).
 *    - Keine festen 3er-Overides mehr anhand des Themennamens!
 * 3. ZAHLENRAUM-SKALIERUNG:
 *    - Universelle Aufgabentypen (Kopfrechnen, Größer/Kleiner/Gleich, Zahlenmauern,
 *      Rechendreiecke, Nachbarzahlen) skalieren automatisch passend zu maxNumber & allowCarry.
 * 4. SPEZIAL-THEMEN ALS DEFAULTS:
 *    - Spezial-Themen (Euro & Cent, Uhrzeit, Geometrie, Strichlisten) definieren standardmäßig
 *      ihre 3 didaktischen Spezial-Sektionen, bleiben aber jederzeit vom Nutzer über Chips frei veränderbar.
 */

import { GeneratedTask, GeneratedWorksheet } from '@/types/tools'
import { SEPARATED_MATH_TASKS, generateSeparatedMathTask } from '@/lib/separatedMathTasks'
import { MATHE_KEY_TO_LABEL, MATHE_LABEL_TO_KEY } from '@/lib/curriculum/mathe/mathTaskLabels'
import { resolveMathTopicRoute } from '@/lib/curriculum/mathe/mathTopicRoutes'
import {
  DEFAULT_MATH_GENERATOR_TASK_COUNT,
  resolveMathTaskCount,
} from '@/lib/mathTaskCountPolicy'
import { generateZwanzigerfeldTask } from './zwanzigerfeldGenerator'
import { generateAufgabenfamilienTask } from './aufgabenfamilienGenerator'
import { generateSchuettelboxDemandTask, generateSchuettelboxTask } from './schuettelboxGenerator'
import { isDecompositionDemandType, isRelationDemandType, supportsMathTaskDemandPlan, type MathTaskDemandPlans } from '@/lib/mathTaskDemandPlan'
import { planRelationTask } from './relationDemandPlans'
import { mathTopicModule } from '../../curriculum/mathe/mathTaskRegistry'
import { planDecompositionTask } from './decompositionDemandPlans'
import { generateZehnerstoppTask } from './zehnerstoppGenerator'
import { generateConsistentRechenhaeuser, normalizeRechenhausFloors } from '@/lib/rechenhaeuser'
import { generateRechendreiecke } from './rechendreieckGenerator'
import { generateZahlenmauern } from './zahlenmauerGenerator'
import { generateRechengeschichtenTask } from './rechengeschichtenGenerator'
import {
  generateGeldZaehlenTask,
  generateGeldRechnenTask,
  generateGeldVergleichTask,
} from './geldGenerator'
import {
  generateUhrzeitAblesenTask,
  generateUhrzeitZeichnenTask,
  generateUhrzeitRechnenTask,
  generateWochentageTask,
} from './uhrzeitGenerator'
import {
  generateStrichlisteAblesenTask,
  generateStrichlisteZeichnenTask,
  generateStrichlisteZaehlenTask,
} from './strichlistenGenerator'
import {
  generateGeometrieFormenZaehlenTask,
  generateGeometrieMusterTask,
  generateGeometriePunktgitterTask,
} from './geometrieGenerator'
import {
  generateRaumGitterOrientierungTask,
  generateRaumPfeileZaehlenTask,
  generateRaumGitterZeichnenTask,
} from './raumorientierungGenerator'
import {
  generateHundertertafelTask,
  generateHunderterfeldPunkteTask,
  generateStellenwertZETask,
  generateDienesBlocksTask,
  generateNachbarzahlenKlasse2Task,
  generateHalbschriftlichTask,
  generateMultiplicationArrayTask,
  generateEinmaleinsTask,
  generateKernaufgabenTask,
  generateQuadratzahlenTask,
  generateTauschaufgaben1x1Task,
  generateDivisionTask,
  generateDivisionRestTask,
  generateEinmaleinsUmkehrTask,
  generateGeometrieKoerperTask,
  generateAchsensymmetrieTask,
  generateKoerpernetzeTask,
  generateLaengenMessenTask,
  generateLaengenUmrechnenTask,
  generateLaengenVergleichTask,
  generateGeldKommaTask,
  generateGeldRueckgeldTask,
  generateAnalogClockGrade2Task,
  generateZeigerEinzeichnenGrade2Task,
  generateZeitspannenGrade2Task,
  generateKalenderDatumTask,
  generateDiagrammKlasse2Task,
  generateTabelleKlasse2Task,
  generateKombinatorikKlasse2Task,
} from './klasse2Generator'
import {
  generateSchriftlichTask,
  generateSchriftlicheMultiplikationTask,
  generateSchriftlicheDivisionTask,
  generateStellenwertMillionTask,
  generateRundenTask,
  generateFlaecheUmfangTask,
  generateGewichteHohlmasseTask,
  generateEinheitenUmrechnenTask,
  generateDiagrammTask,
  generateLaengenKommaK4Task,
  generateLaengenUmrechnenK4Task,
  generateRechnenLaengenK4Task,
  generateGewichteUmrechnenK4Task,
  generateBruchteileGroessenK4Task,
  generateRechnenGewichteK4Task,
  generateSachaufgabenK4Task,
  generateUeberschlagKontrolleK4Task,
} from './grade34Generator'
import {
  generateSchriftlicheAdditionTask,
  generateSchriftlicheSubtraktionTask,
  generateSchriftlichFehlendeZiffernTask,
  generateUeberschlagKontrolleTask,
  generateGeldSchriftlichTask,
  generateStellenwertHZETask,
  generateDienesTausenderTask,
  generateNachbarzahlenKlasse3Task,
  generateZahlenstrahl1000Task,
  generateRundenKlasse3Task,
  generateGroesserKleinerOrdnenK3Task,
  generateHalbschriftlichK3Task,
  generateKopfrechnenK3Task,
  generateZahlenmauernK3Task,
  generateZehnerEinmaleinsTask,
  generateHalbschriftlichMultiplikationTask,
  generateHalbschriftlichDivisionTask,
  generateWuerfelnetzeTask,
  generateWuerfelgebaeudeTask,
  generateAchsensymmetrieK3Task,
  generateRechteWinkelParallelenTask,
  generateLaengenUmrechnenK3Task,
  generateLaengenKommaK3Task,
  generateRechnenLaengenK3Task,
  generateGewichteUmrechnenK3Task,
  generateWaagenAblesenTask,
  generateMessbecherAblesenTask,
  generateZeitpunktZeitdauerTask,
  generateZeiteinheitenK3Task,
  generateBalkendiagrammK3Task,
  generateWahrscheinlichkeitK3Task,
  generateKombinatorikBaumdiagrammTask,
  generateSachaufgabenK3Task,
} from './klasse3Generator'

import { DEMAND_TASK_TYPE, MATH_DEMAND_TASK_LABELS, generateDecompositionInvestigation, parseMathDemandMode, type MathDemandMode } from './zerlegungAnforderungsbereiche'
import { PLUSMINUS_DEMAND_TASK_TYPE, generatePlusMinusInvestigation } from './plusminusAnforderungsbereiche'
import { ORIENTATION_DEMAND_TASK_TYPE, NUMBER_LINE_20_TASK_TYPE, generateOrientationInvestigation, generateNumberLine20Task } from './orientierungAnforderungsbereiche'
import { NO_CARRY_DEMAND_TASK_TYPE, generateNoCarryInvestigation } from './ohneUebergangAnforderungsbereiche'
import { DOUBLE_HALF_REASONING, generateDoubleHalfReasoning } from './doubleHalfReasoning'
import { CARRY_REASONING, generateCarryReasoning, generateCarryPlan } from './carryReasoning'
import { MONEY_REASONING, generateMoneyReasoning } from './moneyReasoning'
import { TIME_REASONING, generateTimeReasoning } from './timeReasoning'
import { DATA_REASONING, generateDataReasoning } from './dataReasoning'
import { FORMS_REASONING, SPACE_REASONING, generateGeometryReasoning } from './geometryReasoning'
import { WORD_PROBLEM_REASONING, generateWordProblemReasoning, generateStoryPlan } from './wordProblemReasoning'
import { PLACE_VALUE_REASONING, generatePlaceValueReasoning } from './placeValueReasoning'
import { ORIENTATION_1000_REASONING, generateOrientation1000Reasoning } from './orientation1000Reasoning'
import { GEOMETRY_3_REASONING, generateGeometry3Reasoning } from './geometry3Reasoning'
import { MULT_DIV_1000_REASONING, generateMultDiv1000Reasoning } from './multDiv1000Reasoning'
import { WRITTEN_1000_REASONING, generateWritten1000Reasoning } from './written1000Reasoning'
import { ARITHMETIC_1000_REASONING, generateArithmetic1000Reasoning } from './arithmetic1000Reasoning'
import { SEQUENCE_REASONING, generateSequenceReasoning } from './numberSequenceReasoning'
import { ARITHMETIC_100_REASONING, generateArithmetic100Reasoning } from './arithmetic100Reasoning'
import { MULTIPLICATION_REASONING, DIVISION_REASONING, generateMultiplicationReasoning } from './multiplicationReasoning'
import { MONEY_100_REASONING, generateMoney100Reasoning } from './money100Reasoning'
import { LENGTH_REASONING, generateLengthReasoning } from './lengthReasoning'
import { TIME_CALENDAR_REASONING, generateTimeCalendarReasoning } from './timeCalendarReasoning'
import { AREA_PERIMETER_REASONING, generateAreaPerimeterReasoning } from './areaPerimeterReasoning'
import { BODY_SYMMETRY_REASONING, generateBodySymmetryReasoning } from './bodySymmetryReasoning'

export interface TopicConfig {
  grade: 1 | 2 | 3 | 4
  topic: string
  maxNumber: number
  allowCarry: boolean
  defaultTaskTypes: string[]
  availableTaskTypes?: string[]
  demandMode?: MathDemandMode
  taskDemandPlans?: MathTaskDemandPlans
  basicTables?: BasicTablesSettings
  wallRows?: number
  houseFloors?: number
}

export interface UniversalMathOptions {
  grade: 1 | 2 | 3 | 4
  thema: string
  selectedTaskTypes?: string[]
  tasksPerLevel?: number
  taskRowDensities?: Record<string, number>
  taskGraphicSizes?: Record<string, 'small' | 'normal' | 'large'>
  taskCounts?: Record<string, number>
  colorMode?: 'color' | 'bw'
  diffModus?: string
  demandMode?: MathDemandMode
  taskDemandPlans?: MathTaskDemandPlans
  basicTables?: BasicTablesSettings
  wallRows?: number
  houseFloors?: number
}

export function maxZahlenmauerRows(maxNumber: number, allowCarry = true): number {
  return maxNumber <= 10 ? 3 : maxNumber <= 20 || !allowCarry ? 4 : 6
}

/**
 * Leitet aus Jahrgangsstufe und Themenbezeichnung die didaktisch-mathematischen
 * Rahmenbedingungen ab.
 */
export function getTopicConfig(gradeInput: number, topicInput: string): TopicConfig {
  const grade = (Math.min(Math.max(gradeInput || 1, 1), 4) as 1 | 2 | 3 | 4)
  const topic = topicInput || ''
  const lower = topic.toLowerCase()
  const knownTopic = resolveMathTopicRoute(grade, topic)
  if (knownTopic) {
    const definition = mathTopicModule(knownTopic.id)
    const maxNumber = definition?.maxNumber ?? [0, 20, 100, 1000, 1000000][grade]
    const types = /ohne rest/i.test(topic) ? knownTopic.types.filter(type => type !== 'division_rest') : knownTopic.types
    return {
      grade, topic: knownTopic.title, maxNumber,
      allowCarry: definition?.allowCarry ?? (maxNumber > 10),
      defaultTaskTypes: knownTopic.defaultSelectedTypes ? [...knownTopic.defaultSelectedTypes] : types.filter(type => !MATH_DEMAND_TASK_LABELS[type]).slice(0, definition?.defaultCount ?? 3),
      availableTaskTypes: [...types],
    }
  }

  // 1. maxNumber (Zahlenraum)
  let maxNumber = 20
  if (/bis 10\b|zr\s*10\b|zerleg|verliebt|partnerzahl|fünferbündel/i.test(lower)) {
    maxNumber = 10
  } else if (/bis 20\b|zr\s*20\b|zahlenraum bis 20|rechnen bis 20|zahlen bis 20/i.test(lower)) {
    maxNumber = 20
  } else if (grade === 1) {
    maxNumber = 20
  } else if (grade === 2) {
    maxNumber = 100
  } else if (grade === 3) {
    maxNumber = 1000
  } else {
    maxNumber = 1000000
  }

  // 2. allowCarry (Zehnerübergang)
  let allowCarry = true
  if (/ohne zehner|ohne übertrag|ohne zehnerübergang/i.test(lower)) {
    allowCarry = false
  } else if (/mit zehner|mit übertrag|zehnerstopp|zehnerüberschreitung/i.test(lower)) {
    allowCarry = true
  } else if (grade === 1 && maxNumber <= 10) {
    allowCarry = false
  }

  // 3. defaultTaskTypes & availableTaskTypes
  let defaultTaskTypes: string[] = []
  let availableTaskTypes: string[] | undefined = undefined

  if (grade === 1) {
    if (/verliebt|zerleg|partnerzahl/i.test(lower)) {
      // 1. Zahlzerlegung & Verliebte Zahlen
      availableTaskTypes = ['schuettelboxen', 'rechenhaeuser', 'zwanzigerfeld', 'kopfrechnen', 'zahlenmauern', 'rechendreiecke']
      defaultTaskTypes = ['schuettelboxen', 'rechenhaeuser', 'zwanzigerfeld']
    } else if (/addition.*subtraktion|plus.*minus|bis 10\b/i.test(lower)) {
      // 2. Addition und Subtraktion bis 10
      availableTaskTypes = ['kopfrechnen', 'zwanzigerfeld', 'aufgabenfamilien', 'rechendreiecke', 'zahlenmauern', 'groesser_kleiner_gleich', 'sachaufgaben']
      defaultTaskTypes = ['kopfrechnen', 'zwanzigerfeld', 'zahlenmauern']
    } else if (/vorgänger|nachfolger|zahlenstrahl/i.test(lower)) {
      // 3. Vorgänger, Nachfolger & Zahlenstrahl (ZR 20)
      availableTaskTypes = ['nachbarzahlen', 'groesser_kleiner_gleich', 'zwanzigerfeld', 'zahlenfolgen']
      defaultTaskTypes = ['nachbarzahlen', 'groesser_kleiner_gleich', 'zahlenfolgen']
    } else if (/ohne zehner/i.test(lower)) {
      // 4. Ohne Zehnerübergang (ZR 20)
      availableTaskTypes = ['kopfrechnen', 'analogieaufgaben', 'zwanzigerfeld', 'aufgabenfamilien', 'zahlenmauern', 'rechendreiecke', 'sachaufgaben']
      defaultTaskTypes = ['kopfrechnen', 'analogieaufgaben', 'zahlenmauern']
    } else if (/verdoppeln|halbieren/i.test(lower)) {
      // 5. Verdoppeln und Halbieren (ZR 20)
      availableTaskTypes = ['verdoppeln_halbieren', 'kopfrechnen', 'zwanzigerfeld', 'rechenhaeuser', 'sachaufgaben']
      defaultTaskTypes = ['verdoppeln_halbieren', 'kopfrechnen', 'zwanzigerfeld']
    } else if (/mit zehner|zehnerstopp|überschreitung/i.test(lower)) {
      // 6. Mit Zehnerübergang (ZR 20)
      availableTaskTypes = ['zehnerstopp', 'zwanzigerfeld', 'kopfrechnen', 'zahlenmauern', 'rechendreiecke', 'rechenhaeuser', 'sachaufgaben']
      defaultTaskTypes = ['zehnerstopp', 'zwanzigerfeld', 'zahlenmauern']
    } else if (/raumorientierung|lagebeziehung/i.test(lower)) {
      // 7. Raumorientierung & Lagebeziehungen
      availableTaskTypes = ['raum_gitter_orientierung', 'raum_pfeile_zaehlen', 'raum_gitter_zeichnen']
      defaultTaskTypes = ['raum_gitter_orientierung', 'raum_pfeile_zaehlen', 'raum_gitter_zeichnen']
    } else if (/ebene formen|formen erkennen|formen & muster/i.test(lower)) {
      // 8. Ebene Formen & Muster
      availableTaskTypes = ['geometrie_formen_zaehlen', 'geometrie_muster', 'geometrie_punktgitter']
      defaultTaskTypes = ['geometrie_formen_zaehlen', 'geometrie_muster', 'geometrie_punktgitter']
    } else if (/euro|cent|geld|münz|schein/i.test(lower)) {
      // 9. Euro und Cent (bis 20 €)
      availableTaskTypes = ['geld_zaehlen', 'geld_rechnen', 'geld_vergleich']
      defaultTaskTypes = ['geld_zaehlen', 'geld_rechnen', 'geld_vergleich']
    } else if (/uhrzeit|uhr|zeit|stunde|wochentag/i.test(lower)) {
      // 10. Zeit & Uhrzeit (volle Stunden, Wochentage)
      availableTaskTypes = ['uhrzeit_ablesen', 'uhrzeit_zeichnen', 'wochentage']
      defaultTaskTypes = ['uhrzeit_ablesen', 'uhrzeit_zeichnen', 'wochentage']
    } else if (/strichliste|häufigkeit/i.test(lower)) {
      // 11. Strichlisten & einfache Häufigkeiten
      availableTaskTypes = ['strichliste_ablesen', 'strichliste_zeichnen', 'strichliste_zaehlen']
      defaultTaskTypes = ['strichliste_ablesen', 'strichliste_zeichnen', 'strichliste_zaehlen']
    } else {
      availableTaskTypes = ['kopfrechnen', 'zahlenmauern', 'rechendreiecke', 'zwanzigerfeld']
      defaultTaskTypes = ['kopfrechnen', 'zahlenmauern', 'rechendreiecke']
    }
  } else if (grade === 2) {
    if (/hunderterfeld|zehner.*einer|hundertertafel|orientierung/i.test(lower)) {
      // 1. Zahlenraum bis 100: Hunderterfeld, Zehner & Einer
      availableTaskTypes = [
        'hundertertafel',
        'hunderterfeld_punkte',
        'zehnerstangen_einer',
        'stellenwert_ze',
        'nachbarzahlen_k2',
        'groesser_kleiner_gleich',
        'zahlenfolgen',
      ]
      defaultTaskTypes = ['hundertertafel', 'zehnerstangen_einer', 'stellenwert_ze']
    } else if (/addition.*subtraktion|plus.*minus|rechnen bis 100/i.test(lower)) {
      // 2. Zahlenraum bis 100: Addition & Subtraktion
      availableTaskTypes = [
        'halbschriftlich',
        'kopfrechnen_k2',
        'zahlenmauern',
        'rechendreiecke',
        'aufgabenfamilien',
        'sachaufgaben_k2',
      ]
      defaultTaskTypes = ['halbschriftlich', 'kopfrechnen_k2', 'zahlenmauern']
    } else if (/kernaufgabe/i.test(lower)) {
      // 3. Kleines 1x1: Kernaufgaben
      availableTaskTypes = [
        'einmaleins_punktefeld',
        'einmaleins',
        'einmaleins_umkehr',
        'rechendreiecke',
        'sachaufgaben_k2',
      ]
      defaultTaskTypes = ['einmaleins_punktefeld', 'einmaleins', 'einmaleins_umkehr']
    } else if (/einmaleins|alle reihen|multiplikation|division/i.test(lower)) {
      // 4. Kleines 1x1: Alle Reihen & Division
      availableTaskTypes = [
        'einmaleins',
        'division',
        'einmaleins_umkehr',
        'einmaleins_punktefeld',
        'division_rest',
        'sachaufgaben_k2',
      ]
      defaultTaskTypes = ['einmaleins', 'division', 'einmaleins_umkehr']
    } else if (/körper|koerper|symmetrie|spiegel|würfel|quader/i.test(lower)) {
      // 5. Geometrie: Körperformen & Symmetrie
      availableTaskTypes = ['geometrie_koerper', 'achsensymmetrie', 'koerpernetze']
      defaultTaskTypes = ['geometrie_koerper', 'achsensymmetrie', 'koerpernetze']
    } else if (/länge|laenge|meter|zentimeter|messen/i.test(lower)) {
      // 6. Größen: Längen
      availableTaskTypes = ['laengen_messen', 'laengen_umrechnen', 'laengen_vergleich', 'sachaufgaben_k2']
      defaultTaskTypes = ['laengen_messen', 'laengen_umrechnen', 'laengen_vergleich']
    } else if (/geld|komma/i.test(lower)) {
      // 7. Größen: Geld mit Komma
      availableTaskTypes = ['geld_komma', 'geld_rueckgeld', 'geld_vergleich_k2', 'sachaufgaben_k2']
      defaultTaskTypes = ['geld_komma', 'geld_rueckgeld', 'geld_vergleich_k2']
    } else if (/uhrzeit|zeit|stunde|minute/i.test(lower)) {
      // 8. Größen: Zeit
      availableTaskTypes = ['uhrzeit_ablesen_k2', 'uhrzeit_zeichnen_k2', 'zeitspannen_k2', 'kalender_datum']
      defaultTaskTypes = ['uhrzeit_ablesen_k2', 'uhrzeit_zeichnen_k2', 'zeitspannen_k2']
    } else if (/diagramm|tabelle|daten|zufall|steckbrief/i.test(lower)) {
      // 9. Daten & Zufall
      availableTaskTypes = ['diagramm_k2', 'tabelle_k2', 'kombinatorik_k2']
      defaultTaskTypes = ['diagramm_k2', 'tabelle_k2', 'kombinatorik_k2']
    } else if (/sachaufgabe|textaufgabe|rechengeschicht/i.test(lower)) {
      // 10. Text- & Sachaufgaben (ZR 100)
      availableTaskTypes = ['sachaufgaben_k2']
      defaultTaskTypes = ['sachaufgaben_k2']
    } else {
      availableTaskTypes = ['halbschriftlich', 'einmaleins', 'nachbarzahlen_k2', 'kopfrechnen']
      defaultTaskTypes = ['halbschriftlich', 'einmaleins', 'nachbarzahlen_k2']
    }
  } else if (grade === 3) {
    if (/stellenwert|h-z-e|tausender|hunderterplatten|dienes|zahlenstrahl bis 1\.000/i.test(lower)) {
      // 1. Zahlenraum bis 1.000: Stellenwerte (H-Z-E) & Zahlenstrahl
      availableTaskTypes = [
        'stellenwert_hze',
        'dienes_tausender',
        'nachbarzahlen_k3',
        'zahlenstrahl_1000',
        'runden_k3',
        'groesser_kleiner_ordnen_k3',
      ]
      defaultTaskTypes = ['stellenwert_hze', 'dienes_tausender', 'zahlenstrahl_1000']
    } else if (/halbschriftlich.*kopfrechnen|kopfrechnen mit hundertern|halbschriftliches rechnen/i.test(lower)) {
      // 2. Zahlenraum bis 1.000: Halbschriftliches Rechnen & Kopfrechnen
      availableTaskTypes = [
        'halbschriftlich_k3',
        'kopfrechnen_k3',
        'zahlenmauern_k3',
        'sachaufgaben_k3',
      ]
      defaultTaskTypes = ['halbschriftlich_k3', 'kopfrechnen_k3', 'zahlenmauern_k3']
    } else if (/schriftliche addition.*subtraktion|schriftlich.*übertrag|kästchenraster/i.test(lower)) {
      // 3. Schriftliche Addition & Subtraktion (mit Übertrag)
      availableTaskTypes = [
        'schriftlich_addition',
        'schriftlich_subtraktion',
        'schriftlich_fehlende_ziffern',
        'ueberschlag_kontrolle',
        'sachaufgaben_k3',
      ]
      defaultTaskTypes = ['schriftlich_addition', 'schriftlich_subtraktion', 'ueberschlag_kontrolle']
    } else if (/zehner-einmaleins|halbschriftliche multiplikation|halbschriftliche division/i.test(lower)) {
      // 4. Zehner-Einmaleins: Halbschriftliche Multiplikation & Division
      availableTaskTypes = [
        'zehner_einmaleins',
        'halbschriftlich_multiplikation',
        'halbschriftlich_division',
        'sachaufgaben_k3',
      ]
      defaultTaskTypes = ['zehner_einmaleins', 'halbschriftlich_multiplikation', 'halbschriftlich_division']
    } else if (/körpernetze|würfelnetze|würfelgebäude|symmetrie|geometrie/i.test(lower)) {
      // 5. Geometrie: Körpernetze, Würfelgebäude & Symmetrie
      availableTaskTypes = [
        'wuerfelnetze',
        'wuerfelgebaeude_bauplan',
        'achsensymmetrie_k3',
        'rechte_winkel_parallelen',
      ]
      defaultTaskTypes = ['wuerfelnetze', 'wuerfelgebaeude_bauplan', 'rechte_winkel_parallelen']
    } else if (/längen|laengen|millimeter|kilometer|kommaschreibweise bei längen/i.test(lower)) {
      // 6. Größen: Längen (mm, cm, m, km)
      availableTaskTypes = [
        'laengen_umrechnen_k3',
        'laengen_komma_k3',
        'rechnen_laengen',
        'sachaufgaben_k3',
      ]
      defaultTaskTypes = ['laengen_umrechnen_k3', 'laengen_komma_k3', 'rechnen_laengen']
    } else if (/gewichte|hohlmaße|hohlmasse|waagen|messbecher/i.test(lower)) {
      // 7. Größen: Gewichte (g, kg, t) & Hohlmaße (ml, l)
      availableTaskTypes = [
        'gewichte_umrechnen_k3',
        'waagen_ablesen',
        'messbecher_ablesen',
        'sachaufgaben_k3',
      ]
      defaultTaskTypes = ['gewichte_umrechnen_k3', 'waagen_ablesen', 'messbecher_ablesen']
    } else if (/zeitspannen|zeitpunkt|fahrtdauer|geldbeträgen|zeit.*geld/i.test(lower)) {
      // 8. Größen: Zeitspannen, Zeitpunkt & Geld (Kommaschreibweise)
      availableTaskTypes = [
        'zeitpunkt_zeitdauer',
        'zeiteinheiten_k3',
        'geld_schriftlich',
        'sachaufgaben_k3',
      ]
      defaultTaskTypes = ['zeitpunkt_zeitdauer', 'zeiteinheiten_k3', 'geld_schriftlich']
    } else if (/daten.*zufall|diagramme|wahrscheinlichkeit|kombinatorik|baumdiagramm/i.test(lower)) {
      // 9. Daten & Zufall: Diagramme, Wahrscheinlichkeit & Kombinatorik
      availableTaskTypes = [
        'balkendiagramm_k3',
        'wahrscheinlichkeit_k3',
        'kombinatorik_baumdiagramm',
      ]
      defaultTaskTypes = ['balkendiagramm_k3', 'wahrscheinlichkeit_k3', 'kombinatorik_baumdiagramm']
    } else {
      availableTaskTypes = [
        'schriftlich_addition',
        'schriftlich_subtraktion',
        'halbschriftlich_k3',
        'kopfrechnen_k3',
        'nachbarzahlen_k3',
      ]
      defaultTaskTypes = ['schriftlich_addition', 'schriftlich_subtraktion', 'halbschriftlich_k3']
    }
  } else {
    // Grade 4
    if (/längen.*komma|kommaschreibweise.*länge|km.*m.*cm.*mm|längen & kommaschreibweise/i.test(lower)) {
      availableTaskTypes = [
        'laengen_komma_k4',
        'laengen_umrechnen_k4',
        'rechnen_laengen_k4',
        'sachaufgaben_k4',
      ]
      defaultTaskTypes = ['laengen_komma_k4', 'laengen_umrechnen_k4', 'rechnen_laengen_k4']
    } else if (/gewichte.*bruchteile|bruchteile.*größen|bruchteile.*groessen|tonne.*kg.*g|t.*kg.*g|gewichte & bruchteile/i.test(lower)) {
      availableTaskTypes = [
        'gewichte_umrechnen_k4',
        'bruchteile_groessen_k4',
        'rechnen_gewichte_k4',
        'sachaufgaben_k4',
      ]
      defaultTaskTypes = ['gewichte_umrechnen_k4', 'bruchteile_groessen_k4', 'rechnen_gewichte_k4']
    } else if (/hohlmaß|liter.*milli|l.*ml/i.test(lower)) {
      availableTaskTypes = [
        'gewichte_hohlmasse',
        'einheiten_umrechnen',
        'sachaufgaben_k4',
      ]
      defaultTaskTypes = ['gewichte_hohlmasse', 'einheiten_umrechnen']
    } else if (/schriftlich.*multiplikation/i.test(lower)) {
      availableTaskTypes = ['schriftlich', 'kopfrechnen', 'sachaufgaben_k4']
      defaultTaskTypes = ['schriftlich', 'kopfrechnen']
    } else if (/schriftlich.*division/i.test(lower)) {
      availableTaskTypes = ['schriftlich', 'kopfrechnen', 'sachaufgaben_k4']
      defaultTaskTypes = ['schriftlich', 'kopfrechnen']
    } else if (/schriftliche addition.*subtraktion|schriftlich.*add.*sub|zr1m.*schriftlich/i.test(lower)) {
      availableTaskTypes = ['schriftlich_addition', 'schriftlich_subtraktion', 'ueberschlag_kontrolle']
      defaultTaskTypes = ['schriftlich_addition', 'schriftlich_subtraktion', 'ueberschlag_kontrolle']
    } else if (/schriftlich/i.test(lower)) {
      availableTaskTypes = ['schriftlich', 'kopfrechnen', 'sachaufgaben_k4']
      defaultTaskTypes = ['schriftlich', 'kopfrechnen', 'sachaufgaben_k4']
    } else if (/runden|stellenwert|million/i.test(lower)) {
      availableTaskTypes = ['runden', 'nachbarzahlen', 'groesser_kleiner_gleich']
      defaultTaskTypes = ['runden', 'nachbarzahlen', 'groesser_kleiner_gleich']
    } else if (/fläche|umfang/i.test(lower)) {
      availableTaskTypes = ['flaeche_umfang', 'sachaufgaben_k4', 'kopfrechnen']
      defaultTaskTypes = ['flaeche_umfang', 'sachaufgaben_k4']
    } else if (/körpernetze|körper|maßstab/i.test(lower)) {
      availableTaskTypes = ['wuerfelnetze', 'kopfrechnen', 'sachaufgaben_k4']
      defaultTaskTypes = ['wuerfelnetze', 'kopfrechnen']
    } else if (/diagramm|tabelle/i.test(lower)) {
      availableTaskTypes = ['tabellen', 'sachaufgaben_k4', 'kopfrechnen']
      defaultTaskTypes = ['tabellen', 'sachaufgaben_k4']
    } else {
      defaultTaskTypes = ['schriftlich', 'runden', 'flaeche_umfang']
    }
  }

  return {
    grade,
    topic,
    maxNumber,
    allowCarry,
    defaultTaskTypes,
    ...(availableTaskTypes ? { availableTaskTypes } : {}),
  }
}

/**
 * Normalisiert jeden beliebigen Chip-Text oder Schlüssel auf einen Standard-Key.
 */
export function normalizeUniversalTaskType(typeStr: string): string {
  const direct = MATHE_LABEL_TO_KEY[typeStr] || typeStr
  if (SEPARATED_MATH_TASKS[direct]) return direct
  const lower = (typeStr || '').toLowerCase().trim()
  if (lower === DEMAND_TASK_TYPE || lower === 'zerlegungen untersuchen (ab i–iii)') return DEMAND_TASK_TYPE
  if (lower === PLUSMINUS_DEMAND_TASK_TYPE || lower === 'plus und minus untersuchen (ab i–iii)') return PLUSMINUS_DEMAND_TASK_TYPE
  if (lower === ORIENTATION_DEMAND_TASK_TYPE || lower === 'zahlen bis 20 untersuchen (ab i–iii)') return ORIENTATION_DEMAND_TASK_TYPE
  if (lower === NUMBER_LINE_20_TASK_TYPE || lower === 'zahlenstrahl ablesen (bis 20)') return NUMBER_LINE_20_TASK_TYPE
  if (lower === NO_CARRY_DEMAND_TASK_TYPE || lower === 'ohne zehnerübergang untersuchen (ab i–iii)') return NO_CARRY_DEMAND_TASK_TYPE
  if (lower === DOUBLE_HALF_REASONING || lower === 'verdoppeln und halbieren untersuchen (ab i–iii)') return DOUBLE_HALF_REASONING
  if (lower === CARRY_REASONING || lower === 'zehnerübergang untersuchen (ab i–iii)') return CARRY_REASONING
  if (lower === MONEY_REASONING || lower === 'geld untersuchen (ab i–iii)') return MONEY_REASONING
  if (lower === TIME_REASONING || lower === 'zeit und wochentage untersuchen (ab i–iii)') return TIME_REASONING
  if (lower === DATA_100_REASONING) return DATA_100_REASONING
  if (lower === DATA_REASONING || lower === 'daten untersuchen (ab i–iii)') return DATA_REASONING
  if (lower === FORMS_REASONING || lower === 'formen und muster untersuchen (ab i–iii)') return FORMS_REASONING
  if (lower === SPACE_REASONING || lower === 'lage und wege untersuchen (ab i–iii)') return SPACE_REASONING
  if (lower === WORD_PROBLEM_100_REASONING) return WORD_PROBLEM_100_REASONING
  if (lower === WORD_PROBLEM_REASONING || lower === 'sachaufgaben untersuchen (ab i–iii)') return WORD_PROBLEM_REASONING
  if (lower === PLACE_VALUE_REASONING || lower === 'stellenwerte bis 100 untersuchen (ab i–iii)') return PLACE_VALUE_REASONING
  if (lower === ORIENTATION_1000_REASONING || lower === 'zahlen bis 1.000 untersuchen (ab i–iii)') return ORIENTATION_1000_REASONING
  if (Object.values(MEASURE_4_TYPES).some(type => lower === type)) return lower
  if (lower === 'längen in klasse 4 untersuchen') return MEASURE_4_TYPES.length
  if (lower === 'gewichte in klasse 4 untersuchen') return MEASURE_4_TYPES.weight
  if (lower === 'hohlmaße in klasse 4 untersuchen') return MEASURE_4_TYPES.volume
  if (lower === WORD_PROBLEM_4_REASONING || lower === 'sachaufgaben in klasse 4 untersuchen') return WORD_PROBLEM_4_REASONING
  if (lower === DATA_4_REASONING || lower === 'daten und zufall in klasse 4 untersuchen') return DATA_4_REASONING
  if (lower === SPACE_4_REASONING || lower === 'ansichten und drehungen untersuchen') return SPACE_4_REASONING
  if (lower === AREA_4_REASONING || lower === 'flächen, maßstab und kreis untersuchen') return AREA_4_REASONING
  if (lower === DIVISION_4_REASONING || lower === 'division in klasse 4 untersuchen') return DIVISION_4_REASONING
  if (lower === MULTIPLICATION_4_REASONING || lower === 'multiplikation in klasse 4 untersuchen') return MULTIPLICATION_4_REASONING
  if (lower === WRITTEN_MILLION_REASONING || lower === 'schriftliches rechnen bis 1.000.000 untersuchen') return WRITTEN_MILLION_REASONING
  if (lower === ORIENTATION_MILLION_REASONING || lower === 'zahlen bis 1.000.000 untersuchen') return ORIENTATION_MILLION_REASONING
  if (lower === WORD_PROBLEM_3_REASONING || lower === 'sachaufgaben in klasse 3 untersuchen') return WORD_PROBLEM_3_REASONING
  if (lower === DATA_3_REASONING || lower === 'daten und zufall in klasse 3 untersuchen') return DATA_3_REASONING
  if (lower === MONEY_3_REASONING || lower === 'geld in klasse 3 untersuchen') return MONEY_3_REASONING
  if (lower === TIME_3_REASONING || lower === 'zeit in klasse 3 untersuchen') return TIME_3_REASONING
  if (lower === VOLUME_3_REASONING || lower === 'hohlmaße in klasse 3 untersuchen') return VOLUME_3_REASONING
  if (lower === WEIGHT_3_REASONING || lower === 'gewichte in klasse 3 untersuchen') return WEIGHT_3_REASONING
  if (lower === LENGTH_3_REASONING || lower === 'längen in klasse 3 untersuchen') return LENGTH_3_REASONING
  if (lower === 'zahlenraetsel' || lower === 'zahlenrätsel' || lower === 'zahlenrätsel (ab i–iii)') return NUMBER_RIDDLES
  if (lower === GEOMETRY_3_REASONING || lower === 'geometrie in klasse 3 untersuchen') return GEOMETRY_3_REASONING
  if (lower === MULT_DIV_1000_REASONING || lower === 'mal und geteilt bis 1.000 untersuchen') return MULT_DIV_1000_REASONING
  if (lower === WRITTEN_1000_REASONING || lower === 'schriftliches rechnen untersuchen') return WRITTEN_1000_REASONING
  if (lower === ARITHMETIC_1000_REASONING || lower === 'plus und minus bis 1.000 untersuchen (ab i–iii)') return ARITHMETIC_1000_REASONING
  if (lower === SEQUENCE_REASONING || lower === 'zahlenfolgen bis 100 untersuchen (ab i–iii)') return SEQUENCE_REASONING
  if (lower === ARITHMETIC_100_REASONING || lower === 'plus und minus bis 100 untersuchen (ab i–iii)') return ARITHMETIC_100_REASONING
  if (lower === MULTIPLICATION_REASONING || lower === 'einmaleins-kernaufgaben untersuchen (ab i–iii)') return MULTIPLICATION_REASONING
  if (lower === DIVISION_REASONING || lower === 'division und umkehrung untersuchen (ab i–iii)') return DIVISION_REASONING
  if (lower === MONEY_100_REASONING || lower === 'geld bis 100 euro untersuchen (ab i–iii)') return MONEY_100_REASONING
  if (lower === LENGTH_REASONING || lower === 'längen messen und untersuchen (ab i–iii)') return LENGTH_REASONING
  if (lower === TIME_CALENDAR_REASONING || lower === 'zeit und kalender untersuchen (ab i–iii)') return TIME_CALENDAR_REASONING
  if (lower === AREA_PERIMETER_REASONING || lower === 'flächen und randlängen untersuchen (ab i–iii)') return AREA_PERIMETER_REASONING
  if (lower === BODY_SYMMETRY_REASONING || lower === 'körper und symmetrie untersuchen (ab i–iii)') return BODY_SYMMETRY_REASONING

  // ── KLASSE 3 SPEZIFIKA (Höchste Priorität vor generischen Teilstring-Matches!) ──
  if (isK3BatchAType(lower)) return lower
  if (isK3BatchBDedicatedType(lower)) return lower
  if (isK3BatchCType(lower)) return lower
  if (isK3BatchDType(lower)) return lower
  if (isK4BatchADedicatedType(lower)) return lower
  if (isK4BatchBDedicatedType(lower)) return lower
  if (lower === 'schriftlich_addition' || lower === 'schriftliche addition (im kästchenraster)' || (lower.startsWith('schriftlich') && lower.includes('addition'))) return 'schriftlich_addition'
  if (lower === 'schriftlich_subtraktion' || lower === 'schriftliche subtraktion (im kästchenraster)' || (lower.startsWith('schriftlich') && lower.includes('subtraktion'))) return 'schriftlich_subtraktion'
  if (lower === 'schriftlich_fehlende_ziffern' || lower.includes('fehlende ziffern') || lower.includes('kleckse')) return 'schriftlich_fehlende_ziffern'
  if (lower === 'ueberschlag_kontrolle' || lower.includes('überschlag') || lower.includes('ueberschlag')) return 'ueberschlag_kontrolle'
  if (lower === 'geld_schriftlich' || lower.includes('schriftliches rechnen mit geldbeträgen') || (lower.includes('schriftlich') && lower.includes('geld')) || (lower.includes('geldbeträgen') && lower.includes('komma'))) return 'geld_schriftlich'
  if (lower === 'stellenwert_hze' || (lower.includes('stellenwerttafel') && lower.includes('h')) || (lower.includes('stellenwert') && lower.includes('zahlwörter'))) return 'stellenwert_hze'
  if (lower === 'dienes_tausender' || lower.includes('tausenderbuch') || lower.includes('hunderterplatten')) return 'dienes_tausender'
  if (lower === 'nachbarzahlen_k3' || (lower.includes('nachbar') && (lower.includes('nachbarhunderter') || lower.includes('vorgänger, nachbarzehner')))) return 'nachbarzahlen_k3'
  if (lower === 'zahlenstrahl_1000' || (lower.includes('zahlenstrahl') && (lower.includes('1.000') || lower.includes('1000')))) return 'zahlenstrahl_1000'
  if (lower === 'runden_k3' || (lower.includes('runden') && (lower.includes('zehner') || lower.includes('hunderter')))) return 'runden_k3'
  if (lower === 'groesser_kleiner_ordnen_k3' || lower.includes('größer/kleiner/gleich & zahlen ordnen') || (lower.includes('größer') && lower.includes('ordnen')) || (lower.includes('groesser') && lower.includes('ordnen'))) return 'groesser_kleiner_ordnen_k3'
  if (lower === 'halbschriftlich_addition_k2') return 'halbschriftlich_addition_k2'
  if (lower === 'halbschriftlich_subtraktion_k2') return 'halbschriftlich_subtraktion_k2'
  if (lower === 'kopfrechnen_k2') return 'kopfrechnen_k2'
  if (lower === 'geld_vergleich_k2') return 'geld_vergleich_k2'
  if (lower === 'uhrzeit_ablesen_k2') return 'uhrzeit_ablesen_k2'
  if (lower === 'uhrzeit_zeichnen_k2') return 'uhrzeit_zeichnen_k2'
  if (lower === 'zeitspannen_k2') return 'zeitspannen_k2'
  if (lower === 'kalender_datum') return 'kalender_datum'
  if (lower === 'geometrie_koerper') return 'geometrie_koerper'
  if (lower === 'koerpernetze') return 'koerpernetze'
  if (lower === 'diagramm_k2') return 'diagramm_k2'
  if (lower === 'tabelle_k2') return 'tabelle_k2'
  if (lower === 'kombinatorik_k2') return 'kombinatorik_k2'
  if (lower === 'sachaufgaben_k2') return 'sachaufgaben_k2'
  if (lower === 'halbschriftlich_multiplikation' || (lower.includes('halbschriftlich') && lower.includes('multiplikation')) || lower.includes('in schritten multiplizieren')) return 'halbschriftlich_multiplikation'
  if (lower === 'halbschriftlich_division' || (lower.includes('halbschriftlich') && lower.includes('division'))) return 'halbschriftlich_division'
  if (lower === 'halbschriftlich_k3' || lower.includes('halbschriftliche addition & subtraktion') || (lower.includes('halbschriftlich') && (lower.includes('1.000') || lower.includes('zr 1.000') || lower.includes('3 schritte')))) return 'halbschriftlich_k3'
  if (lower === 'kopfrechnen_k3' || (lower.includes('kopfrechnen') && (lower.includes('hundertern') || lower.includes('zehnern')))) return 'kopfrechnen_k3'
  if (lower === 'zahlenmauern_k3' || (lower.includes('zahlenmauern') && lower.includes('1.000'))) return 'zahlenmauern_k3'
  if (lower === 'zehner_einmaleins' || lower.includes('zehner-einmaleins') || lower.includes('zehnereinmaleins') || lower.includes('4 · 60')) return 'zehner_einmaleins'
  if (lower === 'wuerfelnetze' || lower.includes('würfelnetze') || lower.includes('wuerfelnetze') || lower.includes('quadernetze')) return 'wuerfelnetze'
  if (lower === 'wuerfelgebaeude_bauplan' || lower.includes('würfelgebäude') || lower.includes('baupläne') || lower.includes('bauplan') || lower.includes('wie viele würfel')) return 'wuerfelgebaeude_bauplan'
  if (lower === 'achsensymmetrie_k3' || (lower.includes('achsensymmetrie') && lower.includes('gitternetz'))) return 'achsensymmetrie_k3'
  if (lower === 'rechte_winkel_parallelen' || lower.includes('rechte winkel') || lower.includes('parallele linien') || lower.includes('senkrecht')) return 'rechte_winkel_parallelen'
  if (lower === 'laengen_umrechnen_k3' || (lower.includes('einheiten umrechnen') && lower.includes('km')) || (lower.includes('umrechnen') && lower.includes('mm'))) return 'laengen_umrechnen_k3'
  if (lower === 'laengen_komma_k3' || (lower.includes('kommaschreibweise') && lower.includes('längen')) || lower.includes('1,45 m')) return 'laengen_komma_k3'
  if (lower === 'rechnen_laengen' || lower.includes('rechnen mit längen')) return 'rechnen_laengen'
  if (lower === 'gewichte_umrechnen_k3' || lower.includes('gewichte umrechnen') || (lower.includes('gewichte') && lower.includes('1 kg'))) return 'gewichte_umrechnen_k3'
  if (lower === 'waagen_ablesen' || lower.includes('waagen ablesen') || lower.includes('gewichte vergleichen')) return 'waagen_ablesen'
  if (lower === 'messbecher_ablesen' || lower.includes('messbecher') || (lower.includes('hohlmaße') && lower.includes('ablesen'))) return 'messbecher_ablesen'
  if (lower === 'zeitpunkt_zeitdauer' || lower.includes('zeitpunkt') || lower.includes('zeitdauer')) return 'zeitpunkt_zeitdauer'
  if (lower === 'zeiteinheiten_k3' || (lower.includes('zeiteinheiten') && (lower.includes('s, min') || lower.includes('umrechnen')))) return 'zeiteinheiten_k3'
  if (lower === 'balkendiagramm_k3' || (lower.includes('balken') && lower.includes('diagramm')) || (lower.includes('säulendiagramm') && lower.includes('auswerten'))) return 'balkendiagramm_k3'
  if (lower === 'wahrscheinlichkeit_k3' || lower.includes('wahrscheinlichkeit') || lower.includes('sicher, möglich')) return 'wahrscheinlichkeit_k3'
  if (lower === 'kombinatorik_baumdiagramm' || lower.includes('baumdiagramm') || (lower.includes('kombinatorik') && lower.includes('möglichkeiten'))) return 'kombinatorik_baumdiagramm'
  if (lower === 'sachaufgaben_k3') return 'sachaufgaben_k3'

  // ── KLASSE 4 GRÖSSEN & MESSEN SPEZIFIKA ──
  if (lower === 'laengen_komma_k4' || (lower.includes('kommaschreibweise') && lower.includes('längen') && (lower.includes('2,35') || lower.includes('k4') || lower.includes('km, m, cm')))) return 'laengen_komma_k4'
  if (lower === 'laengen_umrechnen_k4' || lower.includes('große längeneinheiten umrechnen') || (lower.includes('längeneinheiten umrechnen') && lower.includes('km')) || (lower.includes('umrechnen') && lower.includes('dm'))) return 'laengen_umrechnen_k4'
  if (lower === 'rechnen_laengen_k4' || (lower.includes('rechnen mit längen') && lower.includes('komma'))) return 'rechnen_laengen_k4'
  if (lower === 'gewichte_umrechnen_k4' || (lower.includes('gewichte umrechnen') && (lower.includes('(t, kg, g)') || lower.includes('k4')))) return 'gewichte_umrechnen_k4'
  if (lower === 'bruchteile_groessen_k4' || lower.includes('bruchteile von größen') || lower.includes('bruchteile') || lower.includes('½ kg') || lower.includes('1/2 kg')) return 'bruchteile_groessen_k4'
  if (lower === 'rechnen_gewichte_k4' || (lower.includes('rechnen mit gewichten') && lower.includes('(t, kg, g)'))) return 'rechnen_gewichte_k4'
  if (lower === 'sachaufgaben_k4' || lower.includes('sachaufgaben zu größen') || (lower.includes('text-/sachaufgaben') && lower.includes('größen'))) return 'sachaufgaben_k4'

  // Spezifische Typen (vor allgemeinen Teilstring-Matches!)
  if (lower === 'hunderterfeld_punkte' || (lower.includes('hunderterfeld') && lower.includes('punktefeld')) || lower.includes('punktefeld 10x10')) return 'hunderterfeld_punkte'
  if (lower === 'stellenwert_ze' || (lower.includes('stellenwert') && (lower.includes('z/e') || lower.includes('ergänzen'))) || lower.includes('stellenwerttafel (z/e)')) return 'stellenwert_ze'
  if (lower === 'division_rest' || (lower.includes('division') && lower.includes('rest')) || lower.includes('mit rest')) return 'division_rest'
  if (lower === 'kalender_datum' || lower.includes('kalender') || (lower.includes('datum') && lower.includes('lesen'))) return 'kalender_datum'
  if (lower === 'zahlenfolgen' || lower.includes('zahlenfolgen') || lower.includes('zahlen ordnen')) return 'zahlenfolgen'
  if (lower === 'analogieaufgaben' || lower.includes('analogie') || lower.includes('zwerg')) return 'analogieaufgaben'
  if (lower === 'verdoppeln_halbieren' || lower.includes('verdoppeln') || lower.includes('halbieren')) return 'verdoppeln_halbieren'

  // 1. Klasse 1 Spezial-Sektionen (Direkt-Routing)
  if (lower === 'geld_zaehlen' || lower.includes('münzen und scheine zählen') || lower.includes('münzen zählen') || lower.includes('münzen & scheine')) return 'geld_zaehlen'
  if (lower === 'geld_rechnen' || lower.includes('rechnen mit euro und cent') || lower.includes('rechnen mit geld')) return 'geld_rechnen'
  if (lower === 'geld_vergleich' || lower === 'geld_vergleich_k2' || lower.includes('geldbeträge vergleichen') || (lower.includes('geld') && lower.includes('vergleich'))) return 'geld_vergleich'
  if (lower === 'uhrzeit_ablesen' || lower.includes('uhrzeit ablesen') || lower.includes('volle stunden ablesen') || lower.includes('analoge uhren ablesen')) return 'uhrzeit_ablesen'
  if (lower === 'uhrzeit_zeichnen' || lower.includes('uhrzeit zeichnen') || lower.includes('zeiger einzeichnen') || lower.includes('stundenzeiger einzeichnen')) return 'uhrzeit_zeichnen'
  if (lower === 'wochentage' || lower.includes('wochentage') || lower.includes('tage der woche') || lower.includes('zeitspannen & wochentage')) return 'wochentage'
  if (lower === 'strichliste_ablesen' || lower.includes('strichliste ablesen') || lower.includes('strichlisten ablesen')) return 'strichliste_ablesen'
  if (lower === 'strichliste_zeichnen' || lower.includes('strichliste zeichnen') || lower.includes('strichlisten selbst zeichnen')) return 'strichliste_zeichnen'
  if (lower === 'strichliste_zaehlen' || lower.includes('strichliste zählen') || lower.includes('häufigkeitstabelle')) return 'strichliste_zaehlen'
  if (lower === 'geometrie_formen_zaehlen' || lower.includes('formen erkennen und zählen') || lower.includes('formen zählen') || lower.includes('grundformen erkennen')) return 'geometrie_formen_zaehlen'
  if (lower === 'geometrie_muster' || lower.includes('musterreihen') || lower.includes('muster fortsetzen') || lower.includes('geometrische musterreihen')) return 'geometrie_muster'
  if (lower === 'geometrie_punktgitter' || lower.includes('zeichnen im punktgitter') || lower.includes('punktgitter')) return 'geometrie_punktgitter'
  if (lower === 'raum_gitter_orientierung' || lower.includes('wo befinden sich die formen') || lower.includes('3x3-gitter')) return 'raum_gitter_orientierung'
  if (lower === 'raum_pfeile_zaehlen' || lower.includes('links oder rechts') || lower.includes('pfeile zählen') || lower.includes('richtungspfeile zählen')) return 'raum_pfeile_zaehlen'
  if (lower === 'raum_gitter_zeichnen' || lower.includes('zeichne an die richtige stelle') || lower.includes('formen nach anweisung zeichnen')) return 'raum_gitter_zeichnen'

  // 2. Klasse 4 Spezifika
  if (lower === 'stellenwert_million' || lower.includes('stellenwerttafel im zahlenraum bis 1.000.000') || (lower.includes('stellenwert') && (lower.includes('million') || lower.includes('ht') || lower.includes('m – ht')))) return 'stellenwert_million'
  if (lower === 'schriftlich_multiplikation' || (lower.includes('schriftlich') && lower.includes('multiplikation') && !lower.includes('division'))) return 'schriftlich_multiplikation'
  if (lower === 'schriftlich_division' || (lower.includes('schriftlich') && lower.includes('division') && !lower.includes('multiplikation'))) return 'schriftlich_division'
  if (lower === 'schriftlich_mult_div' || lower.includes('schriftliche multiplikation & division')) return 'schriftlich_mult_div'

  // 1x1 Spezifika
  if (lower === 'einmaleins_kernaufgaben' || lower.includes('kernaufgaben (1x, 2x, 5x, 10x)') || (lower.includes('kernaufgabe') && lower.includes('1x1'))) return 'einmaleins_kernaufgaben'
  if (lower === 'einmaleins_quadratzahlen' || lower.includes('quadratzahlen') || (lower.includes('quadrat') && lower.includes('1x1'))) return 'einmaleins_quadratzahlen'
  if (lower === 'einmaleins_tauschaufgaben' || (lower.includes('tauschaufgabe') && lower.includes('1x1'))) return 'einmaleins_tauschaufgaben'

  // Generische Klasse 3 & 4 Spezifika
  if ((lower.includes('schriftlich') && !lower.includes('halbschriftlich')) || lower.includes('untereinander')) return 'schriftlich'
  if (lower.includes('runden') || lower.includes('stellenwert') || lower.includes('stellenwerttafel')) return 'runden'
  if (lower.includes('fläche') || lower.includes('flaeche') || lower.includes('umfang')) return 'flaeche_umfang'
  if (lower.includes('gewicht') || lower.includes('hohlmaß') || lower.includes('hohlmass') || (lower.includes('gramm') && !lower.includes('diagramm')) || lower.includes('liter') || lower.includes('tonne')) return 'gewichte_hohlmasse'
  if (lower.includes('einheit')) return 'einheiten_umrechnen'

  // 3. Klasse 2 Spezifika
  if (lower === 'zehnerstangen_einer' || lower.includes('zehnerstange') || lower.includes('bündeln') || lower.includes('dienes')) return 'zehnerstangen_einer'
  if (lower === 'nachbarzahlen_k2' || (lower.includes('nachbar') && (lower.includes('100') || lower.includes('nachbarzehner')))) return 'nachbarzahlen_k2'
  if (lower === 'einmaleins_punktefeld' || (lower.includes('punktefeld') && (lower.includes('1x1') || lower.includes('mal')))) return 'einmaleins_punktefeld'
  if (lower === 'division' || lower.includes('geteilt-aufgabe') || lower.includes('geteilt') || lower.includes('division (ohne rest)')) return 'division'
  if (lower === 'einmaleins_umkehr' || lower.includes('tausch- & umkehraufgaben (1x1)') || (lower.includes('umkehr') && lower.includes('1x1')) || (lower.includes('aufgabenfamilien') && (lower.includes('1x1') || lower.includes('mal')))) return 'einmaleins_umkehr'
  if (lower === 'achsensymmetrie' || lower.includes('achsensymmetrie') || lower.includes('spiegelbilder')) return 'achsensymmetrie'
  if (lower === 'koerpernetze' || lower.includes('körpernetze') || lower.includes('koerpernetze') || lower.includes('ansichten') || lower.includes('würfelgebäude')) return 'koerpernetze'
  if (lower === 'laengen_umrechnen' || (lower.includes('umrechnen') && (lower.includes('m & cm') || lower.includes('länge')))) return 'laengen_umrechnen'
  if (lower === 'laengen_vergleich' || (lower.includes('vergleichen') && (lower.includes('länge') || lower.includes('berechnen')))) return 'laengen_vergleich'
  if (lower === 'geld_rueckgeld' || lower.includes('rückgeld') || lower.includes('kasse') || lower.includes('kassenbon')) return 'geld_rueckgeld'
  if (lower === 'uhrzeit_ablesen_k2' || (lower.includes('uhrzeit') && (lower.includes('viertel') || lower.includes('halb') || lower.includes('minuten') || lower.includes('5-minuten')))) return 'uhrzeit_ablesen_k2'
  if (lower === 'uhrzeit_zeichnen_k2' || (lower.includes('zeiger einzeichnen') && lower.includes('minute'))) return 'uhrzeit_zeichnen_k2'
  if (lower === 'zeitspannen_k2' || lower.includes('zeitspanne') || lower.includes('zeitdauer')) return 'zeitspannen_k2'
  if (lower === 'kopfrechnen_k2' || lower.includes('kopfrechnen (zr 100)')) return 'kopfrechnen'
  if (lower === 'sachaufgaben_k2' || lower === 'text-/sachaufgaben') return 'sachaufgaben'
  if (lower === 'geld_vergleich_k2' || (lower.includes('geld') && lower.includes('vergleich')) || lower.includes('geldbeträge vergleichen')) return 'geld_vergleich'
  if (lower === 'diagramm_k2' || lower.includes('säulendiagramm') || lower.includes('balkendiagramm')) return 'diagramm_k2'
  if (lower === 'tabelle_k2' || (lower.includes('tabelle') && (lower.includes('auswerten') || lower.includes('ergänzen')))) return 'tabelle_k2'
  if (lower === 'kombinatorik_k2' || lower.includes('kombinatorik') || lower.includes('zufall') || lower.includes('zufallsexperimente')) return 'kombinatorik_k2'
  if (lower.includes('hunderter') || lower.includes('zahlenrätsel') || lower.includes('tafel') || lower.includes('zahlenkreuz')) return 'hundertertafel'
  if (lower.includes('zehnerstopp') || lower.includes('stopp bei der 10') || (lower.includes('schritt') && (lower.includes('zehn') || lower.includes('10')))) return 'zehnerstopp'
  if (lower.includes('halbschriftlich') || lower.includes('rechenweg')) return 'halbschriftlich'
  if (lower.includes('malreihe') || lower.includes('einmaleins') || lower.includes('1x1')) return 'einmaleins'
  if (lower.includes('komma')) return 'geld_komma'
  if (lower.includes('länge') || lower.includes('laenge') || lower.includes('messen') || lower.includes('lineal') || lower.includes('strecke')) return 'laengen_messen'
  if (lower.includes('körper') || lower.includes('koerper') || lower.includes('steckbrief')) return 'geometrie_koerper'

  // 4. Klasse 1 Didaktik & Anschauung
  if (lower.includes('zwanziger') || lower.includes('zehnerfeld') || lower.includes('punktefeld') || lower.includes('wendeplättchen')) return 'zwanzigerfeld'
  if (lower.includes('schüttel') || lower.includes('schuettel') || lower.includes('shake')) return 'schuettelboxen'
  if (lower.includes('zehnerstopp') || lower.includes('2 schritt') || lower.includes('zwei schritt')) return 'zehnerstopp'
  if (lower === 'aufgabenfamilien' || lower.includes('aufgabenfamilie') || lower.includes('tausch') || lower.includes('umkehr') || lower.includes('familie')) return 'aufgabenfamilien'

  // 5. Größen & Geometrie & Daten
  if (lower.includes('euro') || lower.includes('cent') || lower.includes('geld') || lower.includes('münz') || lower.includes('schein')) return 'geld'
  if (lower.includes('uhrzeit') || lower.includes('uhr') || lower.includes('zeit') || lower.includes('stunde') || lower.includes('wochentag')) return 'uhrzeit'
  if (lower.includes('strichliste') || lower.includes('häufigkeit') || lower.includes('fünferbündel')) return 'strichlisten'
  if (lower.includes('raumorientierung') || lower.includes('lagebeziehung') || lower.includes('rechts') || lower.includes('links')) return 'raumorientierung'
  if (lower.includes('geometrie') || lower.includes('form') || lower.includes('muster') || lower.includes('punktgitter')) return 'geometrie'
  if (lower.includes('tabelle') || lower.includes('diagramm') || lower.includes('säule') || lower.includes('balken')) return 'tabellen'

  // 6. Arithmetik Standard
  if (lower.includes('mauer')) return 'zahlenmauern'
  if (lower.includes('dreieck')) return 'rechendreiecke'
  if (lower.includes('haus') || lower.includes('häuser') || lower.includes('haeuser')) return 'rechenhaeuser'
  if (lower.includes('nachbar') || lower.includes('strahl') || lower.includes('vorgänger') || lower.includes('nachfolger')) return 'nachbarzahlen'
  if (lower.includes('größer') || lower.includes('groesser') || lower.includes('< > =') || lower.includes('kleiner') || lower.includes('vergleich')) return 'groesser_kleiner_gleich'
  if (lower.includes('sachaufgabe') || lower.includes('textaufgabe') || lower.includes('rechengeschichte')) return 'sachaufgaben'
  if (lower.includes('kopfrechnen') || lower.includes('grundrechenart') || lower.includes('plus') || lower.includes('minus') || lower.includes('rechnen')) return 'kopfrechnen'

  return lower
}

/**
 * Formatiert fortlaufende Buchstaben-Präfixe a), b), ..., f), g), ..., z), aa), ...
 */
export function formatTaskItemPrefix(index: number): string {
  if (index >= 0 && index < 26) {
    return `${String.fromCharCode(97 + index)})`
  }
  const first = Math.floor(index / 26) - 1
  const second = index % 26
  if (first >= 0 && first < 26) {
    return `${String.fromCharCode(97 + first)}${String.fromCharCode(97 + second)})`
  }
  return `${index + 1})`
}

/**
 * Erzeugt Vorgänger- und Nachfolgeraufgaben passend zum Zahlenraum.
 */
function generateScaledNachbarzahlenTask(
  grade: 1 | 2 | 3 | 4,
  maxNumber: number,
  count = 4
): GeneratedTask {
  const items: string[] = []
  const solutionItems: string[] = []

  if (grade === 1) {
    const minMitte = 1
    const maxMitte = maxNumber <= 10 ? 9 : 19
    const candidates: number[] = []
    for (let n = minMitte; n <= maxMitte; n++) {
      candidates.push(n)
    }
    let pool: number[] = []
    for (let i = 0; i < count; i++) {
      if (pool.length === 0) {
        pool = [...candidates].sort(() => Math.random() - 0.5)
      }
      const prefix = formatTaskItemPrefix(i)
      const mitte = pool.pop()!
      items.push(`${prefix} ___ , ${mitte} , ___`)
      solutionItems.push(`${prefix} ${mitte - 1} , ${mitte} , ${mitte + 1}`)
    }
  } else if (grade === 2) {
    for (let i = 0; i < count; i++) {
      const prefix = formatTaskItemPrefix(i)
      if (i % 2 === 0) {
        const n = Math.floor(Math.random() * 80) + 11
        const lowZ = Math.floor(n / 10) * 10
        const highZ = lowZ + 10
        items.push(`${prefix} Nachbarzehner: [___] < ${n} < [___]`)
        solutionItems.push(`${prefix} ${lowZ} < ${n} < ${highZ}`)
      } else {
        const mitte = Math.floor(Math.random() * 80) + 10
        items.push(`${prefix} Vorgänger / Nachfolger: ___ , ${mitte} , ___`)
        solutionItems.push(`${prefix} ${mitte - 1} , ${mitte} , ${mitte + 1}`)
      }
    }
  } else if (grade === 3) {
    for (let i = 0; i < count; i++) {
      const prefix = formatTaskItemPrefix(i)
      if (i % 2 === 0) {
        const n = Math.floor(Math.random() * 800) + 110
        const lowH = Math.floor(n / 100) * 100
        const highH = lowH + 100
        items.push(`${prefix} Nachbarhunderter: [___] < ${n} < [___]`)
        solutionItems.push(`${prefix} ${lowH} < ${n} < ${highH}`)
      } else {
        const n = Math.floor(Math.random() * 800) + 110
        const lowZ = Math.floor(n / 10) * 10
        const highZ = lowZ + 10
        items.push(`${prefix} Nachbarzehner: [___] < ${n} < [___]`)
        solutionItems.push(`${prefix} ${lowZ} < ${n} < ${highZ}`)
      }
    }
  } else {
    for (let i = 0; i < count; i++) {
      const prefix = formatTaskItemPrefix(i)
      if (i % 2 === 0) {
        const n = Math.floor(Math.random() * 800000) + 120000
        const lowT = Math.floor(n / 1000) * 1000
        const highT = lowT + 1000
        items.push(`${prefix} Nachbartausender: [___] < ${n.toLocaleString('de-DE')} < [___]`)
        solutionItems.push(`${prefix} ${lowT.toLocaleString('de-DE')} < ${n.toLocaleString('de-DE')} < ${highT.toLocaleString('de-DE')}`)
      } else {
        const n = Math.floor(Math.random() * 800000) + 120000
        const lowZT = Math.floor(n / 10000) * 10000
        const highZT = lowZT + 10000
        items.push(`${prefix} Nachbarzehntausender: [___] < ${n.toLocaleString('de-DE')} < [___]`)
        solutionItems.push(`${prefix} ${lowZT.toLocaleString('de-DE')} < ${n.toLocaleString('de-DE')} < ${highZT.toLocaleString('de-DE')}`)
      }
    }
  }

  return {
    id: 1,
    type: 'nachbarzahlen',
    title: grade >= 3 ? 'Nachbarzahlen (Zehner, Hunderter, Tausender)' : 'Nachbarzahlen (Vorgänger und Nachfolger)',
    instruction: 'Bestimme die Nachbarzahlen und trage sie in die Lücken ein.',
    items,
    solutionItems,
  }
}

/**
 * Erzeugt Vergleichsaufgaben (< > =) passend zum Zahlenraum.
 */
function generateScaledVergleichTask(
  grade: 1 | 2 | 3 | 4,
  maxNumber: number,
  count = 4
): GeneratedTask {
  const items: string[] = []
  const solutionItems: string[] = []
  const usedPairs = new Set<string>()

  for (let i = 0; i < count; i++) {
    const prefix = formatTaskItemPrefix(i)
    const type = i % 3 // 0: <, 1: >, 2: =

    if (grade === 1) {
      const limit = maxNumber <= 10 ? 10 : 20
      let a = 0
      let b = 0
      for (let attempt = 0; attempt < 25; attempt++) {
        if (type === 0) {
          a = Math.floor(Math.random() * limit) // 0..(limit - 1)
          const maxDelta = Math.min(6, limit - a)
          b = a + Math.floor(Math.random() * maxDelta) + 1
        } else if (type === 1) {
          a = Math.floor(Math.random() * limit) + 1 // 1..limit
          const maxDelta = Math.min(6, a)
          b = a - (Math.floor(Math.random() * maxDelta) + 1)
        } else {
          a = Math.floor(Math.random() * (limit + 1)) // 0..limit
          b = a
        }
        const key = `${a}:${b}`
        if (!usedPairs.has(key)) {
          usedPairs.add(key)
          break
        }
      }
      const op = a < b ? '<' : a > b ? '>' : '='
      items.push(`${prefix} ${a}  [ ? ]  ${b}`)
      solutionItems.push(`${prefix} ${a}  ${op}  ${b}`)
    } else if (grade === 2) {
      const a = (Math.floor(Math.random() * 8) + 2) * (Math.floor(Math.random() * 8) + 2)
      let b = a
      if (type === 0) b = a + Math.floor(Math.random() * 8) + 2
      else if (type === 1) b = Math.max(2, a - Math.floor(Math.random() * 8) - 2)
      const op = a < b ? '<' : a > b ? '>' : '='
      items.push(`${prefix} ${a}  [ ? ]  ${b}`)
      solutionItems.push(`${prefix} ${a}  ${op}  ${b}`)
    } else if (grade === 3) {
      let a = Math.floor(Math.random() * 600) + 200
      let b = a
      if (type === 0) b = a + Math.floor(Math.random() * 80) + 15
      else if (type === 1) b = Math.max(50, a - Math.floor(Math.random() * 80) - 15)
      const op = a < b ? '<' : a > b ? '>' : '='
      items.push(`${prefix} ${a}  [ ? ]  ${b}`)
      solutionItems.push(`${prefix} ${a}  ${op}  ${b}`)
    } else {
      let a = Math.floor(Math.random() * 700000) + 150000
      let b = a
      if (type === 0) b = a + (Math.floor(Math.random() * 4) + 1) * 1000
      else if (type === 1) b = a - (Math.floor(Math.random() * 4) + 1) * 1000
      const op = a < b ? '<' : a > b ? '>' : '='
      items.push(`${prefix} ${a.toLocaleString('de-DE')}  [ ? ]  ${b.toLocaleString('de-DE')}`)
      solutionItems.push(`${prefix} ${a.toLocaleString('de-DE')}  ${op}  ${b.toLocaleString('de-DE')}`)
    }
  }

  return {
    id: 2,
    type: 'groesser_kleiner_gleich',
    title: 'Größer, Kleiner oder Gleich (< > =)',
    instruction: 'Setze das richtige Zeichen <, > oder = in die Kreise ein.',
    items,
    solutionItems,
  }
}

/**
 * Erzeugt Kopfrechnen passend zu maxNumber und allowCarry.
 */
function generateScaledKopfrechnenTask(
  grade: 1 | 2 | 3 | 4,
  maxNumber: number,
  allowCarry: boolean,
  count = 6
): GeneratedTask {
  const letters = ['a)', 'b)', 'c)', 'd)', 'e)', 'f)', 'g)', 'h)']
  const items: string[] = []
  const solutionItems: string[] = []

  for (let i = 0; i < count; i++) {
    const prefix = letters[i] || `${String.fromCharCode(97 + i)})`
    const isPlus = i % 2 === 0

    if (grade === 1) {
      if (maxNumber <= 10) {
        if (isPlus) {
          const a = Math.floor(Math.random() * 7) + 1
          const b = Math.floor(Math.random() * (10 - a)) + 1
          items.push(`${prefix} ${a} + ${b} = ___`)
          solutionItems.push(`${prefix} ${a} + ${b} = ${a + b}`)
        } else {
          const a = Math.floor(Math.random() * 8) + 3
          const b = Math.floor(Math.random() * (a - 1)) + 1
          items.push(`${prefix} ${a} - ${b} = ___`)
          solutionItems.push(`${prefix} ${a} - ${b} = ${a - b}`)
        }
      } else {
        // ZR 20
        if (!allowCarry) {
          if (isPlus) {
            const a = Math.floor(Math.random() * 9) + 10 // 10..18
            const maxB = 10 - (a % 10)
            const b = Math.floor(Math.random() * maxB) + 1
            items.push(`${prefix} ${a} + ${b} = ___`)
            solutionItems.push(`${prefix} ${a} + ${b} = ${a + b}`)
          } else {
            const a = Math.floor(Math.random() * 10) + 11 // 11..20
            const maxSub = a - 10
            const b = Math.floor(Math.random() * maxSub) + 1
            items.push(`${prefix} ${a} - ${b} = ___`)
            solutionItems.push(`${prefix} ${a} - ${b} = ${a - b}`)
          }
        } else {
          // mit Zehnerübergang: z. B. 8 + 5 = 13, 14 - 7 = 7
          if (isPlus) {
            // Addition mit Zehnerübergang: einstellige Summanden in [2, 9], Summe strikt in [11, 18]
            const a = Math.floor(Math.random() * 8) + 2 // 2..9
            const minB = 11 - a // garantiert Zehnerübergang (Summe >= 11)
            const maxB = 9 // einstellige Zahl
            const b = Math.floor(Math.random() * (maxB - minB + 1)) + minB
            items.push(`${prefix} ${a} + ${b} = ___`)
            solutionItems.push(`${prefix} ${a} + ${b} = ${a + b}`)
          } else {
            // Subtraktion mit Zehnerübergang: a in [11, 18], b einstellige Zahl, Ergebnis in [1, 9]
            const a = Math.floor(Math.random() * 8) + 11 // 11..18
            const minSub = a - 9 // damit Ergebnis <= 9 (Zehnerübergang)
            const maxSub = Math.min(9, a - 1) // einstelliger Subtrahend und Differenz >= 1
            const b = Math.floor(Math.random() * (maxSub - minSub + 1)) + minSub
            items.push(`${prefix} ${a} - ${b} = ___`)
            solutionItems.push(`${prefix} ${a} - ${b} = ${a - b}`)
          }
        }
      }
    } else if (grade === 2) {
      if (isPlus) {
        // ZR 100: Summe darf maximal 100 betragen
        const a = Math.floor(Math.random() * 55) + 12 // 12..66
        const maxB = 100 - a
        const b = Math.floor(Math.random() * Math.min(35, maxB - 5)) + 5
        items.push(`${prefix} ${a} + ${b} = ___`)
        solutionItems.push(`${prefix} ${a} + ${b} = ${a + b}`)
      } else {
        // ZR 100: Niemals negative Zahlen, Ergebnis strikt >= 5
        const a = Math.floor(Math.random() * 70) + 25 // 25..94
        const b = Math.floor(Math.random() * (a - 15)) + 10 // 10..(a - 6)
        items.push(`${prefix} ${a} - ${b} = ___`)
        solutionItems.push(`${prefix} ${a} - ${b} = ${a - b}`)
      }
    } else if (grade === 3) {
      if (isPlus) {
        const a = (Math.floor(Math.random() * 40) + 10) * 10
        const b = (Math.floor(Math.random() * 35) + 10) * 10
        items.push(`${prefix} ${a} + ${b} = ___`)
        solutionItems.push(`${prefix} ${a} + ${b} = ${a + b}`)
      } else {
        const a = (Math.floor(Math.random() * 45) + 40) * 10
        const b = (Math.floor(Math.random() * 30) + 10) * 10
        items.push(`${prefix} ${a} - ${b} = ___`)
        solutionItems.push(`${prefix} ${a} - ${b} = ${a - b}`)
      }
    } else {
      if (isPlus) {
        const a = (Math.floor(Math.random() * 35) + 15) * 10000
        const b = (Math.floor(Math.random() * 35) + 10) * 10000
        items.push(`${prefix} ${a.toLocaleString('de-DE')} + ${b.toLocaleString('de-DE')} = ___`)
        solutionItems.push(`${prefix} ${a.toLocaleString('de-DE')} + ${b.toLocaleString('de-DE')} = ${(a + b).toLocaleString('de-DE')}`)
      } else {
        const a = (Math.floor(Math.random() * 40) + 50) * 10000
        const b = (Math.floor(Math.random() * 35) + 10) * 10000
        items.push(`${prefix} ${a.toLocaleString('de-DE')} - ${b.toLocaleString('de-DE')} = ___`)
        solutionItems.push(`${prefix} ${a.toLocaleString('de-DE')} - ${b.toLocaleString('de-DE')} = ${(a - b).toLocaleString('de-DE')}`)
      }
    }
  }

  return {
    id: 1,
    type: 'kopfrechnen',
    title: 'Kopfrechnen / Grundrechenarten',
    instruction: 'Rechne die Aufgaben zügig im Kopf aus und trage das Ergebnis ein.',
    items,
    solutionItems,
  }
}

export function generateZahlenfolgenTask(
  grade: 1 | 2 | 3 | 4,
  maxNumber: number,
  count = 4
): GeneratedTask {
  const letters = ['a)', 'b)', 'c)', 'd)', 'e)', 'f)']
  const items: string[] = []
  const solutionItems: string[] = []

  if (grade === 1) {
    const rules = [
      { step: 2, isAdd: true, rule: '+2' },
      { step: 2, isAdd: false, rule: '-2' },
      { step: 1, isAdd: true, rule: '+1' },
      { step: 5, isAdd: true, rule: '+5' },
    ]

    for (let i = 0; i < count; i++) {
      const r = rules[i % rules.length]
      const prefix = letters[i] || `${String.fromCharCode(97 + i)})`
      let startVal = 2
      if (r.isAdd) {
        startVal = r.step === 5 ? 5 : Math.floor(Math.random() * 6) + 1
      } else {
        startVal = Math.floor(Math.random() * 6) + 15
      }

      const seq: number[] = [startVal]
      for (let s = 1; s < 5; s++) {
        seq.push(r.isAdd ? seq[s - 1] + r.step : seq[s - 1] - r.step)
      }

      const given = seq.slice(0, 3)
      const next = seq.slice(3)
      items.push(`${prefix} ${given.join(', ')} , ___ , ___ (Regel: ${r.rule})`)
      solutionItems.push(`${prefix} ${given.join(', ')} , ${next.join(' , ')} (Regel: ${r.rule})`)
    }
  } else {
    const rules = [
      { step: 2, isAdd: true, rule: '+2' },
      { step: 3, isAdd: true, rule: '+3' },
      { step: 4, isAdd: true, rule: '+4' },
      { step: 5, isAdd: true, rule: '+5' },
      { step: 10, isAdd: true, rule: '+10' },
      { step: 10, isAdd: false, rule: '-10' },
    ]

    for (let i = 0; i < count; i++) {
      const r = rules[i % rules.length]
      const prefix = letters[i] || `${String.fromCharCode(97 + i)})`
      let startVal = 20
      if (r.isAdd) {
        startVal = (Math.floor(Math.random() * 8) + 2) * (r.step >= 5 ? 5 : 2)
      } else {
        startVal = (Math.floor(Math.random() * 4) + 6) * 10
      }

      const seq: number[] = [startVal]
      for (let s = 1; s < 6; s++) {
        seq.push(r.isAdd ? seq[s - 1] + r.step : seq[s - 1] - r.step)
      }

      const given = seq.slice(0, 3)
      const next = seq.slice(3)
      items.push(`${prefix} ${given.join(', ')} , ___ , ___ , ___ (Regel: ${r.rule})`)
      solutionItems.push(`${prefix} ${given.join(', ')} , ${next.join(' , ')} (Regel: ${r.rule})`)
    }
  }

  return {
    id: 1,
    type: 'zahlenfolgen',
    title: 'Zahlenfolgen',
    instruction: 'Setze die Zahlenfolgen fort. Achte auf die Rechenregel.',
    items,
    solutionItems,
  }
}

export interface AnalogieTaskItem {
  prefix: string
  isPlus: boolean
  a: number
  b: number
  zwergText: string
  rieseText: string
  zwergSolText: string
  rieseSolText: string
}

export interface VerdoppelnHalbierenTaskItem {
  prefix: string
  mode: 'verdoppeln' | 'halbieren'
  n: number
  statementText: string
  equationText: string
  statementSolText: string
  equationSolText: string
}

export function generateAnalogieaufgabenTask(count = 4): GeneratedTask {
  const letters = ['a)', 'b)', 'c)', 'd)', 'e)', 'f)']
  const items: AnalogieTaskItem[] = []
  const solutionItems: string[] = []

  for (let i = 0; i < count; i++) {
    const isPlus = i % 2 === 0
    const prefix = letters[i] || `${String.fromCharCode(97 + i)})`

    let a = 3
    let b = 4
    if (isPlus) {
      a = Math.floor(Math.random() * 5) + 1 // 1..5
      b = Math.floor(Math.random() * (9 - a)) + 1 // a + b <= 9
      const zwergSol = a + b
      const rieseSol = a + 10 + b
      items.push({
        prefix,
        isPlus: true,
        a,
        b,
        zwergText: `Zwerg: ${a} + ${b} = ___`,
        rieseText: `Riese: ${a + 10} + ${b} = ___`,
        zwergSolText: `Zwerg: ${a} + ${b} = ${zwergSol}`,
        rieseSolText: `Riese: ${a + 10} + ${b} = ${rieseSol}`,
      })
      solutionItems.push(`${prefix} Zwerg: ${a} + ${b} = ${zwergSol} | Riese: ${a + 10} + ${b} = ${rieseSol}`)
    } else {
      a = Math.floor(Math.random() * 5) + 5 // 5..9
      b = Math.floor(Math.random() * (a - 2)) + 1 // b < a
      const zwergSol = a - b
      const rieseSol = a + 10 - b
      items.push({
        prefix,
        isPlus: false,
        a,
        b,
        zwergText: `Zwerg: ${a} - ${b} = ___`,
        rieseText: `Riese: ${a + 10} - ${b} = ___`,
        zwergSolText: `Zwerg: ${a} - ${b} = ${zwergSol}`,
        rieseSolText: `Riese: ${a + 10} - ${b} = ${rieseSol}`,
      })
      solutionItems.push(`${prefix} Zwerg: ${a} - ${b} = ${zwergSol} | Riese: ${a + 10} - ${b} = ${rieseSol}`)
    }
  }

  return {
    id: 1,
    type: 'analogieaufgaben',
    title: 'Analogieaufgaben (Zwerg & Riese)',
    instruction: 'Rechne die kleine Aufgabe. Nutze sie für die große Aufgabe.',
    items,
    solutionItems,
  }
}

export function generateVerdoppelnHalbierenTask(count = 4): GeneratedTask {
  const letters = ['a)', 'b)', 'c)', 'd)', 'e)', 'f)']
  const items: VerdoppelnHalbierenTaskItem[] = []
  const solutionItems: string[] = []

  const doublePool = Array.from({ length: 10 }, (_, i) => i + 1).sort(() => Math.random() - 0.5)
  const halfPool = Array.from({ length: 10 }, (_, i) => 2 * (i + 1)).sort(() => Math.random() - 0.5)

  for (let i = 0; i < count; i++) {
    const prefix = letters[i] || `${String.fromCharCode(97 + i)})`
    if (i % 2 === 0) {
      const n = doublePool[Math.floor(i / 2) % doublePool.length]
      items.push({
        prefix,
        mode: 'verdoppeln',
        n,
        statementText: `Das Doppelte von ${n} ist ___.`,
        equationText: `${n} + ${n} = ___`,
        statementSolText: `Das Doppelte von ${n} ist ${2 * n}.`,
        equationSolText: `${n} + ${n} = ${2 * n}`,
      })
      solutionItems.push(`${prefix} Das Doppelte von ${n} ist ${2 * n} (${n} + ${n} = ${2 * n})`)
    } else {
      const n = halfPool[Math.floor(i / 2) % halfPool.length]
      items.push({
        prefix,
        mode: 'halbieren',
        n,
        statementText: `Die Hälfte von ${n} ist ___.`,
        equationText: `___ + ___ = ${n}`,
        statementSolText: `Die Hälfte von ${n} ist ${n / 2}.`,
        equationSolText: `${n / 2} + ${n / 2} = ${n}`,
      })
      solutionItems.push(`${prefix} Die Hälfte von ${n} ist ${n / 2} (${n / 2} + ${n / 2} = ${n})`)
    }
  }

  return {
    id: 1,
    type: 'verdoppeln_halbieren',
    title: 'Verdoppeln und Halbieren',
    instruction: 'Verdopple oder halbiere die Zahlen. Ergänze die Plusaufgabe.',
    items,
    solutionItems,
  }
}

/**
 * Mappt einen einzelnen aktiven Chip deterministisch auf genau 1 Sektion.
 */
export function generateUniversalTaskWithConfig(
  rawType: string,
  topicConfig: TopicConfig,
  tasksPerLevel: number,
  index: number
): GeneratedTask {
  const normKey = normalizeUniversalTaskType(rawType)
  const { grade, maxNumber, allowCarry, topic } = topicConfig
  const count = resolveMathTaskCount({
    grade,
    topic,
    taskType: normKey,
    explicitCount: tasksPerLevel,
    fallbackCount: DEFAULT_MATH_GENERATOR_TASK_COUNT,
    mode: 'generator',
  })

  if (SEPARATED_MATH_TASKS[normKey]) {
    return { ...generateSeparatedMathTask(normKey, count, n => generateUniversalTaskWithConfig(SEPARATED_MATH_TASKS[normKey].source, topicConfig, n, index)), id: index + 1 }
  }

  let task: GeneratedTask

  switch (normKey) {
    // ── 1. KLASSE 1 SPEZIAL-SEKTIONEN (Direktes deterministisches Rendering) ──
    case 'geld_zaehlen': {
      task = generateGeldZaehlenTask(count)
      break
    }
    case 'geld_rechnen': {
      task = generateGeldRechnenTask(count)
      break
    }
    case 'geld_vergleich_k2':
    case 'geld_vergleich': {
      const isGrade2 = grade === 2 || rawType === 'geld_vergleich_k2'
      task = generateGeldVergleichTask(count, isGrade2 ? 2 : 1)
      break
    }
    case 'uhrzeit_ablesen': {
      task = generateUhrzeitAblesenTask(count)
      break
    }
    case 'uhrzeit_zeichnen': {
      task = generateUhrzeitZeichnenTask(undefined, count)
      break
    }
    case 'wochentage': {
      task = generateWochentageTask(count)
      break
    }
    case 'strichliste_ablesen': {
      task = generateStrichlisteAblesenTask(count)
      break
    }
    case 'strichliste_zeichnen': {
      task = generateStrichlisteZeichnenTask(count)
      break
    }
    case 'strichliste_zaehlen': {
      task = generateStrichlisteZaehlenTask()
      break
    }
    case 'geometrie_formen_zaehlen': {
      task = generateGeometrieFormenZaehlenTask()
      break
    }
    case 'geometrie_muster': {
      task = generateGeometrieMusterTask(count)
      break
    }
    case 'geometrie_punktgitter': {
      task = generateGeometriePunktgitterTask(count)
      break
    }
    case 'raum_gitter_orientierung': {
      task = generateRaumGitterOrientierungTask()
      break
    }
    case 'raum_pfeile_zaehlen': {
      task = generateRaumPfeileZaehlenTask()
      break
    }
    case 'raum_gitter_zeichnen': {
      task = generateRaumGitterZeichnenTask()
      break
    }

    // ── KLASSE 3 & 4 SPEZIALS: SCHRIFTLICHES RECHNEN ─────────────
    case 'schriftlich_addition': {
      if (grade === 4) {
        task = generateSchriftlichTask(4, count, '+')
        task.type = 'schriftlich_addition'
        task.title = 'Schriftliche Addition (im Kästchenraster)'
        task.instruction =
          'Rechne die schriftlichen Additionsaufgaben stellenwertgerecht von rechts nach links aus. Notiere die Überträge in der kleinen Übertragszeile.'
      } else {
        task = generateSchriftlicheAdditionTask(count)
      }
      break
    }
    case 'schriftlich_subtraktion': {
      if (grade === 4) {
        task = generateSchriftlichTask(4, count, '-')
        task.type = 'schriftlich_subtraktion'
        task.title = 'Schriftliche Subtraktion (im Kästchenraster)'
        task.instruction =
          'Rechne die schriftlichen Subtraktionsaufgaben stellenwertgerecht von rechts nach links aus. Entbündle stellenwertgerecht, wo nötig.'
      } else {
        task = generateSchriftlicheSubtraktionTask(count)
      }
      break
    }
    case 'schriftlich_fehlende_ziffern': {
      task = generateSchriftlichFehlendeZiffernTask(count)
      break
    }
    case 'ueberschlag_kontrolle': {
      if (grade === 4) {
        task = generateUeberschlagKontrolleK4Task(count)
      } else {
        task = generateUeberschlagKontrolleTask(count)
      }
      break
    }
    case 'geld_schriftlich': {
      task = generateGeldSchriftlichTask(count)
      break
    }
    case 'stellenwert_hze': {
      task = generateStellenwertHZETask(count)
      break
    }
    case 'dienes_tausender': {
      task = generateDienesTausenderTask(count)
      break
    }
    case 'nachbarzahlen_k3': {
      task = generateNachbarzahlenKlasse3Task(count)
      break
    }
    case 'zahlenstrahl_1000': {
      task = generateZahlenstrahl1000Task(count)
      break
    }
    case 'runden_k3': {
      task = generateRundenKlasse3Task(count)
      break
    }
    case 'groesser_kleiner_ordnen_k3': {
      task = generateGroesserKleinerOrdnenK3Task(count)
      break
    }
    case 'halbschriftlich_k3': {
      task = generateHalbschriftlichK3Task(count)
      break
    }
    case 'kopfrechnen_k3': {
      task = generateKopfrechnenK3Task(count)
      break
    }
    case 'zahlenmauern_k3': {
      task = generateZahlenmauernK3Task(count, topicConfig.wallRows || 3)
      break
    }
    case 'zehner_einmaleins': {
      task = generateZehnerEinmaleinsTask(count)
      break
    }
    case 'halbschriftlich_multiplikation': {
      task = generateHalbschriftlichMultiplikationTask(count)
      break
    }
    case 'halbschriftlich_division': {
      task = generateHalbschriftlichDivisionTask(count)
      break
    }
    case 'wuerfelnetze': {
      task = generateWuerfelnetzeTask(count)
      break
    }
    case 'wuerfelgebaeude_bauplan': {
      task = generateWuerfelgebaeudeTask(count)
      break
    }
    case 'achsensymmetrie_k3': {
      task = generateAchsensymmetrieK3Task(count)
      break
    }
    case 'rechte_winkel_parallelen': {
      task = generateRechteWinkelParallelenTask(count)
      break
    }
    case 'laengen_umrechnen_k3': {
      task = generateLaengenUmrechnenK3Task(count)
      break
    }
    case 'laengen_komma_k3': {
      task = generateLaengenKommaK3Task(count)
      break
    }
    case 'rechnen_laengen': {
      task = generateRechnenLaengenK3Task(count)
      break
    }
    case 'gewichte_umrechnen_k3': {
      task = generateGewichteUmrechnenK3Task(count)
      break
    }
    case 'waagen_ablesen': {
      task = generateWaagenAblesenTask(count)
      break
    }
    case 'messbecher_ablesen': {
      task = generateMessbecherAblesenTask(count)
      break
    }
    case 'zeitpunkt_zeitdauer': {
      task = generateZeitpunktZeitdauerTask(count)
      break
    }
    case 'zeiteinheiten_k3': {
      task = generateZeiteinheitenK3Task(count)
      break
    }
    case 'balkendiagramm_k3': {
      task = generateBalkendiagrammK3Task()
      break
    }
    case 'wahrscheinlichkeit_k3': {
      task = generateWahrscheinlichkeitK3Task(count)
      break
    }
    case 'kombinatorik_baumdiagramm': {
      task = generateKombinatorikBaumdiagrammTask(count)
      break
    }
    case 'sachaufgaben_k3': {
      task = generateSachaufgabenK3Task(count)
      break
    }

    // ── 2. KLASSE 3 & 4 SPEZIALS ─────────────────────────────────
    case 'laengen_komma_k4': {
      task = generateLaengenKommaK4Task(count)
      break
    }
    case 'laengen_umrechnen_k4': {
      task = generateLaengenUmrechnenK4Task(count)
      break
    }
    case 'rechnen_laengen_k4': {
      task = generateRechnenLaengenK4Task(count)
      break
    }
    case 'gewichte_umrechnen_k4': {
      task = generateGewichteUmrechnenK4Task(count)
      break
    }
    case 'bruchteile_groessen_k4': {
      task = generateBruchteileGroessenK4Task(count, 'gewichte')
      break
    }
    case 'rechnen_gewichte_k4': {
      task = generateRechnenGewichteK4Task(count)
      break
    }
    case 'sachaufgaben_k4': {
      task = generateSachaufgabenK4Task(count)
      break
    }
    case 'schriftlich': {
      task = generateSchriftlichTask(grade === 4 ? 4 : 3, count)
      break
    }
    case 'schriftlich_multiplikation': {
      task = generateSchriftlicheMultiplikationTask(count)
      break
    }
    case 'schriftlich_division': {
      task = generateSchriftlicheDivisionTask(count)
      break
    }
    case 'schriftlich_mult_div': {
      task = generateSchriftlichTask(4, count, undefined)
      task.title = 'Schriftliche Multiplikation & Division'
      task.instruction = 'Rechne die Aufgaben schriftlich im Rechenkästchen-Gitter aus.'
      break
    }
    case 'stellenwert_million': {
      task = generateStellenwertMillionTask(count)
      break
    }
    case 'einmaleins_kernaufgaben': {
      task = generateKernaufgabenTask(count)
      break
    }
    case 'einmaleins_quadratzahlen': {
      task = generateQuadratzahlenTask(count)
      break
    }
    case 'einmaleins_tauschaufgaben': {
      task = generateTauschaufgaben1x1Task(count)
      break
    }
    case 'runden': {
      task = generateRundenTask(count)
      break
    }
    case 'flaeche_umfang': {
      task = generateFlaecheUmfangTask(count)
      break
    }
    case 'gewichte_hohlmasse': {
      const onlyCapacity = /hohlma[sß]se|hohlmaße|liter|milliliter/i.test(topic) && !/gewicht|\bkg\b|\btonne/i.test(topic)
      task = generateGewichteHohlmasseTask(grade === 4 ? 4 : 3, count, onlyCapacity ? 'hohlmass' : undefined)
      if (onlyCapacity) {
        task.title = 'Hohlmaße: Liter und Milliliter'
        task.instruction = 'Rechne die Hohlmaße um. 1 l = 1.000 ml.'
      }
      break
    }
    case 'einheiten_umrechnen': {
      task = generateEinheitenUmrechnenTask(grade === 1 ? 2 : (grade as 2 | 3 | 4), count)
      break
    }
    case 'tabellen': {
      task = generateDiagrammTask(grade === 1 ? 2 : (grade as 2 | 3 | 4))
      break
    }

    // ── 3. KLASSE 2 SPEZIALS ─────────────────────────────────────
    case 'hundertertafel': {
      task = generateHundertertafelTask(count)
      break
    }
    case 'hunderterfeld_punkte': {
      task = generateHunderterfeldPunkteTask(count)
      break
    }
    case 'stellenwert_ze': {
      task = generateStellenwertZETask(count)
      break
    }
    case 'zehnerstangen_einer': {
      task = generateDienesBlocksTask(count)
      break
    }
    case 'nachbarzahlen_k2': {
      task = generateNachbarzahlenKlasse2Task(count)
      break
    }
    case 'halbschriftlich': {
      if (grade === 1 || maxNumber <= 20 || /bis 20\b|zr 20\b|zahlenraum bis 20/i.test(topic)) {
        task = generateZehnerstoppTask({ count })
      } else {
        task = generateHalbschriftlichTask(count)
      }
      break
    }
    case 'einmaleins_punktefeld': {
      task = generateMultiplicationArrayTask(count)
      break
    }
    case 'einmaleins': {
      task = generateEinmaleinsTask(count, 'all')
      break
    }
    case 'division': {
      task = generateDivisionTask(count)
      break
    }
    case 'division_rest': {
      task = generateDivisionRestTask(count)
      break
    }
    case 'einmaleins_umkehr': {
      task = generateEinmaleinsUmkehrTask(count)
      break
    }
    case 'kalender_datum': {
      task = generateKalenderDatumTask(count)
      break
    }
    case 'zahlenfolgen': {
      task = generateZahlenfolgenTask(grade, maxNumber, count)
      break
    }
    case 'analogieaufgaben': {
      task = generateAnalogieaufgabenTask(count)
      break
    }
    case 'verdoppeln_halbieren': {
      task = generateVerdoppelnHalbierenTask(count)
      break
    }
    case 'geld_komma': {
      task = generateGeldKommaTask(count)
      break
    }
    case 'geld_rueckgeld': {
      task = generateGeldRueckgeldTask(count)
      break
    }
    case 'laengen_messen': {
      task = generateLaengenMessenTask(count)
      break
    }
    case 'laengen_umrechnen': {
      task = generateLaengenUmrechnenTask(count)
      break
    }
    case 'laengen_vergleich': {
      task = generateLaengenVergleichTask(count)
      break
    }
    case 'geometrie_koerper': {
      task = generateGeometrieKoerperTask(count)
      break
    }
    case 'achsensymmetrie': {
      task = generateAchsensymmetrieTask(count)
      break
    }
    case 'koerpernetze': {
      task = generateKoerpernetzeTask(count)
      break
    }
    case 'uhrzeit_ablesen_k2': {
      task = generateAnalogClockGrade2Task(count)
      break
    }
    case 'uhrzeit_zeichnen_k2': {
      task = generateZeigerEinzeichnenGrade2Task(count)
      break
    }
    case 'zeitspannen_k2': {
      task = generateZeitspannenGrade2Task(count)
      break
    }
    case 'diagramm_k2': {
      task = generateDiagrammKlasse2Task()
      break
    }
    case 'tabelle_k2': {
      task = generateTabelleKlasse2Task()
      break
    }
    case 'kombinatorik_k2': {
      task = generateKombinatorikKlasse2Task()
      break
    }

    // ── 4. KLASSE 1 DIDAKTIK & ANSCHAUUNG ────────────────────────
    case 'zwanzigerfeld': {
      task = generateZwanzigerfeldTask({
        thema: topic,
        maxNumber: grade === 1 || maxNumber <= 20 ? maxNumber : 100,
        count,
      })
      break
    }
    case 'schuettelboxen': {
      const options = {
        thema: topic,
        maxNumber: Math.min(maxNumber, 10),
        count,
      }
      const plan = topicConfig.taskDemandPlans?.schuettelboxen
      task = plan?.length && supportsMathTaskDemandPlan(grade, topic, 'schuettelboxen')
        ? generateSchuettelboxDemandTask(options, plan) : generateSchuettelboxTask(options)
      break
    }
    case 'zehnerstopp': {
      task = generateZehnerstoppTask({ count })
      break
    }
    case 'aufgabenfamilien': {
      task = generateAufgabenfamilienTask({
        maxNumber: grade === 1 || maxNumber <= 20 ? maxNumber : 100,
        count,
        withoutTransition: !allowCarry,
      })
      break
    }
    case 'sachaufgaben_k2':
    case 'sachaufgaben': {
      task = generateRechengeschichtenTask({
        count,
        maxNumber,
        thema: topic,
      })
      break
    }

    // ── 5. GRÖSSEN & GEOMETRIE & DATEN (ALLGEMEIN) ────────────────
    case 'geld': {
      if (grade === 1) {
        task = index % 2 === 0 ? generateGeldZaehlenTask(count) : generateGeldRechnenTask(count)
      } else {
        task = generateGeldKommaTask(count)
      }
      break
    }
    case 'uhrzeit': {
      if (grade === 1) {
        task = index % 2 === 0 ? generateUhrzeitAblesenTask(count) : generateWochentageTask(count)
      } else {
        task = index % 2 === 0 ? generateUhrzeitZeichnenTask(undefined, count) : generateUhrzeitRechnenTask(count)
      }
      break
    }
    case 'strichlisten': {
      task = index % 2 === 0 ? generateStrichlisteAblesenTask(count) : generateStrichlisteZeichnenTask(count)
      break
    }
    case 'geometrie': {
      if (grade === 1) {
        task = index % 2 === 0 ? generateGeometrieFormenZaehlenTask() : generateGeometrieMusterTask(count)
      } else {
        task = generateGeometriePunktgitterTask(count)
      }
      break
    }
    case 'raumorientierung': {
      task = index % 2 === 0 ? generateRaumGitterOrientierungTask() : generateRaumPfeileZaehlenTask()
      break
    }

    // ── 6. GRUNDRECHENARTEN & SCHULBUCH-KLASSIKER (DYNAMISCH SKALIERT) ──
    case 'zahlenmauern': {
      const wallMax = maxNumber <= 10 ? 10 : maxNumber <= 20 ? 20 : maxNumber <= 100 ? 100 : 1000
      const gen = generateZahlenmauern(count, wallMax, topicConfig.wallRows || 3, allowCarry)
      task = {
        id: index + 1,
        type: 'zahlenmauern',
        title: 'Zahlenmauern',
        instruction:
          'Rechne die Zahlenmauern von unten nach oben aus. Zwei Steine nebeneinander ergeben den Stein darüber.',
        items: gen.items,
        solutionItems: gen.solutionItems,
      }
      break
    }
    case 'rechendreiecke': {
      const gen = generateRechendreiecke(count, maxNumber, allowCarry)
      task = {
        id: index + 1,
        type: 'rechendreiecke',
        title: 'Rechendreiecke',
        instruction:
          'Addiere die beiden Zahlen an den Enden einer Seite. Schreibe das Ergebnis in das Kästchen auf dieser Seite. Ist eine Eckzahl gesucht, finde die fehlende Zahl durch Umkehraufgabe.',
        items: gen.items,
        solutionItems: gen.solutionItems,
      }
      break
    }
    case 'rechenhaeuser': {
      const gen = generateConsistentRechenhaeuser(count, maxNumber, undefined, allowCarry, false, topicConfig.houseFloors)
      task = {
        id: index + 1,
        type: 'rechenhaeuser',
        title: 'Rechenhäuser: Zahlen zerlegen',
        ...(topicConfig.houseFloors ? { houseFloors: topicConfig.houseFloors } : {}),
        instruction:
          'Zerlege die Zahl im Dach. In jedem Stockwerk müssen beide Zahlen zusammen die Dachzahl ergeben.',
        items: gen.items,
        solutionItems: gen.solutionItems,
      }
      break
    }
    case 'nachbarzahlen': {
      task = generateScaledNachbarzahlenTask(grade, maxNumber, count)
      break
    }
    case 'groesser_kleiner_gleich': {
      task = generateScaledVergleichTask(grade, maxNumber, count)
      break
    }
    case 'kopfrechnen':
    default: {
      if (grade === 1 && /verdoppeln und halbieren/i.test(topic)) {
        const drills = generateVerdoppelnHalbierenTask(count)
        const data = drills.items as VerdoppelnHalbierenTaskItem[]
        task = { ...drills, type: 'kopfrechnen', title: 'Kopfrechnen: Verdoppeln und Halbieren', items: data.map(x => `${x.prefix} ${x.mode === 'verdoppeln' ? x.equationText : x.statementText}`), solutionItems: data.map(x => `${x.prefix} ${x.mode === 'verdoppeln' ? x.equationSolText : x.statementSolText}`) }
        break
      }
      task = generateScaledKopfrechnenTask(grade, maxNumber, allowCarry, count)
      break
    }
  }

  task.id = index + 1
  return task
}

/**
 * DER ZENTRALE SEKTIONS-ROUTER:
 * Baut strikt aus den ausgewählten Aufgabentyp-Chips (`selectedTaskTypes`)
 * fortlaufend nummerierte Sektionen zusammen.
 */
export function buildSectionsFromSelectedTypes(
  selectedTaskTypes: string[],
  topicConfig: TopicConfig,
  tasksPerLevel?: number,
  taskCounts?: Record<string, number>
): GeneratedTask[] {
  const typesToUse =
    selectedTaskTypes && selectedTaskTypes.length > 0
      ? selectedTaskTypes
      : topicConfig.defaultTaskTypes

  return typesToUse.map((chip, idx) => {
    const topicKeys = topicConfig.availableTaskTypes || topicConfig.defaultTaskTypes
    const canonicalChip = topicKeys.find(key => key === chip || MATHE_KEY_TO_LABEL[key] === chip) || MATHE_LABEL_TO_KEY[chip] || chip
    const normKey = normalizeUniversalTaskType(canonicalChip)
    const explicitFromCounts = taskCounts
      ? (
          taskCounts[chip] ??
          taskCounts[normKey] ??
          Object.entries(taskCounts).find(([k, v]) => {
            if (typeof v !== 'number') return false
            if (normalizeUniversalTaskType(k) === normKey) return true
            const kLow = k.toLowerCase()
            const cLow = chip.toLowerCase()
            return cLow.includes(kLow) || kLow.includes(cLow)
          })?.[1]
        )
      : undefined

    const specificCount = resolveMathTaskCount({
      grade: topicConfig.grade,
      topic: topicConfig.topic,
      taskType: normKey,
      explicitCount: explicitFromCounts ?? tasksPerLevel,
      fallbackCount: DEFAULT_MATH_GENERATOR_TASK_COUNT,
      mode: 'generator',
    })

    if (normKey.startsWith('basic_')) {
      if (!topicKeys.includes(normKey)) throw new Error('Dieser Aufgabentyp gehört nicht zum gewählten Thema.')
      const requested = explicitFromCounts ?? tasksPerLevel ?? DEFAULT_MATH_GENERATOR_TASK_COUNT
      const basicCount = Number.isFinite(requested) && requested > 0 ? Math.floor(requested) : specificCount
      return { ...generateBasicTablesTask(normKey, basicCount, topicConfig.basicTables), id: idx + 1 }
    }
    const puzzlePlan = topicConfig.taskDemandPlans?.[normKey]
    if (puzzlePlan?.length && topicKeys.includes(NUMBER_RIDDLES) && (normKey === NUMBER_RIDDLES || normKey === 'kopfrechnen') &&
        supportsMathTaskDemandPlan(topicConfig.grade, topicConfig.topic, normKey)) {
      return {...generateFirstGradePuzzlePlan(normKey,puzzlePlan,topicConfig.maxNumber),id:idx+1}
    }
    if (normKey === NUMBER_RIDDLES) {
      if (!topicKeys.includes(NUMBER_RIDDLES)) throw new Error('Zahlenrätsel sind für dieses Thema nicht verfügbar.')
      return { ...generateNumberRiddles(specificCount, parseMathDemandMode(topicConfig.demandMode), topicConfig.grade, topicConfig.maxNumber), id: idx + 1 }
    }
    const requestedPlan = topicConfig.taskDemandPlans?.[normKey]
    const demandPlan = requestedPlan?.length && topicKeys.includes(normKey) &&
      supportsMathTaskDemandPlan(topicConfig.grade, topicConfig.topic, normKey) ? requestedPlan : undefined
    const withoutCarry20 = topicConfig.grade === 1 && topicConfig.maxNumber === 20 && !topicConfig.allowCarry
    if (demandPlan && isK4BatchBType(normKey) && topicConfig.grade === 4) {
      return { ...generateK4BatchBPlan(normKey, demandPlan), id: idx + 1 }
    }
    if (demandPlan && isK4BatchAType(normKey) && topicConfig.grade === 4) {
      return { ...generateK4BatchAPlan(normKey, demandPlan), id: idx + 1 }
    }
    if (demandPlan && isK3BatchDType(normKey) && topicConfig.grade === 3) {
      return { ...generateK3BatchDPlan(normKey, demandPlan), id: idx + 1 }
    }
    if (demandPlan && isK3BatchCType(normKey) && topicConfig.grade === 3) {
      return { ...generateK3BatchCPlan(normKey, demandPlan), id: idx + 1 }
    }
    if (demandPlan && isK3BatchBType(normKey) && topicConfig.grade === 3) {
      return { ...generateK3BatchBPlan(normKey, demandPlan), id: idx + 1 }
    }
    if (demandPlan && isK3BatchAType(normKey) && topicConfig.grade === 3) {
      return { ...generateK3BatchAPlan(normKey, demandPlan), id: idx + 1 }
    }
    if (demandPlan && isK2GeoDataStoryPlanType(normKey) && topicConfig.grade === 2) {
      return { ...generateK2GeoDataStoryPlan(normKey, demandPlan), id: idx + 1 }
    }
    if (demandPlan && isK2MeasurePlanType(normKey) && topicConfig.grade === 2) {
      return { ...generateK2MeasurePlan(normKey, demandPlan), id: idx + 1 }
    }
    if (demandPlan && isK2ArithmeticPlanType(normKey) && topicConfig.grade === 2) {
      return { ...generateK2ArithmeticPlan(normKey, demandPlan), id: idx + 1 }
    }
    if (demandPlan && isZr100SeqComparePlanType(normKey) && topicConfig.grade === 2) {
      return { ...generateZr100SeqComparePlan(normKey, demandPlan), id: idx + 1 }
    }
    if (demandPlan && isZr100OrientationPlanType(normKey) && topicConfig.grade === 2) {
      return { ...generateZr100OrientationPlan(normKey, demandPlan), id: idx + 1 }
    }
    if (demandPlan && isTimePlanType(normKey) && topicKeys.includes(TIME_REASONING)) {
      return { ...generateTimePlan(normKey, demandPlan), id: idx + 1 }
    }
    if (demandPlan && isTallyPlanType(normKey) && topicKeys.includes(DATA_REASONING)) {
      return { ...generateTallyPlan(normKey, demandPlan), id: idx + 1 }
    }
    if (demandPlan && isMoneyPlanType(normKey) && topicKeys.includes(MONEY_REASONING)) {
      return { ...generateMoneyPlan(normKey, demandPlan), id: idx + 1 }
    }
    if (demandPlan && isGeometrySpacePlanType(normKey) && topicKeys.includes(SPACE_REASONING)) {
      return { ...generateGeometrySpacePlan(normKey, demandPlan), id: idx + 1 }
    }
    if (demandPlan && isGeometryFormsPlanType(normKey) && topicKeys.includes(FORMS_REASONING)) {
      return { ...generateGeometryFormsPlan(normKey, demandPlan), id: idx + 1 }
    }
    if (demandPlan && normKey === 'sachaufgaben' && topicKeys.includes(WORD_PROBLEM_REASONING)) {
      return { ...generateStoryPlan(demandPlan), id: idx + 1 }
    }
    if (demandPlan && topicKeys.includes(CARRY_REASONING)) {
      return { ...generateCarryPlan(normKey, demandPlan), id: idx + 1 }
    }
    if (demandPlan && topicKeys.includes(DOUBLE_HALF_REASONING) &&
      (normKey === 'verdoppeln_einzeln' || normKey === 'halbieren_einzeln' || normKey === 'kopfrechnen')) {
      return { ...generateDoubleHalfReasoning(demandPlan.length, 'mixed', { type: normKey, levels: demandPlan }), id: idx + 1 }
    }
    if (withoutCarry20 && demandPlan && (normKey === 'kopfrechnen' || normKey === 'analogieaufgaben')) {
      return { ...generateNoCarryInvestigation(demandPlan.length, 'mixed', { type: normKey, levels: demandPlan }), id: idx + 1 }
    }
    if (normKey === 'kopfrechnen' && demandPlan) {
      if (topicConfig.maxNumber !== 10) throw new Error('Die AB-Planung für Kopfrechnen unterstützt bisher nur den Zahlenraum bis 10.')
      return { ...generatePlusMinusInvestigation(demandPlan.length, 'mixed', demandPlan), id: idx + 1,
        type: normKey, title: 'Kopfrechnen: Plus und Minus bis 10',
        instruction: 'Ergänze die fehlenden Zahlen. Bei den Denkaufgaben darfst du zeichnen oder Plättchen verwenden.' }
    }
    if (normKey === DEMAND_TASK_TYPE) {
      if (topicConfig.grade !== 1 || !topicKeys.includes(DEMAND_TASK_TYPE)) {
        throw new Error('Zerlegungen untersuchen ist bisher nur für Klasse 1, Zahlzerlegung bis 10 verfügbar.')
      }
      return { ...generateDecompositionInvestigation(specificCount, parseMathDemandMode(topicConfig.demandMode)), id: idx + 1 }
    }
    if (normKey === PLUSMINUS_DEMAND_TASK_TYPE) {
      if (topicConfig.grade !== 1 || !topicKeys.includes(PLUSMINUS_DEMAND_TASK_TYPE)) {
        throw new Error('Plus und Minus untersuchen ist nur für Klasse 1, Plus und Minus bis 10 verfügbar.')
      }
      return { ...generatePlusMinusInvestigation(specificCount, parseMathDemandMode(topicConfig.demandMode)), id: idx + 1 }
    }
    if (normKey === ORIENTATION_DEMAND_TASK_TYPE || normKey === NUMBER_LINE_20_TASK_TYPE) {
      if (topicConfig.grade !== 1 || !topicKeys.includes(normKey)) throw new Error('Diese Zahlenraum-Aufgabe ist nur für Klasse 1, Orientierung bis 20 verfügbar.')
      const task = normKey === NUMBER_LINE_20_TASK_TYPE ? generateNumberLine20Task(specificCount) : generateOrientationInvestigation(specificCount, parseMathDemandMode(topicConfig.demandMode))
      if (normKey === NUMBER_LINE_20_TASK_TYPE && demandPlan) {
        return { ...planRelationTask(normKey, generateNumberLine20Task(demandPlan.length), demandPlan, 20), id: idx + 1 }
      }
      return { ...task, id: idx + 1 }
    }
    if (normKey === NO_CARRY_DEMAND_TASK_TYPE) {
      if (topicConfig.grade !== 1 || topicConfig.allowCarry || !topicKeys.includes(normKey)) throw new Error('Dieser Untersuchungsblock ist nur für Klasse 1, ohne Zehnerübergang bis 20 verfügbar.')
      return { ...generateNoCarryInvestigation(specificCount, parseMathDemandMode(topicConfig.demandMode)), id: idx + 1 }
    }
    if (normKey === DOUBLE_HALF_REASONING) {
      if (topicConfig.grade !== 1 || !topicKeys.includes(normKey)) throw new Error('Dieser Block ist nur für Klasse 1, Verdoppeln und Halbieren bis 20 verfügbar.')
      return { ...generateDoubleHalfReasoning(specificCount, parseMathDemandMode(topicConfig.demandMode)), id: idx + 1 }
    }
    if (normKey === CARRY_REASONING) {
      if (topicConfig.grade !== 1 || !topicConfig.allowCarry || !topicKeys.includes(normKey)) throw new Error('Dieser Block ist nur für Klasse 1, mit Zehnerübergang bis 20 verfügbar.')
      return { ...generateCarryReasoning(specificCount, parseMathDemandMode(topicConfig.demandMode)), id: idx + 1 }
    }
    if (normKey === MONEY_REASONING) {
      if (topicConfig.grade !== 1 || !topicKeys.includes(normKey)) throw new Error('Dieser Block ist nur für Klasse 1, Geld bis 20 verfügbar.')
      return { ...generateMoneyReasoning(specificCount, parseMathDemandMode(topicConfig.demandMode)), id: idx + 1 }
    }
    if (normKey === TIME_REASONING) {
      if (topicConfig.grade !== 1 || !topicKeys.includes(normKey)) throw new Error('Dieser Block ist nur für Klasse 1, Zeit und Wochentage verfügbar.')
      return { ...generateTimeReasoning(specificCount, parseMathDemandMode(topicConfig.demandMode)), id: idx + 1 }
    }
    if (normKey === DATA_100_REASONING) {
      if (topicConfig.grade !== 2 || !topicKeys.includes(normKey)) throw new Error('Dieser Block ist nur für Klasse 2, Daten verfügbar.')
      return { ...generateData100Reasoning(specificCount, parseMathDemandMode(topicConfig.demandMode)), id: idx + 1 }
    }
    if (normKey === DATA_REASONING) {
      if (topicConfig.grade !== 1 || !topicKeys.includes(normKey)) throw new Error('Dieser Block ist nur für Klasse 1, Daten und Strichlisten verfügbar.')
      return { ...generateDataReasoning(specificCount, parseMathDemandMode(topicConfig.demandMode)), id: idx + 1 }
    }
    if (normKey === FORMS_REASONING || normKey === SPACE_REASONING) {
      if (topicConfig.grade !== 1 || !topicKeys.includes(normKey)) throw new Error('Dieser Block ist nur für Klasse 1 und das passende Geometriethema verfügbar.')
      return { ...generateGeometryReasoning(specificCount, parseMathDemandMode(topicConfig.demandMode), normKey === FORMS_REASONING ? 'forms' : 'space'), id: idx + 1 }
    }
    if (normKey === WORD_PROBLEM_100_REASONING) {
      if (topicConfig.grade !== 2 || !topicKeys.includes(normKey)) throw new Error('Dieser Block ist nur für Klasse 2, Sachaufgaben bis 100 verfügbar.')
      return { ...generateWordProblem100Reasoning(specificCount, parseMathDemandMode(topicConfig.demandMode)), id: idx + 1 }
    }
    if (normKey === WORD_PROBLEM_REASONING) {
      if (topicConfig.grade !== 1 || !topicKeys.includes(normKey)) throw new Error('Dieser Block ist nur für Klasse 1, Sachaufgaben bis 20 verfügbar.')
      return { ...generateWordProblemReasoning(specificCount, parseMathDemandMode(topicConfig.demandMode)), id: idx + 1 }
    }
    if (normKey === PLACE_VALUE_REASONING) {
      if (topicConfig.grade !== 2 || !topicKeys.includes(normKey)) throw new Error('Dieser Block ist nur für Klasse 2, Stellenwerte bis 100 verfügbar.')
      return { ...generatePlaceValueReasoning(specificCount, parseMathDemandMode(topicConfig.demandMode)), id: idx + 1 }
    }
    if (normKey === ORIENTATION_1000_REASONING) {
      if (topicConfig.grade !== 3 || !topicKeys.includes(normKey)) throw new Error('Dieser Block ist nur für Klasse 3, Orientierung bis 1.000 verfügbar.')
      return { ...generateOrientation1000Reasoning(specificCount, parseMathDemandMode(topicConfig.demandMode)), id: idx + 1 }
    }
    const measure4Kind = (Object.keys(MEASURE_4_TYPES) as Array<keyof typeof MEASURE_4_TYPES>).find(kind => MEASURE_4_TYPES[kind] === normKey)
    if (measure4Kind) {
      if (topicConfig.grade !== 4 || !topicKeys.includes(normKey)) throw new Error('Dieser Block ist nur für Klasse 4 und die passende Größe verfügbar.')
      return { ...generateMeasure4Reasoning(measure4Kind, specificCount, parseMathDemandMode(topicConfig.demandMode)), id: idx + 1 }
    }
    if (normKey === WORD_PROBLEM_4_REASONING) {
      if (topicConfig.grade !== 4 || !topicKeys.includes(normKey)) throw new Error('Dieser Block ist nur für Klasse 4, Sachaufgaben verfügbar.')
      return { ...generateWordProblem4Reasoning(specificCount, parseMathDemandMode(topicConfig.demandMode)), id: idx + 1 }
    }
    if (normKey === DATA_4_REASONING) {
      if (topicConfig.grade !== 4 || !topicKeys.includes(normKey)) throw new Error('Dieser Block ist nur für Klasse 4, Daten verfügbar.')
      return { ...generateData4Reasoning(specificCount, parseMathDemandMode(topicConfig.demandMode)), id: idx + 1 }
    }
    if (normKey === SPACE_4_REASONING) {
      if (topicConfig.grade !== 4 || !topicKeys.includes(normKey)) throw new Error('Dieser Block ist nur für Klasse 4, Körperansichten verfügbar.')
      return { ...generateSpace4Reasoning(specificCount, parseMathDemandMode(topicConfig.demandMode)), id: idx + 1 }
    }
    if (normKey === AREA_4_REASONING) {
      if (topicConfig.grade !== 4 || !topicKeys.includes(normKey)) throw new Error('Dieser Block ist nur für Klasse 4, Flächen verfügbar.')
      return { ...generateArea4Reasoning(specificCount, parseMathDemandMode(topicConfig.demandMode)), id: idx + 1 }
    }
    if (normKey === DIVISION_4_REASONING) {
      if (topicConfig.grade !== 4 || !topicKeys.includes(normKey)) throw new Error('Dieser Block ist nur für Klasse 4, Division verfügbar.')
      return { ...generateDivision4Reasoning(specificCount, parseMathDemandMode(topicConfig.demandMode)), id: idx + 1 }
    }
    if (normKey === MULTIPLICATION_4_REASONING) {
      if (topicConfig.grade !== 4 || !topicKeys.includes(normKey)) throw new Error('Dieser Block ist nur für Klasse 4, Multiplikation verfügbar.')
      return { ...generateMultiplication4Reasoning(specificCount, parseMathDemandMode(topicConfig.demandMode)), id: idx + 1 }
    }
    if (normKey === WRITTEN_MILLION_REASONING) {
      if (topicConfig.grade !== 4 || !topicKeys.includes(normKey)) throw new Error('Dieser Block ist nur für Klasse 4, schriftliches Rechnen verfügbar.')
      return { ...generateWrittenMillionReasoning(specificCount, parseMathDemandMode(topicConfig.demandMode)), id: idx + 1 }
    }
    if (normKey === ORIENTATION_MILLION_REASONING) {
      if (topicConfig.grade !== 4 || !topicKeys.includes(normKey)) throw new Error('Dieser Block ist nur für Klasse 4, Orientierung verfügbar.')
      return { ...generateOrientationMillionReasoning(specificCount, parseMathDemandMode(topicConfig.demandMode)), id: idx + 1 }
    }
    if (normKey === WORD_PROBLEM_3_REASONING) {
      if (topicConfig.grade !== 3 || !topicKeys.includes(normKey)) throw new Error('Dieser Block ist nur für Klasse 3, Sachaufgaben verfügbar.')
      return { ...generateWordProblem3Reasoning(specificCount, parseMathDemandMode(topicConfig.demandMode)), id: idx + 1 }
    }
    if (normKey === DATA_3_REASONING) {
      if (topicConfig.grade !== 3 || !topicKeys.includes(normKey)) throw new Error('Dieser Block ist nur für Klasse 3, Daten und Zufall verfügbar.')
      return { ...generateData3Reasoning(specificCount, parseMathDemandMode(topicConfig.demandMode)), id: idx + 1 }
    }
    if (normKey === MONEY_3_REASONING) {
      if (topicConfig.grade !== 3 || !topicKeys.includes(normKey)) throw new Error('Dieser Block ist nur für Klasse 3, Geld verfügbar.')
      return { ...generateMoney3Reasoning(specificCount, parseMathDemandMode(topicConfig.demandMode)), id: idx + 1 }
    }
    if (normKey === TIME_3_REASONING) {
      if (topicConfig.grade !== 3 || !topicKeys.includes(normKey)) throw new Error('Dieser Block ist nur für Klasse 3, Zeit verfügbar.')
      return { ...generateTime3Reasoning(specificCount, parseMathDemandMode(topicConfig.demandMode)), id: idx + 1 }
    }
    if (normKey === VOLUME_3_REASONING) {
      if (topicConfig.grade !== 3 || !topicKeys.includes(normKey)) throw new Error('Dieser Block ist nur für Klasse 3, Hohlmaße verfügbar.')
      return { ...generateVolume3Reasoning(specificCount, parseMathDemandMode(topicConfig.demandMode)), id: idx + 1 }
    }
    if (normKey === WEIGHT_3_REASONING) {
      if (topicConfig.grade !== 3 || !topicKeys.includes(normKey)) throw new Error('Dieser Block ist nur für Klasse 3, Gewichte verfügbar.')
      return { ...generateWeight3Reasoning(specificCount, parseMathDemandMode(topicConfig.demandMode)), id: idx + 1 }
    }
    if (normKey === LENGTH_3_REASONING) {
      if (topicConfig.grade !== 3 || !topicKeys.includes(normKey)) throw new Error('Dieser Block ist nur für Klasse 3, Längen verfügbar.')
      return { ...generateLength3Reasoning(specificCount, parseMathDemandMode(topicConfig.demandMode)), id: idx + 1 }
    }
    if (normKey === GEOMETRY_3_REASONING) {
      if (topicConfig.grade !== 3 || !topicKeys.includes(normKey)) throw new Error('Dieser Block ist nur für Klasse 3, Geometrie verfügbar.')
      return { ...generateGeometry3Reasoning(specificCount, parseMathDemandMode(topicConfig.demandMode)), id: idx + 1 }
    }
    if (normKey === MULT_DIV_1000_REASONING) {
      if (topicConfig.grade !== 3 || !topicKeys.includes(normKey)) throw new Error('Dieser Block ist nur für Klasse 3, Multiplikation und Division bis 1.000 verfügbar.')
      return { ...generateMultDiv1000Reasoning(specificCount, parseMathDemandMode(topicConfig.demandMode)), id: idx + 1 }
    }
    if (normKey === WRITTEN_1000_REASONING) {
      if (topicConfig.grade !== 3 || !topicKeys.includes(normKey)) throw new Error('Dieser Block ist nur für Klasse 3, schriftliches Rechnen bis 1.000 verfügbar.')
      return { ...generateWritten1000Reasoning(specificCount, parseMathDemandMode(topicConfig.demandMode)), id: idx + 1 }
    }
    if (normKey === ARITHMETIC_1000_REASONING) {
      if (topicConfig.grade !== 3 || !topicKeys.includes(normKey)) throw new Error('Dieser Block ist nur für Klasse 3, halbschriftliches Rechnen bis 1.000 verfügbar.')
      return { ...generateArithmetic1000Reasoning(specificCount, parseMathDemandMode(topicConfig.demandMode)), id: idx + 1 }
    }
    if (normKey === SEQUENCE_REASONING) {
      if (topicConfig.grade !== 2 || !topicKeys.includes(normKey)) throw new Error('Dieser Block ist nur für Klasse 2, Zahlenfolgen bis 100 verfügbar.')
      return { ...generateSequenceReasoning(specificCount, parseMathDemandMode(topicConfig.demandMode)), id: idx + 1 }
    }
    if (normKey === ARITHMETIC_100_REASONING) {
      if (topicConfig.grade !== 2 || !topicKeys.includes(normKey)) throw new Error('Dieser Block ist nur für Klasse 2, Addition und Subtraktion bis 100 verfügbar.')
      return { ...generateArithmetic100Reasoning(specificCount, parseMathDemandMode(topicConfig.demandMode)), id: idx + 1 }
    }
    if (normKey === MULTIPLICATION_REASONING || normKey === DIVISION_REASONING) {
      if (topicConfig.grade !== 2 || !topicKeys.includes(normKey)) throw new Error('Dieser Block ist nur für Klasse 2 und das passende Einmaleins-/Divisionsthema verfügbar.')
      return { ...generateMultiplicationReasoning(specificCount, parseMathDemandMode(topicConfig.demandMode), normKey === DIVISION_REASONING), id: idx + 1 }
    }
    if (normKey === MONEY_100_REASONING) {
      if (topicConfig.grade !== 2 || !topicKeys.includes(normKey)) throw new Error('Dieser Block ist nur für Klasse 2, Geld bis 100 Euro verfügbar.')
      return { ...generateMoney100Reasoning(specificCount, parseMathDemandMode(topicConfig.demandMode)), id: idx + 1 }
    }
    if (normKey === LENGTH_REASONING) {
      if (topicConfig.grade !== 2 || !topicKeys.includes(normKey)) throw new Error('Dieser Block ist nur für Klasse 2, Längen in m und cm verfügbar.')
      return { ...generateLengthReasoning(specificCount, parseMathDemandMode(topicConfig.demandMode)), id: idx + 1 }
    }
    if (normKey === TIME_CALENDAR_REASONING) {
      if (topicConfig.grade !== 2 || !topicKeys.includes(normKey)) throw new Error('Dieser Block ist nur für Klasse 2, Zeit und Kalender verfügbar.')
      return { ...generateTimeCalendarReasoning(specificCount, parseMathDemandMode(topicConfig.demandMode)), id: idx + 1 }
    }
    if (normKey === AREA_PERIMETER_REASONING) {
      if (topicConfig.grade !== 2 || !topicKeys.includes(normKey)) throw new Error('Dieser Block ist nur für Klasse 2, Flächen und Randlängen verfügbar.')
      return { ...generateAreaPerimeterReasoning(specificCount, parseMathDemandMode(topicConfig.demandMode)), id: idx + 1 }
    }
    if (normKey === BODY_SYMMETRY_REASONING) {
      if (topicConfig.grade !== 2 || !topicKeys.includes(normKey)) throw new Error('Dieser Block ist nur für Klasse 2, Körper und Symmetrie verfügbar.')
      return { ...generateBodySymmetryReasoning(specificCount, parseMathDemandMode(topicConfig.demandMode)), id: idx + 1 }
    }
    if (isDecompositionDemandType(normKey) && demandPlan) {
      return planDecompositionTask(normKey, generateUniversalTaskWithConfig(normKey, topicConfig, demandPlan.length, idx), demandPlan, withoutCarry20)
    }
    if (isRelationDemandType(normKey) && demandPlan) {
      return planRelationTask(normKey, generateUniversalTaskWithConfig(normKey, topicConfig, demandPlan.length, idx), demandPlan, topicConfig.maxNumber)
    }
    return generateUniversalTaskWithConfig(normKey, topicConfig, specificCount, idx)
  })
}

/**
 * HAUPTEINSTIEG: Generiert ein komplettes, deterministisches Arbeitsblatt.
 */
export function generateUniversalMathArbeitsblatt(
  options: UniversalMathOptions
): GeneratedWorksheet {
  const { grade = 1, thema, selectedTaskTypes, tasksPerLevel, taskCounts } = options
  const topicConfig = getTopicConfig(grade, thema)
  topicConfig.basicTables = options.basicTables
  topicConfig.houseFloors = normalizeRechenhausFloors(options.houseFloors, topicConfig.maxNumber)
  const requestedRows = Number(options.wallRows)
  topicConfig.wallRows = Number.isInteger(requestedRows) ? Math.max(3, Math.min(requestedRows, maxZahlenmauerRows(topicConfig.maxNumber, topicConfig.allowCarry))) : 3
  topicConfig.demandMode = parseMathDemandMode(options.demandMode)
  topicConfig.taskDemandPlans = options.taskDemandPlans
  const tasks = buildSectionsFromSelectedTypes(selectedTaskTypes || [], topicConfig, tasksPerLevel, taskCounts)

  return {
    titel: thema,
    tasks,
  }
}

/**
 * Dedizierter Generator für Prüfblatt 12: Echte Grenzfälle & Besondere Aufgaben
 * (Rechnen mit 0, Grenzen 10 & 20, Zwillingsfamilien 4+4, Grenzen Vorgänger/Nachfolger 1, 10, 19, 20)
 */
export function generateGrenzfaelleWorksheet(): GeneratedWorksheet {
  const sections: GeneratedTask[] = [
    // 1. Rechnen mit der Null (n + 0, n - 0, 0 + n, n - n = 0)
    {
      id: 1,
      type: 'kopfrechnen',
      title: 'Rechnen mit der Null',
      instruction: 'Rechne die Aufgaben mit der Null aus.',
      items: [
        'a) 6 + 0 = ___',
        'b) 0 + 8 = ___',
        'c) 9 - 0 = ___',
        'd) 7 - 7 = ___',
        'e) 15 + 0 = ___',
        'f) 18 - 18 = ___',
      ],
      solutionItems: [
        'a) 6 + 0 = 6',
        'b) 0 + 8 = 8',
        'c) 9 - 0 = 9',
        'd) 7 - 7 = 0',
        'e) 15 + 0 = 15',
        'f) 18 - 18 = 0',
      ],
    },
    // 2. Rechnen an den Systemgrenzen 10 und 20
    {
      id: 2,
      type: 'kopfrechnen',
      title: 'Rechnen an den Grenzen 10 und 20',
      instruction: 'Rechne an den Zehnergrenzen 10 und 20.',
      items: [
        'a) 10 - 4 = ___',
        'b) 10 + 7 = ___',
        'c) 20 - 3 = ___',
        'd) 20 - 10 = ___',
        'e) 20 - 0 = ___',
        'f) 20 - 20 = ___',
      ],
      solutionItems: [
        'a) 10 - 4 = 6',
        'b) 10 + 7 = 17',
        'c) 20 - 3 = 17',
        'd) 20 - 10 = 10',
        'e) 20 - 0 = 20',
        'f) 20 - 20 = 0',
      ],
    },
    // 3. Zwillings-Aufgabenfamilien (gleiche Zahlen, z. B. 4 + 4 = 8 und 7 + 7 = 14)
    {
      id: 3,
      type: 'aufgabenfamilien',
      title: 'Zwillings-Aufgabenfamilien (Doppelgänger)',
      instruction: 'Schreibe die passenden Tausch- und Umkehraufgaben auf. Was fällt dir auf?',
      items: [
        { prefix: 'a)', a: 4, b: 4, sum: 8 },
        { prefix: 'b)', a: 7, b: 7, sum: 14 },
      ] as any,
      solutionItems: [
        'a) 4 + 4 = 8 | 8 - 4 = 4 (Nur 2 unterschiedliche Aufgaben, da die Summanden gleich sind!)',
        'b) 7 + 7 = 14 | 14 - 7 = 7 (Nur 2 unterschiedliche Aufgaben, da die Summanden gleich sind!)',
      ],
    },
    // 4. Vorgänger und Nachfolger an den Grenzen
    {
      id: 4,
      type: 'nachbarzahlen',
      title: 'Vorgänger und Nachfolger an den Grenzen',
      instruction: 'Bestimme die Nachbarzahlen an den Grenzen des Zahlenraums.',
      items: [
        'a) ___ , 1 , ___',
        'b) ___ , 10 , ___',
        'c) ___ , 19 , ___',
        'd) ___ , 20 , ___',
      ],
      solutionItems: [
        'a) 0 , 1 , 2',
        'b) 9 , 10 , 11',
        'c) 18 , 19 , 20',
        'd) 19 , 20 , 21',
      ],
    },
  ]

  return {
    titel: 'Mathe Klasse 1 – Grenzfälle & Besondere Aufgaben',
    tasks: sections,
  }
}
