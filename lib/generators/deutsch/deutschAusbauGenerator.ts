/**
 * LehrplanPLUS Bayern – Deutsch Vollausbau (K2–K4)
 * Fehlende Kernbereiche: Wörterbucharbeit (K2 & K4), Rechtschreib-Strategien (K3),
 * Aufsatz-Werkstatt (Vorgangsbeschreibung K3, Brief & Bildergeschichte K4) –
 * jeweils mit klaren Differenzierungsstufen AB I / AB II / AB III.
 */
import type { GeneratedTask } from '../../../types/tools'

export type DeutschAusbauType =
  | 'woerterbuch_abc_k2'
  | 'rechtschreib_strategien_3'
  | 'aufsatz_vorgang_3'
  | 'aufsatz_brief_4'
  | 'woerterbuch_profi_4'

export interface DeutschAusbauItem {
  id: string
  demandLevel: 'AB I' | 'AB II' | 'AB III'
  badge: string
  prompt: string
  words?: string[]
  hint?: string
  answer: string
  explanation?: string
}

const POOLS: Record<
  DeutschAusbauType,
  { title: string; instruction: string; items: Omit<DeutschAusbauItem, 'id'>[] }
> = {
  woerterbuch_abc_k2: {
    title: 'ABC & Wörterbuch-Training (Klasse 2)',
    instruction: 'Bearbeite die Aufgaben nach dem Alphabet (ABC). Achte bei gleichen Anfangsbuchstaben auf den zweiten Buchstaben.',
    items: [
      { demandLevel: 'AB I', badge: 'Buchstaben-Nachbarn', prompt: 'Schreibe den Buchstaben vor und nach dem M auf: ___ – M – ___', answer: 'L – M – N', explanation: 'Im ABC steht L vor M und N nach M.' },
      { demandLevel: 'AB I', badge: '1. Buchstabe', prompt: 'Ordne die Wörter nach dem ABC:', words: ['Sonne', 'Apfel', 'Maus', 'Ball'], answer: 'Apfel, Ball, Maus, Sonne' },
      { demandLevel: 'AB II', badge: '1. Buchstabe', prompt: 'Ordne die Wörter nach dem ABC:', words: ['Tisch', 'Igel', 'Hund', 'Vogel'], answer: 'Hund, Igel, Tisch, Vogel' },
      { demandLevel: 'AB II', badge: '2. Buchstabe', prompt: 'Alle Wörter starten mit B. Ordne nach dem 2. Buchstaben:', words: ['Blume', 'Ball', 'Biene', 'Brot'], answer: 'Ball, Biene, Blume, Brot' },
      { demandLevel: 'AB III', badge: '2. Buchstabe', prompt: 'Alle Wörter starten mit S. Ordne nach dem 2. Buchstaben:', words: ['Sonne', 'Sand', 'Stern', 'Silbe'], answer: 'Sand, Silbe, Sonne, Stern' },
      { demandLevel: 'AB III', badge: 'Wörterbuch-Suche', prompt: 'Welches Wort findest du im Wörterbuch am weitesten VORNE?', words: ['Koffer', 'Katze', 'Kino', 'Kuchen'], answer: 'Katze (Ka vor Ki, Ko, Ku)' },
    ],
  },
  rechtschreib_strategien_3: {
    title: 'Rechtschreib-Strategien: Verlängern & Ableiten (Klasse 3)',
    instruction: 'Nutze die Rechtschreib-Strategien (Verlängern oder Ableiten) und schreibe das richtige Wort plus Begründung auf.',
    items: [
      { demandLevel: 'AB I', badge: 'Verlängern (d/t)', prompt: 'Hun___ → Verlängere das Wort (Mehrzahl):', hint: 'ein Hund – zwei …', answer: 'Hund (zwei Hunde)' },
      { demandLevel: 'AB I', badge: 'Verlängern (b/p)', prompt: 'Kor___ → Verlängere das Wort (Mehrzahl):', hint: 'ein Korb – zwei …', answer: 'Korb (zwei Körbe)' },
      { demandLevel: 'AB II', badge: 'Verlängern (g/k)', prompt: 'Ber___ → Verlängere das Wort (Mehrzahl):', hint: 'ein Berg – zwei …', answer: 'Berg (zwei Berge)' },
      { demandLevel: 'AB II', badge: 'Ableiten (ä/e)', prompt: 'B___ume → Leite von einem verwandten Wort mit a/au ab:', hint: 'ein …', answer: 'Bäume (von Baum)' },
      { demandLevel: 'AB III', badge: 'Ableiten (äu/eu)', prompt: 'M___use → Leite von der Einzahl ab:', hint: 'eine …', answer: 'Mäuse (von Maus)' },
      { demandLevel: 'AB III', badge: 'Ableiten (ä/e)', prompt: 'k___lter → Leite von der Grundform ab:', hint: 'wie ist es?', answer: 'kälter (von kalt)' },
    ],
  },
  aufsatz_vorgang_3: {
    title: 'Aufsatz-Werkstatt: Vorgangsbeschreibung (Klasse 3)',
    instruction: 'Bringe die Schritte in die richtige Reihenfolge und formuliere klare, sachliche Sätze im Präsens.',
    items: [
      { demandLevel: 'AB I', badge: 'Satzanfänge', prompt: 'Ergänze einen passenden zeitlichen Satzanfang (Zuerst / Danach / Zum Schluss): "_______ wäschst du dir gründlich die Hände."', answer: 'Zuerst' },
      { demandLevel: 'AB I', badge: 'Reihenfolge (Obstsalat)', prompt: 'Nummeriere die Schritte richtig (1–3): A) Obst in Stücke schneiden · B) Äpfel und Birnen waschen · C) Alles in einer Schüssel mischen', answer: '1: B (waschen) → 2: A (schneiden) → 3: C (mischen)' },
      { demandLevel: 'AB II', badge: 'Satzanfänge', prompt: 'Verbinde den letzten Schritt einer Anleitung mit einem passenden Satzanfang: "_______ räumst du alle Werkzeuge wieder auf."', answer: 'Zum Schluss / Zuletzt' },
      { demandLevel: 'AB II', badge: 'Zeitform prüfen', prompt: 'In welcher Zeitform schreibt man eine Vorgangsbeschreibung (z. B. Rezept oder Bastelanleitung)?', words: ['Präsens (Gegenwart)', 'Präteritum (Vergangenheit)', 'Futur (Zukunft)'], answer: 'Präsens (Gegenwart)' },
      { demandLevel: 'AB III', badge: 'Reihenfolge (Zähne putzen)', prompt: 'Bringe in die richtige Reihenfolge (1–4): A) Mund ausspülen · B) Zahnpasta auf die Bürste geben · C) Alle Zahnflächen gründlich putzen · D) Zahnbürste abspülen', answer: '1: B → 2: C → 3: A → 4: D' },
      { demandLevel: 'AB III', badge: 'Präzise Verben', prompt: 'Ersetze das ungenaue Verb "machen" durch ein passendes Verb: "Das Papier in der Mitte _______."', words: ['falten', 'werfen', 'essen'], answer: 'falten' },
    ],
  },
  aufsatz_brief_4: {
    title: 'Aufsatz-Werkstatt: Brief, Einladung & Bildergeschichte (Klasse 4)',
    instruction: 'Prüfe die wichtigen Bausteine eines persönlichen Briefes und den Aufbau einer spannenden Geschichte.',
    items: [
      { demandLevel: 'AB I', badge: 'Briefkopf', prompt: 'Was steht bei einem persönlichen Brief ganz oben rechts?', words: ['Ort und Datum', 'Die Unterschrift', 'Die Postleitzahl allein'], answer: 'Ort und Datum (z. B. München, den 12. Mai 2026)' },
      { demandLevel: 'AB I', badge: 'Anrede', prompt: 'Setze das richtige Satzzeichen nach der Anrede und beginne den ersten Satz richtig: "Liebe Mia___ ___ch lade dich herzlich ein."', answer: 'Liebe Mia, ich lade dich herzlich ein. (Komma + kleingeschrieben)' },
      { demandLevel: 'AB II', badge: 'Einladung (W-Fragen)', prompt: 'Welche vier W-Fragen dürfen auf keiner Geburtstagseinladung fehlen?', answer: 'Wer lädt ein? Was wird gefeiert? Wann? Wo?' },
      { demandLevel: 'AB II', badge: 'Schlussformel', prompt: 'Steht nach einer Grußformel wie "Viele Grüße" ein Satzzeichen?', words: ['Kein Komma und kein Punkt', 'Immer ein Ausrufezeichen', 'Immer ein Doppelpunkt'], answer: 'Kein Komma und kein Punkt' },
      { demandLevel: 'AB III', badge: 'Bildergeschichte', prompt: 'Nenne die drei klassischen Teile einer gut aufgebauten Bildergeschichte in der richtigen Reihenfolge:', answer: '1. Einleitung (W-Fragen) · 2. Hauptteil (Spannung & Höhepunkt) · 3. Schluss (Lösung/Ende)' },
      { demandLevel: 'AB III', badge: 'Spannende Verben', prompt: 'Ersetze das langweilige Verb "gehen" für eine spannende Stelle: "Der Dieb _______ leise durch den dunklen Flur."', words: ['schleicht', 'schläft', 'sitzt'], answer: 'schleicht' },
    ],
  },
  woerterbuch_profi_4: {
    title: 'Wörterbucharbeit & Grundformen (Klasse 4)',
    instruction: 'Bilde die Nachschlageform (Grundform) für das Wörterbuch und ordne Wörter genau nach dem 2. und 3. Buchstaben.',
    items: [
      { demandLevel: 'AB I', badge: 'Grundform (Verb)', prompt: 'Unter welcher Grundform (Infinitiv) schlägst du "er sprang" im Wörterbuch nach?', answer: 'springen' },
      { demandLevel: 'AB I', badge: 'Grundform (Nomen)', prompt: 'Unter welcher Grundform (Einzahl) schlägst du "die Häuser" im Wörterbuch nach?', answer: 'Haus (das Haus)' },
      { demandLevel: 'AB II', badge: 'Grundform (Adjektiv)', prompt: 'Unter welcher Grundform schlägst du "am größten" im Wörterbuch nach?', answer: 'groß' },
      { demandLevel: 'AB II', badge: '3. Buchstabe', prompt: 'Ordne streng alphabetisch (achte auf den 3. Buchstaben):', words: ['Straße', 'Stuhl', 'Stern', 'Stamm'], answer: 'Stamm, Stern, Straße, Stuhl' },
      { demandLevel: 'AB III', badge: '3. Buchstabe', prompt: 'Ordne streng alphabetisch:', words: ['Blatt', 'Blume', 'Blitz', 'Bleistift'], answer: 'Blatt, Bleistift, Blitz, Blume' },
      { demandLevel: 'AB III', badge: 'Wortart-Abkürzung', prompt: 'Wofür stehen im Grundschulwörterbuch die Abkürzungen "m.", "f." und "n." neben Nomen?', answer: 'Artikel / Geschlecht: m. = der (männlich), f. = die (weiblich), n. = das (sächlich)' },
    ],
  },
}

export function generateDeutschAusbauTask(
  type: DeutschAusbauType,
  count = 4,
  seed = 0
): GeneratedTask {
  const pool = POOLS[type]
  const n = Number.isFinite(count) ? Math.max(1, Math.min(6, Math.floor(count))) : 4
  const start = (Number.isFinite(seed) ? seed >>> 0 : 0) % pool.items.length
  const items: DeutschAusbauItem[] = Array.from({ length: n }, (_, i) => {
    const raw = pool.items[(start + i) % pool.items.length]
    return {
      ...raw,
      id: `${type}-${i + 1}`,
    }
  })
  return {
    id: 1,
    type,
    title: pool.title,
    instruction: pool.instruction,
    items,
    solutionItems: items.map(it => ({ id: it.id, answer: it.answer, explanation: it.explanation })),
  }
}
