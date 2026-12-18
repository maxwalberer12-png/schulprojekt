/**
 * DETERMINISTISCHER DEUTSCH-GENERATOR FÜR KLASSE 4 (LEHRPLANPLUS BAYERN)
 * 100 % deterministisch in reinem TypeScript – keine LLMs, keine externen APIs.
 * 
 * Lokaler Aufgabenbestand für Klasse 4 im Doppeljahrgang 3/4 (Produktauswahl):
 * 1. Satzglieder-Profis: Subjekt, Prädikat, Objekte (3. & 4. Fall), Zeit- & Ortsangaben [satzglieder_4_komplett]
 * 2. Wörtliche Rede & Redebegleitsatz (vor-, nachgestellt, eingeschoben) [woertliche_rede_4]
 * 3. das oder dass: Ersatzprobe mit dieses / jenes / welches [das_oder_dass]
 * 4. s-Laute: s, ss und ß nach Vokallänge & Diphthongen [s_laute_4]
 * 5. Alle 4 Zeitstufen: Präsens, Präteritum, Perfekt & Futur I [futur_zeitstufen_4]
 * 6. Adjektive steigern: Positiv, Komparativ, Superlativ [adjektive_steigern_4]
 * 7. Pronomen & Präpositionen: Fälle und Begleiter [pronomen_praepositionen_4]
 * 8. Lesetext mit Verständnisfragen (4. Klasse) [lesetext_4klasse]
 * 9. Verlängern, Ableiten und Wortstamm [rechtschreibstrategien_4] (Generatorvertrag; UI separat)
 */

import { GeneratedTask, GeneratedWorksheet } from '@/types/tools'
import { findDeutschThema, DEUTSCH_KEY_TO_LABEL_MAP } from '@/lib/curriculum/deutsch/deutsch'
import { generateDeutschAusbauTask } from './deutschAusbauGenerator'
import { resolveCardNiveau, selectDeutschTaskForNiveau } from '@/lib/deutschDifferentiation'
import {
  SATZGLIEDER_4_LISTE,
  WOERTLICHE_REDE_4_LISTE,
  DAS_ODER_DASS_LISTE,
  S_LAUTE_4_LISTE,
  FUTUR_ZEITSTUFEN_4_LISTE,
  ADJEKTIVE_STEIGERN_4_LISTE,
  PRONOMEN_PRAEPOSITIONEN_4_LISTE,
  LESETEXTE_LISTE_KLASSE_4,
  Satzglieder4Entry,
  WoertlicheRedeEntry,
  DasOderDassEntry,
  SLauteEntry,
  FuturZeitstufenEntry,
  AdjektiveSteigernEntry,
  PronomenPraepositionenEntry,
  Lesetext4Entry,
  BegleitsatzStellung,
  RedeSatzart,
  SLautTyp,
} from './deutschWortliste4Klasse'

// ==========================================
// ITEM-DATENTYPEN FÜR UI-KOMPONENTEN
// ==========================================

export type SatzgliedArt =
  | 'Subjekt'
  | 'Prädikat'
  | 'Dativobjekt'
  | 'Akkusativobjekt'
  | 'Ortsangabe'
  | 'Zeitangabe'

export interface Satzglieder4FrageUndGlied {
  gliedTyp: SatzgliedArt
  frage: string
  loesung: string
}

export interface Satzglieder4ItemData {
  id: string
  satz: string
  satzglieder: string[]
  fragenUndGlieder: Satzglieder4FrageUndGlied[]
  umstellVarianten: string[]
  anweisung?: string
}

export interface WoertlicheRedeItemData {
  id: string
  stellung: BegleitsatzStellung
  satzart: RedeSatzart
  sprecher: string
  redeverb: string
  ungeuebterSatz: string
  loesung: string
  begruendung: string
  anweisung?: string
}

export interface DasOderDassItemData {
  id: string
  satzMitLuecke: string
  loesung: 'das' | 'dass'
  ganzerSatz: string
  wortart: 'Artikel' | 'Relativpronomen' | 'Konjunktion'
  ersatzprobe: string
  istErsatzprobeMoeglich: boolean
  anweisung?: string
}

export interface Rechtschreibstrategie4ItemData {
  id: string
  strategie: 'Verlängern' | 'Ableiten'
  wort: string
  wortMitLuecke: string
  loesung: string
  pruefwort: string
  wortstamm: string
  wortfamilie: string[]
  satzMitLuecke: string
  ganzerSatz: string
  begruendung: string
  anweisung: string
  bewertungskriterien: string
}

export interface SLauteItemData {
  id: string
  wortMitLuecke: string
  optionen: SLautTyp[]
  loesung: SLautTyp
  ganzesWort: string
  satzMitLuecke: string
  ganzerSatz: string
  vokallaenge: 'kurz' | 'lang' | 'diphthong' | 'konsonant'
  begruendung: string
  verlaengerungsprobe?: string
  anweisung?: string
}

export type ZeitstufeSpalte = 'infinitiv' | 'praesens' | 'praeteritum' | 'perfekt' | 'futur1'

export interface FuturZeitstufenItemData {
  id: string
  verb: string
  person: string
  praesens: string
  praeteritum: string
  perfekt: string
  futur1: string
  hilfsverb: 'haben' | 'sein'
  beispielsatz: {
    praesens: string
    praeteritum: string
    perfekt: string
    futur1: string
  }
  lueckenSpalten?: ZeitstufeSpalte[]
  anweisung?: string
}

export interface AdjektiveSteigernItemData {
  id: string
  positiv: string
  komparativ: string
  superlativ: string
  vorgegebeneStufe: 'positiv' | 'komparativ' | 'superlativ'
  typ: 'regelmaessig' | 'unregelmaessig' | 'umlaut' | 'el_er_ausfall'
  beispielsatz: string
  anweisung?: string
}

export interface PronomenPraepositionenItemData {
  id: string
  satzMitLuecke: string
  ganzerSatz: string
  loesung: string
  optionen: string[]
  kategorie: 'personalpronomen' | 'possessivpronomen' | 'praeposition_dativ' | 'praeposition_akkusativ'
  fall: 'Nominativ' | 'Dativ' | 'Akkusativ'
  erklaerung: string
  anweisung?: string
}

export interface Lesetext4FrageData {
  id: string
  frage: string
  optionen: string[]
  richtigeOptionIndex: number
  loesung: string
  zeilenHinweis?: string
}

export interface Lesetext4ItemData {
  id: string
  titel: string
  thema: string
  text: string
  saetze: string[]
  fragen: Lesetext4FrageData[]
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

function strategyCount(count: number, fallback: number): number {
  return Number.isFinite(count) ? clamp(Math.floor(count), 1, 6) : fallback
}

// Zufall wählt ganze geprüfte Aufgaben; keine Ersetzung einzelner Satzwörter.
const STRATEGIEN_4: Omit<Rechtschreibstrategie4ItemData, 'id' | 'anweisung' | 'bewertungskriterien'>[] = [
  { strategie: 'Verlängern', wort: 'Hund', wortMitLuecke: 'Hun____', loesung: 'd', pruefwort: 'Hunde', wortstamm: 'Hund', wortfamilie: ['Hund', 'Hunde', 'Hundehütte'], satzMitLuecke: 'Der ____ bellt im Garten.', ganzerSatz: 'Der Hund bellt im Garten.', begruendung: 'Verlängere Hund zu Hunde. Vor dem e hörst du d; der Stamm Hund behält das d.' },
  { strategie: 'Verlängern', wort: 'Berg', wortMitLuecke: 'Ber____', loesung: 'g', pruefwort: 'Berge', wortstamm: 'Berg', wortfamilie: ['Berg', 'Berge', 'Bergdorf'], satzMitLuecke: 'Wir steigen auf den ____.', ganzerSatz: 'Wir steigen auf den Berg.', begruendung: 'Verlängere Berg zu Berge. Vor dem e hörst du g; der Stamm Berg behält das g.' },
  { strategie: 'Verlängern', wort: 'gelb', wortMitLuecke: 'gel____', loesung: 'b', pruefwort: 'gelbe', wortstamm: 'gelb', wortfamilie: ['gelb', 'gelbe', 'gelblich'], satzMitLuecke: 'Die Zitrone ist ____.', ganzerSatz: 'Die Zitrone ist gelb.', begruendung: 'Verlängere gelb zu gelbe. Vor dem e hörst du b; der Stamm gelb behält das b.' },
  { strategie: 'Ableiten', wort: 'Hände', wortMitLuecke: 'H____nde', loesung: 'ä', pruefwort: 'Hand', wortstamm: 'Hand/Händ', wortfamilie: ['Hand', 'Hände', 'Handschuh'], satzMitLuecke: 'Vor dem Essen waschen wir die ____.', ganzerSatz: 'Vor dem Essen waschen wir die Hände.', begruendung: 'Hände gehört zu Hand. Das a im verwandten Wort erklärt ä. Die Stammformen sind Hand und Händ.' },
  { strategie: 'Ableiten', wort: 'Bäume', wortMitLuecke: 'B____me', loesung: 'äu', pruefwort: 'Baum', wortstamm: 'Baum/Bäum', wortfamilie: ['Baum', 'Bäume', 'Baumhaus'], satzMitLuecke: 'Im Wald wachsen viele ____.', ganzerSatz: 'Im Wald wachsen viele Bäume.', begruendung: 'Bäume gehört zu Baum. Das au im verwandten Wort erklärt äu. Die Stammformen sind Baum und Bäum.' },
  { strategie: 'Ableiten', wort: 'Bäcker', wortMitLuecke: 'B____cker', loesung: 'ä', pruefwort: 'backen', wortstamm: 'back/bäck', wortfamilie: ['backen', 'Bäcker', 'Backofen'], satzMitLuecke: 'Der ____ holt das Brot aus dem Ofen.', ganzerSatz: 'Der Bäcker holt das Brot aus dem Ofen.', begruendung: 'Bäcker gehört zu backen. Das a erklärt ä; ck bleibt erhalten. Die Stammformen sind back und bäck; Nomen beginnen groß.' },
]

export function generateRechtschreibstrategien4Task(count = 3, _topic?: string): GeneratedTask {
  const items: Rechtschreibstrategie4ItemData[] = shuffleArray(STRATEGIEN_4)
    .slice(0, strategyCount(count, 3)).map((entry, index) => ({
      ...entry, wortfamilie: [...entry.wortfamilie], id: `rs4-task-${index + 1}`,
      anweisung: 'Ergänze das Wort. Nutze das vorgegebene Prüfwort. Markiere in der Wortfamilie den gemeinsamen Wortstamm (auch mit Umlaut) und begründe die Schreibung.',
      bewertungskriterien: 'Richtiges Wort; gemeinsamer Stamm in allen Familienwörtern, Umlautvarianten zulässig. Begründung sinngemäß: beim Verlängern den hörbaren Mitlaut nennen; beim Ableiten a/au mit ä/äu verbinden. Die Musterformulierung ist nicht vorgeschrieben.',
    }))
  return {
    id: 9, type: 'rechtschreibstrategien_4', title: 'Verlängern, Ableiten und Wortstamm',
    instruction: 'Ergänze die Wörter im Satz. Prüfwörter und Wortfamilien helfen dir. Markiere die gemeinsamen Wortstämme und erkläre deine Schreibentscheidung.',
    items,
    solutionItems: items.map(item => ({ id: item.id, wort: item.wort, pruefwort: item.pruefwort, wortstamm: item.wortstamm, begruendung: item.begruendung, bewertungskriterien: item.bewertungskriterien })),
  }
}

// ==========================================
// 1. GENERATOR: SATZGLIEDER (KLASSE 4)
// ==========================================

export function generateSatzglieder4Task(count = 3, _topic?: string): GeneratedTask {
  const safeCount = clamp(count, 1, 6)
  const pool = shuffleArray(SATZGLIEDER_4_LISTE)
  const selected: Satzglieder4Entry[] = pool.slice(0, safeCount)

  const items: Satzglieder4ItemData[] = selected.map((entry, idx) => ({
    id: `sg4-task-${idx + 1}`,
    satz: entry.satz,
    satzglieder: entry.satzglieder,
    fragenUndGlieder: [
      { gliedTyp: 'Subjekt', frage: entry.subjekt.frage, loesung: entry.subjekt.text },
      { gliedTyp: 'Prädikat', frage: entry.praedikat.frage, loesung: entry.praedikat.text },
      { gliedTyp: 'Dativobjekt', frage: entry.dativobjekt.frage, loesung: entry.dativobjekt.text },
      { gliedTyp: 'Akkusativobjekt', frage: entry.akkusativobjekt.frage, loesung: entry.akkusativobjekt.text },
      { gliedTyp: 'Zeitangabe', frage: entry.adverbialeZeit.frage, loesung: entry.adverbialeZeit.text },
      { gliedTyp: 'Ortsangabe', frage: entry.adverbialeOrt.frage, loesung: entry.adverbialeOrt.text },
    ],
    umstellVarianten: entry.umstellVarianten,
    anweisung:
      'Gliedere den Satz mit Trennstrichen (|) in Satzglieder. Bestimme anschließend Subjekt, Prädikat, Dativobjekt, Akkusativobjekt sowie Zeit- und Ortsangaben mithilfe der passenden Fragen. Notiere außerdem mindestens zwei Umstellproben.',
  }))

  const solutionItems = items.map((item) => ({
    id: item.id,
    satz: item.satz,
    gliederung: item.satzglieder.join(' | '),
    bestimmungen: item.fragenUndGlieder.map((fg) => ({
      satzglied: fg.gliedTyp,
      frage: fg.frage,
      loesung: fg.loesung,
    })),
    umstellproben: item.umstellVarianten,
  }))

  return {
    id: 1,
    title: 'Satzglieder bestimmen (Subjekt, Prädikat, Objekte & Adverbiale)',
    type: 'satzglieder_4_komplett',
    instruction:
      'Untersuche die Sätze genau. Bestimme die Satzglieder (Subjekt, Prädikat, Dativobjekt, Akkusativobjekt, Orts- und Zeitangabe) mit den richtigen Fragen und führe die Umstellprobe durch.',
    items,
    solutionItems,
  }
}

// ==========================================
// 2. GENERATOR: WÖRTLICHE REDE & REDEBEGLEITSATZ
// ==========================================

export function generateWoertlicheRede4Task(count = 3, _topic?: string): GeneratedTask {
  const safeCount = clamp(count, 1, 6)
  const pool = shuffleArray(WOERTLICHE_REDE_4_LISTE)
  const selected: WoertlicheRedeEntry[] = pool.slice(0, safeCount)

  const items: WoertlicheRedeItemData[] = selected.map((entry, idx) => ({
    id: `wr4-task-${idx + 1}`,
    stellung: entry.stellung,
    satzart: entry.satzart,
    sprecher: entry.sprecher,
    redeverb: entry.redeverb,
    ungeuebterSatz: entry.ohneZeichen,
    loesung: entry.ganzerSatz,
    begruendung: entry.erklaerungRegel,
    anweisung: `Setze alle fehlenden Satzzeichen und Redezeichen (Doppelpunkt, Anführungszeichen, Komma, Punkt/Fragezeichen/Ausrufezeichen) normgerecht ein. Bestimme die Stellung des Begleitsatzes (${entry.stellung}).`,
  }))

  const solutionItems = items.map((item) => ({
    id: item.id,
    stellung: item.stellung,
    richtigGesetzt: item.loesung,
    regel: item.begruendung,
  }))

  return {
    id: 2,
    title: 'Wörtliche Rede & Redebegleitsatz (vor-, nachgestellt, eingeschoben)',
    type: 'woertliche_rede_4',
    instruction:
      'Setze alle Satzzeichen und Redezeichen (unten „ und oben “) regelgerecht. Achte genau darauf, ob der Begleitsatz vorangestellt, nachgestellt oder mitten in die Rede eingeschoben ist.',
    items,
    solutionItems,
  }
}

// ==========================================
// 3. GENERATOR: DAS ODER DASS
// ==========================================

export function generateDasOderDassTask(count = 4, _topic?: string): GeneratedTask {
  const safeCount = strategyCount(count, 4)
  const pool = shuffleArray(DAS_ODER_DASS_LISTE)
  const selected: DasOderDassEntry[] = pool.slice(0, safeCount)

  const items: DasOderDassItemData[] = selected.map((entry, idx) => ({
    id: `dod-task-${idx + 1}`,
    satzMitLuecke: entry.satzMitLuecke,
    loesung: entry.loesung,
    ganzerSatz: entry.ganzerSatz,
    wortart: entry.wortart,
    ersatzprobe: entry.ersatzprobe,
    istErsatzprobeMoeglich: entry.istErsatzprobeMoeglich,
    anweisung:
      'Setze das oder dass ein, am Satzanfang groß. Begründe sinngemäß mit einer passenden Ersatzprobe (dieses/jenes beim Artikel, welches beim Relativpronomen) oder erkläre, warum bei der Konjunktion keine solche Ersetzung möglich ist.',
  }))

  const solutionItems = items.map((item) => ({
    id: item.id,
    loesung: item.loesung,
    ganzerSatz: item.ganzerSatz,
    wortart: item.wortart,
    begruendung: item.ersatzprobe,
  }))

  return {
    id: 3,
    title: 'Rechtschreibung: das oder dass (Ersatzprobe)',
    type: 'das_oder_dass',
    instruction:
      'Setze das oder dass ein, am Satzanfang groß. Ersetze zur Probe das durch dieses/jenes oder welches, ohne den Sinn und den Satzbau zu verändern. Ist dies nicht möglich, steht hier die Konjunktion dass. Begründe sinngemäß; die Musterformulierung ist nicht vorgeschrieben.',
    items,
    solutionItems,
  }
}

// ==========================================
// 4. GENERATOR: S-LAUTE (S, SS, ß)
// ==========================================

export function generateSLaute4Task(count = 4, _topic?: string): GeneratedTask {
  const safeCount = strategyCount(count, 4)
  const pool = shuffleArray(S_LAUTE_4_LISTE)
  const selected: SLauteEntry[] = pool.slice(0, safeCount)

  const items: SLauteItemData[] = selected.map((entry, idx) => ({
    id: `sl4-task-${idx + 1}`,
    wortMitLuecke: entry.wortMitLuecke,
    optionen: ['s', 'ss', 'ß'],
    loesung: entry.loesung,
    ganzesWort: entry.ganzesWort,
    satzMitLuecke: entry.ganzesWort === 'zerreißen'
      ? 'Du sollst das Blatt Papier nicht zerrei____en.' : entry.satzMitLuecke,
    ganzerSatz: entry.ganzesWort === 'zerreißen'
      ? 'Du sollst das Blatt Papier nicht zerreißen.' : entry.beispielsatz,
    vokallaenge: entry.vokallaenge,
    begruendung: entry.loesung === 'ß'
      ? `In ${entry.ganzesWort} ist der s-Laut stimmlos. Nach ${entry.vokallaenge === 'diphthong' ? 'dem Zwielaut' : 'dem langen betonten Selbstlaut'} steht hier ß; im Wortstamm folgt kein weiterer Mitlaut.`
      : entry.loesung === 'ss'
        ? `In ${entry.ganzesWort} folgt der stimmlose s-Laut auf einen kurzen betonten Selbstlaut. Deshalb schreibt man hier ss.`
        : entry.begruendung,
    ...(entry.verlaengerungsprobe ? { verlaengerungsprobe: entry.verlaengerungsprobe } : {}),
    anweisung:
      'Entscheide, ob "s", "ss" oder "ß" eingesetzt werden muss. Achte auf die Vokallänge (kurz oder lang/Zwielaut) oder nutze die Verlängerungsprobe.',
  }))

  const solutionItems = items.map((item) => ({
    id: item.id,
    wort: item.ganzesWort,
    loesung: item.loesung,
    satz: item.ganzerSatz,
    begruendung: item.begruendung,
    verlaengerung: item.verlaengerungsprobe || '',
  }))

  return {
    id: 4,
    title: 's-Laute unterscheiden (s, ss oder ß)',
    type: 's_laute_4',
    instruction:
      'Prüfe zuerst verwandte Wörter: Ein dort stimmhafter s-Laut wird mit s geschrieben (Glas – Gläser). Für den stimmlosen s-Laut dieser Wörter gilt: nach kurzem betontem Selbstlaut ss, nach langem Selbstlaut oder Zwielaut ß. Die Vokallänge allein genügt nicht (verreisen – zerreißen).',
    items,
    solutionItems,
  }
}

// ==========================================
// 5. GENERATOR: ALLE 4 ZEITSTUFEN (FUTUR I)
// ==========================================

export function generateFuturZeitstufen4Task(count = 3, _topic?: string): GeneratedTask {
  const safeCount = strategyCount(count, 3)
  const pool = shuffleArray(FUTUR_ZEITSTUFEN_4_LISTE)
  const selected: FuturZeitstufenEntry[] = pool.slice(0, safeCount)

  const items: FuturZeitstufenItemData[] = selected.map((entry, idx) => {
    // 2 Spalten als Lücken vorgeben für didaktisches Training
    const lueckenPool: ZeitstufeSpalte[] = ['praesens', 'praeteritum', 'perfekt', 'futur1']
    const shuffledLuecken = shuffleArray(lueckenPool)
    const lueckenSpalten: ZeitstufeSpalte[] = [shuffledLuecken[0], shuffledLuecken[1]]

    return {
      id: `fz4-task-${idx + 1}`,
      verb: entry.infinitiv,
      person: entry.person === 'sie' ? 'sie (Einzahl)' : entry.person,
      praesens: entry.praesens,
      praeteritum: entry.praeteritum,
      perfekt: entry.perfekt,
      futur1: entry.futur1,
      hilfsverb: entry.hilfsverb,
      beispielsatz: {
        praesens: entry.beispielsatzPraesens,
        praeteritum: entry.beispielsatzPraeteritum,
        perfekt: entry.beispielsatzPerfekt,
        futur1: entry.beispielsatzFutur1,
      },
      lueckenSpalten,
      anweisung: `Ergänze die zwei leeren Zeitformfelder zu "${entry.infinitiv}" (${entry.person === 'sie' ? 'sie, Einzahl' : entry.person}). Verwende die Personalpronomen der vorgegebenen Formen und behalte Person und Zahl bei. Präsens, Präteritum, Perfekt und Futur I sind Verbformen, nicht allein an Zeitwörtern wie morgen erkennbar.`,
    }
  })

  const solutionItems = items.map((item) => ({
    id: item.id,
    verb: item.verb,
    person: item.person,
    formen: {
      praesens: item.praesens,
      praeteritum: item.praeteritum,
      perfekt: item.perfekt,
      futur1: item.futur1,
    },
    beispielSaetze: item.beispielsatz,
  }))

  return {
    id: 5,
    title: 'Vier Zeitformen üben (Präsens, Präteritum, Perfekt, Futur I)',
    type: 'futur_zeitstufen_4',
    instruction:
      'Ergänze die zwei leeren Felder jeder Zeile. Behalte Person und Zahl der vorgegebenen Formen bei. Achte auf Hilfsverb und Partizip im Perfekt sowie werden + Infinitiv im Futur I. Weitere standardsprachlich richtige Formen derselben Person, Zahl und Zeitform sind zulässig; die Lösungen sind Muster.',
    items,
    solutionItems,
  }
}

// ==========================================
// 6. GENERATOR: ADJEKTIVE STEIGERN
// ==========================================

export function generateAdjektiveSteigern4Task(count = 4, _topic?: string): GeneratedTask {
  const safeCount = clamp(count, 1, 6)
  const pool = shuffleArray(ADJEKTIVE_STEIGERN_4_LISTE)
  const selected: AdjektiveSteigernEntry[] = pool.slice(0, safeCount)

  const items: AdjektiveSteigernItemData[] = selected.map((entry, idx) => {
    // Vorgegebene Stufe variieren (meist Positiv, ab und zu Komparativ oder Superlativ)
    const stufen: ('positiv' | 'komparativ' | 'superlativ')[] = ['positiv', 'komparativ', 'superlativ']
    const vorgegebeneStufe = stufen[idx % 3]

    return {
      id: `as4-task-${idx + 1}`,
      positiv: entry.positiv,
      komparativ: entry.komparativ,
      superlativ: entry.superlativ,
      vorgegebeneStufe,
      typ: entry.typ,
      beispielsatz: entry.beispielsatz,
      anweisung: 'Ergänze die fehlenden Steigerungsstufen des Adjektivs (Positiv, Komparativ, Superlativ).',
    }
  })

  const solutionItems = items.map((item) => ({
    id: item.id,
    grundstufe_positiv: item.positiv,
    hoeherstufe_komparativ: item.komparativ,
    hoechststufe_superlativ: item.superlativ,
    beispiel: item.beispielsatz,
  }))

  return {
    id: 6,
    title: 'Adjektive steigern (Positiv, Komparativ, Superlativ)',
    type: 'adjektive_steigern_4',
    instruction:
      'Steigere die Adjektive in allen drei Stufen: Grundstufe (Positiv), Höherstufe (Komparativ mit -er) und Höchststufe (Superlativ mit am ...-sten). Achte auf unregelmäßige Formen und Umlaute.',
    items,
    solutionItems,
  }
}

// ==========================================
// 7. GENERATOR: PRONOMEN & PRÄPOSITIONEN
// ==========================================

export function generatePronomenPraepositionen4Task(count = 4, _topic?: string): GeneratedTask {
  const safeCount = clamp(count, 1, 6)
  const pool = shuffleArray(PRONOMEN_PRAEPOSITIONEN_4_LISTE)
  const selected: PronomenPraepositionenEntry[] = pool.slice(0, safeCount)

  const items: PronomenPraepositionenItemData[] = selected.map((entry, idx) => ({
    id: `pp4-task-${idx + 1}`,
    satzMitLuecke: entry.satzMitLuecke,
    ganzerSatz: entry.ganzerSatz,
    loesung: entry.loesung,
    optionen: entry.optionen,
    kategorie: entry.kategorie,
    fall: entry.fall,
    erklaerung: entry.erklaerung,
    anweisung:
      'Wähle das passende Pronomen oder die richtige Präposition aus und setze es in die Lücke ein. Bestimme den passenden Fall (Dativ oder Akkusativ).',
  }))

  const solutionItems = items.map((item) => ({
    id: item.id,
    loesung: item.loesung,
    satz: item.ganzerSatz,
    fall: item.fall,
    erklaerung: item.erklaerung,
  }))

  return {
    id: 7,
    title: 'Pronomen & Präpositionen (Fälle und Begleiter)',
    type: 'pronomen_praepositionen_4',
    instruction:
      'Wähle das richtige Pronomen oder die richtige Präposition aus den Klammern. Achte auf den geforderten grammatischen Fall (3. Fall / Dativ oder 4. Fall / Akkusativ).',
    items,
    solutionItems,
  }
}

// ==========================================
// 8. GENERATOR: LESETEXT MIT VERSTÄNDNISFRAGEN
// ==========================================

export function generateLesetext4KlasseTask(count = 1, topic?: string): GeneratedTask {
  const safeCount = clamp(count, 1, 6)
  const pool = shuffleArray(LESETEXTE_LISTE_KLASSE_4)

  // Wenn ein bestimmtes Sachthema gewünscht ist, priorisieren
  let matchingPool = pool
  if (topic) {
    const normTopic = topic.toLowerCase()
    const matched = pool.filter(
      (lt) => lt.thema.toLowerCase().includes(normTopic) || lt.titel.toLowerCase().includes(normTopic)
    )
    if (matched.length > 0) {
      const rest = pool.filter((lt) => !matched.includes(lt))
      matchingPool = [...matched, ...rest]
    }
  }

  const selected: Lesetext4Entry[] = matchingPool.slice(0, safeCount)

  const items: Lesetext4ItemData[] = selected.map((entry, idx) => ({
    id: `lt4-task-${idx + 1}`,
    titel: entry.titel,
    thema: entry.thema,
    text: entry.text,
    saetze: entry.saetze,
    fragen: entry.fragen.map((f) => ({
      id: f.id,
      frage: f.frage,
      optionen: f.optionen,
      richtigeOptionIndex: f.richtigeOptionIndex,
      loesung: f.loesung,
      ...(f.zeilenHinweis ? { zeilenHinweis: f.zeilenHinweis } : {}),
    })),
    anweisung:
      'Lies den anspruchsvollen Sachtext aufmerksam und sinnentnehmend durch. Beantworte anschließend die drei Verständnisfragen präzise.',
  }))

  const solutionItems = items.map((item) => ({
    id: item.id,
    titel: item.titel,
    fragenLoesungen: item.fragen.map((f) => ({
      frage: f.frage,
      richtigeAntwort: f.optionen[f.richtigeOptionIndex],
      musterErklaerung: f.loesung,
      hinweis: f.zeilenHinweis || '',
    })),
  }))

  return {
    id: 8,
    title: 'Sachtext & Leseverständnis (4. Klasse)',
    type: 'lesetext_4klasse',
    instruction:
      'Lies den Text gründlich. Beantworte danach die Fragen zum Textinhalt und wähle die jeweils zutreffende Antwort aus.',
    items,
    solutionItems,
  }
}

// ==========================================
// ROUTER & NORMALISIERUNG
// ==========================================

export function normalizeDeutsch4TaskType(rawType: string): string {
  const norm = (rawType || '').toLowerCase().trim().replace(/[-\s]/g, '_')

  if (
    norm.includes('satzglieder_4') ||
    norm.includes('satzglieder') ||
    norm.includes('subjekt_praedikat_objekt') ||
    norm.includes('dativobjekt') ||
    norm.includes('akkusativobjekt') ||
    norm.includes('adverbial')
  ) {
    return 'satzglieder_4_komplett'
  }
  if (
    norm.includes('woertliche_rede') ||
    norm.includes('wörtliche_rede') ||
    norm.includes('redebegleitsatz') ||
    norm.includes('begleitsatz') ||
    norm.includes('rede')
  ) {
    return 'woertliche_rede_4'
  }
  if (norm.includes('das_oder_dass') || norm.includes('das_dass') || norm.includes('ersatzprobe')) {
    return 'das_oder_dass'
  }
  if (norm.includes('s_laute') || norm.includes('s_laut') || norm.includes('ss_ß') || norm.includes('s_ss_ß')) {
    return 's_laute_4'
  }
  if (
    norm.includes('futur') ||
    norm.includes('zeitstufen') ||
    norm.includes('zeitstufe') ||
    norm.includes('zukunft')
  ) {
    return 'futur_zeitstufen_4'
  }
  if (
    norm.includes('adjektive_steigern') ||
    norm.includes('steigern') ||
    norm.includes('komparativ') ||
    norm.includes('superlativ')
  ) {
    return 'adjektive_steigern_4'
  }
  if (
    norm.includes('pronomen') ||
    norm.includes('praepositionen') ||
    norm.includes('präpositionen') ||
    norm.includes('fall_bestimmen')
  ) {
    return 'pronomen_praepositionen_4'
  }
  if (
    norm.includes('lesetext_4') ||
    norm.includes('lesetext') ||
    norm.includes('sachtext') ||
    norm.includes('leseverstaendnis')
  ) {
    return 'lesetext_4klasse'
  }
  if (norm.includes('literatur_maerchen') || norm.includes('maerchen') || norm.includes('märchen')) {
    return 'literatur_maerchen_4'
  }
  if (norm.includes('aufsatz_brief') || norm.includes('brief') || norm.includes('bildergeschichte')) {
    return 'aufsatz_brief_4'
  }
  if (norm.includes('woerterbuch_profi') || norm.includes('wörterbuch') || norm.includes('woerterbuch') || norm.includes('grundform')) {
    return 'woerterbuch_profi_4'
  }

  return rawType
}

export function generateSingleDeutsch4Task(type: string, count: number, thema?: string): GeneratedTask {
  const normalized = normalizeDeutsch4TaskType(type)

  switch (normalized) {
    case 'rechtschreibstrategien_4':
      return generateRechtschreibstrategien4Task(count, thema)
    case 'satzglieder_4_komplett':
      return generateSatzglieder4Task(count, thema)
    case 'woertliche_rede_4':
      return generateWoertlicheRede4Task(count, thema)
    case 'das_oder_dass':
      return generateDasOderDassTask(count, thema)
    case 's_laute_4':
      return generateSLaute4Task(count, thema)
    case 'futur_zeitstufen_4':
      return generateFuturZeitstufen4Task(count, thema)
    case 'adjektive_steigern_4':
      return generateAdjektiveSteigern4Task(count, thema)
    case 'pronomen_praepositionen_4':
      return generatePronomenPraepositionen4Task(count, thema)
    case 'lesetext_4klasse':
      return generateLesetext4KlasseTask(count, thema)
    case 'aufsatz_brief_4':
      return generateDeutschAusbauTask('aufsatz_brief_4', count)
    case 'woerterbuch_profi_4':
      return generateDeutschAusbauTask('woerterbuch_profi_4', count)
    case 'literatur_maerchen_4':
      return generateDeutschAusbauTask('literatur_maerchen_4', count)
    default:
      return generateSatzglieder4Task(count, thema)
  }
}

// ==========================================
// HAUPTGENERATOR: ARBEITSBLATT KLASSE 4
// ==========================================

export interface GenerateDeutsch4ArbeitsblattOptions {
  thema: string
  selectedTaskTypes?: string[]
  taskCounts?: Record<string, number>
  cardLevels?: Record<string, string>
}

/**
 * Erstellt ein vollständiges, deterministisches Arbeitsblatt für Deutsch 4. Klasse
 * basierend auf dem gewählten LehrplanPLUS-Thema und den selektierten Aufgabentypen.
 */
export function generateDeutsch4Arbeitsblatt(
  options: GenerateDeutsch4ArbeitsblattOptions
): GeneratedWorksheet {
  const { thema, selectedTaskTypes, taskCounts = {}, cardLevels } = options

  // Thema im LehrplanPLUS Bayern (Klasse 4) nachschlagen
  const themaObj = findDeutschThema(thema, 4)

  // Aufgabentypen ermitteln
  let typesToGenerate: string[] = []
  if (selectedTaskTypes && selectedTaskTypes.length > 0) {
    typesToGenerate = [...selectedTaskTypes]
  } else if (themaObj && themaObj.defaultSelectedTypes.length > 0) {
    typesToGenerate = [...themaObj.defaultSelectedTypes]
  } else {
    typesToGenerate = ['satzglieder_4_komplett', 'woertliche_rede_4']
  }

  // Tasks generieren
  const tasks: GeneratedTask[] = []
  let taskIdCounter = 1

  for (const rawType of typesToGenerate) {
    const type = normalizeDeutsch4TaskType(rawType)
    // Sinnvolle Standardanzahlen je nach Typ
    const defaultCount = type === 'lesetext_4klasse' ? 1 : type === 'satzglieder_4_komplett' ? 2 : 3
    const isStrategyTask = ['rechtschreibstrategien_4', 'das_oder_dass', 's_laute_4', 'futur_zeitstufen_4'].includes(type)
    const count = isStrategyTask
      ? (taskCounts[rawType] ?? taskCounts[type] ?? defaultCount)
      : (taskCounts[rawType] || taskCounts[type] || defaultCount)

    const niveau = resolveCardNiveau(cardLevels, rawType, type, DEUTSCH_KEY_TO_LABEL_MAP)
    const generatedTask = type === 'lesetext_4klasse'
      ? generateSingleDeutsch4Task(type, count, thema)
      : selectDeutschTaskForNiveau(c => generateSingleDeutsch4Task(type, c, thema), count, niveau)
    if (generatedTask) {
      generatedTask.id = taskIdCounter++
      tasks.push(generatedTask)
    }
  }

  const displayTitle = themaObj
    ? `Deutsch 4. Klasse: ${themaObj.label}`
    : 'Deutsch 4. Klasse: Arbeitsblatt'

  return {
    titel: displayTitle,
    tasks,
  }
}
