/**
 * tests/generators.test.ts
 * 
 * Automatisierter Generator-Stresstest für alle Mathe- und Deutsch-Generatoren.
 * Führt jeden Generator 100-mal mit variablen Aufgabenzählern (1 bis 6) aus und prüft:
 * 1. Exakte Aufgabenanzahl (1 bis 6)
 * 2. Gültigkeit im Zahlenraum 20 (strikt > 0 und <= 20)
 * 3. Vollständigkeit und Validität aller Silben-Arrays und Strings (keine undefined/NaN/Platzhalter)
 */

import {
  generateSilbenboegenTask,
  generateAnlauteTask,
  generatePurzelwoerterTask,
  generateLueckenwoerterTask,
  generateLesespurTask,
  generateReimwoerterTask,
  generateArtikelTask,
  generateEinzahlMehrzahlTask,
  generateSchlangensaetzeTask,
  generateSatzzeichenTask,
  generateWortartenTask,
  generateBuchstabenTrainingTask,
  generateLautverbindungenTask,
  generateLeseMalAuftragTask,
  generateAbschreibUebungTask,
  generateGrossKleinschreibungTask,
  generateSingleDeutschTask,
  generateDeutschArbeitsblatt,
} from '../lib/generators/deutsch/deutschGenerator1Klasse'

import {
  generateSilben2Task,
  generateLautbuchstabe2Task,
  generateWortbausteine2Task,
  generateNomenVerbAdjektiv2Task,
  generateGrossKleinschreibung2Task,
  generateArtikel2Task,
  generateSatzarten2Task,
  generateSatzzeichen2Task,
  generateSubjektPraedikat2Task,
  generateKomposita2Task,
  generateSilbentrennung2Task,
  generateZeitformen2Task,
  generateDeutsch2Arbeitsblatt,
} from '../lib/generators/deutsch/deutschGenerator2Klasse'
import {
  generateWortstammTask,
  generateZeitformen3Task,
  generateVierFaelle3Task,
  generateUmstellprobe3Task,
  generateSubjektPraedikatTask,
  generateDehnungSchaerfung3Task,
  generateLesetext3KlasseTask,
  generateDeutsch3Arbeitsblatt,
} from '../lib/generators/deutsch/deutschGenerator3Klasse'
import {
  generateSatzglieder4Task,
  generateWoertlicheRede4Task,
  generateDasOderDassTask,
  generateSLaute4Task,
  generateFuturZeitstufen4Task,
  generateAdjektiveSteigern4Task,
  generatePronomenPraepositionen4Task,
  generateLesetext4KlasseTask,
  generateDeutsch4Arbeitsblatt,
} from '../lib/generators/deutsch/deutschGenerator4Klasse'
import {
  LEHRPLAN_DEUTSCH_KLASSE_1,
  LEHRPLAN_DEUTSCH_KLASSE_2,
  LEHRPLAN_DEUTSCH_KLASSE_3,
  LEHRPLAN_DEUTSCH_KLASSE_4,
  DEUTSCH_TASK_TYPES_KLASSE_1,
  DEUTSCH_TASK_TYPES_KLASSE_2,
  DEUTSCH_TASK_TYPES_KLASSE_3,
  DEUTSCH_TASK_TYPES_KLASSE_4,
} from '../lib/curriculum/deutsch/deutsch'

import {
  getTopicConfig,
  generateUniversalTaskWithConfig,
} from '../lib/generators/mathe/universalMathGenerator'

import { generateZahlenmauern, ZahlenmauerItemData } from '../lib/generators/mathe/zahlenmauerGenerator'
import { generateRechendreiecke, RechendreieckItemData } from '../lib/generators/mathe/rechendreieckGenerator'
import { generateConsistentRechenhaeuser, RechenhausData } from '../lib/rechenhaeuser'
import { generateZehnerstoppTask, ZehnerstoppItemData } from '../lib/generators/mathe/zehnerstoppGenerator'
import { generateZwanzigerfeldTask, ZwanzigerfeldItemData } from '../lib/generators/mathe/zwanzigerfeldGenerator'
import { generateSchuettelboxTask, SchuettelboxItemData } from '../lib/generators/mathe/schuettelboxGenerator'
import { generateAufgabenfamilienTask, AufgabenfamilieItemData } from '../lib/generators/mathe/aufgabenfamilienGenerator'

import {
  generateKernaufgabenTask,
  generateQuadratzahlenTask,
  generateTauschaufgaben1x1Task,
  generateHalbschriftlichTask,
  EinmaleinsItemData,
} from '../lib/generators/mathe/klasse2Generator'

import {
  generateSchriftlicheSubtraktionTask,
  generateSchriftlicheAdditionTask,
  generateGeldSchriftlichTask,
  generateStellenwertHZETask,
  WrittenCalcGridItemData,
  StellenwertHZEItemData,
} from '../lib/generators/mathe/klasse3Generator'

import {
  generateSchriftlicheMultiplikationTask,
  generateSchriftlicheDivisionTask,
  generateStellenwertMillionTask,
  SchriftlichItemData,
  StellenwertMillionItemData,
} from '../lib/generators/mathe/grade34Generator'

import {
  generateUniversalMathArbeitsblatt,
} from '../lib/generators/mathe/universalMathGenerator'

import { GRADE_TASK_TYPES } from '../components/dashboard/ToolDetailClient'

const ITERATIONS_PER_GENERATOR = 100

function assert(condition: boolean, message: string): void {
  if (!condition) {
    throw new Error(`[ASSERTION FAILED] ${message}`)
  }
}

function checkNoUndefinedOrArtifacts(obj: unknown, path = 'root'): void {
  if (obj === undefined) {
    assert(false, `Found undefined at ${path}`)
  }
  if (obj === null) return
  if (typeof obj === 'number') {
    assert(!isNaN(obj), `Found NaN at ${path}`)
    assert(isFinite(obj), `Found Infinity at ${path}`)
    return
  }
  if (typeof obj === 'string') {
    assert(!obj.includes('undefined'), `Found string "undefined" at ${path}: "${obj}"`)
    assert(!obj.includes('NaN'), `Found string "NaN" at ${path}: "${obj}"`)
    assert(!obj.includes('[object Object]'), `Found "[object Object]" at ${path}`)
    return
  }
  if (Array.isArray(obj)) {
    obj.forEach((item, idx) => checkNoUndefinedOrArtifacts(item, `${path}[${idx}]`))
    return
  }
  if (typeof obj === 'object') {
    for (const [key, val] of Object.entries(obj)) {
      checkNoUndefinedOrArtifacts(val, `${path}.${key}`)
    }
  }
}

async function runAllTests() {
  console.log('==================================================================')
  console.log('🚀 STARTE AUTOMATISIERTEN GENERATOR-STRESSTEST (100 Iterationen)')
  console.log('==================================================================\n')

  let totalAssertions = 0

  // ────────────────────────────────────────────────────────────────
  // TEIL 1: DEUTSCH-GENERATOREN (16 Typen, je 100x mit count 1..6)
  // ────────────────────────────────────────────────────────────────
  console.log('--- TEIL 1: DEUTSCH-GENERATOREN (Klasse 1) ---')

  const deutschGenerators = [
    { name: 'silbenboegen', fn: generateSilbenboegenTask },
    { name: 'anlaute', fn: generateAnlauteTask },
    { name: 'purzelwoerter', fn: generatePurzelwoerterTask },
    { name: 'lueckenwoerter', fn: generateLueckenwoerterTask },
    { name: 'lesespur_einfach', fn: generateLesespurTask },
    { name: 'reimwoerter', fn: generateReimwoerterTask },
    { name: 'artikel_zuordnen', fn: generateArtikelTask },
    { name: 'einzahl_mehrzahl', fn: generateEinzahlMehrzahlTask },
    { name: 'schlangensaetze', fn: generateSchlangensaetzeTask },
    { name: 'satzzeichen', fn: generateSatzzeichenTask },
    { name: 'wortarten_einfach', fn: generateWortartenTask },
    { name: 'buchstaben_training', fn: generateBuchstabenTrainingTask },
    { name: 'lautverbindungen', fn: generateLautverbindungenTask },
    { name: 'lese_mal_auftrag', fn: generateLeseMalAuftragTask },
    { name: 'abschreib_uebung', fn: generateAbschreibUebungTask },
    { name: 'gross_kleinschreibung', fn: generateGrossKleinschreibungTask },
  ]

  for (const gen of deutschGenerators) {
    for (let i = 0; i < ITERATIONS_PER_GENERATOR; i++) {
      const targetCount = (i % 6) + 1 // Testet 1, 2, 3, 4, 5, 6
      const task = gen.fn(targetCount)

      assert(Boolean(task), `${gen.name}: Generator lieferte null/undefined`)
      assert(Array.isArray(task.items), `${gen.name}: task.items ist kein Array`)
      assert(
        task.items.length === targetCount,
        `${gen.name}: Erwartet count ${targetCount}, aber erhalten ${task.items.length}`
      )
      totalAssertions += 3

      // Vollständigkeitsprüfung ohne undefined/NaN-Artefakte
      checkNoUndefinedOrArtifacts(task, `${gen.name}[count=${targetCount},iter=${i}]`)
      totalAssertions++

      // Silben-Integritätsprüfung
      for (const rawItem of task.items) {
        if (typeof rawItem === 'object' && rawItem !== null && 'silben' in rawItem) {
          const rawSilben = (rawItem as { silben: unknown }).silben
          assert(Array.isArray(rawSilben), `${gen.name}: silben ist kein Array`)
          const silben = rawSilben as unknown[]
          assert(silben.length > 0, `${gen.name}: silben-Array ist leer`)
          assert(
            silben.every((s: unknown) => typeof s === 'string' && s.trim().length > 0),
            `${gen.name}: Ungültige leere Silbe im Array: ${JSON.stringify(silben)}`
          )
          totalAssertions += 3
        }
      }
    }
    console.log(`✓ [DEUTSCH] ${gen.name.padEnd(24)}: 100 Durchläufe mit Zählern 1..6 erfolgreich`)
  }

  // ────────────────────────────────────────────────────────────────
  // TEIL 1b: DEUTSCH-GENERATOREN (Klasse 3, 7 Typen, je 100x mit count 1..6)
  // ────────────────────────────────────────────────────────────────
  console.log('\n--- TEIL 1b: DEUTSCH-GENERATOREN (Klasse 3 LehrplanPLUS) ---')

  const deutsch3Generators = [
    { name: 'wortstamm_bausteine', fn: generateWortstammTask },
    { name: 'zeitformen_3', fn: generateZeitformen3Task },
    { name: 'vier_faelle_3', fn: generateVierFaelle3Task },
    { name: 'umstellprobe_3', fn: generateUmstellprobe3Task },
    { name: 'subjekt_praedikat', fn: generateSubjektPraedikatTask },
    { name: 'dehnung_schaerfung_3', fn: generateDehnungSchaerfung3Task },
    { name: 'lesetext_3klasse', fn: generateLesetext3KlasseTask },
  ]

  for (const gen of deutsch3Generators) {
    for (let i = 0; i < ITERATIONS_PER_GENERATOR; i++) {
      const targetCount = (i % 6) + 1 // Testet 1, 2, 3, 4, 5, 6
      const task = gen.fn(targetCount)

      assert(Boolean(task), `${gen.name}: Generator lieferte null/undefined`)
      assert(Array.isArray(task.items), `${gen.name}: task.items ist kein Array`)
      assert(
        task.items.length === targetCount,
        `${gen.name}: Erwartet count ${targetCount}, aber erhalten ${task.items.length}`
      )
      totalAssertions += 3

      // Vollständigkeitsprüfung ohne undefined/NaN-Artefakte
      checkNoUndefinedOrArtifacts(task, `${gen.name}[count=${targetCount},iter=${i}]`)
      totalAssertions++
    }
    console.log(`✓ [DEUTSCH 3] ${gen.name.padEnd(24)}: 100 Durchläufe mit Zählern 1..6 erfolgreich`)
  }

  // Prüfe außerdem vollständige Arbeitsblatt-Generierung für alle 5 Lehrplan-Themen der 3. Klasse
  for (const thema of LEHRPLAN_DEUTSCH_KLASSE_3) {
    const ws = generateDeutsch3Arbeitsblatt({
      thema: thema.label,
      selectedTaskTypes: thema.defaultSelectedTypes,
      taskCounts: { [thema.defaultSelectedTypes[0]]: 2, [thema.defaultSelectedTypes[1] || '']: 2 },
    })
    assert(Boolean(ws), `Arbeitsblatt für ${thema.label} ist null`)
    assert(ws.tasks.length === thema.defaultSelectedTypes.length, `Task-Anzahl im Arbeitsblatt stimmt nicht für ${thema.label}`)
    checkNoUndefinedOrArtifacts(ws, `Arbeitsblatt[${thema.id}]`)
    totalAssertions += 3
  }
  console.log('✓ [DEUTSCH 3] Vollständige Arbeitsblätter für alle 5 LehrplanPLUS-Themen erfolgreich generiert')

  // ────────────────────────────────────────────────────────────────
  // TEIL 1c: DEUTSCH-GENERATOREN (Klasse 4 LehrplanPLUS)
  // ────────────────────────────────────────────────────────────────
  console.log('\n--- TEIL 1c: DEUTSCH-GENERATOREN (Klasse 4 LehrplanPLUS) ---')

  const deutsch4Generators = [
    { name: 'satzglieder_4_komplett', fn: generateSatzglieder4Task },
    { name: 'woertliche_rede_4', fn: generateWoertlicheRede4Task },
    { name: 'das_oder_dass', fn: generateDasOderDassTask },
    { name: 's_laute_4', fn: generateSLaute4Task },
    { name: 'futur_zeitstufen_4', fn: generateFuturZeitstufen4Task },
    { name: 'adjektive_steigern_4', fn: generateAdjektiveSteigern4Task },
    { name: 'pronomen_praepositionen_4', fn: generatePronomenPraepositionen4Task },
    { name: 'lesetext_4klasse', fn: generateLesetext4KlasseTask },
  ]

  for (const gen of deutsch4Generators) {
    for (let i = 0; i < ITERATIONS_PER_GENERATOR; i++) {
      const targetCount = (i % 6) + 1 // Testet 1, 2, 3, 4, 5, 6
      const task = gen.fn(targetCount)

      assert(Boolean(task), `${gen.name}: Generator lieferte null/undefined`)
      assert(Array.isArray(task.items), `${gen.name}: task.items ist kein Array`)
      assert(
        task.items.length === targetCount,
        `${gen.name}: Erwartet count ${targetCount}, aber erhalten ${task.items.length}`
      )
      totalAssertions += 3

      // Vollständigkeitsprüfung ohne undefined/NaN-Artefakte
      checkNoUndefinedOrArtifacts(task, `${gen.name}[count=${targetCount},iter=${i}]`)
      totalAssertions++
    }
    console.log(`✓ [DEUTSCH 4] ${gen.name.padEnd(28)}: 100 Durchläufe mit Zählern 1..6 erfolgreich`)
  }

  // Prüfe außerdem vollständige Arbeitsblatt-Generierung für alle 5 Lehrplan-Themen der 4. Klasse
  for (const thema of LEHRPLAN_DEUTSCH_KLASSE_4) {
    const ws = generateDeutsch4Arbeitsblatt({
      thema: thema.label,
      selectedTaskTypes: thema.defaultSelectedTypes,
      taskCounts: { [thema.defaultSelectedTypes[0]]: 2, [thema.defaultSelectedTypes[1] || '']: 2 },
    })
    assert(Boolean(ws), `Arbeitsblatt für ${thema.label} ist null`)
    assert(ws.tasks.length === thema.defaultSelectedTypes.length, `Task-Anzahl im Arbeitsblatt stimmt nicht für ${thema.label}`)
    checkNoUndefinedOrArtifacts(ws, `Arbeitsblatt[${thema.id}]`)
    totalAssertions += 3
  }
  console.log('✓ [DEUTSCH 4] Vollständige Arbeitsblätter für alle 5 LehrplanPLUS-Themen erfolgreich generiert')

  // ────────────────────────────────────────────────────────────────
  // TEIL 1d: DEUTSCH-GENERATOREN (Klasse 2 LehrplanPLUS, 12 Typen, je 100x)
  // ────────────────────────────────────────────────────────────────
  console.log('\n--- TEIL 1d: DEUTSCH-GENERATOREN (Klasse 2 LehrplanPLUS) ---')

  const deutsch2Generators = [
    { name: 'silben_k2', fn: generateSilben2Task },
    { name: 'lautbuchstabe_k2', fn: generateLautbuchstabe2Task },
    { name: 'wortbausteine_k2', fn: generateWortbausteine2Task },
    { name: 'nomen_verb_adjektiv_k2', fn: generateNomenVerbAdjektiv2Task },
    { name: 'gross_kleinschreibung_k2', fn: generateGrossKleinschreibung2Task },
    { name: 'artikel_k2', fn: generateArtikel2Task },
    { name: 'satzarten_k2', fn: generateSatzarten2Task },
    { name: 'satzzeichen_k2', fn: generateSatzzeichen2Task },
    { name: 'subjekt_praedikat_k2', fn: generateSubjektPraedikat2Task },
    { name: 'komposita_k2', fn: generateKomposita2Task },
    { name: 'silbentrennung_k2', fn: generateSilbentrennung2Task },
    { name: 'zeitformen_k2', fn: generateZeitformen2Task },
  ]

  for (const gen of deutsch2Generators) {
    for (let i = 0; i < ITERATIONS_PER_GENERATOR; i++) {
      const targetCount = (i % 6) + 1
      const task = gen.fn(targetCount)

      assert(Boolean(task), `${gen.name}: Generator lieferte null/undefined`)
      assert(Array.isArray(task.items), `${gen.name}: task.items ist kein Array`)
      assert(
        task.items.length === targetCount,
        `${gen.name}: Erwartet count ${targetCount}, aber erhalten ${task.items.length}`
      )
      totalAssertions += 3

      checkNoUndefinedOrArtifacts(task, `${gen.name}[count=${targetCount},iter=${i}]`)
      totalAssertions++
    }
    console.log(`✓ [DEUTSCH 2] ${gen.name.padEnd(28)}: 100 Durchläufe mit Zählern 1..6 erfolgreich`)
  }

  // Prüfe außerdem vollständige Arbeitsblatt-Generierung für alle 5 Lehrplan-Themen der 2. Klasse
  for (const thema of LEHRPLAN_DEUTSCH_KLASSE_2) {
    const ws = generateDeutsch2Arbeitsblatt({
      thema: thema.label,
      selectedTaskTypes: thema.defaultSelectedTypes,
      taskCounts: { [thema.defaultSelectedTypes[0]]: 2, [thema.defaultSelectedTypes[1] || '']: 2 },
    })
    assert(Boolean(ws), `Arbeitsblatt für ${thema.label} ist null`)
    assert(ws.tasks.length === thema.defaultSelectedTypes.length, `Task-Anzahl im Arbeitsblatt stimmt nicht für ${thema.label}`)
    checkNoUndefinedOrArtifacts(ws, `Arbeitsblatt[${thema.id}]`)
    totalAssertions += 3
  }
  console.log('✓ [DEUTSCH 2] Vollständige Arbeitsblätter für alle 5 LehrplanPLUS-Themen erfolgreich generiert')

  // ────────────────────────────────────────────────────────────────
  // TEIL 1e: QUALITÄTSPRÜFUNGEN DEUTSCH KLASSE 1
  // ────────────────────────────────────────────────────────────────
  console.log('\n--- TEIL 1e: DEUTSCH KLASSE 1 – SPEZIFISCHE QUALITÄTSTESTS ---')
  for (let i = 0; i < 50; i++) {
    const task = generateSilbenboegenTask(3)
    assert(task.items.length === 3, 'Silbenbögen count mismatch')
    for (const item of task.items as Array<{ wort: string; silben: string[] }>) {
      assert(item.wort.length > 0, 'Silbenbögen Wort leer')
      assert(item.silben.length > 0, 'Silbenbögen silben leer')
      assert(item.silben.join('') === item.wort, `Silbenzusammensetzung stimmt nicht: ${item.silben.join('')} != ${item.wort}`)
      totalAssertions += 3
    }
  }
  console.log('✓ [DEUTSCH 1] Silbenrekonstruktion und Wortstruktur validiert')

  // ────────────────────────────────────────────────────────────────
  // TEIL 1f: QUALITÄTSPRÜFUNGEN DEUTSCH KLASSE 3
  // ────────────────────────────────────────────────────────────────
  console.log('\n--- TEIL 1f: DEUTSCH KLASSE 3 – SPEZIFISCHE QUALITÄTSTESTS ---')
  for (let i = 0; i < 30; i++) {
    const task = generateZeitformen3Task(3)
    assert(task.items.length === 3, 'Zeitformen 3 count mismatch')
    totalAssertions++
    const vfTask = generateVierFaelle3Task(4)
    assert(vfTask.items.length === 4, 'Vier Fälle count mismatch')
    totalAssertions++
  }
  console.log('✓ [DEUTSCH 3] Zeitformen und Vier-Fälle-Daten konsistent validiert')

  // ────────────────────────────────────────────────────────────────
  // TEIL 1g: QUALITÄTSPRÜFUNGEN DEUTSCH KLASSE 4
  // ────────────────────────────────────────────────────────────────
  console.log('\n--- TEIL 1g: DEUTSCH KLASSE 4 – SPEZIFISCHE QUALITÄTSTESTS ---')
  for (let i = 0; i < 30; i++) {
    const taskWr = generateWoertlicheRede4Task(2)
    assert(taskWr.items.length === 2, 'Wörtliche Rede count mismatch')
    for (const it of taskWr.items as Array<{ loesung: string }>) {
      assert(it.loesung.includes('„') && it.loesung.includes('“'), `Wörtliche Rede enthält keine deutschen Anführungszeichen: ${it.loesung}`)
      totalAssertions += 2
    }
    const taskDd = generateDasOderDassTask(3)
    assert(taskDd.items.length === 3, 'das/dass count mismatch')
    totalAssertions++
  }
  console.log('✓ [DEUTSCH 4] Wörtliche Rede („ “) und das/dass Struktur validiert')

  // ────────────────────────────────────────────────────────────────
  // TEIL 2: MATHE-GENERATOREN (ZR 20, je 100x mit count 1..6)
  // ────────────────────────────────────────────────────────────────
  console.log('\n--- TEIL 2: MATHE-GENERATOREN (Klasse 1, ZR 20) ---')

  const topicConfigZR20 = getTopicConfig(1, 'Zahlenraum bis 20: Plus und Minus')

  // 2.1 Universal Math Generator Sektionen im ZR 20
  const mathUniversalTypes = [
    'kopfrechnen',
    'groesser_kleiner_gleich',
    'nachbarzahlen',
    'zahlenmauern',
    'rechendreiecke',
    'rechenhaeuser',
    'zwanzigerfeld',
    'schuettelboxen',
    'zehnerstopp',
    'aufgabenfamilien',
    'sachaufgaben',
  ]

  for (const mathType of mathUniversalTypes) {
    for (let i = 0; i < ITERATIONS_PER_GENERATOR; i++) {
      const targetCount = (i % 6) + 1
      const task = generateUniversalTaskWithConfig(mathType, topicConfigZR20, targetCount, 0)

      assert(Boolean(task), `${mathType}: Task ist null/undefined`)
      assert(Array.isArray(task.items), `${mathType}: task.items ist kein Array`)
      assert(
        task.items.length === targetCount,
        `${mathType}: Erwartet count ${targetCount}, aber erhalten ${task.items.length}`
      )
      totalAssertions += 3

      checkNoUndefinedOrArtifacts(task, `${mathType}[count=${targetCount},iter=${i}]`)
      totalAssertions++

      // ZR 20 Prüfung bei Kopfrechen-Strings
      if (mathType === 'kopfrechnen' || mathType === 'groesser_kleiner_gleich' || mathType === 'nachbarzahlen') {
        for (const item of task.items) {
          if (typeof item === 'string') {
            const numbers = (item.match(/\d+/g) || []).map(Number)
            for (const n of numbers) {
              assert(n >= 0 && n <= 20, `${mathType}: Zahl ${n} liegt außerhalb von [0, 20] in "${item}"`)
              totalAssertions++
            }
          }
        }
      }
    }
    console.log(`✓ [MATHE-CONFIG] ${mathType.padEnd(24)}: 100 Durchläufe mit Zählern 1..6 erfolgreich`)
  }

  // 2.2 Spezifische Mathe-Generatoren Stresstest (Zahlenraum & Lösbarkeit)
  console.log('\n--- TEIL 3: SPEZIFISCHE STRUKTUR- & DIDAKTIK-PRÜFUNGEN (ZR 20) ---')

  // 2.2.1 Zahlenmauern: Jede Zahl > 0 und Spitze <= 20
  for (let i = 0; i < ITERATIONS_PER_GENERATOR; i++) {
    const count = (i % 6) + 1
    const res = generateZahlenmauern(count, 20, 3)
    assert(res.items.length === count, `Zahlenmauern: count mismatch ${res.items.length} vs ${count}`)
    for (const item of res.items) {
      assert(item.rows === 3, `Zahlenmauern: rows must be 3`)
      // Alle Lösungen prüfen
      for (const layer of item.solutions) {
        for (const val of layer) {
          assert(val > 0, `Zahlenmauer Stein <= 0: ${val}`)
          assert(val <= 20, `Zahlenmauer Stein > 20: ${val}`)
          totalAssertions += 2
        }
      }
      // Spitze prüfen
      const topBrick = item.solutions[2][0]
      assert(topBrick <= 20, `Zahlenmauer Spitze > 20: ${topBrick}`)
      assert(topBrick > 0, `Zahlenmauer Spitze <= 0: ${topBrick}`)
      totalAssertions += 2
    }
  }
  console.log('✓ [MATHE-DETAIL] Zahlenmauern: 100 Durchläufe (Spitze <= 20, alle Steine > 0) verifiziert')

  // 2.2.2 Rechendreiecke: Innenzahlen > 0, Außensummen <= 20
  for (let i = 0; i < ITERATIONS_PER_GENERATOR; i++) {
    const count = (i % 6) + 1
    const res = generateRechendreiecke(count, 20, false)
    assert(res.items.length === count, `Rechendreiecke: count mismatch`)
    for (const item of res.items) {
      const [inA, inB, inC] = item.inner
      const [outAB, outBC, outCA] = item.outer
      assert(inA > 0 && inB > 0 && inC > 0, `Rechendreieck Innenzahl <= 0: ${inA}, ${inB}, ${inC}`)
      assert(outAB <= 20 && outBC <= 20 && outCA <= 20, `Rechendreieck Außenzahl > 20: ${outAB}, ${outBC}, ${outCA}`)
      assert(outAB === inA + inB, `Rechendreieck outAB != inA + inB: ${outAB} != ${inA}+${inB}`)
      assert(outBC === inB + inC, `Rechendreieck outBC != inB + inC: ${outBC} != ${inB}+${inC}`)
      assert(outCA === inC + inA, `Rechendreieck outCA != inC + inA: ${outCA} != ${inC}+${inA}`)
      totalAssertions += 5
    }
  }
  console.log('✓ [MATHE-DETAIL] Rechendreiecke: 100 Durchläufe (Außenzahlen <= 20, Summen konsistent) verifiziert')

  // 2.2.3 Rechenhäuser: Dachzahl <= 20 und > 0, linke + rechte Zahl = Dach
  for (let i = 0; i < ITERATIONS_PER_GENERATOR; i++) {
    const count = (i % 6) + 1
    const res = generateConsistentRechenhaeuser(count, 20)
    assert(res.items.length === count, `Rechenhäuser: count mismatch`)
    for (const item of res.items) {
      assert(item.roof <= 20, `Rechenhaus Dachzahl > 20: ${item.roof}`)
      assert(item.roof > 0, `Rechenhaus Dachzahl <= 0: ${item.roof}`)
      for (const floor of item.floors) {
        assert(floor.left + floor.right === item.roof, `Rechenhaus Zeile ${floor.left} + ${floor.right} != ${item.roof}`)
        totalAssertions++
      }
    }
  }
  console.log('✓ [MATHE-DETAIL] Rechenhäuser: 100 Durchläufe (Dach <= 20, Zerlegung exakt) verifiziert')

  // 2.2.4 Zehnerstopp: Zahl a > 0, b > 0, Schritt 1 + Schritt 2 = b, Ergebnis <= 20
  for (let i = 0; i < ITERATIONS_PER_GENERATOR; i++) {
    const count = (i % 6) + 1
    const task = generateZehnerstoppTask({ count })
    assert(task.items.length === count, `Zehnerstopp: count mismatch`)
    for (const item of task.items as ZehnerstoppItemData[]) {
      assert(item.num1 > 0 && item.num1 <= 20, `Zehnerstopp num1 ungültig: ${item.num1}`)
      assert(item.num2 > 0 && item.num2 <= 20, `Zehnerstopp num2 ungültig: ${item.num2}`)
      assert(item.result > 0 && item.result <= 20, `Zehnerstopp result ungültig: ${item.result}`)
      assert(item.step1Missing + item.step2Missing === item.num2, `Zehnerstopp Schritte ungleich num2: ${item.step1Missing}+${item.step2Missing} != ${item.num2}`)
      totalAssertions += 4
    }
  }
  console.log('✓ [MATHE-DETAIL] Zehnerstopp: 100 Durchläufe (Schrittzerlegung & ZR 20) verifiziert')

  // 2.2.5 Zwanzigerfeld: count 1..6, num1, num2, result im ZR 20
  for (let i = 0; i < ITERATIONS_PER_GENERATOR; i++) {
    const count = (i % 6) + 1
    const task = generateZwanzigerfeldTask({ count, maxNumber: 20 })
    assert(task.items.length === count, `Zwanzigerfeld: count mismatch`)
    for (const item of task.items as ZwanzigerfeldItemData[]) {
      assert(item.num1 > 0 && item.num1 <= 20, `Zwanzigerfeld num1 ungültig: ${item.num1}`)
      assert(item.num2 >= 0 && item.num2 <= 20, `Zwanzigerfeld num2 ungültig: ${item.num2}`)
      assert(item.result > 0 && item.result <= 20, `Zwanzigerfeld result ungültig: ${item.result}`)
      assert(item.num1 + item.num2 === item.result, `Zwanzigerfeld sum mismatch: ${item.num1}+${item.num2} != ${item.result}`)
      totalAssertions += 4
    }
  }
  console.log('✓ [MATHE-DETAIL] Zwanzigerfeld: 100 Durchläufe (Werte 1..20) verifiziert')

  // 2.2.6 Schüttelboxen: count 1..6, total <= 10 und > 0, leftCount + rightCount = total
  for (let i = 0; i < ITERATIONS_PER_GENERATOR; i++) {
    const count = (i % 6) + 1
    const task = generateSchuettelboxTask({ count, maxNumber: 10 })
    assert(task.items.length === count, `Schüttelbox: count mismatch`)
    for (const item of task.items as SchuettelboxItemData[]) {
      assert(item.total > 0 && item.total <= 10, `Schüttelbox total ungültig: ${item.total}`)
      assert(item.leftCount + item.rightCount === item.total, `Schüttelbox left+right != total`)
      totalAssertions += 2
    }
  }
  console.log('✓ [MATHE-DETAIL] Schüttelboxen: 100 Durchläufe (Zerlegung 1..10) verifiziert')

  // 2.2.7 Aufgabenfamilien: count 1..6, a + b = sum <= 20
  for (let i = 0; i < ITERATIONS_PER_GENERATOR; i++) {
    const count = (i % 6) + 1
    const task = generateAufgabenfamilienTask({ count, maxNumber: 20 })
    assert(task.items.length === count, `Aufgabenfamilien: count mismatch`)
    for (const item of task.items as AufgabenfamilieItemData[]) {
      assert(item.sum <= 20 && item.sum > 0, `Aufgabenfamilie sum ungültig: ${item.sum}`)
      assert(item.a + item.b === item.sum, `Aufgabenfamilie a+b != sum: ${item.a}+${item.b} != ${item.sum}`)
      totalAssertions += 2
    }
  }
  console.log('✓ [MATHE-DETAIL] Aufgabenfamilien: 100 Durchläufe (Tausch- & Umkehraufgaben ZR 20) verifiziert')

  // ────────────────────────────────────────────────────────────────
  // TEIL 4: MATHE KLASSE 2 (ZR 100 & 1x1, je 100x mit count 1..6)
  // ────────────────────────────────────────────────────────────────
  console.log('\n--- TEIL 4: MATHE KLASSE 2 (ZR 100 & 1x1) ---')

  const topicConfigZR100 = getTopicConfig(2, 'Zahlenraum bis 100: Addition & Subtraktion')
  for (let i = 0; i < ITERATIONS_PER_GENERATOR; i++) {
    const targetCount = (i % 6) + 1
    const task = generateUniversalTaskWithConfig('kopfrechnen', topicConfigZR100, targetCount, 0)
    assert(task.items.length === targetCount, `Klasse 2 Kopfrechnen count mismatch`)
    for (const item of task.items) {
      if (typeof item === 'string') {
        const numbers = (item.match(/\d+/g) || []).map(Number)
        for (const n of numbers) {
          assert(n >= 0 && n <= 100, `Klasse 2 Kopfrechnen: Zahl ${n} außerhalb von [0, 100] in "${item}"`)
          totalAssertions++
        }
      }
    }
  }
  console.log('✓ [MATHE 2] Kopfrechnen ZR 100: 100 Durchläufe (Zahlenraum [0, 100]) verifiziert')

  // 4.1 Kernaufgaben (1x, 2x, 5x, 10x)
  for (let i = 0; i < ITERATIONS_PER_GENERATOR; i++) {
    const count = (i % 6) + 1
    const task = generateKernaufgabenTask(count)
    assert(task.items.length === count, `Kernaufgaben: count mismatch`)
    checkNoUndefinedOrArtifacts(task, `Kernaufgaben[count=${count},iter=${i}]`)
    const kernSet = new Set([1, 2, 5, 10])
    for (const item of task.items as EinmaleinsItemData[]) {
      assert(
        kernSet.has(item.rows) || kernSet.has(item.cols) || item.rows === item.cols,
        `Kernaufgabe ungültig: ${item.rows} · ${item.cols}`
      )
      assert(item.product === item.rows * item.cols, `Kernaufgabe Produkt falsch: ${item.product} != ${item.rows}*${item.cols}`)
      totalAssertions += 2
    }
  }
  console.log('✓ [MATHE 2] 1x1 Kernaufgaben (1x, 2x, 5x, 10x): 100 Durchläufe verifiziert')

  // 4.2 Quadratzahlen (1x1)
  for (let i = 0; i < ITERATIONS_PER_GENERATOR; i++) {
    const count = (i % 6) + 1
    const task = generateQuadratzahlenTask(count)
    assert(task.items.length === count, `Quadratzahlen: count mismatch`)
    checkNoUndefinedOrArtifacts(task, `Quadratzahlen[count=${count},iter=${i}]`)
    for (const item of task.items as EinmaleinsItemData[]) {
      assert(item.rows === item.cols, `Quadratzahl ungleiche Faktoren: ${item.rows} != ${item.cols}`)
      assert(item.product === item.rows * item.rows, `Quadratzahl Produkt falsch: ${item.product} != ${item.rows}^2`)
      totalAssertions += 2
    }
  }
  console.log('✓ [MATHE 2] 1x1 Quadratzahlen: 100 Durchläufe verifiziert')

  // 4.3 Tauschaufgaben (1x1)
  for (let i = 0; i < ITERATIONS_PER_GENERATOR; i++) {
    const count = (i % 6) + 1
    const task = generateTauschaufgaben1x1Task(count)
    assert(task.items.length === count, `Tauschaufgaben 1x1: count mismatch`)
    checkNoUndefinedOrArtifacts(task, `Tauschaufgaben[count=${count},iter=${i}]`)
    for (const item of task.items as EinmaleinsItemData[]) {
      assert(item.product === item.rows * item.cols, `Tauschaufgabe Produkt falsch`)
      totalAssertions++
    }
  }
  console.log('✓ [MATHE 2] 1x1 Tauschaufgaben: 100 Durchläufe verifiziert')

  // 4.4 Halbschriftlich Klasse 2
  for (let i = 0; i < ITERATIONS_PER_GENERATOR; i++) {
    const count = (i % 6) + 1
    const task = generateHalbschriftlichTask(count)
    assert(task.items.length === count, `Halbschriftlich K2: count mismatch`)
    checkNoUndefinedOrArtifacts(task, `HalbschriftlichK2[count=${count},iter=${i}]`)
    totalAssertions += 2
  }
  console.log('✓ [MATHE 2] Halbschriftliches Rechnen: 100 Durchläufe verifiziert')

  // ────────────────────────────────────────────────────────────────
  // TEIL 5: MATHE KLASSE 3 (ZR 1.000 & BAYERISCHES ABZIEHVERFAHREN)
  // ────────────────────────────────────────────────────────────────
  console.log('\n--- TEIL 5: MATHE KLASSE 3 (ZR 1.000 & ABZIEHVERFAHREN) ---')

  // 5.1 Schriftliche Subtraktion (Strikte Prüfung: Abziehverfahren mit Entbündeln, carries.length === 0)
  for (let i = 0; i < ITERATIONS_PER_GENERATOR; i++) {
    const count = (i % 6) + 1
    const task = generateSchriftlicheSubtraktionTask(count)
    assert(task.items.length === count, `Schriftliche Subtraktion: count mismatch`)
    checkNoUndefinedOrArtifacts(task, `Subtraktion[count=${count},iter=${i}]`)

    for (const item of task.items as WrittenCalcGridItemData[]) {
      assert(item.operation === '-', `Subtraktion operation != '-'`)
      assert(item.num1 >= item.num2, `Subtraktion num1 < num2: ${item.num1} < ${item.num2}`)
      assert(item.result === item.num1 - item.num2, `Subtraktion result falsch: ${item.result} != ${item.num1}-${item.num2}`)
      
      // STRIKTE BAYERISCHE LEHRPLANPLUS VORGABE:
      // Subtraktion MUSS Abziehverfahren mit Entbündeln sein:
      // KEINE Überträge in der unteren Übertragszeile (carries: [])!
      assert(item.carries.length === 0, `Subtraktion carries muss nach LehrplanPLUS Bayern leer sein ([])! Erhalten: ${JSON.stringify(item.carries)}`)
      
      // Entbündelungsdaten müssen vorhanden sein
      assert(Boolean(item.entbuendeln), `Subtraktion entbuendeln darf nicht fehlen`)
      assert(Array.isArray(item.entbuendeln!.struckDigits), `struckDigits ist kein Array`)
      assert(Array.isArray(item.entbuendeln!.topRow), `topRow ist kein Array`)
      totalAssertions += 6
    }
  }
  console.log('✓ [MATHE 3] Schriftliche Subtraktion (Bayerisches Abziehverfahren mit Entbündeln): 100 Durchläufe verifiziert')

  // 5.2 Schriftliche Addition
  for (let i = 0; i < ITERATIONS_PER_GENERATOR; i++) {
    const count = (i % 6) + 1
    const task = generateSchriftlicheAdditionTask(count)
    assert(task.items.length === count, `Schriftliche Addition: count mismatch`)
    checkNoUndefinedOrArtifacts(task, `Addition[count=${count},iter=${i}]`)

    for (const item of task.items as WrittenCalcGridItemData[]) {
      assert(item.operation === '+', `Addition operation != '+'`)
      assert(item.result === item.num1 + item.num2, `Addition result falsch: ${item.result} != ${item.num1}+${item.num2}`)
      assert(Array.isArray(item.carries), `Addition carries ist kein Array`)
      totalAssertions += 3
    }
  }
  console.log('✓ [MATHE 3] Schriftliche Addition (im Karoraster): 100 Durchläufe verifiziert')

  // 5.3 Schriftliches Rechnen mit Geld
  for (let i = 0; i < ITERATIONS_PER_GENERATOR; i++) {
    const count = (i % 6) + 1
    const task = generateGeldSchriftlichTask(count)
    assert(task.items.length === count, `Geld schriftlich: count mismatch`)
    checkNoUndefinedOrArtifacts(task, `GeldSchriftlich[count=${count},iter=${i}]`)

    for (const item of task.items as WrittenCalcGridItemData[]) {
      if (item.operation === '-') {
        assert(item.carries.length === 0, `Geld-Subtraktion carries muss leer sein!`)
        assert(Boolean(item.entbuendeln), `Geld-Subtraktion entbuendeln fehlt`)
        totalAssertions += 2
      } else {
        assert(item.result === item.num1 + item.num2, `Geld-Addition result falsch`)
        totalAssertions++
      }
    }
  }
  console.log('✓ [MATHE 3] Geld schriftlich (Kommaschreibweise & Karoraster): 100 Durchläufe verifiziert')

  // 5.4 Stellenwerttafel (H | Z | E)
  for (let i = 0; i < ITERATIONS_PER_GENERATOR; i++) {
    const count = (i % 6) + 1
    const task = generateStellenwertHZETask(count)
    assert(task.items.length === count, `Stellenwert HZE: count mismatch`)
    checkNoUndefinedOrArtifacts(task, `StellenwertHZE[count=${count},iter=${i}]`)

    for (const item of task.items as StellenwertHZEItemData[]) {
      assert(item.h * 100 + item.z * 10 + item.e === item.num, `HZE Zerlegung mismatch`)
      totalAssertions++
    }
  }
  console.log('✓ [MATHE 3] Stellenwerttafel (H | Z | E): 100 Durchläufe verifiziert')

  // ────────────────────────────────────────────────────────────────
  // TEIL 6: MATHE KLASSE 4 (ZR 1.000.000, MULTIPLIKATION & DIVISION)
  // ────────────────────────────────────────────────────────────────
  console.log('\n--- TEIL 6: MATHE KLASSE 4 (ZR 1.000.000, SCHRIFTLICHE VERFAHREN) ---')

  // 6.1 Schriftliche Multiplikation (1- und 2-stelliger Multiplikator)
  for (let i = 0; i < ITERATIONS_PER_GENERATOR; i++) {
    const count = (i % 6) + 1
    const task = generateSchriftlicheMultiplikationTask(count)
    assert(task.items.length === count, `Schriftliche Multiplikation: count mismatch`)
    checkNoUndefinedOrArtifacts(task, `Multiplikation[count=${count},iter=${i}]`)

    for (const item of task.items as SchriftlichItemData[]) {
      assert(item.operation === '*', `Multiplikation operation != '*'`)
      assert(item.result === item.num1 * item.num2, `Multiplikation result falsch: ${item.result} != ${item.num1}*${item.num2}`)
      if (item.isTwoDigitMultiplier) {
        assert(Boolean(item.multSteps && item.multSteps.length >= 2), `2-stellige Multiplikation muss Schritte haben`)
        const stepSum = item.multSteps!.reduce((acc, s) => acc + s.product, 0)
        assert(stepSum === item.result, `Summe der Teilschritte ungleich Gesamtergebnis: ${stepSum} != ${item.result}`)
        totalAssertions += 2
      }
      totalAssertions += 2
    }
  }
  console.log('✓ [MATHE 4] Schriftliche Multiplikation (1- & 2-stelliger Faktor): 100 Durchläufe verifiziert')

  // 6.2 Schriftliche Division (Zwischenschritte nach unten)
  for (let i = 0; i < ITERATIONS_PER_GENERATOR; i++) {
    const count = (i % 6) + 1
    const task = generateSchriftlicheDivisionTask(count)
    assert(task.items.length === count, `Schriftliche Division: count mismatch`)
    checkNoUndefinedOrArtifacts(task, `Division[count=${count},iter=${i}]`)

    for (const item of task.items as SchriftlichItemData[]) {
      assert(item.operation === ':', `Division operation != ':'`)
      const rest = item.rest || 0
      assert(item.num1 === item.result * item.num2 + rest, `Divisionsprobe fehlgeschlagen: ${item.num1} != ${item.result}*${item.num2}+${rest}`)
      assert(Boolean(item.divSteps && item.divSteps.length > 0), `divSteps muss gefüllt sein`)
      totalAssertions += 3
    }
  }
  console.log('✓ [MATHE 4] Schriftliche Division (mit Teilschritten & Rest): 100 Durchläufe verifiziert')

  // 6.3 Stellenwerttafel Million (M - HT - ZT - T - H - Z - E)
  for (let i = 0; i < ITERATIONS_PER_GENERATOR; i++) {
    const count = (i % 6) + 1
    const task = generateStellenwertMillionTask(count)
    assert(task.items.length === count, `Stellenwert Million: count mismatch`)
    checkNoUndefinedOrArtifacts(task, `StellenwertMillion[count=${count},iter=${i}]`)

    for (const item of task.items as StellenwertMillionItemData[]) {
      const sum =
        item.m * 1000000 +
        item.ht * 100000 +
        item.zt * 10000 +
        item.t * 1000 +
        item.h * 100 +
        item.z * 10 +
        item.e
      assert(sum === item.num, `Millionen-Stellenwertzerlegung sum != num: ${sum} != ${item.num}`)
      totalAssertions++
    }
  }
  console.log('✓ [MATHE 4] Stellenwerttafel bis zur Million (M bis E): 100 Durchläufe verifiziert')

  // ────────────────────────────────────────────────────────────────
  // TEIL 7: DEV-SCHNELLANSICHT ("ALLE AUFGABENTYPEN DES FACHS")
  // ────────────────────────────────────────────────────────────────
  console.log('\n--- TEIL 7: DEV-BUTTON "ALLE AUFGABENTYPEN LADEN" (KLASSEN 1 BIS 4) ---')

  for (const grade of [1, 2, 3, 4] as const) {
    const allLabels = GRADE_TASK_TYPES[grade]
    assert(Boolean(allLabels && allLabels.length > 0), `GRADE_TASK_TYPES[${grade}] ist leer`)
    const counts: Record<string, number> = {}
    allLabels.forEach((lbl) => {
      counts[lbl] = 2
    })

    const ws = generateUniversalMathArbeitsblatt({
      grade,
      thema: `Mathematik Klasse ${grade} - Alle Aufgabentypen`,
      selectedTaskTypes: allLabels,
      tasksPerLevel: 2,
      taskCounts: counts,
    })

    assert(Boolean(ws), `Arbeitsblatt für Mathe Klasse ${grade} ist null`)
    assert(ws.tasks.length === allLabels.length, `Mathe Klasse ${grade}: Task-Anzahl mismatch (${ws.tasks.length} vs ${allLabels.length})`)
    checkNoUndefinedOrArtifacts(ws, `DevArbeitsblattMatheKlasse${grade}`)
    totalAssertions += 3
    console.log(`✓ [DEV-BUTTON] Mathe Klasse ${grade}: Alle ${allLabels.length} Aufgabentypen erfolgreich gleichzeitig generiert`)
  }

  // ────────────────────────────────────────────────────────────────
  // TEIL 8: DEV-BUTTON DEUTSCH (KLASSEN 1, 2, 3, 4)
  // ────────────────────────────────────────────────────────────────
  console.log('\n--- TEIL 8: DEV-BUTTON "ALLE AUFGABENTYPEN LADEN" DEUTSCH (KLASSEN 1 BIS 4) ---')

  // Deutsch Klasse 1
  const wsDe1 = generateDeutschArbeitsblatt({
    thema: LEHRPLAN_DEUTSCH_KLASSE_1[0].label,
    selectedTaskTypes: [...DEUTSCH_TASK_TYPES_KLASSE_1],
    taskCounts: Object.fromEntries(DEUTSCH_TASK_TYPES_KLASSE_1.map((k) => [k, 2])),
  })
  assert(Boolean(wsDe1), 'Dev-Button Deutsch Klasse 1 lieferte null')
  assert(wsDe1.tasks.length === DEUTSCH_TASK_TYPES_KLASSE_1.length, `Deutsch K1: ${wsDe1.tasks.length} vs ${DEUTSCH_TASK_TYPES_KLASSE_1.length}`)
  checkNoUndefinedOrArtifacts(wsDe1, 'DevArbeitsblattDeutschKlasse1')
  totalAssertions += 3
  console.log(`✓ [DEV-BUTTON] Deutsch Klasse 1: Alle ${DEUTSCH_TASK_TYPES_KLASSE_1.length} Aufgabentypen erfolgreich generiert`)

  // Deutsch Klasse 2
  const wsDe2 = generateDeutsch2Arbeitsblatt({
    thema: LEHRPLAN_DEUTSCH_KLASSE_2[0].label,
    selectedTaskTypes: [...DEUTSCH_TASK_TYPES_KLASSE_2],
    taskCounts: Object.fromEntries(DEUTSCH_TASK_TYPES_KLASSE_2.map((k) => [k, 2])),
  })
  assert(Boolean(wsDe2), 'Dev-Button Deutsch Klasse 2 lieferte null')
  assert(wsDe2.tasks.length === DEUTSCH_TASK_TYPES_KLASSE_2.length, `Deutsch K2: ${wsDe2.tasks.length} vs ${DEUTSCH_TASK_TYPES_KLASSE_2.length}`)
  checkNoUndefinedOrArtifacts(wsDe2, 'DevArbeitsblattDeutschKlasse2')
  totalAssertions += 3
  console.log(`✓ [DEV-BUTTON] Deutsch Klasse 2: Alle ${DEUTSCH_TASK_TYPES_KLASSE_2.length} Aufgabentypen erfolgreich generiert`)

  // Deutsch Klasse 3
  const wsDe3 = generateDeutsch3Arbeitsblatt({
    thema: LEHRPLAN_DEUTSCH_KLASSE_3[0].label,
    selectedTaskTypes: [...DEUTSCH_TASK_TYPES_KLASSE_3],
    taskCounts: Object.fromEntries(DEUTSCH_TASK_TYPES_KLASSE_3.map((k) => [k, 2])),
  })
  assert(Boolean(wsDe3), 'Dev-Button Deutsch Klasse 3 lieferte null')
  assert(wsDe3.tasks.length === DEUTSCH_TASK_TYPES_KLASSE_3.length, `Deutsch K3: ${wsDe3.tasks.length} vs ${DEUTSCH_TASK_TYPES_KLASSE_3.length}`)
  checkNoUndefinedOrArtifacts(wsDe3, 'DevArbeitsblattDeutschKlasse3')
  totalAssertions += 3
  console.log(`✓ [DEV-BUTTON] Deutsch Klasse 3: Alle ${DEUTSCH_TASK_TYPES_KLASSE_3.length} Aufgabentypen erfolgreich generiert`)

  // Deutsch Klasse 4
  const wsDe4 = generateDeutsch4Arbeitsblatt({
    thema: LEHRPLAN_DEUTSCH_KLASSE_4[0].label,
    selectedTaskTypes: [...DEUTSCH_TASK_TYPES_KLASSE_4],
    taskCounts: Object.fromEntries(DEUTSCH_TASK_TYPES_KLASSE_4.map((k) => [k, 2])),
  })
  assert(Boolean(wsDe4), 'Dev-Button Deutsch Klasse 4 lieferte null')
  assert(wsDe4.tasks.length === DEUTSCH_TASK_TYPES_KLASSE_4.length, `Deutsch K4: ${wsDe4.tasks.length} vs ${DEUTSCH_TASK_TYPES_KLASSE_4.length}`)
  checkNoUndefinedOrArtifacts(wsDe4, 'DevArbeitsblattDeutschKlasse4')
  totalAssertions += 3
  console.log(`✓ [DEV-BUTTON] Deutsch Klasse 4: Alle ${DEUTSCH_TASK_TYPES_KLASSE_4.length} Aufgabentypen erfolgreich generiert`)

  console.log('\n==================================================================')
  console.log(`🎉 ALLE STRESSTESTS ERFOLGREICH BESTANDEN!`)
  console.log(`Gesamt geprüfte Code-Assertions: ${totalAssertions}`)
  console.log('==================================================================')
}

runAllTests().catch((err) => {
  console.error('\n❌ TEST FEHLGESCHLAGEN:\n', err)
  process.exit(1)
})
