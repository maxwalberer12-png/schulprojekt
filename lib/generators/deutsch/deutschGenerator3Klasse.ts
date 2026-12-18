/**
 * DETERMINISTISCHER DEUTSCH-GENERATOR FÜR KLASSE 3 (LEHRPLANPLUS BAYERN)
 * 100 % deterministisch in reinem TypeScript – keine LLMs, keine Halluzinationen.
 * 
 * Unterstützt alle 7 verbindlichen Aufgabentypen für Deutsch 3. Klasse:
 * 1. Wortstamm & Wortbausteine (Vor- und Nachsilben) [wortstamm_bausteine]
 * 2. Zeitformen der Verben (Präsens, Präteritum, Perfekt) [zeitformen_3]
 * 3. Die 4 Fälle des Nomens (Nominativ, Genitiv, Dativ, Akkusativ) [vier_faelle_3]
 * 4. Satzglieder & Umstellprobe [umstellprobe_3]
 * 5. Subjekt & Prädikat bestimmen [subjekt_praedikat]
 * 6. Dehnung & Schärfung (ie, h, Doppellaute, ck, tz) [dehnung_schaerfung_3]
 * 7. Lesetext mit Verständnisfragen (3. Klasse) [lesetext_3klasse]
 */

import { GeneratedTask, GeneratedWorksheet } from '@/types/tools'
import { findDeutschThema, DEUTSCH_KEY_TO_LABEL_MAP } from '@/lib/curriculum/deutsch/deutsch'
import { generateDeutschAusbauTask } from './deutschAusbauGenerator'
import { resolveCardNiveau, selectDeutschTaskForNiveau } from '@/lib/deutschDifferentiation'
import {
  WORTFAMILIEN_KLASSE_3,
  VERBEN_ZEITFORMEN_LISTE_KLASSE_3,
  VIER_FAELLE_LISTE_KLASSE_3,
  UMSTELLPROBE_LISTE_KLASSE_3,
  SUBJEKT_PRAEDIKAT_LISTE_KLASSE_3,
  DEHNUNG_SCHAERFUNG_LISTE_KLASSE_3,
  LESETEXTE_LISTE_KLASSE_3,
  VierFaelleSatzEntry,
  DehnungSchaerfungEntry,
} from './deutschWortliste3Klasse'

// ==========================================
// ITEM-DATENTYPEN FÜR UI-KOMPONENTEN
// ==========================================

export interface WortstammItemData {
  id: string
  typ: 'bausteine' | 'familie'
  wortstamm: string
  anweisung?: string
  vorsilben: string[]
  nachsilben: string[]
  aufgabenWoerter: Array<{
    praefix?: string
    suffix?: string
    vorgegeben?: string
    loesung: string
    hinweis?: string
  }>
}

export type ZeitformSpalte = 'infinitiv' | 'praesens' | 'praeteritum' | 'perfekt'

export interface ZeitformenTabelleRow {
  infinitiv: string
  praesens: string
  praeteritum: string
  perfekt: string
  luecken: ZeitformSpalte[]
}

export interface ZeitformenSatzData {
  ausgangssatz: string
  ausgangsform?: string
  loesungPraeteritum: string
  loesungPerfekt: string
}

export interface ZeitformenItemData {
  id: string
  modus: 'tabelle' | 'satz'
  anweisung?: string
  tabelleZeilen?: ZeitformenTabelleRow[]
  satz?: ZeitformenSatzData
}

export type FallNummer = 1 | 2 | 3 | 4

export interface VierFaelleItemData {
  id: string
  satz: string
  hervorgehoben: string
  richtigerFall: FallNummer
  frage: string
  anweisung?: string
}

export interface UmstellprobeItemData {
  id: string
  ausgangssatz?: string
  satzglieder: string[]
  loesungSatz1: string
  loesungSatz2: string
  anweisung?: string
}

export interface SubjektPraedikatItemData {
  id: string
  satz: string
  subjekt: string
  praedikat: string
  anweisung?: string
}

export type VokalLaenge = 'kurz' | 'lang'

export interface DehnungSchaerfungItemData {
  id: string
  lueckenWort: string
  optionen: string[]
  richtigeOption: string
  vokalLaenge: VokalLaenge
  ganzesWort: string
  tipp?: string
  anweisung?: string
}

export interface Lesetext3FrageData {
  id: string
  frage: string
  optionen: string[]
  richtigeOptionIndex: number
  loesung: string
  zeilenHinweis?: string
}

export interface Lesetext3ItemData {
  id: string
  titel: string
  thema: string
  text: string
  saetze: string[]
  fragen: Lesetext3FrageData[]
  anweisung?: string
}

// ==========================================
// HILFSFUNKTIONEN (DETERMINISTISCHER ZUFALL)
// ==========================================

function shuffleArray<T>(array: readonly T[]): T[] {
  const result = [...array]
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    const temp = result[i]
    result[i] = result[j]
    result[j] = temp
  }
  return result
}

function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val))
}

// ==========================================
// GENERATOR 1: WORTSTAMM & BAUSTEINE
// ==========================================

/**
 * Generiert Aufgaben zum Erkennen des Wortstamms und Zusammensetzen
 * von Wörtern aus Vor- und Nachsilben.
 */
export function generateWortstammTask(count = 3, _topic?: string): GeneratedTask {
  const safeCount = clamp(count, 1, 6)
  const familien = shuffleArray(WORTFAMILIEN_KLASSE_3)
  const items: WortstammItemData[] = []

  for (let i = 0; i < safeCount; i++) {
    const wf = familien[i % familien.length]
    const isFamilie = i % 2 === 1

    const aufgabenWoerter: WortstammItemData['aufgabenWoerter'] = []

    // 1-2 Vorsilben-Wörter
    const vpPool = shuffleArray(wf.vorsilbenPaare)
    for (let v = 0; v < Math.min(2, vpPool.length); v++) {
      const vp = vpPool[v]
      aufgabenWoerter.push({
        praefix: vp.vorsilbe,
        suffix: 'en',
        vorgegeben: `${vp.vorsilbe} + ${wf.stamm} + en`,
        loesung: vp.vollstaendigesWort,
        hinweis: vp.bedeutung,
      })
    }

    // 1-2 Nachsilben-Wörter
    const npPool = shuffleArray(wf.nachsilbenPaare)
    for (let n = 0; n < Math.min(2, npPool.length); n++) {
      const np = npPool[n]
      aufgabenWoerter.push({
        praefix: '',
        suffix: np.nachsilbe,
        vorgegeben: `${wf.stamm} + ${np.nachsilbe}`,
        loesung: np.vollstaendigesWort,
        hinweis: `${np.wortart} (${np.erklaerung})`,
      })
    }

    items.push({
      id: `ws-${i + 1}`,
      typ: isFamilie ? 'familie' : 'bausteine',
      wortstamm: wf.stamm,
      anweisung: isFamilie
        ? `Finde verwandte Wörter zur Wortfamilie mit dem Wortstamm "${wf.stamm}" und schreibe sie auf:`
        : `Setze aus den Wortbausteinen mit dem Wortstamm "${wf.stamm}" sinnvolle Wörter zusammen:`,
      vorsilben: wf.vorsilbenPaare.map((p) => p.vorsilbe),
      nachsilben: wf.nachsilbenPaare.map((p) => p.nachsilbe),
      aufgabenWoerter,
    })
  }

  const solutionItems = items.map((item) => ({
    id: item.id,
    wortstamm: item.wortstamm,
    loesungen: item.aufgabenWoerter.map((aw) => ({
      bausteine: aw.vorgegeben,
      wort: aw.loesung,
      hinweis: aw.hinweis,
    })),
  }))

  return {
    id: 1,
    title: 'Wortstamm & Wortbausteine (Vor- und Nachsilben)',
    type: 'wortstamm_bausteine',
    instruction:
      'Untersuche den Wortstamm. Setze aus den Wortbausteinen (Vorsilben, Wortstamm, Nachsilben) neue Wörter zusammen und achte auf die Wortart und Groß-/Kleinschreibung.',
    items,
    solutionItems,
  }
}

// ==========================================
// GENERATOR 2: ZEITFORMEN DER VERBEN (3. KLASSE)
// ==========================================

/**
 * Generiert Aufgaben zu den 3 Zeitformen:
 * Präsens (Gegenwart), Präteritum (1. Vergangenheit) und Perfekt (2. Vergangenheit).
 * Bietet eine ausgewogene Mischung aus Tabellen-Ergänzungen und Satz-Umwandlungen.
 */
export function generateZeitformen3Task(count = 4, _topic?: string): GeneratedTask {
  const safeCount = clamp(count, 1, 6)
  const verben = shuffleArray(VERBEN_ZEITFORMEN_LISTE_KLASSE_3)
  const items: ZeitformenItemData[] = []

  // Bei safeCount >= 2 mischen wir Tabellen-Items und Satz-Items
  for (let i = 0; i < safeCount; i++) {
    const verb = verben[i % verben.length]
    const istTabelle = i % 2 === 0

    if (istTabelle) {
      // 2 Verben pro Tabelle
      const verb2 = verben[(i + 1) % verben.length]
      const lueckenVarianten: ZeitformSpalte[][] = [
        ['praeteritum', 'perfekt'],
        ['praesens', 'praeteritum'],
        ['praesens', 'perfekt'],
      ]
      const luecken1 = lueckenVarianten[i % lueckenVarianten.length]
      const luecken2 = lueckenVarianten[(i + 1) % lueckenVarianten.length]

      items.push({
        id: `zf-${i + 1}`,
        modus: 'tabelle',
        anweisung: 'Setze die fehlenden Formen in die Zeitformen-Tabelle ein:',
        tabelleZeilen: [
          {
            infinitiv: verb.infinitiv,
            praesens: verb.praesensEr,
            praeteritum: verb.praeteritumEr,
            perfekt: verb.perfektEr,
            luecken: luecken1,
          },
          {
            infinitiv: verb2.infinitiv,
            praesens: verb2.praesensEr,
            praeteritum: verb2.praeteritumEr,
            perfekt: verb2.perfektEr,
            luecken: luecken2,
          },
        ],
      })
    } else {
      // Satzumwandlung: Präsens -> Präteritum & Perfekt
      items.push({
        id: `zf-${i + 1}`,
        modus: 'satz',
        anweisung: 'Wandle den Satz aus der Gegenwart in die 1. Vergangenheit (Präteritum) und 2. Vergangenheit (Perfekt) um:',
        satz: {
          ausgangssatz: verb.beispielsatz.praesens,
          ausgangsform: 'Präsens (Gegenwart)',
          loesungPraeteritum: verb.beispielsatz.praeteritum,
          loesungPerfekt: verb.beispielsatz.perfekt,
        },
      })
    }
  }

  const solutionItems = items.map((item) => {
    if (item.modus === 'tabelle') {
      return {
        id: item.id,
        modus: 'tabelle',
        zeilen: item.tabelleZeilen?.map((z) => ({
          infinitiv: z.infinitiv,
          praesens: z.praesens,
          praeteritum: z.praeteritum,
          perfekt: z.perfekt,
        })),
      }
    }
    return {
      id: item.id,
      modus: 'satz',
      ausgangssatz: item.satz?.ausgangssatz,
      loesungPraeteritum: item.satz?.loesungPraeteritum,
      loesungPerfekt: item.satz?.loesungPerfekt,
    }
  })

  return {
    id: 2,
    title: 'Zeitformen der Verben (Präsens, Präteritum, Perfekt)',
    type: 'zeitformen_3',
    instruction:
      'Wende die drei Zeitformen der Verben sicher an: Gegenwart (Präsens), 1. Vergangenheit (Präteritum) und 2. Vergangenheit (Perfekt).',
    items,
    solutionItems,
  }
}

// ==========================================
// GENERATOR 3: DIE 4 FÄLLE DES NOMENS (KASUS)
// ==========================================

const FALL_ZU_NUMMER: Record<string, FallNummer> = {
  Nominativ: 1,
  Genitiv: 2,
  Dativ: 3,
  Akkusativ: 4,
}

/**
 * Generiert Aufgaben zur Bestimmung der 4 Fälle des Nomens (Nominativ, Genitiv, Dativ, Akkusativ).
 * Achtet auf eine ausgewogene Verteilung aller vier Kasus.
 */
export function generateVierFaelle3Task(count = 4, _topic?: string): GeneratedTask {
  const safeCount = clamp(count, 1, 6)

  // Sätze nach Fällen gruppieren für maximale Ausgewogenheit
  const nachFall: Record<FallNummer, VierFaelleSatzEntry[]> = {
    1: VIER_FAELLE_LISTE_KLASSE_3.filter((e) => e.fall === 'Nominativ'),
    2: VIER_FAELLE_LISTE_KLASSE_3.filter((e) => e.fall === 'Genitiv'),
    3: VIER_FAELLE_LISTE_KLASSE_3.filter((e) => e.fall === 'Dativ'),
    4: VIER_FAELLE_LISTE_KLASSE_3.filter((e) => e.fall === 'Akkusativ'),
  }

  // Zyklisch durch die Fälle 1..4 gehen
  const ausgewaehlteSaetze: VierFaelleSatzEntry[] = []
  const fallReihenfolge: FallNummer[] = [1, 4, 3, 2, 1, 3]

  for (let i = 0; i < safeCount; i++) {
    const zielFall = fallReihenfolge[i % fallReihenfolge.length]
    const pool = shuffleArray(nachFall[zielFall])
    const satz = pool[i % pool.length]
    ausgewaehlteSaetze.push(satz)
  }

  const items: VierFaelleItemData[] = ausgewaehlteSaetze.map((entry, index) => {
    const reinerSatz = entry.satzMitMarkierung.replace(/[\[\]]/g, '')
    const fallNummer = FALL_ZU_NUMMER[entry.fall] || 1

    return {
      id: `vf-${index + 1}`,
      satz: reinerSatz,
      hervorgehoben: entry.markiertesNomen,
      richtigerFall: fallNummer,
      frage: `${entry.frageWort} – ${entry.antwort}`,
      anweisung: 'Frage nach dem unterstrichenen Satzteil und bestimme den Fall (1. bis 4. Fall):',
    }
  })

  const solutionItems = items.map((item, index) => {
    const entry = ausgewaehlteSaetze[index]
    return {
      id: item.id,
      satz: item.satz,
      hervorgehoben: item.hervorgehoben,
      fallNummer: item.richtigerFall,
      fallBezeichnung: entry.fallBezeichnung,
      frage: entry.frageSatz,
      antwort: entry.antwort,
    }
  })

  return {
    id: 3,
    title: 'Die 4 Fälle des Nomens (Wer-, Wessen-, Wem-, Wen-Fall)',
    type: 'vier_faelle_3',
    instruction:
      'Bestimme den Fall des hervorgehobenen Nomens. Stelle die gezielte Frage (Wer oder was? / Wessen? / Wem? / Wen oder was?) und kreuze den richtigen Fall an.',
    items,
    solutionItems,
  }
}

// ==========================================
// GENERATOR 4: SATZGLIEDER & UMSTELLPROBE
// ==========================================

/**
 * Generiert Aufgaben zur Umstellprobe von Satzgliedern.
 */
export function generateUmstellprobe3Task(count = 3, _topic?: string): GeneratedTask {
  const safeCount = Number.isFinite(count) ? clamp(Math.floor(count), 1, 6) : 3
  const pool = shuffleArray(UMSTELLPROBE_LISTE_KLASSE_3)
  const ausgewaehlt = pool.slice(0, safeCount)

  const items: UmstellprobeItemData[] = ausgewaehlt.map((entry, index) => ({
    id: `up-${index + 1}`,
    ausgangssatz: entry.ausgangssatz,
    // Redaktionell geprüfte Satzklammern; keine Wortpositions-Heuristik.
    // Die beiden Prädikatsteile sind getrennte Bausteine, kein Objektbestandteil.
    satzglieder: entry.id === 'k3_umstell_2'
      ? ['Heute', 'liest', 'Frau Sommer', 'den Kindern', 'ein Märchen', 'vor']
      : entry.id === 'k3_umstell_5'
        ? ['Mit lauter Stimme', 'ruft', 'der Schiedsrichter', 'den Spieler', 'heran']
        : [...entry.satzglieder],
    loesungSatz1: entry.umstellung1,
    loesungSatz2: entry.umstellung2,
    anweisung: 'Schreibe zwei verschiedene neue Aussagesätze. Lass die Wortgruppen zusammen; der gebeugte Verbteil bleibt an der zweiten Stelle, der zweite Prädikatsteil am Ende:',
  }))

  const solutionItems = items.map((item) => ({
    id: item.id,
    ausgangssatz: item.ausgangssatz,
    satzglieder: item.satzglieder.join(' | '),
    moeglichkeit1: item.loesungSatz1,
    moeglichkeit2: item.loesungSatz2,
    hinweis: 'Beispiellösungen. Weitere sinnvolle Umstellungen sind richtig: alle Wörter genau einmal, Wortgruppen zusammen, gebeugter Verbteil an der zweiten Stelle (nach dem ersten Satzglied), zweiter Prädikatsteil am Ende. Zwei verschiedene neue Aussagesätze; Satzanfang groß, sonst Schreibung beibehalten, Punkt am Ende. Getrennte Prädikatsteile gehören zusammen und sind keine Teile des Objekts.',
  }))

  return {
    id: 4,
    title: 'Satzglieder & Umstellprobe',
    type: 'umstellprobe_3',
    instruction:
      'Verschiebe ganze Wortgruppen. Schreibe mit allen Wörtern zwei verschiedene neue Aussagesätze. Der gebeugte Verbteil steht an der zweiten Stelle (nach dem ersten Satzglied, nicht dem ersten Wort); ein zweiter Prädikatsteil bleibt am Ende. Satzanfang groß, Punkt am Ende.',
    items,
    solutionItems,
  }
}

// ==========================================
// GENERATOR 5: SUBJEKT & PRÄDIKAT BESTIMMEN
// ==========================================

/**
 * Generiert Aufgaben zur Bestimmung von Subjekt (Satzgegenstand) und Prädikat (Satzaussage).
 */
export function generateSubjektPraedikatTask(count = 4, _topic?: string): GeneratedTask {
  const safeCount = Number.isFinite(count) ? clamp(Math.floor(count), 1, 6) : 4
  // Explizit annotierte Variante: Subjekt ist nicht automatisch der Satzanfang.
  const pool = shuffleArray(SUBJEKT_PRAEDIKAT_LISTE_KLASSE_3.map((entry) => {
    if (entry.id === 'k3_sp_3') return {
      ...entry,
      satz: 'Im Ziel kommen die schnellen Läufer erschöpft an.',
      subjekt: 'die schnellen Läufer',
      subjektFrage: 'Wer oder was kommt im Ziel erschöpft an?',
    }
    return entry
  }))
  const ausgewaehlt = pool.slice(0, safeCount)

  const items: SubjektPraedikatItemData[] = ausgewaehlt.map((entry, index) => ({
    id: `sp-${index + 1}`,
    satz: entry.satz,
    subjekt: entry.subjekt,
    praedikat: entry.praedikat,
    anweisung: 'Ermittle Subjekt und Prädikat mit den gezielten Fragen und trage sie ein:',
  }))

  const solutionItems = ausgewaehlt.map((entry, index) => ({
    id: `sp-${index + 1}`,
    satz: entry.satz,
    subjekt: entry.subjekt,
    subjektFrage: entry.subjektFrage,
    praedikat: entry.praedikat,
    praedikatFrage: entry.praedikatFrage,
    istZweiteilig: entry.istZweiteilig,
  }))

  return {
    id: 5,
    title: 'Subjekt & Prädikat bestimmen',
    type: 'subjekt_praedikat',
    instruction:
      'Frage nach dem Subjekt mit "Wer oder was?" und nach dem Prädikat mit "Was tut das Subjekt?". Schreibe beide Satzteile sauber auf.',
    items,
    solutionItems,
  }
}

// ==========================================
// GENERATOR 6: DEHNUNG & SCHÄRFUNG
// ==========================================

/**
 * Generiert Aufgaben zu Dehnung (ie, stummes h, Doppelvokale) und Schärfung (ck, tz, doppelte Mitlaute).
 */
export function generateDehnungSchaerfung3Task(count = 5, _topic?: string): GeneratedTask {
  const safeCount = clamp(count, 1, 6)
  
  // Ausgewogene Mischung aus Dehnung und Schärfung zusammenstellen
  const dehnungen = shuffleArray(DEHNUNG_SCHAERFUNG_LISTE_KLASSE_3.filter((e) => e.kategorie === 'dehnung'))
  const schaerfungen = shuffleArray(DEHNUNG_SCHAERFUNG_LISTE_KLASSE_3.filter((e) => e.kategorie === 'schaerfung'))

  const gemischt: DehnungSchaerfungEntry[] = []
  for (let i = 0; i < safeCount; i++) {
    if (i % 2 === 0 && dehnungen.length > Math.floor(i / 2)) {
      gemischt.push(dehnungen[Math.floor(i / 2)])
    } else if (schaerfungen.length > Math.floor(i / 2)) {
      gemischt.push(schaerfungen[Math.floor(i / 2)])
    } else {
      gemischt.push(dehnungen[0])
    }
  }

  const items: DehnungSchaerfungItemData[] = gemischt.slice(0, safeCount).map((entry, index) => ({
    id: `ds-${index + 1}`,
    lueckenWort: entry.lueckenWort,
    optionen: entry.optionen,
    richtigeOption: entry.loesung,
    vokalLaenge: entry.vokallaenge,
    ganzesWort: entry.wort,
    tipp: entry.regelText,
    anweisung: 'Setze den passenden Baustein ein und prüfe, ob der vorangehende Vokal lang oder kurz gesprochen wird:',
  }))

  const solutionItems = gemischt.slice(0, safeCount).map((entry, index) => ({
    id: `ds-${index + 1}`,
    wort: entry.wort,
    richtigeOption: entry.loesung,
    vokallaenge: entry.vokallaenge,
    regel: entry.erklaerung,
  }))

  return {
    id: 6,
    title: 'Dehnung & Schärfung (Rechtschreibtraining)',
    type: 'dehnung_schaerfung_3',
    instruction:
      'Sprich das Wort deutlich und achte auf die Vokallänge: Klingt der Vokal lang (Dehnung mit ie, h oder Doppelvokal) oder kurz (Schärfung mit Doppelkonsonant, ck oder tz)?',
    items,
    solutionItems,
  }
}

// ==========================================
// GENERATOR 7: LESETEXT MIT VERSTÄNDNISFRAGEN
// ==========================================

/**
 * Generiert kindgerechte Sachtexte mit 3 gezielten Verständnisfragen für die 3. Klasse.
 */
export function generateLesetext3KlasseTask(count = 1, _topic?: string): GeneratedTask {
  const safeCount = clamp(count, 1, 6)
  const pool = shuffleArray(LESETEXTE_LISTE_KLASSE_3)
  const ausgewaehlt = pool.slice(0, safeCount)

  const items: Lesetext3ItemData[] = ausgewaehlt.map((entry, index) => ({
    id: `lt-${index + 1}`,
    titel: entry.titel,
    thema: entry.thema,
    text: entry.text,
    saetze: entry.saetze,
    fragen: entry.fragen.map((f) => ({
      id: f.id,
      frage: f.frage,
      optionen: f.optionen,
      richtigeOptionIndex: f.richtigeOptionIndex,
      loesung: f.musterAntwort,
      zeilenHinweis: f.zeilenHinweis,
    })),
    anweisung: 'Lies den Sachtext aufmerksam. Beantworte anschließend die drei Verständnisfragen:',
  }))

  const solutionItems = items.map((item) => ({
    id: item.id,
    titel: item.titel,
    fragenLoesungen: item.fragen.map((f) => ({
      frage: f.frage,
      richtigeAntwort: f.optionen[f.richtigeOptionIndex],
      musterAntwort: f.loesung,
      fundstelle: f.zeilenHinweis,
    })),
  }))

  return {
    id: 7,
    title: 'Lesetext mit Verständnisfragen (3. Klasse)',
    type: 'lesetext_3klasse',
    instruction:
      'Lies den Text sorgfältig Satz für Satz durch. Suche die Informationen im Text und kreuze die passende Antwort an.',
    items,
    solutionItems,
  }
}

// ==========================================
// NORMALISIERUNG & SINGLE TASK DISPATCHER
// ==========================================

export function normalizeDeutsch3TaskType(rawType: string): string {
  const norm = (rawType || '').toLowerCase().trim().replace(/[-\s]/g, '_')

  if (norm.includes('wortstamm') || norm.includes('baustein') || norm.includes('vorsilbe') || norm.includes('nachsilbe')) {
    return 'wortstamm_bausteine'
  }
  if (norm.includes('zeitform') || norm.includes('praesens') || norm.includes('präsens') || norm.includes('praeteritum') || norm.includes('präteritum') || norm.includes('perfekt')) {
    return 'zeitformen_3'
  }
  if (norm.includes('vier_faelle') || norm.includes('faelle') || norm.includes('fälle') || norm.includes('kasus') || norm.includes('nominativ') || norm.includes('akkusativ')) {
    return 'vier_faelle_3'
  }
  if (norm.includes('umstellprobe') || norm.includes('satzglieder_3') || norm.includes('umstellen')) {
    return 'umstellprobe_3'
  }
  if (norm.includes('subjekt') || norm.includes('praedikat') || norm.includes('prädikat')) {
    return 'subjekt_praedikat'
  }
  if (norm.includes('literatur_gedicht') || norm.includes('gedicht') || norm.includes('fabel')) {
    return 'literatur_gedicht_3'
  }
  if (norm.includes('text_ueberarbeiten') || norm.includes('ueberarbeiten') || norm.includes('überarbeiten') || norm.includes('schreibkonferenz')) {
    return 'text_ueberarbeiten_3'
  }
  if (norm.includes('rechtschreib_strateg') || norm.includes('verlaengern') || norm.includes('verlängern') || norm.includes('ableiten')) {
    return 'rechtschreib_strategien_3'
  }
  if (norm.includes('aufsatz_vorgang') || norm.includes('vorgangsbeschreibung')) {
    return 'aufsatz_vorgang_3'
  }
  if (norm.includes('dehnung') || norm.includes('schaerfung') || norm.includes('schärfung') || norm.includes('doppellaut') || norm.includes('rechtschreib')) {
    return 'dehnung_schaerfung_3'
  }
  if (norm.includes('lesetext') || norm.includes('lesen_3') || norm.includes('leseverstaendnis') || norm.includes('sachtext')) {
    return 'lesetext_3klasse'
  }

  return rawType
}

export function generateSingleDeutsch3Task(type: string, count: number, thema?: string): GeneratedTask {
  switch (type) {
    case 'wortstamm_bausteine':
      return generateWortstammTask(count, thema)
    case 'zeitformen_3':
      return generateZeitformen3Task(count, thema)
    case 'vier_faelle_3':
      return generateVierFaelle3Task(count, thema)
    case 'umstellprobe_3':
    case 'satzglieder_3':
      return generateUmstellprobe3Task(count, thema)
    case 'subjekt_praedikat':
      return generateSubjektPraedikatTask(count, thema)
    case 'dehnung_schaerfung_3':
      return generateDehnungSchaerfung3Task(count, thema)
    case 'lesetext_3klasse':
      return generateLesetext3KlasseTask(count, thema)
    case 'rechtschreib_strategien_3':
      return generateDeutschAusbauTask('rechtschreib_strategien_3', count)
    case 'aufsatz_vorgang_3':
      return generateDeutschAusbauTask('aufsatz_vorgang_3', count)
    case 'literatur_gedicht_3':
      return generateDeutschAusbauTask('literatur_gedicht_3', count)
    case 'text_ueberarbeiten_3':
      return generateDeutschAusbauTask('text_ueberarbeiten_3', count)
    default:
      return generateWortstammTask(count, thema)
  }
}

// ==========================================
// HAUPTGENERATOR: ARBEITSBLATT KLASSE 3
// ==========================================

export interface GenerateDeutsch3ArbeitsblattOptions {
  thema: string
  selectedTaskTypes?: string[]
  taskCounts?: Record<string, number>
  cardLevels?: Record<string, string>
}

/**
 * Erstellt ein vollständiges, deterministisches Arbeitsblatt für Deutsch 3. Klasse
 * basierend auf dem gewählten LehrplanPLUS-Thema und den selektierten Aufgabentypen.
 */
export function generateDeutsch3Arbeitsblatt(
  options: GenerateDeutsch3ArbeitsblattOptions
): GeneratedWorksheet {
  const { thema, selectedTaskTypes, taskCounts = {}, cardLevels } = options

  // Thema im LehrplanPLUS Bayern (Klasse 3) nachschlagen
  const themaObj = findDeutschThema(thema, 3)

  // Aufgabentypen ermitteln
  let typesToGenerate: string[] = []
  if (selectedTaskTypes && selectedTaskTypes.length > 0) {
    typesToGenerate = [...selectedTaskTypes]
  } else if (themaObj && themaObj.defaultSelectedTypes.length > 0) {
    typesToGenerate = [...themaObj.defaultSelectedTypes]
  } else {
    typesToGenerate = ['wortstamm_bausteine', 'dehnung_schaerfung_3']
  }

  // Tasks generieren
  const tasks: GeneratedTask[] = []
  let taskIdCounter = 1

  for (const rawType of typesToGenerate) {
    const type = normalizeDeutsch3TaskType(rawType)
    // Standardanzahlen je nach Aufgabentyp
    const defaultCount = (type === 'lesetext_3klasse' ? 1 : type === 'umstellprobe_3' ? 2 : 3)
    const count = type === 'umstellprobe_3' || type === 'subjekt_praedikat'
      ? taskCounts[rawType] ?? taskCounts[type] ?? defaultCount
      : taskCounts[rawType] || taskCounts[type] || defaultCount

    const niveau = resolveCardNiveau(cardLevels, rawType, type, DEUTSCH_KEY_TO_LABEL_MAP)
    const generatedTask = type === 'lesetext_3klasse'
      ? generateSingleDeutsch3Task(type, count, thema)
      : selectDeutschTaskForNiveau(c => generateSingleDeutsch3Task(type, c, thema), count, niveau)
    if (generatedTask) {
      generatedTask.id = taskIdCounter++
      tasks.push(generatedTask)
    }
  }

  const displayTitle = themaObj
    ? `Deutsch 3. Klasse: ${themaObj.label}`
    : 'Deutsch 3. Klasse: Arbeitsblatt'

  return {
    titel: displayTitle,
    tasks,
  }
}
