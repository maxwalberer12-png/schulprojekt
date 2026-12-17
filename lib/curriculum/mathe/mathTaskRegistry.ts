import type { MathCompetency } from './mathCompetencies'
import { MATH_DEMAND_TASK_LABELS } from './mathDemand'
import { MATHE_KEY_TO_LABEL } from './mathTaskLabels'

export const DECOMPOSITION_DEMAND_TYPES = ['rechenhaeuser', 'rechendreiecke', 'zahlenmauern', 'zwanzigerfeld'] as const
export const RELATION_DEMAND_TYPES = ['groesser_kleiner_gleich', 'nachbarzahlen', 'aufgabenfamilien', 'zahlenstrahl_20'] as const
export type DoubleHalfCard = 'verdoppeln_einzeln' | 'halbieren_einzeln' | 'kopfrechnen'
type PlannedType = typeof DECOMPOSITION_DEMAND_TYPES[number] | typeof RELATION_DEMAND_TYPES[number] | DoubleHalfCard | 'schuettelboxen' | 'analogieaufgaben' | 'zehnerstopp' | 'sachaufgaben' | 'zahlenraetsel' | 'geometrie_formen_zaehlen' | 'geometrie_muster' | 'punktgitter_figuren' | 'punktgitter_spiegeln' | 'raum_gitter_orientierung' | 'raum_pfeile_zaehlen' | 'raum_gitter_zeichnen' | 'geld_zaehlen' | 'geld_rechnen' | 'geld_vergleich' | 'uhrzeit_ablesen' | 'uhrzeit_zeichnen' | 'wochentage' | 'strichliste_ablesen' | 'strichliste_zeichnen' | 'strichliste_zaehlen' | 'zahlenkreuz_k2' | 'stellenwertraetsel_k2' | 'nachbarzehner_einzeln_k2' | 'hunderterfeld_zaehlen' | 'hunderterfeld_ergaenzen100' | 'zehnerstangen_einer' | 'stellenwert_ze_einzeln' | 'ergaenzen100' | 'nachbarzahlen_k2' | 'zahlenfolgen' | 'halbschriftlich_addition_k2' | 'halbschriftlich_subtraktion_k2' | 'kopfrechnen_k2' | 'einmaleins_punktefeld' | 'einmaleins' | 'einmaleins_kernaufgaben' | 'einmaleins_quadratzahlen' | 'einmaleins_tauschaufgaben' | 'division' | 'division_rest' | 'einmaleins_umkehr' | 'geld_komma' | 'geld_rueckgeld' | 'geld_vergleich_k2' | 'laengen_messen' | 'laengen_umrechnen' | 'laengen_vergleich' | 'uhrzeit_ablesen_k2' | 'uhrzeit_zeichnen_k2' | 'zeitspannen_k2' | 'kalender_datum' | 'geometrie_koerper' | 'koerpernetze' | 'achsensymmetrie' | 'diagramm_k2' | 'tabelle_k2' | 'kombinatorik_k2' | 'sachaufgaben_k2' | 'stellenwert_hze_einzeln' | 'zahlwoerter_k3' | 'dienes_tausender' | 'nachbarzahlen_k3' | 'zahlenstrahl_1000' | 'runden_zehner_k3' | 'runden_hunderter_k3' | 'zahlen_vergleichen_k3' | 'zahlen_ordnen_k3' | 'halbschriftlich_addition_k3' | 'halbschriftlich_subtraktion_k3' | 'kopfrechnen_k3' | 'zahlenmauern_k3' | 'schriftlich_addition' | 'schriftlich_subtraktion' | 'schriftlich_fehlende_ziffern' | 'ueberschlag_kontrolle' | 'zehner_einmaleins' | 'halbschriftlich_multiplikation' | 'halbschriftlich_division' | 'laengen_umrechnen_einzeln_k3' | 'laengen_ergaenzen_km' | 'laengen_komma_k3' | 'rechnen_laengen' | 'gewichte_umrechnen_einzeln_k3' | 'gewichte_ergaenzen_kg' | 'waagen_gewicht' | 'waagen_ergaenzen_kg' | 'messbecher_fuellstand' | 'hohlmasse_ergaenzen_liter' | 'zeitpunkt_zeitdauer' | 'zeiteinheiten_k3' | 'geld_schriftlich' | 'wuerfelnetze' | 'wuerfelgebaeude_bauplan' | 'achsensymmetrie_k3' | 'rechte_winkel_parallelen' | 'balkendiagramm_k3' | 'wahrscheinlichkeit_k3' | 'kombinatorik_baumdiagramm' | 'sachaufgaben_k3' | 'stellenwert_million' | 'runden' | 'schriftlich_multiplikation' | 'schriftlich_division' | 'flaecheninhalt_einzeln' | 'umfang_einzeln' | 'laengen_komma_k4' | 'laengen_umrechnen_k4' | 'rechnen_laengen_k4' | 'gewichte_umrechnen_k4' | 'bruchteile_groessen_k4' | 'rechnen_gewichte_k4' | 'gewichte_hohlmasse' | 'tabellen' | 'sachaufgaben_k4'
type References = [MathCompetency, ...MathCompetency[]]

function card(type: string, ...competencies: References) {
  return {
    type, label: MATHE_KEY_TO_LABEL[type] || type, competencies,
    blockLabel: MATH_DEMAND_TASK_LABELS[type] as string | undefined,
    individual: false, legacyOnly: false, review: false,
  }
}
function planned(type: PlannedType, ...refs: References) {
  return { ...card(type, ...refs), individual: true }
}
function legacy(type: string, ...refs: References) {
  return { ...card(type, ...refs), legacyOnly: true }
}
// Wiederholung aus dem früheren Doppeljahrgang, kein eigener M3/4-Nachweis.
function review(type: string, ...refs: References) {
  return { ...card(type, ...refs), review: true }
}
function plannedReview(type: PlannedType, ...refs: References) {
  return { ...planned(type, ...refs), review: true }
}

export interface MathTopicModule {
  id: string
  grade: 1 | 2 | 3 | 4
  title: string
  maxNumber: number
  allowCarry: boolean
  defaultSelectedTypes?: string[]
  defaultCount?: number
  cards: ReturnType<typeof card>[]
}

// Reihenfolge ist die Kartenreihenfolge. Zuordnungen sind Prüfziele, keine Freigaben.
export const MATH_TASK_REGISTRY: MathTopicModule[] = [
  {
    id: 'k1_zr10_zerlegung', grade: 1, title: 'Zahlzerlegung & Verliebte Zahlen zur 10 (ZR 10)',
    maxNumber: 10, allowCarry: false,
    cards: [
      planned('schuettelboxen', 'M1/2 1.1/6'),
      planned('rechenhaeuser', 'M1/2 1.1/6'),
      planned('rechendreiecke', 'M1/2 1.1/6'),
      planned('zahlenmauern', 'M1/2 1.1/6'),
      planned('zwanzigerfeld', 'M1/2 1.1/6', 'M1/2 1.1/3'),
      planned('kopfrechnen', 'M1/2 1.1/6', 'M1/2 1.2/2'),
      legacy('zerlegung_entdecken', 'M1/2 1.1/6'),
    ],
  },
  {
    id: 'k1_zr10_plusminus', grade: 1, title: 'Plus- und Minusaufgaben im ZR 10',
    maxNumber: 10, allowCarry: false,
    cards: [
      planned('kopfrechnen', 'M1/2 1.2/2'),
      planned('groesser_kleiner_gleich', 'M1/2 1.1/2'),
      planned('nachbarzahlen', 'M1/2 1.1/2'),
      planned('aufgabenfamilien', 'M1/2 1.2/1'),
      card('plusminus_entdecken', 'M1/2 1.2/5', 'M1/2 1.2/6'),
    ],
  },
  {
    id: 'k1_zr20_orientierung', grade: 1, title: 'Orientierung im ZR 20 (Vorgänger, Nachfolger, Zahlen vergleichen)',
    maxNumber: 20, allowCarry: true, defaultCount: 2,
    cards: [
      planned('nachbarzahlen', 'M1/2 1.1/2'),
      planned('groesser_kleiner_gleich', 'M1/2 1.1/2'),
      planned('zahlenstrahl_20', 'M1/2 1.1/2'),
      card('orientierung_entdecken', 'M1/2 1.1/2'),
    ],
  },
  {
    id: 'k1_zr20_ohne_uebergang', grade: 1, title: 'Plus und Minus ohne Zehnerübergang (ZR 20)',
    maxNumber: 20, allowCarry: false,
    cards: [
      planned('kopfrechnen', 'M1/2 1.2/2', 'M1/2 1.2/5', 'M1/2 1.2/6'),
      planned('analogieaufgaben', 'M1/2 1.2/2', 'M1/2 1.2/7'),
      planned('zahlenmauern', 'M1/2 1.2/2', 'M1/2 1.2/7'),
      planned('rechendreiecke', 'M1/2 1.2/2', 'M1/2 1.2/7'),
      planned('rechenhaeuser', 'M1/2 1.1/6', 'M1/2 1.2/7'),
      card('ohne_uebergang_entdecken', 'M1/2 1.2/2', 'M1/2 1.2/5'),
    ],
  },
  {
    id: 'k1_zr20_verdoppeln_halbieren', grade: 1, title: 'Verdoppeln und Halbieren bis 20',
    maxNumber: 20, allowCarry: true, defaultCount: 2,
    cards: [
      planned('verdoppeln_einzeln', 'M1/2 1.2/2', 'M1/2 1.2/5', 'M1/2 1.2/7'),
      planned('halbieren_einzeln', 'M1/2 1.2/2', 'M1/2 1.2/6', 'M1/2 1.2/7'),
      planned('kopfrechnen', 'M1/2 1.2/2', 'M1/2 1.2/5', 'M1/2 1.2/7'),
      card('verdoppeln_entdecken', 'M1/2 1.2/5'),
    ],
  },
  {
    id: 'k1_zr20_mit_uebergang', grade: 1, title: 'Mit Zehnerübergang (Zehnerstopp über die 10)',
    maxNumber: 20, allowCarry: true,
    cards: [
      planned('zehnerstopp', 'M1/2 1.2/5', 'M1/2 1.2/6'),
      planned('aufgabenfamilien', 'M1/2 1.2/1', 'M1/2 1.2/5'),
      planned('zahlenmauern', 'M1/2 1.2/2', 'M1/2 1.2/7'),
      planned('rechendreiecke', 'M1/2 1.2/2', 'M1/2 1.2/7'),
      card('zehneruebergang_entdecken', 'M1/2 1.2/5', 'M1/2 1.2/6'),
    ],
  },
  {
    id: 'k1_geld', grade: 1, title: 'Größen: Geld – Euro und Cent bis 20 €',
    maxNumber: 20, allowCarry: true,
    cards: [
      planned('geld_zaehlen', 'M1/2 3.1/3'),
      planned('geld_rechnen', 'M1/2 3.2/3'),
      planned('geld_vergleich', 'M1/2 3.2/2'),
      card('geld_entdecken', 'M1/2 3.2/3', 'M1/2 3.3/2'),
    ],
  },
  {
    id: 'k1_groessen_zeit', grade: 1, title: 'Größen: Zeit & Uhrzeit (volle Stunden, Wochentage)',
    maxNumber: 20, allowCarry: true,
    cards: [
      planned('uhrzeit_ablesen', 'M1/2 3.1/6'),
      planned('uhrzeit_zeichnen', 'M1/2 3.1/6'),
      planned('wochentage', 'M1/2 3.1/6'),
      card('zeit_entdecken', 'M1/2 3.1/6'),
    ],
  },
  {
    id: 'k1_geometrie_formen', grade: 1, title: 'Geometrie: Formen erkennen & Musterreihen',
    maxNumber: 20, allowCarry: true,
    cards: [
      planned('geometrie_formen_zaehlen', 'M1/2 2.2/3'),
      planned('geometrie_muster', 'M1/2 2.4/2'),
      planned('punktgitter_figuren', 'M1/2 2.3/1'),
      planned('punktgitter_spiegeln', 'M1/2 2.3/3'),
      card('formen_entdecken', 'M1/2 2.2/1', 'M1/2 2.2/2', 'M1/2 2.2/4', 'M1/2 2.2/5', 'M1/2 2.2/6', 'M1/2 2.2/7', 'M1/2 2.3/2', 'M1/2 2.4/1', 'M1/2 2.1/4'),
    ],
  },
  {
    id: 'k1_geometrie_lage', grade: 1, title: 'Geometrie: Raum- & Lagebeziehungen (3x3-Gitter, Pfeile)',
    maxNumber: 20, allowCarry: true,
    cards: [
      planned('raum_gitter_orientierung', 'M1/2 2.1/1'),
      planned('raum_pfeile_zaehlen', 'M1/2 2.1/2'),
      planned('raum_gitter_zeichnen', 'M1/2 2.1/2'),
      card('lage_entdecken', 'M1/2 2.1/1', 'M1/2 2.1/2', 'M1/2 2.1/3'),
    ],
  },
  {
    id: 'k1_daten_strichlisten', grade: 1, title: 'Daten & Zufall: Strichlisten & Zählen',
    maxNumber: 20, allowCarry: true,
    cards: [
      planned('strichliste_ablesen', 'M1/2 4.1/2'),
      planned('strichliste_zeichnen', 'M1/2 4.1/1'),
      planned('strichliste_zaehlen', 'M1/2 4.1/1'),
      card('daten_entdecken', 'M1/2 4.1/1', 'M1/2 4.1/3', 'M1/2 4.2/1', 'M1/2 4.2/2'),
    ],
  },
  {
    id: 'k1_sachaufgaben', grade: 1, title: 'Rechengeschichten & Sachaufgaben im ZR 20',
    maxNumber: 20, allowCarry: true,
    cards: [
      planned('sachaufgaben', 'M1/2 1.3/1', 'M1/2 1.3/2', 'M1/2 1.3/3'),
      card('sachaufgaben_entdecken', 'M1/2 1.3/1', 'M1/2 1.3/2', 'M1/2 1.3/3', 'M1/2 1.3/4', 'M1/2 1.3/5'),
    ],
  },
  {
    id: 'k2_zr100_orientierung', grade: 2, title: 'Orientierung im Hunderterraum & Stellenwerte (Z/E)',
    maxNumber: 100, allowCarry: true,
    cards: [
      planned('zahlenkreuz_k2', 'M1/2 1.1/2'),
      planned('stellenwertraetsel_k2', 'M1/2 1.1/4'),
      planned('nachbarzehner_einzeln_k2', 'M1/2 1.1/2'),
      planned('hunderterfeld_zaehlen', 'M1/2 1.1/3'),
      planned('hunderterfeld_ergaenzen100', 'M1/2 1.1/6'),
      planned('zehnerstangen_einer', 'M1/2 1.1/4'),
      planned('stellenwert_ze_einzeln', 'M1/2 1.1/4'),
      planned('ergaenzen100', 'M1/2 1.1/6'),
      planned('nachbarzahlen_k2', 'M1/2 1.1/2'),
      card('stellenwerte_entdecken_k2', 'M1/2 1.1/1', 'M1/2 1.1/3', 'M1/2 1.1/4', 'M1/2 1.1/5'),
    ],
  },
  {
    id: 'k2_zahlenfolgen_zahlenstrahl', grade: 2, title: 'Zahlenfolgen, Nachbarzahlen und Vergleiche bis 100',
    maxNumber: 100, allowCarry: true,
    cards: [
      planned('zahlenfolgen', 'M1/2 1.1/2'),
      planned('nachbarzahlen_k2', 'M1/2 1.1/2'),
      planned('groesser_kleiner_gleich', 'M1/2 1.1/2'),
      card('zahlenfolgen_entdecken_k2', 'M1/2 1.1/2', 'M1/2 1.2/7'),
    ],
  },
  {
    id: 'k2_basic_multiply', grade: 2, title: 'Einmaleins · Multiplikation',
    maxNumber: 100, allowCarry: true, defaultSelectedTypes: [],
    cards: [
      card('basic_multiply', 'M1/2 1.2/3'),
      card('basic_multiply_missing', 'M1/2 1.2/3'),
    ],
  },
  {
    id: 'k2_basic_divide', grade: 2, title: 'Teilen · Division',
    maxNumber: 100, allowCarry: true, defaultSelectedTypes: [],
    cards: [
      card('basic_divide', 'M1/2 1.2/3'),
      card('basic_divide_missing', 'M1/2 1.2/3'),
    ],
  },
  {
    id: 'k2_zr100_plusminus', grade: 2, title: 'Addition & Subtraktion (Halbschriftlich & Zehnerübergang)',
    maxNumber: 100, allowCarry: true,
    cards: [
      planned('halbschriftlich_addition_k2', 'M1/2 1.2/5'),
      planned('halbschriftlich_subtraktion_k2', 'M1/2 1.2/5'),
      planned('kopfrechnen_k2', 'M1/2 1.2/2'),
      planned('zahlenmauern', 'M1/2 1.2/2'),
      card('plusminus_entdecken_k2', 'M1/2 1.2/5', 'M1/2 1.2/6'),
    ],
  },
  {
    id: 'k2_einmaleins_kern', grade: 2, title: 'Kleines 1×1: Kernaufgaben & Punktefelder',
    maxNumber: 100, allowCarry: true,
    cards: [
      planned('einmaleins_punktefeld', 'M1/2 1.2/1'),
      planned('einmaleins', 'M1/2 1.2/3'),
      planned('einmaleins_kernaufgaben', 'M1/2 1.2/3'),
      planned('einmaleins_quadratzahlen', 'M1/2 1.2/3'),
      planned('einmaleins_tauschaufgaben', 'M1/2 1.2/4'),
      card('einmaleins_entdecken_k2', 'M1/2 1.2/3', 'M1/2 1.2/4'),
    ],
  },
  {
    id: 'k2_division_umkehr', grade: 2, title: 'Division & Division mit Rest (Aufgabenfamilien)',
    maxNumber: 100, allowCarry: true,
    cards: [
      planned('division', 'M1/2 1.2/1'),
      planned('division_rest', 'M1/2 1.2/1'),
      planned('einmaleins_umkehr', 'M1/2 1.2/3'),
      card('division_entdecken_k2', 'M1/2 1.2/4', 'M1/2 1.2/6'),
    ],
  },
  {
    id: 'k2_geld_komma', grade: 2, title: 'Größen: Geld mit Komma (€/ct) & Rückgeld',
    maxNumber: 100, allowCarry: true,
    cards: [
      planned('geld_komma', 'M1/2 3.2/3'),
      planned('geld_rueckgeld', 'M1/2 3.2/3'),
      planned('geld_vergleich_k2', 'M1/2 3.2/2'),
      card('geld_entdecken_k2', 'M1/2 3.1/3', 'M1/2 3.2/3', 'M1/2 3.3/2'),
    ],
  },
  {
    id: 'k2_laengen_messen', grade: 2, title: 'Größen: Längen messen & vergleichen (m und cm)',
    maxNumber: 100, allowCarry: true,
    cards: [
      planned('laengen_messen', 'M1/2 3.1/2'),
      planned('laengen_umrechnen', 'M1/2 3.1/4'),
      planned('laengen_vergleich', 'M1/2 3.2/2'),
      card('laengen_entdecken_k2', 'M1/2 3.1/1', 'M1/2 3.1/2', 'M1/2 3.1/5', 'M1/2 3.2/1', 'M1/2 3.1/4', 'M1/2 3.3/2'),
    ],
  },
  {
    id: 'k2_uhrzeit_kalender', grade: 2, title: 'Größen: Uhrzeit, Zeitspannen & Kalender',
    maxNumber: 100, allowCarry: true,
    cards: [
      planned('uhrzeit_ablesen_k2', 'M1/2 3.1/6'),
      planned('uhrzeit_zeichnen_k2', 'M1/2 3.1/6'),
      planned('zeitspannen_k2', 'M1/2 3.1/6'),
      planned('kalender_datum', 'M1/2 3.1/6'),
      card('zeit_entdecken_k2', 'M1/2 3.1/6', 'M1/2 3.3/1', 'M1/2 3.1/2', 'M1/2 3.1/4', 'M1/2 3.2/2', 'M1/2 3.3/3'),
    ],
  },
  {
    id: 'k2_geometrie_koerper', grade: 2, title: 'Geometrie: Körperformen, Netze & Achsensymmetrie',
    maxNumber: 100, allowCarry: true,
    cards: [
      planned('geometrie_koerper', 'M1/2 2.2/5'),
      planned('koerpernetze', 'M1/2 2.2/6'),
      planned('achsensymmetrie', 'M1/2 2.3/2'),
      card('koerper_symmetrie_entdecken_k2', 'M1/2 2.2/2', 'M1/2 2.2/6', 'M1/2 2.3/2', 'M1/2 2.3/3'),
    ],
  },
  {
    id: 'k2_flaechen_umfaenge', grade: 2, title: 'Geometrie: Flächen und Randlängen handelnd vergleichen',
    maxNumber: 100, allowCarry: true, defaultSelectedTypes: ['flaechen_rand_entdecken_k2'],
    cards: [
      card('flaechen_rand_entdecken_k2', 'M1/2 2.5/1', 'M1/2 2.5/2'),
    ],
  },
  {
    id: 'k2_daten_kombinatorik', grade: 2, title: 'Daten, Häufigkeiten & Kombinatorik',
    maxNumber: 100, allowCarry: true,
    cards: [
      planned('diagramm_k2', 'M1/2 4.1/2'),
      planned('tabelle_k2', 'M1/2 4.1/2'),
      planned('kombinatorik_k2', 'M1/2 1.3/6'),
      card('daten_entdecken_k2', 'M1/2 4.1/1', 'M1/2 4.1/3', 'M1/2 4.2/1', 'M1/2 4.2/2'),
    ],
  },
  {
    id: 'k2_sachaufgaben', grade: 2, title: 'Text- & Sachaufgaben im ZR 100',
    maxNumber: 100, allowCarry: true,
    cards: [
      planned('sachaufgaben_k2', 'M1/2 1.3/2'),
      card('sachaufgaben_entdecken_k2', 'M1/2 1.3/1', 'M1/2 1.3/3', 'M1/2 1.3/4', 'M1/2 1.3/5', 'M1/2 1.3/6', 'M1/2 3.3/1', 'M1/2 3.3/2', 'M1/2 3.3/3'),
    ],
  },
  {
    id: 'k3_zr1000_orientierung', grade: 3, title: 'Orientierung im ZR 1.000 & Stellenwerttafel (HZE)',
    maxNumber: 1000, allowCarry: true,
    cards: [
      planned('stellenwert_hze_einzeln', 'M3/4 1.1/3'),
      planned('zahlwoerter_k3', 'M3/4 1.1/3'),
      planned('dienes_tausender', 'M3/4 1.1/3'),
      planned('nachbarzahlen_k3', 'M3/4 1.1/1'),
      planned('zahlenstrahl_1000', 'M3/4 1.1/1'),
      planned('runden_zehner_k3', 'M3/4 1.1/1'),
      planned('runden_hunderter_k3', 'M3/4 1.1/1'),
      planned('zahlen_vergleichen_k3', 'M3/4 1.1/1'),
      planned('zahlen_ordnen_k3', 'M3/4 1.1/1'),
      card('orientierung_entdecken_k3', 'M3/4 1.1/2', 'M3/4 1.1/3', 'M3/4 1.1/4', 'M3/4 1.1/5'),
    ],
  },
  {
    id: 'k3_zr1000_halbschriftlich', grade: 3, title: 'Halbschriftliche Addition & Subtraktion',
    maxNumber: 1000, allowCarry: true,
    cards: [
      planned('halbschriftlich_addition_k3', 'M3/4 1.2/4'),
      planned('halbschriftlich_subtraktion_k3', 'M3/4 1.2/4'),
      planned('kopfrechnen_k3', 'M3/4 1.2/3'),
      planned('zahlenmauern_k3', 'M3/4 1.2/3'),
      card('plusminus_entdecken_k3', 'M3/4 1.2/4', 'M3/4 1.2/5', 'M3/4 1.2/8'),
    ],
  },
  {
    id: 'k3_zr1000_schriftlich', grade: 3, title: 'Schriftliche Addition & Subtraktion (im Raster)',
    maxNumber: 1000, allowCarry: true,
    cards: [
      planned('schriftlich_addition', 'M3/4 1.2/6'),
      planned('schriftlich_subtraktion', 'M3/4 1.2/6'),
      planned('schriftlich_fehlende_ziffern', 'M3/4 1.2/6'),
      planned('ueberschlag_kontrolle', 'M3/4 1.2/7'),
      card('schriftlich_entdecken_k3', 'M3/4 1.2/6', 'M3/4 1.2/7'),
    ],
  },
  {
    id: 'k3_basic_multiply', grade: 3, title: 'Einmaleins · Multiplikation',
    maxNumber: 1000, allowCarry: true, defaultSelectedTypes: [],
    cards: [
      card('basic_multiply', 'M3/4 1.2/1'),
      card('basic_multiply_missing', 'M3/4 1.2/1'),
    ],
  },
  {
    id: 'k3_basic_divide', grade: 3, title: 'Teilen · Division',
    maxNumber: 1000, allowCarry: true, defaultSelectedTypes: [],
    cards: [
      card('basic_divide', 'M3/4 1.2/1'),
      card('basic_divide_missing', 'M3/4 1.2/1'),
    ],
  },
  {
    id: 'k3_mult_div', grade: 3, title: 'Multiplikation & Division (Zehner-1×1 & halbschriftlich)',
    maxNumber: 1000, allowCarry: true,
    cards: [
      planned('zehner_einmaleins', 'M3/4 1.2/2'),
      planned('halbschriftlich_multiplikation', 'M3/4 1.2/4'),
      planned('halbschriftlich_division', 'M3/4 1.2/4'),
      card('mult_div_entdecken_k3', 'M3/4 1.2/2', 'M3/4 1.2/3', 'M3/4 1.2/4', 'M3/4 1.2/8', 'M3/4 1.2/9'),
    ],
  },
  {
    id: 'k3_geometrie', grade: 3, title: 'Geometrie: Körpernetze, Würfelgebäude & Baupläne',
    maxNumber: 1000, allowCarry: true,
    cards: [
      planned('wuerfelnetze', 'M3/4 2.2/3'),
      planned('wuerfelgebaeude_bauplan', 'M3/4 2.1/3'),
      planned('achsensymmetrie_k3', 'M3/4 2.3/3'),
      planned('rechte_winkel_parallelen', 'M3/4 2.2/5'),
      card('geometrie_entdecken_k3', 'M3/4 2.1/3', 'M3/4 2.1/4', 'M3/4 2.2/1', 'M3/4 2.2/2', 'M3/4 2.2/3', 'M3/4 2.2/4', 'M3/4 2.2/5', 'M3/4 2.3/1', 'M3/4 2.3/2', 'M3/4 2.4/1', 'M3/4 2.4/2', 'M3/4 2.5/1'),
    ],
  },
  {
    id: 'k3_groessen_laengen', grade: 3, title: 'Größen: Längen (mm, cm, m, km) & Kommaschreibweise',
    maxNumber: 1000, allowCarry: true,
    cards: [
      planned('laengen_umrechnen_einzeln_k3', 'M3/4 3.1/3'),
      planned('laengen_ergaenzen_km', 'M3/4 3.1/3'),
      planned('laengen_komma_k3', 'M3/4 3.1/2'),
      planned('rechnen_laengen', 'M3/4 3.3/2'),
      card('laengen_entdecken_k3', 'M3/4 3.1/1', 'M3/4 3.2/1', 'M3/4 3.2/2'),
    ],
  },
  {
    id: 'k3_groessen_gewichte', grade: 3, title: 'Größen: Gewichte (g, kg, t) & Waagen',
    maxNumber: 1000, allowCarry: true,
    cards: [
      planned('gewichte_umrechnen_einzeln_k3', 'M3/4 3.1/3'),
      planned('gewichte_ergaenzen_kg', 'M3/4 3.1/3'),
      planned('waagen_gewicht', 'M3/4 3.1/1'),
      planned('waagen_ergaenzen_kg', 'M3/4 3.1/3'),
      card('gewichte_entdecken_k3', 'M3/4 3.1/1', 'M3/4 3.2/1', 'M3/4 3.2/2'),
    ],
  },
  {
    id: 'k3_groessen_hohlmasse', grade: 3, title: 'Größen: Hohlmaße (ml, l) & Messbecher',
    maxNumber: 1000, allowCarry: true,
    cards: [
      planned('messbecher_fuellstand', 'M3/4 3.1/1'),
      planned('hohlmasse_ergaenzen_liter', 'M3/4 3.1/3'),
      card('hohlmasse_entdecken_k3', 'M3/4 3.1/1', 'M3/4 3.2/1', 'M3/4 3.2/2'),
    ],
  },
  {
    id: 'k3_groessen_zeit', grade: 3, title: 'Größen: Zeit (Sekunden, Minuten, Stunden, Zeitspannen)',
    maxNumber: 1000, allowCarry: true,
    cards: [
      planned('zeitpunkt_zeitdauer', 'M3/4 3.1/4'),
      planned('zeiteinheiten_k3', 'M3/4 3.1/3'),
      card('zeit_entdecken_k3', 'M3/4 3.1/4', 'M3/4 3.3/1'),
    ],
  },
  {
    id: 'k3_groessen_geld', grade: 3, title: 'Größen: Geld (schriftliches Rechnen mit Komma)',
    maxNumber: 1000, allowCarry: true,
    cards: [
      planned('geld_schriftlich', 'M3/4 3.3/2'),
      card('geld_entdecken_k3', 'M3/4 3.3/2', 'M3/4 3.3/4'),
    ],
  },
  {
    id: 'k3_daten_zufall', grade: 3, title: 'Daten, Diagramme & Wahrscheinlichkeit',
    maxNumber: 1000, allowCarry: true,
    cards: [
      planned('balkendiagramm_k3', 'M3/4 4.1/2'),
      planned('wahrscheinlichkeit_k3', 'M3/4 4.2/1'),
      planned('kombinatorik_baumdiagramm', 'M3/4 1.3/7'),
      card('daten_entdecken_k3', 'M3/4 4.1/1', 'M3/4 4.1/3', 'M3/4 4.1/4', 'M3/4 4.1/5', 'M3/4 4.2/1', 'M3/4 4.2/2'),
    ],
  },
  {
    id: 'k3_sachaufgaben', grade: 3, title: 'Sachaufgaben im ZR 1.000 (Frage, Rechnung, Antwort)',
    maxNumber: 1000, allowCarry: true,
    cards: [
      planned('sachaufgaben_k3', 'M3/4 1.3/2'),
      card('sachaufgaben_entdecken_k3', 'M3/4 1.3/1', 'M3/4 1.3/2', 'M3/4 1.3/3', 'M3/4 1.3/4', 'M3/4 1.3/5', 'M3/4 1.3/7'),
    ],
  },
  {
    id: 'k4_zr1m_orientierung', grade: 4, title: 'Orientierung im ZR bis 1.000.000 & Stellenwerttafel (M bis E)',
    maxNumber: 1000000, allowCarry: true,
    cards: [
      planned('stellenwert_million', 'M3/4 1.1/3'),
      planned('runden', 'M3/4 1.1/1'),
      planned('groesser_kleiner_gleich', 'M3/4 1.1/1'),
      card('orientierung_entdecken_k4', 'M3/4 1.1/1', 'M3/4 1.1/2', 'M3/4 1.1/3', 'M3/4 1.1/4', 'M3/4 1.1/5'),
    ],
  },
  {
    id: 'k4_zr1m_schriftlich_add_sub', grade: 4, title: 'Schriftliche Addition & Subtraktion bis 1.000.000',
    maxNumber: 1000000, allowCarry: true,
    cards: [
      planned('schriftlich_addition', 'M3/4 1.2/6'),
      planned('schriftlich_subtraktion', 'M3/4 1.2/6'),
      planned('ueberschlag_kontrolle', 'M3/4 1.2/7'),
      card('schriftlich_entdecken_k4', 'M3/4 1.2/6', 'M3/4 1.2/7'),
    ],
  },
  {
    id: 'k4_basic_multiply', grade: 4, title: 'Einmaleins · Multiplikation',
    maxNumber: 1000000, allowCarry: true, defaultSelectedTypes: [],
    cards: [
      card('basic_multiply', 'M3/4 1.2/1'),
      card('basic_multiply_missing', 'M3/4 1.2/1'),
    ],
  },
  {
    id: 'k4_basic_divide', grade: 4, title: 'Teilen · Division',
    maxNumber: 1000000, allowCarry: true, defaultSelectedTypes: [],
    cards: [
      card('basic_divide', 'M3/4 1.2/1'),
      card('basic_divide_missing', 'M3/4 1.2/1'),
    ],
  },
  {
    id: 'k4_schriftlich_multiplikation', grade: 4, title: 'Schriftliche Multiplikation (mehrstellig im Raster)',
    maxNumber: 1000000, allowCarry: true,
    cards: [
      planned('schriftlich_multiplikation', 'M3/4 1.2/6'),
      card('multiplikation_entdecken_k4', 'M3/4 1.2/6', 'M3/4 1.2/7', 'M3/4 1.2/8'),
    ],
  },
  {
    id: 'k4_schriftlich_division', grade: 4, title: 'Schriftliche Division (mehrstellig im Raster)',
    maxNumber: 1000000, allowCarry: true,
    cards: [
      planned('schriftlich_division', 'M3/4 1.2/6'),
      card('division_entdecken_k4', 'M3/4 1.2/6', 'M3/4 1.2/7'),
    ],
  },
  {
    id: 'k4_flaeche_umfang', grade: 4, title: 'Geometrie: Flächeninhalt & Umfang (Rechteck & Quadrat)',
    maxNumber: 1000000, allowCarry: true,
    cards: [
      plannedReview('flaecheninhalt_einzeln', 'M1/2 2.5/1'),
      plannedReview('umfang_einzeln', 'M1/2 2.5/2'),
      card('flaechen_entdecken_k4', 'M3/4 2.1/2', 'M3/4 2.2/5', 'M3/4 2.1/1'),
    ],
  },
  {
    id: 'k4_geometrie_koerper', grade: 4, title: 'Geometrie: Körperformen & Raumvorstellung',
    maxNumber: 1000000, allowCarry: true,
    cards: [
      planned('geometrie_koerper', 'M3/4 2.2/1'),
      card('raum_entdecken_k4', 'M3/4 2.1/3', 'M3/4 2.1/4', 'M3/4 2.5/1'),
    ],
  },
  {
    id: 'k4_groessen_laengen', grade: 4, title: 'Größen: Große Längeneinheiten mit Komma (km, m, dm, cm, mm)',
    maxNumber: 1000000, allowCarry: true,
    cards: [
      planned('laengen_komma_k4', 'M3/4 3.1/2'),
      planned('laengen_umrechnen_k4', 'M3/4 3.1/3'),
      planned('rechnen_laengen_k4', 'M3/4 3.3/2'),
      card('laengen_entdecken_k4', 'M3/4 3.1/1', 'M3/4 3.2/1', 'M3/4 3.2/2'),
    ],
  },
  {
    id: 'k4_groessen_gewichte', grade: 4, title: 'Größen: Gewichte & Bruchteile (t, kg, g)',
    maxNumber: 1000000, allowCarry: true,
    cards: [
      planned('gewichte_umrechnen_k4', 'M3/4 3.1/3'),
      planned('bruchteile_groessen_k4', 'M3/4 3.2/3'),
      planned('rechnen_gewichte_k4', 'M3/4 3.3/2'),
      card('gewichte_entdecken_k4', 'M3/4 3.1/3', 'M3/4 3.2/3'),
    ],
  },
  {
    id: 'k4_groessen_hohlmasse', grade: 4, title: 'Größen: Hohlmaße & gemischte Einheiten',
    maxNumber: 1000000, allowCarry: true,
    cards: [
      planned('gewichte_hohlmasse', 'M3/4 3.1/3'),
      card('hohlmasse_entdecken_k4', 'M3/4 3.1/3', 'M3/4 3.2/3'),
    ],
  },
  {
    id: 'k4_daten_tabellen', grade: 4, title: 'Daten, Tabellen & Diagramme',
    maxNumber: 1000000, allowCarry: true,
    cards: [
      planned('tabellen', 'M3/4 4.1/2'),
      card('daten_entdecken_k4', 'M3/4 4.1/1', 'M3/4 4.1/2', 'M3/4 4.1/3', 'M3/4 4.1/4', 'M3/4 4.1/5'),
    ],
  },
  {
    id: 'k4_sachaufgaben_komplex', grade: 4, title: 'Komplexe mehrschrittige Sachaufgaben',
    maxNumber: 1000000, allowCarry: true,
    cards: [
      planned('sachaufgaben_k4', 'M3/4 1.3/2'),
      card('sachaufgaben_entdecken_k4', 'M3/4 1.3/1', 'M3/4 1.3/2', 'M3/4 1.3/3', 'M3/4 1.3/4', 'M3/4 1.3/5', 'M3/4 1.3/6', 'M3/4 3.3/2', 'M3/4 3.3/3'),
    ],
  },
  {
    id: 'k1_zahlenraetsel', grade: 1, title: 'Zahlenrätsel (bis 20)',
    maxNumber: 20, allowCarry: true, defaultSelectedTypes: ['zahlenraetsel'],
    cards: [
      planned('kopfrechnen', 'M1/2 1.2/2'),
      planned('zahlenraetsel', 'M1/2 1.2/7'),
    ],
  },
  {
    id: 'k2_zahlenraetsel', grade: 2, title: 'Zahlenrätsel (bis 100)',
    maxNumber: 100, allowCarry: true, defaultSelectedTypes: ['zahlenraetsel'],
    cards: [
      planned('kopfrechnen', 'M1/2 1.2/2'),
      planned('zahlenraetsel', 'M1/2 1.2/7'),
    ],
  },
  {
    id: 'k3_zahlenraetsel', grade: 3, title: 'Zahlenrätsel (bis 1.000)',
    maxNumber: 1000, allowCarry: true, defaultSelectedTypes: ['zahlenraetsel'],
    cards: [
      planned('kopfrechnen', 'M3/4 1.2/3'),
      planned('zahlenraetsel', 'M3/4 1.2/8', 'M3/4 1.2/9'),
    ],
  },
  {
    id: 'k4_zahlenraetsel', grade: 4, title: 'Zahlenrätsel (bis 1.000.000)',
    maxNumber: 1000000, allowCarry: true, defaultSelectedTypes: ['zahlenraetsel'],
    cards: [
      planned('kopfrechnen', 'M3/4 1.2/3'),
      planned('zahlenraetsel', 'M3/4 1.2/8', 'M3/4 1.2/9'),
    ],
  },
  {
    id: 'k1_zr10_zahlenraetsel', grade: 1, title: 'Zahlenrätsel (bis 10)',
    maxNumber: 10, allowCarry: false, defaultSelectedTypes: ['zahlenraetsel'],
    cards: [
      planned('kopfrechnen', 'M1/2 1.2/2'),
      planned('zahlenraetsel', 'M1/2 1.2/7'),
    ],
  },
]

const byId = new Map(MATH_TASK_REGISTRY.map(topic => [topic.id, topic]))
export function mathTopicModule(id: string) {
  return byId.get(id)
}
export function mathCard(id: string, type: string) {
  return byId.get(id)?.cards.find(entry => entry.type === type || entry.label === type)
}
