import { describe, it } from 'node:test'
import assert from 'node:assert'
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
  LesespurItemData,
} from '../lib/generators/deutsch/deutschGenerator1Klasse'

describe('Deutsch Klasse 1 - Didaktik & Visual Quality Verification', () => {
  it('1. Lesespur enthält ausgewogene Mischung aus wahren und falschen Aussagen am Bild', () => {
    let wahreGefunden = 0
    let falscheGefunden = 0

    for (let run = 0; run < 20; run++) {
      const task = generateLesespurTask(4)
      assert.strictEqual(task.items.length, 4)
      const items = task.items as LesespurItemData[]
      for (const item of items) {
        assert(typeof item.stimmteAussage === 'boolean', 'stimmteAussage muss boolean sein')
        if (item.stimmteAussage) wahreGefunden++
        else falscheGefunden++
        // Keine unlösbaren dynamischen Verben an statischen Bildern
        assert(!item.satz.includes('schwimmt'), 'Satz darf kein dynamisches unprüfbares Verb enthalten')
        assert(!item.satz.includes('hüpft'), 'Satz darf kein dynamisches unprüfbares Verb enthalten')
        assert(item.satz.startsWith('Das ist'), 'Satz soll eine klare Bildzuordnung sein')
      }
    }
    assert(wahreGefunden > 0, 'Wahre Aussagen müssen vorkommen')
    assert(falscheGefunden > 0, 'Falsche Aussagen müssen vorkommen')
  })

  it('2. Alle 16 Aufgabentypen haben kurze, handlungsorientierte Aufgabenstellungen ohne unklare Alternativen', () => {
    const tasks = [
      generateSilbenboegenTask(2),
      generateAnlauteTask(2),
      generatePurzelwoerterTask(2),
      generateLueckenwoerterTask(2),
      generateLesespurTask(2),
      generateReimwoerterTask(2),
      generateArtikelTask(2),
      generateEinzahlMehrzahlTask(2),
      generateSchlangensaetzeTask(2),
      generateSatzzeichenTask(2),
      generateWortartenTask(2),
      generateBuchstabenTrainingTask(2),
      generateLautverbindungenTask(2),
      generateLeseMalAuftragTask(2),
      generateAbschreibUebungTask(2),
      generateGrossKleinschreibungTask(2),
    ]

    for (const task of tasks) {
      assert(task.instruction, `Aufgabe ${task.type} muss eine Instruction haben`)
      assert(task.instruction.length <= 110, `Instruction für ${task.type} zu lang: ${task.instruction}`)
      // Keine verwirrenden Doppelaufträge wie "oder wähle aus"
      assert(
        !task.instruction.includes('oder wähle'),
        `Instruction für ${task.type} enthält unklare Alternativen: ${task.instruction}`
      )
    }
  })

  it('3. Anlaute verrät in der Schüleransicht nicht die Lösung', () => {
    const task = generateAnlauteTask(4)
    assert.strictEqual(task.items.length, 4)
    for (const item of task.items as any[]) {
      assert(item.optionen.length === 4, 'Muss 4 Optionen zur Auswahl haben')
      assert(item.optionen.includes(item.anlaut), 'Muss den korrekten Anlaut in Optionen enthalten')
      // Instruction nennt nicht den Zielbuchstaben
      assert(!task.instruction.includes(item.anlaut + ':'), 'Instruction darf den Anlaut nicht spoilern')
    }
  })
})
