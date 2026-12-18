/**
 * DETERMINISTISCHER DEUTSCH-GENERATOR FÜR KLASSE 1 (LEHRPLANPLUS BAYERN)
 * 100 % deterministisch in reinem TypeScript – keine LLMs, keine Halluzinationen.
 * 
 * Unterstützt 5 verbindliche Aufgabentypen:
 * 1. Silbenbögen zeichnen (silbenboegen)
 * 2. Anlaute erkennen (anlaute)
 * 3. Purzelwörter entwirren (purzelwoerter)
 * 4. Königsbuchstaben / Lückenwörter (lueckenwoerter)
 * 5. Einfache Lesespur & Satz-Bild-Zuordnung (lesespur_einfach)
 */

import { GeneratedTask, GeneratedWorksheet } from '@/types/tools'
import { findDeutschThema, DEUTSCH_KEY_TO_LABEL_MAP } from '@/lib/curriculum/deutsch/deutsch'
import { resolveCardNiveau, selectDeutschTaskForNiveau } from '@/lib/deutschDifferentiation'
import {
  DEUTSCH_WORTLISTE_KLASSE_1,
  DeutschWort,
  getWoerterNachSilben,
  hasDeutschIcon,
  REIM_PAARE_KLASSE_1,
  EINZAHL_MEHRZAHL_LISTE_KLASSE_1,
  SCHLANGENSAETZE_LISTE_KLASSE_1,
  SATZZEICHEN_LISTE_KLASSE_1,
  WORTARTEN_LISTE_KLASSE_1,
  BUCHSTABEN_TRAINING_LISTE_KLASSE_1,
  LAUTVERBINDUNGEN_LISTE_KLASSE_1,
  LESE_MAL_AUFTRAEGE_LISTE_KLASSE_1,
  ABSCHREIB_UEBUNGEN_LISTE_KLASSE_1,
  GROSS_KLEINSCHREIBUNG_LISTE_KLASSE_1,
} from './deutschWortliste'

// ==========================================
// ITEM-DATENTYPEN FÜR UI-KOMPONENTEN
// ==========================================

export interface SilbenboegenItemData {
  id: string
  wort: string
  artikel: 'der' | 'die' | 'das'
  silben: string[]
  silbenAnzahl: number
  iconKey: string
  zeigeSilbenTrenner?: boolean
}

export interface AnlautItemData {
  id: string
  wort: string
  artikel: 'der' | 'die' | 'das'
  anlaut: string
  optionen: string[]
  iconKey: string
  restWort: string
}

export interface PurzelwortItemData {
  id: string
  wort: string
  artikel: 'der' | 'die' | 'das'
  purzelBuchstaben: string[]
  buchstabenAnzahl: number
  iconKey: string
  tipp?: string
}

export interface KoenigsbuchstabenItemData {
  id: string
  wort: string
  artikel: 'der' | 'die' | 'das'
  lueckenWort: string
  fehlendeVokale: string[]
  vokalOptionen: string[]
  iconKey: string
}

export interface LesespurItemData {
  id: string
  satz: string
  loesungsNummer: number
  bildBeschreibung: string
  iconKey: string
  falscheBilder?: { iconKey: string; label: string }[]
  frage?: string
  stimmteAussage?: boolean
}

export interface ReimwortItemData {
  id: string
  wort1: string
  wort2: string
  iconKey1: string
  iconKey2: string
  optionen: string[]
  reimLaut?: string
}

export interface ArtikelItemData {
  id: string
  wort: string
  artikel: 'der' | 'die' | 'das'
  iconKey: string
  optionen?: ('der' | 'die' | 'das')[]
  tipp?: string
}

export interface EinzahlMehrzahlItemData {
  id: string
  einzahlWort: string
  mehrzahlWort: string
  einzahlArtikel: 'der' | 'die' | 'das'
  mehrzahlArtikel: 'die'
  anzahlPlural: number
  iconKey: string
  endung: string
  einzahl?: string
  mehrzahl?: string
}

export interface SchlangensatzItemData {
  id: string
  schlangentext: string
  woerter: string[]
  satz: string
  iconKey: string
}

export interface SatzzeichenItemData {
  id: string
  satzOhneZeichen: string
  zeichen: '.' | '?'
  typ: 'aussage' | 'frage'
  satzMitZeichen: string
}

export interface WortartItemData {
  id: string
  wort: string
  wortart: 'Nomen' | 'Verb'
  bezeichnung: 'Namenwort' | 'Tunwort'
  iconKey: string
  beispielsatz: string
}

export interface BuchstabenTrainingItemData {
  id: string
  buchstabeGross: string
  buchstabeKlein: string
  anzeige: string
  spurenText: string
  woerterReihe: string[]
  zielBuchstaben: string[]
  vorkommenCount: number
  iconKey: string
  tipp: string
}

export interface LautverbindungItemData {
  id: string
  laut: string
  anzeigeLaut: string
  wort: string
  lueckenWort: string
  fehlenderLaut: string
  optionen: string[]
  iconKey: string
  artikel: 'der' | 'die' | 'das'
  tipp?: string
}

export interface LeseMalAuftragItemData {
  id: string
  satz: string
  auftrag: string
  silben: string[]
  iconKey: string
  zielFarbe: string
  farbHex: string
  loesungHinweis: string
}

export interface AbschreibUebungItemData {
  id: string
  vorlageSatz: string
  silben: string[]
  woerterAnzahl: number
  tipp: string
  iconKey: string
}

export interface GrossKleinschreibungItemData {
  id: string
  fehlerSatz: string
  korrekterSatz: string
  korrekturen: Array<{
    wortFalsch: string
    wortRichtig: string
    grund: 'Satzanfang' | 'Namenwort'
  }>
  iconKey: string
  erklaerung: string
}

// ==========================================
// HILFSFUNKTIONEN (DETERMINISTISCHER ZUFALL)
// ==========================================

/**
 * Fisher-Yates Permutation für Arrays ohne Seiteneffekte
 */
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

/**
 * Begrenzt eine Zahl auf den Bereich [min, max]
 */
function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val))
}

// ==========================================
// GENERATOR 1: SILBENBÖGEN
// ==========================================

/**
 * Generiert Aufgaben zum Silbenschwingen und Zeichnen von Silbenbögen.
 * Wählt bevorzugt Zwei- und Dreisilber, gemischt mit Einsilbern.
 */
export function generateSilbenboegenTask(count = 4, _topic?: string, niveau?: string): GeneratedTask {
  const safeCount = clamp(Number.isFinite(count) ? Math.floor(count) : 4, 1, 6)

  // Geeignete Wörter mit 100% passendem SVG-Icon: 2-Silber und 3-Silber bevorzugen
  const zweiSilber = shuffleArray(getWoerterNachSilben(2).filter((w) => hasDeutschIcon(w.iconKey)))
  const dreiSilber = shuffleArray(getWoerterNachSilben(3).filter((w) => hasDeutschIcon(w.iconKey)))
  const einSilber = shuffleArray(getWoerterNachSilben(1).filter((w) => hasDeutschIcon(w.iconKey)))

  let selectedWoerter: DeutschWort[]
  if (niveau === 'AB I') {
    // AB I (Basis): Kurze 1-Silber und sehr einfache 2-Silber (<= 4–5 Buchstaben) mit Silbentrenner-Hilfe
    const basisPool = [...einSilber, ...zweiSilber.filter(w => w.wort.length <= 4)]
    const fallback = zweiSilber.filter(w => !basisPool.includes(w))
    selectedWoerter = [...basisPool, ...fallback].slice(0, safeCount)
  } else if (niveau === 'AB II') {
    // AB II (Sicher anwenden): Reine 2-Silber (>= 5 Buchstaben) ohne Trenner-Hilfe
    const mittelPool = zweiSilber.filter(w => w.wort.length >= 5)
    const fallback = [...zweiSilber.filter(w => w.wort.length < 5), ...dreiSilber]
    selectedWoerter = [...mittelPool, ...fallback].slice(0, safeCount)
  } else if (niveau === 'AB III') {
    // AB III (Profi): Anspruchsvolle 3-Silber (erst danach lange 2-Silber >= 6 Buchstaben)
    const profiFallback = zweiSilber.filter(w => w.wort.length >= 6)
    selectedWoerter = [...dreiSilber, ...profiFallback].slice(0, safeCount)
  } else {
    // Erst auswählen, dann mischen: Mischen vor slice würde die Längenmischung verlieren.
    const selected: DeutschWort[] = []
    for (const group of [zweiSilber, einSilber, dreiSilber]) {
      if (selected.length < safeCount && group.length > 0) selected.push(group[0])
    }
    const pool = shuffleArray([...zweiSilber, ...einSilber, ...dreiSilber]
      .filter((w) => !selected.includes(w)))
    selectedWoerter = shuffleArray([...selected, ...pool.slice(0, safeCount - selected.length)])
  }

  const items: SilbenboegenItemData[] = selectedWoerter.map((w, index) => ({
    id: `silbe-${index + 1}`,
    wort: w.wort,
    artikel: w.artikel,
    silben: w.silben,
    silbenAnzahl: w.silben.length,
    iconKey: w.iconKey,
    zeigeSilbenTrenner: niveau === 'AB I',
  }))

  const solutionItems = items.map((item) => ({
    id: item.id,
    wort: item.wort,
    silbenGetrennt: item.silben.join(' · '),
    silbenAnzahl: item.silbenAnzahl,
  }))

  return {
    id: 1,
    title: 'Silben schwingen & Silbenbögen zeichnen',
    type: 'silbenboegen',
    instruction:
      'Schwinge die Silben. Zeichne für jede Silbe einen Silbenbogen.',
    items,
    solutionItems,
  }
}

// ==========================================
// GENERATOR 2: ANLAUTE
// ==========================================

const TYPISCHE_ANLAUTE_KLASSE_1 = [
  'A', 'B', 'D', 'E', 'F', 'H', 'I', 'K', 'L', 'M',
  'N', 'O', 'P', 'R', 'S', 'T', 'U', 'W', 'Z',
]

/**
 * Generiert Aufgaben zur Anlaut- und Lautschulung.
 * Jedes Wort erhält den korrekten Anlaut und 3 passende Distraktoren.
 */
export function generateAnlauteTask(count = 4, _topic?: string, niveau?: string): GeneratedTask {
  const safeCount = clamp(Number.isFinite(count) ? Math.floor(count) : 4, 1, 6)

  // Nur Wörter mit 100% passendem SVG-Icon und klaren Einzelbuchstaben-Anlauten auswählen
  const allAnlautWoerter = DEUTSCH_WORTLISTE_KLASSE_1.filter(
    (w) => w.anlaut.length === 1 && !w.schwierig && hasDeutschIcon(w.iconKey)
  )
  const preferredAnlautWoerter =
    niveau === 'AB I'
      ? allAnlautWoerter.filter(w => w.wort.length <= 4)
      : niveau === 'AB II'
      ? allAnlautWoerter.filter(w => w.wort.length === 5)
      : niveau === 'AB III'
      ? allAnlautWoerter.filter(w => w.wort.length >= 6)
      : allAnlautWoerter
  const anlautWoerter = [
    ...shuffleArray(preferredAnlautWoerter),
    ...shuffleArray(allAnlautWoerter.filter(w => !preferredAnlautWoerter.includes(w))),
  ]

  // Sicherstellen, dass keine zwei Items denselben Anlaut haben
  const usedAnlaute = new Set<string>()
  const selectedWoerter: DeutschWort[] = []

  for (const w of anlautWoerter) {
    const anl = w.anlaut.toUpperCase()
    if (!usedAnlaute.has(anl)) {
      usedAnlaute.add(anl)
      selectedWoerter.push(w)
      if (selectedWoerter.length >= safeCount) break
    }
  }

  // Fallback, falls wir noch auffüllen müssen
  if (selectedWoerter.length < safeCount) {
    for (const w of anlautWoerter) {
      if (!selectedWoerter.includes(w)) {
        selectedWoerter.push(w)
        if (selectedWoerter.length >= safeCount) break
      }
    }
  }

  const items: AnlautItemData[] = selectedWoerter.map((w, index) => {
    const correctAnlaut = w.anlaut.toUpperCase()

    // 3 Distraktoren auswählen
    const possibleDistractors = shuffleArray(
      TYPISCHE_ANLAUTE_KLASSE_1.filter((l) => l !== correctAnlaut)
    ).slice(0, 3)

    const optionen = shuffleArray([correctAnlaut, ...possibleDistractors])
    const restWort = w.wort.slice(w.anlaut.length)

    return {
      id: `anlaut-${index + 1}`,
      wort: w.wort,
      artikel: w.artikel,
      anlaut: correctAnlaut,
      optionen,
      iconKey: w.iconKey,
      restWort,
    }
  })

  const solutionItems = items.map((item) => ({
    id: item.id,
    wort: item.wort,
    anlaut: item.anlaut,
  }))

  return {
    id: 2,
    title: 'Anlaute hören & zuordnen',
    type: 'anlaute',
    instruction:
      'Welchen Laut hörst du am Anfang? Kreise den Buchstaben ein und schreibe das Wort auf die Linien.',
    items,
    solutionItems,
  }
}

// ==========================================
// GENERATOR 3: PURZELWÖRTER
// ==========================================

/**
 * Generiert Aufgaben mit vertauschten Buchstaben (Purzelwörter).
 * Garantiert, dass die Buchstaben tatsächlich vertauscht sind und ein 100% passendes SVG-Icon existiert.
 */
export function generatePurzelwoerterTask(count = 4, _topic?: string): GeneratedTask {
  const safeCount = clamp(count, 1, 6)

  // Wörter mit 3 bis 6 Buchstaben und 100% passendem SVG-Icon
  const passendeWoerter = shuffleArray(
    DEUTSCH_WORTLISTE_KLASSE_1.filter(
      (w) => w.wort.length >= 3 && w.wort.length <= 6 && !w.schwierig && hasDeutschIcon(w.iconKey)
    )
  ).slice(0, safeCount)

  const items: PurzelwortItemData[] = passendeWoerter.map((w, index) => {
    const letters = w.wort.toUpperCase().split('')
    const shuffledLetters = shuffleArray(letters)

    // Falls der Zufall die Buchstaben nicht vertauscht hat: gezielt vertauschen
    if (shuffledLetters.join('') === letters.join('') && letters.length > 1) {
      for (let i = 0; i < shuffledLetters.length - 1; i++) {
        if (shuffledLetters[i] !== shuffledLetters[i + 1]) {
          const tmp = shuffledLetters[i]
          shuffledLetters[i] = shuffledLetters[i + 1]
          shuffledLetters[i + 1] = tmp
          break
        }
      }
    }

    return {
      id: `purzel-${index + 1}`,
      wort: w.wort,
      artikel: w.artikel,
      purzelBuchstaben: shuffledLetters,
      buchstabenAnzahl: letters.length,
      iconKey: w.iconKey,
      tipp: `Kategorie: ${w.kategorie}`,
    }
  })

  const solutionItems = items.map((item) => ({
    id: item.id,
    wort: item.wort,
    artikel: item.artikel,
    loesung: `${item.artikel} ${item.wort}`,
  }))

  return {
    id: 3,
    title: 'Purzelwörter entwirren',
    type: 'purzelwoerter',
    instruction:
      'Ordne die Buchstaben. Schreibe das Wort auf die Linien.',
    items,
    solutionItems,
  }
}

// ==========================================
// GENERATOR 4: KÖNIGSBUCHSTABEN / LÜCKENWÖRTER
// ==========================================

const KOENIGSBUCHSTABEN = ['A', 'E', 'I', 'O', 'U']

/**
 * Ersetzt Vokale im Wort durch Platzhalter unter Beibehaltung von Groß-/Kleinschreibung
 */
function createVokalLueckenWort(wort: string): { lueckenWort: string; fehlendeVokale: string[] } {
  const chars = wort.split('')
  const fehlendeVokale: string[] = []
  const lueckenChars: string[] = []

  for (const ch of chars) {
    const upper = ch.toUpperCase()
    if (KOENIGSBUCHSTABEN.includes(upper)) {
      fehlendeVokale.push(upper)
      lueckenChars.push('_')
    } else {
      lueckenChars.push(ch)
    }
  }

  // Mit Leerzeichen für bessere Lesbarkeit in der Grundschule
  const lueckenWort = lueckenChars.join(' ')
  return { lueckenWort, fehlendeVokale }
}

/**
 * Generiert Aufgaben zu Königsbuchstaben (Vokale A, E, I, O, U).
 * Garantiert 100% passende Icons.
 */
export function generateLueckenwoerterTask(count = 4, _topic?: string, niveau?: string): GeneratedTask {
  const safeCount = clamp(count, 1, 6)

  // Nur Wörter mit 100% passendem SVG-Icon und reinen Standard-Vokalen (A, E, I, O, U)
  const maxLen = niveau === 'AB III' ? 12 : 6
  const allVokalWoerter = DEUTSCH_WORTLISTE_KLASSE_1.filter((w) => {
    if (w.schwierig || !hasDeutschIcon(w.iconKey)) return false
    const hasOnlyStandardVowels = w.wort
      .toLowerCase()
      .split('')
      .every((ch) => !['ä', 'ö', 'ü'].includes(ch))
    const hasVowel = w.vokalListe.some((v) =>
      ['a', 'e', 'i', 'o', 'u', 'A', 'E', 'I', 'O', 'U'].includes(v)
    )
    return hasOnlyStandardVowels && hasVowel && w.wort.length <= maxLen
  })
  const preferredVokal =
    niveau === 'AB I'
      ? allVokalWoerter.filter(w => w.silben.length === 1 && w.wort.length <= 4)
      : niveau === 'AB II'
      ? allVokalWoerter.filter(w => w.silben.length === 2 && w.wort.length <= 5)
      : niveau === 'AB III'
      ? allVokalWoerter.filter(w => w.wort.length >= 6 || w.silben.length >= 3)
      : allVokalWoerter
  const vokalWoerter = [
    ...shuffleArray(preferredVokal),
    ...shuffleArray(allVokalWoerter.filter(w => !preferredVokal.includes(w))),
  ].slice(0, safeCount)

  const items: KoenigsbuchstabenItemData[] = vokalWoerter.map((w, index) => {
    const { lueckenWort, fehlendeVokale } = createVokalLueckenWort(w.wort)
    return {
      id: `luecke-${index + 1}`,
      wort: w.wort,
      artikel: w.artikel,
      lueckenWort,
      fehlendeVokale,
      vokalOptionen: [...KOENIGSBUCHSTABEN],
      iconKey: w.iconKey,
    }
  })

  const solutionItems = items.map((item) => ({
    id: item.id,
    wort: item.wort,
    lueckenWort: item.lueckenWort,
    fehlendeVokale: item.fehlendeVokale.join(', '),
  }))

  return {
    id: 4,
    title: 'Königsbuchstaben einsetzen (A, E, I, O, U)',
    type: 'lueckenwoerter',
    instruction:
      'Setze den Königsbuchstaben ein: A, E, I, O oder U. Schreibe das Wort auf die Linien.',
    items,
    solutionItems,
  }
}

// ==========================================
// GENERATOR 5: LESESPUR EINFACH (SATZ & BILD)
// ==========================================

interface LesespurVorlage {
  satz: string
  bildBeschreibung: string
  iconKey: string
  stimmteAussage: boolean
  frage?: string
}

const LESESPUR_VORLAGEN: LesespurVorlage[] = [
  // Passende Aussagen (Stimmt = true)
  {
    satz: 'Das ist ein Fisch.',
    bildBeschreibung: 'Fisch',
    iconKey: 'fish',
    stimmteAussage: true,
  },
  {
    satz: 'Das ist ein Frosch.',
    bildBeschreibung: 'Frosch',
    iconKey: 'frog',
    stimmteAussage: true,
  },
  {
    satz: 'Das ist eine Katze.',
    bildBeschreibung: 'Katze',
    iconKey: 'cat',
    stimmteAussage: true,
  },
  {
    satz: 'Das ist ein Hund.',
    bildBeschreibung: 'Hund',
    iconKey: 'dog',
    stimmteAussage: true,
  },
  {
    satz: 'Das ist eine Sonne.',
    bildBeschreibung: 'Sonne',
    iconKey: 'sun',
    stimmteAussage: true,
  },
  {
    satz: 'Das ist ein Apfel.',
    bildBeschreibung: 'Apfel',
    iconKey: 'apple',
    stimmteAussage: true,
  },
  {
    satz: 'Das ist ein Auto.',
    bildBeschreibung: 'Auto',
    iconKey: 'car',
    stimmteAussage: true,
  },
  {
    satz: 'Das ist ein Buch.',
    bildBeschreibung: 'Buch',
    iconKey: 'book',
    stimmteAussage: true,
  },
  {
    satz: 'Das ist eine Blume.',
    bildBeschreibung: 'Blume',
    iconKey: 'flower',
    stimmteAussage: true,
  },
  {
    satz: 'Das ist ein Baum.',
    bildBeschreibung: 'Baum',
    iconKey: 'tree',
    stimmteAussage: true,
  },
  // Unpassende Aussagen (Stimmt nicht = false) – kindgerecht, unmissverständlich am Bild prüfbar!
  {
    satz: 'Das ist ein Hund.',
    bildBeschreibung: 'Fisch (kein Hund)',
    iconKey: 'fish',
    stimmteAussage: false,
  },
  {
    satz: 'Das ist eine Katze.',
    bildBeschreibung: 'Frosch (keine Katze)',
    iconKey: 'frog',
    stimmteAussage: false,
  },
  {
    satz: 'Das ist ein Auto.',
    bildBeschreibung: 'Katze (kein Auto)',
    iconKey: 'cat',
    stimmteAussage: false,
  },
  {
    satz: 'Das ist ein Apfel.',
    bildBeschreibung: 'Hund (kein Apfel)',
    iconKey: 'dog',
    stimmteAussage: false,
  },
  {
    satz: 'Das ist ein Buch.',
    bildBeschreibung: 'Sonne (kein Buch)',
    iconKey: 'sun',
    stimmteAussage: false,
  },
  {
    satz: 'Das ist ein Fisch.',
    bildBeschreibung: 'Apfel (kein Fisch)',
    iconKey: 'apple',
    stimmteAussage: false,
  },
  {
    satz: 'Das ist eine Blume.',
    bildBeschreibung: 'Auto (keine Blume)',
    iconKey: 'car',
    stimmteAussage: false,
  },
  {
    satz: 'Das ist ein Frosch.',
    bildBeschreibung: 'Buch (kein Frosch)',
    iconKey: 'book',
    stimmteAussage: false,
  },
]

const ABLENKER_BILDER: { iconKey: string; label: string }[] = [
  { iconKey: 'apple', label: 'Apfel' },
  { iconKey: 'scissors', label: 'Schere' },
  { iconKey: 'rocket', label: 'Rakete' },
  { iconKey: 'pencil', label: 'Stift' },
  { iconKey: 'tree', label: 'Baum' },
]

/**
 * Generiert Aufgaben zum ersten Lesen mit Satz-Bild-Zuordnung (Lesespur).
 * Enthält eine ausgewogene Mischung aus passenden und unpassenden Aussagen.
 */
export function generateLesespurTask(count = 3, _topic?: string): GeneratedTask {
  const safeCount = clamp(count, 1, 6)

  // Ausgewogene Mischung aus wahren und falschen Aussagen zusammenstellen
  const wahre = shuffleArray(LESESPUR_VORLAGEN.filter((v) => v.stimmteAussage))
  const falsche = shuffleArray(LESESPUR_VORLAGEN.filter((v) => !v.stimmteAussage))

  const selectedVorlagen: LesespurVorlage[] = []
  for (let i = 0; i < safeCount; i++) {
    if (i % 2 === 0 && wahre.length > Math.floor(i / 2)) {
      selectedVorlagen.push(wahre[Math.floor(i / 2)])
    } else if (falsche.length > Math.floor(i / 2)) {
      selectedVorlagen.push(falsche[Math.floor(i / 2)])
    } else if (wahre.length > 0) {
      selectedVorlagen.push(wahre[i % wahre.length])
    }
  }

  const falscheBilder = shuffleArray(ABLENKER_BILDER).slice(0, 2)

  const items: LesespurItemData[] = selectedVorlagen.map((v, index) => ({
    id: `lesespur-${index + 1}`,
    satz: v.satz,
    loesungsNummer: index + 1,
    bildBeschreibung: v.bildBeschreibung,
    iconKey: v.iconKey,
    falscheBilder: index === 0 ? falscheBilder : [],
    frage: v.satz,
    stimmteAussage: v.stimmteAussage,
  }))

  const solutionItems = items.map((item) => ({
    id: item.id,
    loesungsNummer: item.loesungsNummer,
    satz: item.satz,
    passendesBild: item.bildBeschreibung,
    iconKey: item.iconKey,
    stimmteAussage: item.stimmteAussage,
    loesung: item.stimmteAussage ? 'Stimmt' : 'Stimmt nicht',
  }))

  return {
    id: 5,
    title: 'Erstes Lesen: Bild und Aussage prüfen',
    type: 'lesespur_einfach',
    instruction:
      'Lies den Satz. Passt das Bild zum Satz? Kreuze „Stimmt“ oder „Stimmt nicht“ an.',
    items,
    solutionItems,
  }
}

// ==========================================
// GENERATOR 6: REIMWÖRTER
// ==========================================

export function generateReimwoerterTask(count = 4, _topic?: string): GeneratedTask {
  const safeCount = clamp(count, 1, 6)
  const pool = REIM_PAARE_KLASSE_1.filter((p) => hasDeutschIcon(p.iconKey1))
  const shuffledPaare = shuffleArray(pool).slice(0, safeCount)

  const items: ReimwortItemData[] = shuffledPaare.map((p, index) => {
    const distraktoren = p.falscheWoerter ? p.falscheWoerter.slice(0, 2) : ['Baum', 'Hund']
    const optionen = shuffleArray([p.wort2, ...distraktoren])
    return {
      id: `reim-${index + 1}`,
      wort1: p.wort1,
      wort2: p.wort2,
      iconKey1: p.iconKey1,
      iconKey2: p.iconKey2,
      optionen,
      reimLaut: `-${p.reimEndung}`,
    }
  })

  const solutionItems = items.map((it) => ({
    id: it.id,
    wort1: it.wort1,
    wort2: it.wort2,
    reimLaut: it.reimLaut,
    reimWort: it.wort2,
  }))

  return {
    id: 6,
    title: 'Reimwörter & Reimpaare finden',
    type: 'reimwoerter',
    instruction:
      'Welche Wörter reimen sich? Kreuze das Reimwort an.',
    items,
    solutionItems,
  }
}

// ==========================================
// GENERATOR 7: ARTIKEL ZUORDNEN (der, die, das)
// ==========================================

export function generateArtikelTask(count = 4, _topic?: string): GeneratedTask {
  const safeCount = clamp(count, 1, 6)
  const pool = shuffleArray(
    DEUTSCH_WORTLISTE_KLASSE_1.filter((w) => w.artikel && !w.schwierig && hasDeutschIcon(w.iconKey))
  )
  
  const derList = pool.filter((w) => w.artikel === 'der')
  const dieList = pool.filter((w) => w.artikel === 'die')
  const dasList = pool.filter((w) => w.artikel === 'das')

  const selected: typeof pool = []
  const maxPerGroup = Math.ceil(safeCount / 3)
  selected.push(...derList.slice(0, maxPerGroup))
  selected.push(...dieList.slice(0, maxPerGroup))
  selected.push(...dasList.slice(0, maxPerGroup))

  const finalWoerter = shuffleArray(selected).slice(0, safeCount)

  const items: ArtikelItemData[] = finalWoerter.map((w, index) => ({
    id: `artikel-${index + 1}`,
    wort: w.wort,
    artikel: w.artikel,
    iconKey: w.iconKey,
    optionen: ['der', 'die', 'das'],
  }))

  const solutionItems = items.map((it) => ({
    id: it.id,
    wort: it.wort,
    artikel: it.artikel,
    vollerAusdruck: `${it.artikel} ${it.wort}`,
  }))

  return {
    id: 7,
    title: 'Begleiter zuordnen (der, die, das)',
    type: 'artikel_zuordnen',
    instruction:
      'Kreuze den richtigen Begleiter an (der, die, das). Schreibe das Wort mit Begleiter auf die Linien.',
    items,
    solutionItems,
  }
}

// ==========================================
// GENERATOR 8: EINZAHL UND MEHRZAHL
// ==========================================

export function generateEinzahlMehrzahlTask(count = 4, _topic?: string): GeneratedTask {
  const safeCount = clamp(count, 1, 6)
  const pool = EINZAHL_MEHRZAHL_LISTE_KLASSE_1.filter((p) => hasDeutschIcon(p.iconKey))
  const selected = shuffleArray(pool).slice(0, safeCount)

  const items: EinzahlMehrzahlItemData[] = selected.map((p, index) => {
    const einzahlPrefix = p.einzahlArtikel === 'die' ? 'eine' : 'ein'
    return {
      id: `plural-${index + 1}`,
      einzahlWort: p.einzahlWort,
      mehrzahlWort: p.mehrzahlWort,
      einzahlArtikel: p.einzahlArtikel,
      mehrzahlArtikel: p.mehrzahlArtikel,
      anzahlPlural: p.anzahlPlural,
      iconKey: p.iconKey,
      endung: p.endung,
      einzahl: `${einzahlPrefix} ${p.einzahlWort}`,
      mehrzahl: `${p.anzahlPlural} ${p.mehrzahlWort}`,
    }
  })

  const solutionItems = items.map((it) => {
    const einzahlPrefix = it.einzahlArtikel === 'die' ? 'eine' : 'ein'
    return {
      id: it.id,
      einzahl: `${einzahlPrefix} ${it.einzahlWort}`,
      mehrzahl: `${it.anzahlPlural} ${it.mehrzahlWort} (${it.mehrzahlArtikel} ${it.mehrzahlWort})`,
      endung: it.endung,
    }
  })

  return {
    id: 8,
    title: 'Einzahl und Mehrzahl bilden',
    type: 'einzahl_mehrzahl',
    instruction:
      'Bilde die Mehrzahl. Schreibe das Wort auf die Linien.',
    items,
    solutionItems,
  }
}

// ==========================================
// GENERATOR 9: SCHLANGENSÄTZE TRENNEN
// ==========================================

export function generateSchlangensaetzeTask(count = 3, _topic?: string): GeneratedTask {
  const safeCount = clamp(count, 1, 6)
  const selected = shuffleArray(SCHLANGENSAETZE_LISTE_KLASSE_1).slice(0, safeCount)

  const items: SchlangensatzItemData[] = selected.map((s, index) => ({
    id: `schlangen-${index + 1}`,
    schlangentext: s.schlangentext,
    woerter: s.woerter,
    satz: s.satz,
    iconKey: s.iconKey,
  }))

  const solutionItems = items.map((it) => ({
    id: it.id,
    schlangentext: it.schlangentext,
    getrennt: it.woerter.join(' | '),
    satz: it.satz,
  }))

  return {
    id: 9,
    title: 'Schlangensätze trennen & aufschreiben',
    type: 'schlangensaetze',
    instruction:
      'Trenne die Wörter mit Strichen (|). Schreibe den Satz auf die Linien.',
    items,
    solutionItems,
  }
}

// ==========================================
// GENERATOR 10: SATZZEICHEN SETZEN (. und ?)
// ==========================================

export function generateSatzzeichenTask(count = 4, _topic?: string): GeneratedTask {
  const safeCount = clamp(count, 1, 6)
  const aussagen = SATZZEICHEN_LISTE_KLASSE_1.filter((s) => s.typ === 'aussage')
  const fragen = SATZZEICHEN_LISTE_KLASSE_1.filter((s) => s.typ === 'frage')

  const half = Math.ceil(safeCount / 2)
  const pool = [
    ...shuffleArray(aussagen).slice(0, half),
    ...shuffleArray(fragen).slice(0, half),
  ]

  const selected = shuffleArray(pool).slice(0, safeCount)

  const items: SatzzeichenItemData[] = selected.map((sz, index) => ({
    id: `sz-${index + 1}`,
    satzOhneZeichen: sz.satzOhneZeichen,
    zeichen: sz.zeichen,
    typ: sz.typ,
    satzMitZeichen: sz.satzMitZeichen,
  }))

  const solutionItems = items.map((it) => ({
    id: it.id,
    satz: it.satzOhneZeichen,
    zeichen: it.zeichen,
    typ: it.typ === 'aussage' ? 'Aussagesatz (.)' : 'Fragesatz (?)',
    loesungssatz: it.satzMitZeichen,
  }))

  return {
    id: 10,
    title: 'Satzschlusszeichen setzen (. oder ?)',
    type: 'satzzeichen',
    instruction:
      'Setze den Punkt (.) oder das Fragezeichen (?) ein.',
    items,
    solutionItems,
  }
}

// ==========================================
// GENERATOR 11: WORTARTEN (Nomen & Verben)
// ==========================================

export function generateWortartenTask(count = 4, _topic?: string): GeneratedTask {
  const safeCount = clamp(count, 1, 6)
  const nomen = WORTARTEN_LISTE_KLASSE_1.filter((w) => w.wortart === 'Nomen')
  const verben = WORTARTEN_LISTE_KLASSE_1.filter((w) => w.wortart === 'Verb')

  const half = Math.ceil(safeCount / 2)
  const pool = [
    ...shuffleArray(nomen).slice(0, half),
    ...shuffleArray(verben).slice(0, half),
  ]

  const selected = shuffleArray(pool).slice(0, safeCount)

  const items: WortartItemData[] = selected.map((wa, index) => ({
    id: `wortart-${index + 1}`,
    wort: wa.wort,
    wortart: wa.wortart,
    bezeichnung: wa.bezeichnung,
    iconKey: wa.iconKey,
    beispielsatz: wa.beispielsatz,
  }))

  const solutionItems = items.map((it) => ({
    id: it.id,
    wort: it.wort,
    wortart: it.wortart,
    bezeichnung: it.bezeichnung,
    beispielsatz: it.beispielsatz,
  }))

  return {
    id: 11,
    title: 'Wortarten: Namenwörter & Tunwörter',
    type: 'wortarten_einfach',
    instruction:
      'Ist es ein Namenwort oder ein Tunwort? Kreuze an.',
    items,
    solutionItems,
  }
}

// ==========================================
// GENERATOR 12: BUCHSTABEN-TRAINING (A–Z)
// ==========================================

export function generateBuchstabenTrainingTask(count = 4, _topic?: string): GeneratedTask {
  const safeCount = clamp(count, 1, 6)
  const selected = shuffleArray(BUCHSTABEN_TRAINING_LISTE_KLASSE_1).slice(0, safeCount)

  const items: BuchstabenTrainingItemData[] = selected.map((bt, index) => ({
    id: `buchstabe-${index + 1}`,
    buchstabeGross: bt.buchstabeGross,
    buchstabeKlein: bt.buchstabeKlein,
    anzeige: bt.anzeige,
    spurenText: bt.spurenText,
    woerterReihe: [...bt.woerterReihe],
    zielBuchstaben: [...bt.zielBuchstaben],
    vorkommenCount: bt.vorkommenCount,
    iconKey: bt.iconKey,
    tipp: bt.tipp,
  }))

  const solutionItems = items.map((it) => ({
    id: it.id,
    buchstabeGross: it.buchstabeGross,
    buchstabeKlein: it.buchstabeKlein,
    anzeige: it.anzeige,
    vorkommenCount: it.vorkommenCount,
    zielBuchstaben: it.zielBuchstaben,
  }))

  return {
    id: 12,
    title: 'Buchstaben-Training: Nachspuren & Einkreisen',
    type: 'buchstaben_training',
    instruction:
      'Spure die Buchstaben sauber nach. Kreise sie in den Wörtern ein.',
    items,
    solutionItems,
  }
}

// ==========================================
// GENERATOR 13: LAUTVERBINDUNGEN (Zwielaute & Mehrgrapheme)
// ==========================================

export function generateLautverbindungenTask(count = 4, _topic?: string): GeneratedTask {
  const safeCount = clamp(count, 1, 6)
  const selected = shuffleArray(LAUTVERBINDUNGEN_LISTE_KLASSE_1).slice(0, safeCount)

  const items: LautverbindungItemData[] = selected.map((lv, index) => ({
    id: `lautverbindung-${index + 1}`,
    laut: lv.laut,
    anzeigeLaut: lv.anzeigeLaut,
    wort: lv.wort,
    lueckenWort: lv.lueckenWort,
    fehlenderLaut: lv.fehlenderLaut,
    optionen: [...lv.optionen],
    iconKey: lv.iconKey,
    artikel: lv.artikel,
    tipp: lv.tipp || 'Höre genau auf den Laut!',
  }))

  const solutionItems = items.map((it) => ({
    id: it.id,
    wort: it.wort,
    fehlenderLaut: it.fehlenderLaut,
    artikel: it.artikel,
  }))

  return {
    id: 13,
    title: 'Schwierige Lautverbindungen (ei, au, eu, sch, ch, st, sp, pf)',
    type: 'lautverbindungen',
    instruction:
      'Setze den passenden Laut (au, ei, eu) ein. Schreibe das Wort auf die Linien.',
    items,
    solutionItems,
  }
}

// ==========================================
// GENERATOR 14: LESE-MAL-AUFTRÄGE
// ==========================================

export function generateLeseMalAuftragTask(count = 3, _topic?: string): GeneratedTask {
  const safeCount = clamp(count, 1, 6)
  const selected = shuffleArray(LESE_MAL_AUFTRAEGE_LISTE_KLASSE_1).slice(0, safeCount)

  const items: LeseMalAuftragItemData[] = selected.map((lm, index) => ({
    id: `lesemal-${index + 1}`,
    satz: lm.satz,
    auftrag: lm.auftrag,
    silben: [...lm.silben],
    iconKey: lm.iconKey,
    zielFarbe: lm.zielFarbe,
    farbHex: lm.farbHex,
    loesungHinweis: lm.loesungHinweis,
  }))

  const solutionItems = items.map((it) => ({
    id: it.id,
    satz: it.satz,
    zielFarbe: it.zielFarbe,
    farbHex: it.farbHex,
    loesungHinweis: it.loesungHinweis,
  }))

  return {
    id: 14,
    title: 'Sinnerfassendes Lesen: Lese- & Malaufträge',
    type: 'lese_mal_auftrag',
    instruction:
      'Lies den Satz. Male das Bild in der passenden Farbe an.',
    items,
    solutionItems,
  }
}

// ==========================================
// GENERATOR 15: ABSCHREIB-ÜBUNGEN
// ==========================================

export function generateAbschreibUebungTask(count = 3, _topic?: string): GeneratedTask {
  const safeCount = clamp(count, 1, 6)
  const selected = shuffleArray(ABSCHREIB_UEBUNGEN_LISTE_KLASSE_1).slice(0, safeCount)

  const items: AbschreibUebungItemData[] = selected.map((au, index) => ({
    id: `abschreiben-${index + 1}`,
    vorlageSatz: au.vorlageSatz,
    silben: [...au.silben],
    woerterAnzahl: au.woerterAnzahl,
    tipp: au.tipp,
    iconKey: au.iconKey,
  }))

  const solutionItems = items.map((it) => ({
    id: it.id,
    vorlageSatz: it.vorlageSatz,
    woerterAnzahl: it.woerterAnzahl,
  }))

  return {
    id: 15,
    title: 'Richtig abschreiben & Erste Sätze',
    type: 'abschreib_uebung',
    instruction:
      'Lies den Satz. Schreibe ihn sauber auf die Linien ab.',
    items,
    solutionItems,
  }
}

// ==========================================
// GENERATOR 16: GROSS- UND KLEINSCHREIBUNG
// ==========================================

export function generateGrossKleinschreibungTask(count = 3, _topic?: string): GeneratedTask {
  const safeCount = clamp(count, 1, 6)
  const selected = shuffleArray(GROSS_KLEINSCHREIBUNG_LISTE_KLASSE_1).slice(0, safeCount)

  const items: GrossKleinschreibungItemData[] = selected.map((gk, index) => ({
    id: `grossklein-${index + 1}`,
    fehlerSatz: gk.fehlerSatz,
    korrekterSatz: gk.korrekterSatz,
    korrekturen: [...gk.korrekturen],
    iconKey: gk.iconKey,
    erklaerung: gk.erklaerung,
  }))

  const solutionItems = items.map((it) => ({
    id: it.id,
    korrekterSatz: it.korrekterSatz,
    korrekturen: it.korrekturen,
    erklaerung: it.erklaerung,
  }))

  return {
    id: 16,
    title: 'Groß- und Kleinschreibung (Satzanfang & Namenwörter)',
    type: 'gross_kleinschreibung',
    instruction:
      'Achte auf Satzanfang und Namenwörter. Schreibe den Satz richtig auf die Linien.',
    items,
    solutionItems,
  }
}

// ==========================================
// HAUPTGENERATOR: ARBEITSBLATT ERSTELLEN
// ==========================================

export interface GenerateDeutschArbeitsblattOptions {
  thema: string
  selectedTaskTypes?: string[]
  taskCounts?: Record<string, number>
  cardLevels?: Record<string, string>
}

/**
 * Normalisiert Aufgabentyp-Strings (Keys oder deutsche UI-Labels) auf den internen Key
 */
export function normalizeDeutschTaskType(input: string): string {
  const norm = input.toLowerCase().trim()
  // Königsbuchstaben / Lückenwörter hat Vorrang vor "buchstabe"
  if (norm.includes('könig') || norm.includes('koenig') || norm.includes('lücke') || norm.includes('luecke') || norm.includes('vokal')) return 'lueckenwoerter'
  if (norm.includes('buchstabe') || norm.includes('nachspur')) return 'buchstaben_training'
  if (norm.includes('lautverbindung') || norm.includes('zwielaut') || norm.includes('mehrgraphem') || norm.includes('diphthong')) return 'lautverbindungen'
  if (norm.includes('malauftrag') || norm.includes('lese_mal') || norm.includes('lese-mal') || norm.includes('mal-auftrag')) return 'lese_mal_auftrag'
  if (norm.includes('abschreib')) return 'abschreib_uebung'
  if (norm.includes('gross') || norm.includes('groß') || norm.includes('kleinschreibung')) return 'gross_kleinschreibung'
  if (norm.includes('silbe') || norm.includes('bögen') || norm.includes('boegen')) return 'silbenboegen'
  if (norm.includes('anlaut') || norm.includes('hör') || norm.includes('hoer')) return 'anlaute'
  if (norm.includes('reim')) return 'reimwoerter'
  if (norm.includes('artikel') || norm.includes('begleiter')) return 'artikel_zuordnen'
  if (norm.includes('mehrzahl') || norm.includes('einzahl') || norm.includes('plural')) return 'einzahl_mehrzahl'
  if (norm.includes('schlangen')) return 'schlangensaetze'
  if (norm.includes('satzzeichen') || norm.includes('schlusszeichen') || norm.includes('punkt') || norm.includes('frage')) return 'satzzeichen'
  if (norm.includes('wortart') || norm.includes('tunwort') || norm.includes('namenwort') || norm.includes('nomen') || norm.includes('verb')) return 'wortarten_einfach'
  if (norm.includes('purzel') || norm.includes('schüttel') || norm.includes('schuettel')) return 'purzelwoerter'
  if (norm.includes('lese') || norm.includes('satz') || norm.includes('erstlesen')) return 'lesespur_einfach'
  return norm
}

/**
 * Generiert eine einzelne Deutsch-Aufgabe deterministisch nach Typ.
 * Garantiert, dass niemals auf Mathe-Generatoren zurückgegriffen wird!
 */
export function generateSingleDeutschTask(
  typeOrLabel: string,
  count = 4,
  thema?: string,
  niveau?: string
): GeneratedTask | null {
  const normType = normalizeDeutschTaskType(typeOrLabel)
  switch (normType) {
    case 'silbenboegen':
      return generateSilbenboegenTask(count, thema, niveau)
    case 'anlaute':
      return generateAnlauteTask(count, thema, niveau)
    case 'purzelwoerter':
      return generatePurzelwoerterTask(count, thema)
    case 'lueckenwoerter':
      return generateLueckenwoerterTask(count, thema, niveau)
    case 'lesespur_einfach':
      return generateLesespurTask(count, thema)
    case 'reimwoerter':
      return generateReimwoerterTask(count, thema)
    case 'artikel_zuordnen':
      return generateArtikelTask(count, thema)
    case 'einzahl_mehrzahl':
      return generateEinzahlMehrzahlTask(count, thema)
    case 'schlangensaetze':
      return generateSchlangensaetzeTask(count, thema)
    case 'satzzeichen':
      return generateSatzzeichenTask(count, thema)
    case 'wortarten_einfach':
      return generateWortartenTask(count, thema)
    case 'buchstaben_training':
      return generateBuchstabenTrainingTask(count, thema)
    case 'lautverbindungen':
      return generateLautverbindungenTask(count, thema)
    case 'lese_mal_auftrag':
      return generateLeseMalAuftragTask(count, thema)
    case 'abschreib_uebung':
      return generateAbschreibUebungTask(count, thema)
    case 'gross_kleinschreibung':
      return generateGrossKleinschreibungTask(count, thema)
    default:
      return generateSilbenboegenTask(count, thema)
  }
}

/**
 * Erstellt ein vollständiges, deterministisches Arbeitsblatt für Deutsch Klasse 1
 * basierend auf dem gewählten LehrplanPLUS-Thema und den selektierten Aufgabentypen.
 */
export function generateDeutschArbeitsblatt(
  options: GenerateDeutschArbeitsblattOptions
): GeneratedWorksheet {
  const { thema, selectedTaskTypes, taskCounts = {}, cardLevels = {} } = options

  // Thema im LehrplanPLUS Bayern nachschlagen
  const themaObj = findDeutschThema(thema, 1)

  // Aufgabentypen bestimmen (Priorität: Explizite Auswahl -> Default-Typen des Themas -> Fallback)
  let typesToGenerate: string[] = []
  if (selectedTaskTypes && selectedTaskTypes.length > 0) {
    typesToGenerate = [...selectedTaskTypes]
  } else if (themaObj && themaObj.defaultSelectedTypes.length > 0) {
    typesToGenerate = [...themaObj.defaultSelectedTypes]
  } else {
    typesToGenerate = ['silbenboegen', 'anlaute']
  }

  // Generierte Tasks sammeln
  const tasks: GeneratedTask[] = []
  let taskIdCounter = 1

  for (const rawType of typesToGenerate) {
    const type = normalizeDeutschTaskType(rawType)
    const count = taskCounts[rawType] || taskCounts[type] || (type === 'lesespur_einfach' || type === 'schlangensaetze' || type === 'abschreib_uebung' ? 3 : 4)

    const niveau = resolveCardNiveau(cardLevels, rawType, type, DEUTSCH_KEY_TO_LABEL_MAP)
    const hasDedicatedPool = type === 'silbenboegen' || type === 'anlaute' || type === 'lueckenwoerter'
    const generatedTask = hasDedicatedPool
      ? generateSingleDeutschTask(type, count, thema, niveau)
      : selectDeutschTaskForNiveau(c => generateSingleDeutschTask(type, c, thema, niveau), count, niveau)

    if (generatedTask) {
      generatedTask.id = taskIdCounter++
      tasks.push(generatedTask)
    }
  }

  // Titel aus dem Thema ableiten
  const displayTitle = themaObj
    ? `Deutsch 1. Klasse: ${themaObj.label}`
    : 'Deutsch 1. Klasse: Arbeitsblatt'

  return {
    titel: displayTitle,
    tasks,
  }
}
