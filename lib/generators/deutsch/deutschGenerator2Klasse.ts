/**
 * DETERMINISTISCHER DEUTSCH-GENERATOR FÜR KLASSE 2 (LEHRPLANPLUS BAYERN)
 * 100 % deterministisch in reinem TypeScript – keine LLMs, keine Halluzinationen.
 *
 * 12 verbindliche Aufgabentypen:
 * 1. Silben & Silbenbögen [silben_k2]
 * 2. Laut-Buchstaben-Zuordnung [lautbuchstabe_k2]
 * 3. Wortbausteine & Wortfamilien [wortbausteine_k2]
 * 4. Nomen, Verben & Adjektive [nomen_verb_adjektiv_k2]
 * 5. Groß- und Kleinschreibung [gross_kleinschreibung_k2]
 * 6. Artikel (der, die, das) [artikel_k2]
 * 7. Satzarten & Satzzeichen [satzarten_k2]
 * 8. Satzzeichen setzen [satzzeichen_k2]
 * 9. Subjekt & Prädikat [subjekt_praedikat_k2]
 * 10. Zusammengesetzte Wörter (Komposita) [komposita_k2]
 * 11. Silbentrennung [silbentrennung_k2]
 * 12. Zeitformen: Präsens & Präteritum [zeitformen_k2]
 */

import { GeneratedTask, GeneratedWorksheet } from '@/types/tools'
import { findDeutschThema, DEUTSCH_KEY_TO_LABEL_MAP } from '@/lib/curriculum/deutsch/deutsch'
import { generateDeutschAusbauTask } from './deutschAusbauGenerator'
import { resolveCardNiveau, selectDeutschTaskForNiveau } from '@/lib/deutschDifferentiation'
import {
  DEUTSCH_WORTLISTE_KLASSE_2,
  WORTBAUSTEINE_KLASSE_2,
  KOMPOSITA_KLASSE_2,
  SATZARTEN_KLASSE_2,
  SUBJEKT_PRAEDIKAT_KLASSE_2,
  GROSS_KLEIN_KLASSE_2,
  DeutschWort2,
} from './deutschWortliste2Klasse'

// ==========================================
// ITEM-DATENTYPEN FÜR UI-KOMPONENTEN
// ==========================================

export interface Silben2ItemData {
  id: string
  wort: string
  silben: string[]
  loesungAnzahl: number
}

export interface Lautbuchstabe2ItemData {
  id: string
  wort: string
  laut: string
  position: 'Anfang' | 'Mitte' | 'Ende'
}

export interface Wortbausteine2ItemData {
  id: string
  stamm: string
  vorsilbe?: string
  nachsilbe?: string
  ergebnis: string
}

export interface NomenVerbAdjektiv2ItemData {
  id: string
  wort: string
  wortart: 'Nomen' | 'Verb' | 'Adjektiv'
  kontext?: string
}

export interface GrossKleinschreibung2ItemData {
  id: string
  satz: string
  fehlerSatz: string
  fehlerWort: string
}

export interface Artikel2ItemData {
  id: string
  wort: string
  artikel: 'der' | 'die' | 'das'
}

export interface Satzarten2ItemData {
  id: string
  satz: string
  satzart: 'Aussagesatz' | 'Fragesatz' | 'Ausrufesatz'
  zeichen: '.' | '?' | '!'
}

export interface Satzzeichen2ItemData {
  id: string
  satz: string
  fehlendesZeichen: '.' | '?' | '!'
  satzart: string
}

export interface SubjektPraedikat2ItemData {
  id: string
  satz: string
  subjekt: string
  praedikat: string
}

export interface Komposita2ItemData {
  id: string
  teil1: string
  teil2: string
  kompositum: string
  artikel: 'der' | 'die' | 'das'
}

export interface Silbentrennung2ItemData {
  id: string
  wort: string
  getrennt: string
  silbenAnzahl: number
}

export interface Zeitformen2ItemData {
  id: string
  verb: string
  praesens: string
  praeteritum: string
  beispielSatz: string
}

// ==========================================
// HILFSFUNKTIONEN
// ==========================================

function shuffleArray<T>(arr: T[]): T[] {
  const copy = [...arr]
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    const temp = copy[i]
    copy[i] = copy[j]
    copy[j] = temp
  }
  return copy
}

function clampCount(count: number, min = 1, max = 6): number {
  if (isNaN(count) || count < min) return min
  if (count > max) return max
  return Math.floor(count)
}

// ==========================================
// 12 AUFGABENTYPEN-GENERATOREN
// ==========================================

export function generateSilben2Task(count = 3, topic?: string): GeneratedTask {
  const safeCount = clampCount(count, 1, 6)
  const pool = shuffleArray(DEUTSCH_WORTLISTE_KLASSE_2.filter((w) => w.silben.length >= 2))
  const selected = pool.slice(0, safeCount)

  const items: Silben2ItemData[] = selected.map((w, idx) => ({
    id: `silben2-${idx + 1}`,
    wort: w.wort,
    silben: w.silben,
    loesungAnzahl: w.silben.length,
  }))

  return {
    id: 1,
    type: 'silben_k2',
    title: 'Silben schwingen & zählen',
    instruction: 'Sprich die Wörter deutlich in Silben. Schreibe auf, wie viele Silben das Wort hat:',
    items,
  }
}

export function generateLautbuchstabe2Task(count = 3, topic?: string): GeneratedTask {
  const safeCount = clampCount(count, 1, 6)
  const pool = shuffleArray(DEUTSCH_WORTLISTE_KLASSE_2.filter((w) => w.silben.length >= 1))
  const selected = pool.slice(0, safeCount)

  // Reviewed audible endings, not final letters. Keep sch/ch together, use /t/
  // for Hund/Mond, and never interpret the silent h in froh as a sound.
  // Other words use their initial sound; no word is removed from the pool.
  const auslaute: Record<string, string> = {
    Heft: 'T', Baum: 'M', Hund: 'T', Fisch: 'Sch', Buch: 'Ch',
    Tisch: 'Sch', Stuhl: 'L', Haus: 'S', Bett: 'T', Brot: 'T', Milch: 'Ch',
    Mond: 'T', Stern: 'N', groß: 'S', klein: 'N', alt: 'T', neu: 'Eu',
    warm: 'M', kalt: 'T', hell: 'L', schnell: 'L', langsam: 'M', laut: 'T', froh: 'O',
  }

  const items: Lautbuchstabe2ItemData[] = selected.map((w, idx) => {
    const posChoice = idx % 2 === 1 && auslaute[w.wort] ? 'Ende' : 'Anfang'
    // St/Sp begin with /sch/; Fr/Tr/Gr/Kl are multiple sounds. Vogel
    // starts with /f/, unlike its written initial. Sch itself is one sound.
    const anlaut = /^(st|sp|sch)/i.test(w.wort) ? 'Sch'
      : w.wort === 'Vogel' ? 'F' : w.wort[0].toLocaleUpperCase('de-DE')
    const laut = posChoice === 'Ende' ? auslaute[w.wort] : anlaut
    return {
      id: `laut2-${idx + 1}`,
      wort: w.wort,
      laut,
      position: posChoice,
    }
  })

  return {
    id: 1,
    type: 'lautbuchstabe_k2',
    title: 'Laute hören & orten',
    instruction: 'Sprich das Wort natürlich. Wo hörst du den gesuchten Laut? Kreuze genau einmal an: Am Anfang [A], in der Mitte [M] oder am Ende [E]. Sprich die Lautzeichen als Laute, nicht als Buchstabennamen; sch und ch bezeichnen jeweils einen Laut.',
    items,
    solutionItems: items.map(({ id, wort, laut, position }) => ({ id, wort, laut, position })),
  }
}

export function generateWortbausteine2Task(count = 3, topic?: string): GeneratedTask {
  const safeCount = clampCount(Number.isFinite(count) ? count : 3, 1, 6)
  const pool = shuffleArray(WORTBAUSTEINE_KLASSE_2)
  const selected = pool.slice(0, safeCount)

  const items: Wortbausteine2ItemData[] = selected.map((b, idx) => ({
    id: `wb2-${idx + 1}`,
    stamm: b.stamm,
    vorsilbe: b.vorsilbe || '',
    nachsilbe: b.nachsilbe || '',
    ergebnis: b.ergebnis,
  }))

  const solutionItems = items.map((it) => ({
    id: it.id,
    ergebnis: it.ergebnis,
  }))

  return {
    id: 1,
    type: 'wortbausteine_k2',
    title: 'Wortbausteine zusammensetzen',
    instruction: 'Füge die Bausteine (Vorsilbe, Wortstamm, Nachsilbe) zu einem neuen Wort zusammen:',
    items,
    solutionItems,
  }
}

// Reviewed sentence contexts; preserve the exact target form, including noun case.
const WORTARTEN_KONTEXTE: Record<string, string> = {
  Heft: 'Das Heft liegt auf dem Tisch.',
  Stift: 'Mein Stift ist blau.',
  Tasche: 'Die Tasche ist voll.',
  Schule: 'Unsere Schule hat einen Garten.',
  Fenster: 'Das Fenster ist offen.',
  Blume: 'Die Blume wächst im Garten.',
  Baum: 'Der Baum hat viele Blätter.',
  Garten: 'Im Garten blühen Blumen.',
  Katze: 'Die Katze liegt auf dem Sofa.',
  Hund: 'Der Hund spielt mit dem Ball.',
  Vogel: 'Ein Vogel sitzt auf dem Ast.',
  Fisch: 'Der Fisch schwimmt im Teich.',
  Buch: 'Das Buch liegt im Regal.',
  Tisch: 'Auf dem Tisch steht eine Schale.',
  Stuhl: 'Der Stuhl steht am Tisch.',
  Lampe: 'Die Lampe leuchtet am Abend.',
  Haus: 'Unser Haus hat eine rote Tür.',
  Tür: 'Die Tür ist geschlossen.',
  Bett: 'Mein Bett steht am Fenster.',
  Küche: 'In der Küche duftet es nach Brot.',
  Apfel: 'Der Apfel ist reif.',
  Birne: 'Die Birne liegt in der Schale.',
  Banane: 'Die Banane ist gelb.',
  Brot: 'Das Brot ist frisch.',
  Milch: 'Die Milch steht im Kühlschrank.',
  Wasser: 'Im Glas ist Wasser.',
  Sonne: 'Die Sonne scheint am Himmel.',
  Mond: 'Der Mond leuchtet in der Nacht.',
  Stern: 'Ein Stern funkelt am Himmel.',
  Wolke: 'Eine Wolke zieht über das Haus.',
  spielen: 'Wir spielen mit dem Ball.',
  malen: 'Wir malen ein Bild.',
  lesen: 'Wir lesen ein Buch.',
  schreiben: 'Wir schreiben einen Brief.',
  laufen: 'Wir laufen zum Spielplatz.',
  springen: 'Wir springen über eine Pfütze.',
  essen: 'Wir essen eine Suppe.',
  trinken: 'Wir trinken Wasser.',
  schlafen: 'Wir schlafen in unseren Betten.',
  sehen: 'Wir sehen einen Vogel.',
  hören: 'Wir hören leise Musik.',
  helfen: 'Wir helfen beim Aufräumen.',
  kaufen: 'Wir kaufen frisches Brot.',
  fahren: 'Wir fahren mit dem Bus.',
  bauen: 'Wir bauen eine Burg.',
  schön: 'Die Blume ist schön.',
  groß: 'Unser Garten ist groß.',
  klein: 'Die Maus ist klein.',
  alt: 'Dieses Buch ist alt.',
  neu: 'Mein Fahrrad ist neu.',
  warm: 'Die Suppe ist warm.',
  kalt: 'Das Wasser ist kalt.',
  hell: 'Das Zimmer ist hell.',
  dunkel: 'In der Höhle ist es dunkel.',
  schnell: 'Der Hase ist schnell.',
  langsam: 'Die Schnecke ist langsam.',
  laut: 'Der Donner ist laut.',
  leise: 'Die Musik ist leise.',
  froh: 'Nach dem Wiedersehen bin ich froh.',
  traurig: 'Ohne ihren Freund ist die Figur im Buch traurig.',
}

export function generateNomenVerbAdjektiv2Task(count = 3, topic?: string): GeneratedTask {
  const safeCount = clampCount(Number.isFinite(count) ? count : 3, 1, 6)
  const pool = shuffleArray(DEUTSCH_WORTLISTE_KLASSE_2)
  const selected = pool.slice(0, safeCount)

  const items: NomenVerbAdjektiv2ItemData[] = selected.map((w, idx) => ({
    id: `nva2-${idx + 1}`,
    wort: w.wort,
    wortart: w.wortart,
    kontext: WORTARTEN_KONTEXTE[w.wort],
  }))

  const solutionItems = items.map((it) => ({ ...it }))

  return {
    id: 1,
    type: 'nomen_verb_adjektiv_k2',
    title: 'Wortarten bestimmen',
    instruction: 'Lies jeden Satz. Bestimme die Wortart des einzeln gezeigten Wortes im Satz. Kreuze jeweils Nomen, Verb oder Adjektiv an.',
    items,
    solutionItems,
  }
}

export function generateGrossKleinschreibung2Task(count = 2, topic?: string): GeneratedTask {
  const safeCount = clampCount(Number.isFinite(count) ? count : 2, 1, 6)
  const pool = shuffleArray(GROSS_KLEIN_KLASSE_2)
  const selected = pool.slice(0, safeCount)

  const items: GrossKleinschreibung2ItemData[] = selected.map((s, idx) => ({
    id: `gk2-${idx + 1}`,
    satz: s.satz,
    fehlerSatz: s.fehlerSatz,
    fehlerWort: s.fehlerWort,
  }))

  const solutionItems = items.map((it) => ({
    id: it.id,
    korrigierterSatz: it.satz,
    fehlerWort: it.fehlerWort,
  }))

  return {
    id: 1,
    type: 'gross_kleinschreibung_k2',
    title: 'Groß- und Kleinschreibung',
    instruction: 'Schreibe jeden Satz richtig in das Antwortfeld. Achte auf große Satzanfänge, Namen und Nomen:',
    items,
    solutionItems,
  }
}

export function generateArtikel2Task(count = 3, topic?: string): GeneratedTask {
  const safeCount = clampCount(count, 1, 6)
  const pool = shuffleArray(DEUTSCH_WORTLISTE_KLASSE_2.filter((w) => w.wortart === 'Nomen'))
  const selected = pool.slice(0, safeCount)

  const items: Artikel2ItemData[] = selected.map((w, idx) => ({
    id: `art2-${idx + 1}`,
    wort: w.wort,
    artikel: w.artikel,
  }))

  return {
    id: 1,
    type: 'artikel_k2',
    title: 'Artikel zuordnen (der, die, das)',
    instruction: 'Welcher Begleiter gehört zum Nomen? Kreuze an und schreibe Begleiter und Nomen auf:',
    items,
  }
}

export function generateSatzarten2Task(count = 3, topic?: string): GeneratedTask {
  const safeCount = clampCount(count, 1, 6)
  const pool = shuffleArray(SATZARTEN_KLASSE_2)
  const selected = pool.slice(0, safeCount)

  const items: Satzarten2ItemData[] = selected.map((s, idx) => ({
    id: `sa2-${idx + 1}`,
    satz: s.satz,
    satzart: s.satzart,
    zeichen: s.zeichen,
  }))

  return {
    id: 1,
    type: 'satzarten_k2',
    title: 'Satzarten erkennen',
    instruction: 'Lies den Satz genau. Um welche Satzart handelt es sich? Kreuze an:',
    items,
  }
}

export function generateSatzzeichen2Task(count = 3, topic?: string): GeneratedTask {
  const safeCount = clampCount(count, 1, 6)
  const pool = shuffleArray(SATZARTEN_KLASSE_2)
  const selected = pool.slice(0, safeCount)

  const items: Satzzeichen2ItemData[] = selected.map((s, idx) => ({
    id: `sz2-${idx + 1}`,
    satz: s.satz,
    fehlendesZeichen: s.zeichen,
    satzart: s.satzart,
  }))

  return {
    id: 1,
    type: 'satzzeichen_k2',
    title: 'Satzzeichen setzen (. ? !)',
    instruction: 'Welches Satzzeichen fehlt am Ende? Wähle das passende Satzzeichen aus:',
    items,
  }
}

export function generateSubjektPraedikat2Task(count = 2, topic?: string): GeneratedTask {
  const safeCount = clampCount(count, 1, 6)
  const pool = shuffleArray(SUBJEKT_PRAEDIKAT_KLASSE_2)
  const selected = pool.slice(0, safeCount)

  const items: SubjektPraedikat2ItemData[] = selected.map((s, idx) => ({
    id: `sp2-${idx + 1}`,
    satz: s.satz,
    subjekt: s.subjekt,
    praedikat: s.praedikat,
  }))

  return {
    id: 1,
    type: 'subjekt_praedikat_k2',
    title: 'Subjekt & Prädikat',
    instruction: 'Frage nach Subjekt (Wer oder was?) und Prädikat (Was tut die Person?) und trage beides ein:',
    items,
  }
}

export function generateKomposita2Task(count = 3, topic?: string): GeneratedTask {
  const safeCount = clampCount(count, 1, 6)
  const pool = shuffleArray(KOMPOSITA_KLASSE_2)
  const selected = pool.slice(0, safeCount)

  const items: Komposita2ItemData[] = selected.map((k, idx) => ({
    id: `komp2-${idx + 1}`,
    teil1: k.teil1,
    teil2: k.teil2,
    kompositum: k.kompositum,
    artikel: k.artikel,
  }))

  return {
    id: 1,
    type: 'komposita_k2',
    title: 'Zusammengesetzte Nomen',
    instruction: 'Füge die beiden Wörter zu einem zusammengesetzten Nomen zusammen. Welchen Artikel hat das neue Wort?',
    items,
  }
}

export function generateSilbentrennung2Task(count = 3, topic?: string): GeneratedTask {
  const safeCount = clampCount(Number.isFinite(count) ? count : 3, 1, 6)
  const pool = shuffleArray(DEUTSCH_WORTLISTE_KLASSE_2.filter((w) => w.silben.length >= 2))
  const selected = pool.slice(0, safeCount)

  const items: Silbentrennung2ItemData[] = selected.map((w, idx) => ({
    id: `st2-${idx + 1}`,
    wort: w.wort,
    getrennt: w.silben.join('-'),
    silbenAnzahl: w.silben.length,
  }))

  const solutionItems = items.map((it) => ({
    id: it.id,
    wort: it.wort,
    getrennt: it.getrennt,
    silbenAnzahl: it.silbenAnzahl,
  }))

  return {
    id: 1,
    type: 'silbentrennung_k2',
    title: 'Wörter in Silben trennen',
    instruction: 'Markiere alle Trennstellen mit einem Trennstrich. Schreibe jedes Wort vollständig in das Antwortfeld:',
    items,
    solutionItems,
  }
}

export function generateZeitformen2Task(count = 3, topic?: string): GeneratedTask {
  const safeCount = clampCount(count, 1, 6)
  const pool = shuffleArray(DEUTSCH_WORTLISTE_KLASSE_2.filter((w) => w.wortart === 'Verb' && w.zeitformen))
  const selected = pool.slice(0, safeCount)

  const items: Zeitformen2ItemData[] = selected.map((v, idx) => ({
    id: `zf2-${idx + 1}`,
    verb: v.wort,
    praesens: v.zeitformen?.praesens || `${v.wort}t`,
    praeteritum: v.zeitformen?.praeteritum || `${v.wort}te`,
    beispielSatz: `Er ${v.zeitformen?.praesens || v.wort}. Gestern ${v.zeitformen?.praeteritum || v.wort} er.`,
  }))

  return {
    id: 1,
    type: 'zeitformen_k2',
    title: 'Zeitformen: Gegenwart (Präsens) & Vergangenheit (Präteritum)',
    instruction: 'Trage die Formen für Gegenwart (heute) und Vergangenheit (gestern) ein:',
    items,
  }
}

// ==========================================
// TASK NORMALISIERUNG & DISPATCH
// ==========================================

export function normalizeDeutsch2TaskType(rawType: string): string {
  const lower = (rawType || '').toLowerCase().trim().replace(/[-\s]/g, '_')

  if (lower.includes('silbenboegen') || lower.includes('silben_k2') || lower === 'silben') return 'silben_k2'
  if (lower.includes('lautbuchstabe') || lower.includes('anlaute')) return 'lautbuchstabe_k2'
  if (lower.includes('wortbaustein') || lower.includes('wortfamilie')) return 'wortbausteine_k2'
  if (lower.includes('nomen_verb') || lower.includes('wortart')) return 'nomen_verb_adjektiv_k2'
  if (lower.includes('gross_klein') || lower.includes('grossklein')) return 'gross_kleinschreibung_k2'
  if (lower.includes('artikel')) return 'artikel_k2'
  if (lower.includes('satzarten')) return 'satzarten_k2'
  if (lower.includes('satzzeichen')) return 'satzzeichen_k2'
  if (lower.includes('subjekt_praedikat') || lower.includes('subjekt')) return 'subjekt_praedikat_k2'
  if (lower.includes('komposita') || lower.includes('zusammengesetzt')) return 'komposita_k2'
  if (lower.includes('silbentrenn') || lower.includes('trennung')) return 'silbentrennung_k2'
  if (lower.includes('zeitform') || lower.includes('praesens') || lower.includes('praeteritum')) return 'zeitformen_k2'
  if (lower.includes('woerterbuch') || lower.includes('wörterbuch') || lower.includes('abc')) return 'woerterbuch_abc_k2'

  return 'silben_k2'
}

export function generateSingleDeutsch2Task(type: string, count: number, thema?: string): GeneratedTask {
  const normalized = normalizeDeutsch2TaskType(type)

  switch (normalized) {
    case 'silben_k2':
      return generateSilben2Task(count, thema)
    case 'lautbuchstabe_k2':
      return generateLautbuchstabe2Task(count, thema)
    case 'wortbausteine_k2':
      return generateWortbausteine2Task(count, thema)
    case 'nomen_verb_adjektiv_k2':
      return generateNomenVerbAdjektiv2Task(count, thema)
    case 'gross_kleinschreibung_k2':
      return generateGrossKleinschreibung2Task(count, thema)
    case 'artikel_k2':
      return generateArtikel2Task(count, thema)
    case 'satzarten_k2':
      return generateSatzarten2Task(count, thema)
    case 'satzzeichen_k2':
      return generateSatzzeichen2Task(count, thema)
    case 'subjekt_praedikat_k2':
      return generateSubjektPraedikat2Task(count, thema)
    case 'komposita_k2':
      return generateKomposita2Task(count, thema)
    case 'silbentrennung_k2':
      return generateSilbentrennung2Task(count, thema)
    case 'zeitformen_k2':
      return generateZeitformen2Task(count, thema)
    case 'woerterbuch_abc_k2':
      return generateDeutschAusbauTask('woerterbuch_abc_k2', count)
    default:
      return generateSilben2Task(count, thema)
  }
}

export function generateDeutsch2Arbeitsblatt({
  thema,
  selectedTaskTypes,
  taskCounts,
  cardLevels,
}: {
  thema: string
  selectedTaskTypes?: string[]
  taskCounts?: Record<string, number>
  cardLevels?: Record<string, string>
}): GeneratedWorksheet {
  const currentThema = findDeutschThema(thema, 2)
  const types =
    selectedTaskTypes && selectedTaskTypes.length > 0
      ? selectedTaskTypes
      : currentThema?.defaultSelectedTypes && currentThema.defaultSelectedTypes.length > 0
      ? currentThema.defaultSelectedTypes
      : ['silben_k2', 'nomen_verb_adjektiv_k2']

  const tasks: GeneratedTask[] = types.map((type, idx) => {
    const norm = normalizeDeutsch2TaskType(type)
    const specificCount = (taskCounts && taskCounts[type]) || (taskCounts && taskCounts[norm]) || 3
    const niveau = resolveCardNiveau(cardLevels, type, norm, DEUTSCH_KEY_TO_LABEL_MAP)
    const task = selectDeutschTaskForNiveau(
      c => generateSingleDeutsch2Task(norm, c, currentThema?.label || thema),
      specificCount,
      niveau
    ) || generateSingleDeutsch2Task(norm, specificCount, currentThema?.label || thema)
    return {
      ...task,
      id: idx + 1,
    }
  })

  return {
    titel: currentThema ? currentThema.label : `Deutsch 2. Klasse – ${thema}`,
    tasks,
  }
}
