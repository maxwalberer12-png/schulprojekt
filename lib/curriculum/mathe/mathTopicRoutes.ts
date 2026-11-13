/** Explicit topic identities for the existing mathematics audit scope.
 * This routing table is not a claim of complete LehrplanPLUS coverage.
 */
import { LEHRPLANPLUS_MATHE_DATENBANK } from './lehrplanplus_mathe'
import { LEHRPLAN_MATHE } from './mathe'
import { MATHE_KEY_TO_LABEL } from './mathTaskLabels'

export interface MathTaskTypeEntry { id: string; label: string }
export interface MathTopicRoute { id: string; grade: number; title: string; types: string[]; defaultSelectedTypes?: string[] }
export const MATH_TOPIC_ROUTES: MathTopicRoute[] = [
  {
    "id": "k1_zr10_zerlegung",
    "grade": 1,
    "title": "Zahlzerlegung & Verliebte Zahlen zur 10 (ZR 10)",
    "types": [
      "schuettelboxen",
      "rechenhaeuser",
      "rechendreiecke",
      "zahlenmauern",
      "zwanzigerfeld",
      "kopfrechnen",
      "zerlegung_entdecken"
    ]
  },
  {
    "id": "k1_zr10_plusminus",
    "grade": 1,
    "title": "Plus- und Minusaufgaben im ZR 10",
    "types": [
      "kopfrechnen",
      "groesser_kleiner_gleich",
      "nachbarzahlen",
      "aufgabenfamilien",
      "plusminus_entdecken"
    ]
  },
  {
    "id": "k1_zr20_orientierung",
    "grade": 1,
    "title": "Orientierung im ZR 20 (Vorgänger, Nachfolger, Zahlen vergleichen)",
    "types": [
      "nachbarzahlen",
      "groesser_kleiner_gleich",
      "zahlenstrahl_20",
      "orientierung_entdecken"
    ]
  },
  {
    "id": "k1_zr20_ohne_uebergang",
    "grade": 1,
    "title": "Plus und Minus ohne Zehnerübergang (ZR 20)",
    "types": [
      "kopfrechnen",
      "analogieaufgaben",
      "zahlenmauern",
      "rechendreiecke",
      "rechenhaeuser",
      "ohne_uebergang_entdecken"
    ]
  },
  {
    "id": "k1_zr20_verdoppeln_halbieren",
    "grade": 1,
    "title": "Verdoppeln und Halbieren bis 20",
    "types": [
      "verdoppeln_halbieren",
      "kopfrechnen",
      "verdoppeln_entdecken"
    ]
  },
  {
    "id": "k1_zr20_mit_uebergang",
    "grade": 1,
    "title": "Mit Zehnerübergang (Zehnerstopp über die 10)",
    "types": [
      "zehnerstopp",
      "aufgabenfamilien",
      "zahlenmauern",
      "rechendreiecke",
      "zehneruebergang_entdecken"
    ]
  },
  {
    "id": "k1_geld",
    "grade": 1,
    "title": "Größen: Geld – Euro und Cent bis 20 €",
    "types": [
      "geld_zaehlen",
      "geld_rechnen",
      "geld_vergleich",
      "geld_entdecken"
    ]
  },
  {
    "id": "k1_groessen_zeit",
    "grade": 1,
    "title": "Größen: Zeit & Uhrzeit (volle Stunden, Wochentage)",
    "types": [
      "uhrzeit_ablesen",
      "uhrzeit_zeichnen",
      "wochentage",
      "zeit_entdecken"
    ]
  },
  {
    "id": "k1_geometrie_formen",
    "grade": 1,
    "title": "Geometrie: Formen erkennen & Musterreihen",
    "types": [
      "geometrie_formen_zaehlen",
      "geometrie_muster",
      "geometrie_punktgitter",
      "formen_entdecken"
    ]
  },
  {
    "id": "k1_geometrie_lage",
    "grade": 1,
    "title": "Geometrie: Raum- & Lagebeziehungen (3x3-Gitter, Pfeile)",
    "types": [
      "raum_gitter_orientierung",
      "raum_pfeile_zaehlen",
      "raum_gitter_zeichnen",
      "lage_entdecken"
    ]
  },
  {
    "id": "k1_daten_strichlisten",
    "grade": 1,
    "title": "Daten & Zufall: Strichlisten & Zählen",
    "types": [
      "strichliste_ablesen",
      "strichliste_zeichnen",
      "strichliste_zaehlen",
      "daten_entdecken"
    ]
  },
  {
    "id": "k1_sachaufgaben",
    "grade": 1,
    "title": "Rechengeschichten & Sachaufgaben im ZR 20",
    "types": [
      "sachaufgaben",
      "sachaufgaben_entdecken"
    ]
  },
  {
    "id": "k2_zr100_orientierung",
    "grade": 2,
    "title": "Orientierung im Hunderterraum & Stellenwerte (Z/E)",
    "types": [
      "hundertertafel",
      "hunderterfeld_punkte",
      "zehnerstangen_einer",
      "stellenwert_ze",
      "nachbarzahlen_k2",
      "stellenwerte_entdecken_k2"
    ]
  },
  {
    "id": "k2_zahlenfolgen_zahlenstrahl",
    "grade": 2,
    "title": "Zahlenfolgen, Nachbarzahlen und Vergleiche bis 100",
    "types": [
      "zahlenfolgen",
      "nachbarzahlen_k2",
      "groesser_kleiner_gleich",
      "zahlenfolgen_entdecken_k2"
    ]
  },
  { id: 'k2_basic_multiply', grade: 2, title: 'Einmaleins · Multiplikation', types: ['basic_multiply', 'basic_multiply_missing'], defaultSelectedTypes: [] },
  { id: 'k2_basic_divide', grade: 2, title: 'Teilen · Division', types: ['basic_divide', 'basic_divide_missing'], defaultSelectedTypes: [] },
  {
    "id": "k2_zr100_plusminus",
    "grade": 2,
    "title": "Addition & Subtraktion (Halbschriftlich & Zehnerübergang)",
    "types": [
      "halbschriftlich",
      "kopfrechnen_k2",
      "zahlenmauern",
      "plusminus_entdecken_k2"
    ]
  },
  {
    "id": "k2_einmaleins_kern",
    "grade": 2,
    "title": "Kleines 1×1: Kernaufgaben & Punktefelder",
    "types": [
      "einmaleins_punktefeld",
      "einmaleins",
      "einmaleins_kernaufgaben",
      "einmaleins_quadratzahlen",
      "einmaleins_tauschaufgaben",
      "einmaleins_entdecken_k2"
    ]
  },
  {
    "id": "k2_division_umkehr",
    "grade": 2,
    "title": "Division & Division mit Rest (Aufgabenfamilien)",
    "types": [
      "division",
      "division_rest",
      "einmaleins_umkehr",
      "division_entdecken_k2"
    ]
  },
  {
    "id": "k2_geld_komma",
    "grade": 2,
    "title": "Größen: Geld mit Komma (€/ct) & Rückgeld",
    "types": [
      "geld_komma",
      "geld_rueckgeld",
      "geld_vergleich_k2",
      "geld_entdecken_k2"
    ]
  },
  {
    "id": "k2_laengen_messen",
    "grade": 2,
    "title": "Größen: Längen messen & vergleichen (m und cm)",
    "types": [
      "laengen_messen",
      "laengen_umrechnen",
      "laengen_vergleich",
      "laengen_entdecken_k2"
    ]
  },
  {
    "id": "k2_uhrzeit_kalender",
    "grade": 2,
    "title": "Größen: Uhrzeit, Zeitspannen & Kalender",
    "types": [
      "uhrzeit_ablesen_k2",
      "uhrzeit_zeichnen_k2",
      "zeitspannen_k2",
      "kalender_datum",
      "zeit_entdecken_k2"
    ]
  },
  {
    "id": "k2_geometrie_koerper",
    "grade": 2,
    "title": "Geometrie: Körperformen, Netze & Achsensymmetrie",
    "types": [
      "geometrie_koerper",
      "koerpernetze",
      "achsensymmetrie",
      "koerper_symmetrie_entdecken_k2"
    ]
  },
  {
    id: 'k2_flaechen_umfaenge', grade: 2,
    title: 'Geometrie: Flächen und Randlängen handelnd vergleichen',
    types: ['flaechen_rand_entdecken_k2'], defaultSelectedTypes: ['flaechen_rand_entdecken_k2'],
  },
  {
    "id": "k2_daten_kombinatorik",
    "grade": 2,
    "title": "Daten, Häufigkeiten & Kombinatorik",
    "types": [
      "diagramm_k2",
      "tabelle_k2",
      "kombinatorik_k2",
      "daten_entdecken_k2"
    ]
  },
  {
    "id": "k2_sachaufgaben",
    "grade": 2,
    "title": "Text- & Sachaufgaben im ZR 100",
    "types": [
      "sachaufgaben_k2",
      "sachaufgaben_entdecken_k2"
    ]
  },
  {
    "id": "k3_zr1000_orientierung",
    "grade": 3,
    "title": "Orientierung im ZR 1.000 & Stellenwerttafel (HZE)",
    "types": [
      "stellenwert_hze",
      "dienes_tausender",
      "nachbarzahlen_k3",
      "zahlenstrahl_1000",
      "runden_k3",
      "groesser_kleiner_ordnen_k3",
      "orientierung_entdecken_k3"
    ]
  },
  {
    "id": "k3_zr1000_halbschriftlich",
    "grade": 3,
    "title": "Halbschriftliche Addition & Subtraktion",
    "types": [
      "halbschriftlich_k3",
      "kopfrechnen_k3",
      "zahlenmauern_k3",
      "plusminus_entdecken_k3"
    ]
  },
  {
    "id": "k3_zr1000_schriftlich",
    "grade": 3,
    "title": "Schriftliche Addition & Subtraktion (im Raster)",
    "types": [
      "schriftlich_addition",
      "schriftlich_subtraktion",
      "schriftlich_fehlende_ziffern",
      "ueberschlag_kontrolle",
      "schriftlich_entdecken_k3"
    ]
  },
  { id: 'k3_basic_multiply', grade: 3, title: 'Einmaleins · Multiplikation', types: ['basic_multiply', 'basic_multiply_missing'], defaultSelectedTypes: [] },
  { id: 'k3_basic_divide', grade: 3, title: 'Teilen · Division', types: ['basic_divide', 'basic_divide_missing'], defaultSelectedTypes: [] },
  {
    "id": "k3_mult_div",
    "grade": 3,
    "title": "Multiplikation & Division (Zehner-1×1 & halbschriftlich)",
    "types": [
      "zehner_einmaleins",
      "halbschriftlich_multiplikation",
      "halbschriftlich_division",
      "mult_div_entdecken_k3"
    ]
  },
  {
    "id": "k3_geometrie",
    "grade": 3,
    "title": "Geometrie: Körpernetze, Würfelgebäude & Baupläne",
    "types": [
      "wuerfelnetze",
      "wuerfelgebaeude_bauplan",
      "achsensymmetrie_k3",
      "rechte_winkel_parallelen",
      "geometrie_entdecken_k3"
    ]
  },
  {
    "id": "k3_groessen_laengen",
    "grade": 3,
    "title": "Größen: Längen (mm, cm, m, km) & Kommaschreibweise",
    "types": [
      "laengen_umrechnen_k3",
      "laengen_komma_k3",
      "rechnen_laengen",
      "laengen_entdecken_k3"
    ]
  },
  {
    "id": "k3_groessen_gewichte",
    "grade": 3,
    "title": "Größen: Gewichte (g, kg, t) & Waagen",
    "types": [
      "gewichte_umrechnen_k3",
      "waagen_ablesen",
      "gewichte_entdecken_k3"
    ]
  },
  {
    "id": "k3_groessen_hohlmasse",
    "grade": 3,
    "title": "Größen: Hohlmaße (ml, l) & Messbecher",
    "types": [
      "messbecher_ablesen",
      "hohlmasse_entdecken_k3"
    ]
  },
  {
    "id": "k3_groessen_zeit",
    "grade": 3,
    "title": "Größen: Zeit (Sekunden, Minuten, Stunden, Zeitspannen)",
    "types": [
      "zeitpunkt_zeitdauer",
      "zeiteinheiten_k3",
      "zeit_entdecken_k3"
    ]
  },
  {
    "id": "k3_groessen_geld",
    "grade": 3,
    "title": "Größen: Geld (schriftliches Rechnen mit Komma)",
    "types": [
      "geld_schriftlich",
      "geld_entdecken_k3"
    ]
  },
  {
    "id": "k3_daten_zufall",
    "grade": 3,
    "title": "Daten, Diagramme & Wahrscheinlichkeit",
    "types": [
      "balkendiagramm_k3",
      "wahrscheinlichkeit_k3",
      "kombinatorik_baumdiagramm",
      "daten_entdecken_k3"
    ]
  },
  {
    "id": "k3_sachaufgaben",
    "grade": 3,
    "title": "Sachaufgaben im ZR 1.000 (Frage, Rechnung, Antwort)",
    "types": [
      "sachaufgaben_k3",
      "sachaufgaben_entdecken_k3"
    ]
  },
  {
    "id": "k4_zr1m_orientierung",
    "grade": 4,
    "title": "Orientierung im ZR bis 1.000.000 & Stellenwerttafel (M bis E)",
    "types": [
      "stellenwert_million",
      "runden",
      "groesser_kleiner_gleich",
      "orientierung_entdecken_k4"
    ]
  },
  {
    "id": "k4_zr1m_schriftlich_add_sub",
    "grade": 4,
    "title": "Schriftliche Addition & Subtraktion bis 1.000.000",
    "types": [
      "schriftlich_addition",
      "schriftlich_subtraktion",
      "ueberschlag_kontrolle",
      "schriftlich_entdecken_k4"
    ]
  },
  { id: 'k4_basic_multiply', grade: 4, title: 'Einmaleins · Multiplikation', types: ['basic_multiply', 'basic_multiply_missing'], defaultSelectedTypes: [] },
  { id: 'k4_basic_divide', grade: 4, title: 'Teilen · Division', types: ['basic_divide', 'basic_divide_missing'], defaultSelectedTypes: [] },
  {
    "id": "k4_schriftlich_multiplikation",
    "grade": 4,
    "title": "Schriftliche Multiplikation (mehrstellig im Raster)",
    "types": [
      "schriftlich_multiplikation",
      "multiplikation_entdecken_k4"
    ]
  },
  {
    "id": "k4_schriftlich_division",
    "grade": 4,
    "title": "Schriftliche Division (mehrstellig im Raster)",
    "types": [
      "schriftlich_division",
      "division_entdecken_k4"
    ]
  },
  {
    "id": "k4_flaeche_umfang",
    "grade": 4,
    "title": "Geometrie: Flächeninhalt & Umfang (Rechteck & Quadrat)",
    "types": [
      "flaeche_umfang",
      "flaechen_entdecken_k4"
    ]
  },
  {
    "id": "k4_geometrie_koerper",
    "grade": 4,
    "title": "Geometrie: Körperformen & Raumvorstellung",
    "types": [
      "geometrie_koerper",
      "raum_entdecken_k4"
    ]
  },
  {
    "id": "k4_groessen_laengen",
    "grade": 4,
    "title": "Größen: Große Längeneinheiten mit Komma (km, m, dm, cm, mm)",
    "types": [
      "laengen_komma_k4",
      "laengen_umrechnen_k4",
      "rechnen_laengen_k4",
      "laengen_entdecken_k4"
    ]
  },
  {
    "id": "k4_groessen_gewichte",
    "grade": 4,
    "title": "Größen: Gewichte & Bruchteile (t, kg, g)",
    "types": [
      "gewichte_umrechnen_k4",
      "bruchteile_groessen_k4",
      "rechnen_gewichte_k4",
      "gewichte_entdecken_k4"
    ]
  },
  {
    "id": "k4_groessen_hohlmasse",
    "grade": 4,
    "title": "Größen: Hohlmaße & gemischte Einheiten",
    "types": [
      "gewichte_hohlmasse",
      "hohlmasse_entdecken_k4"
    ]
  },
  {
    "id": "k4_daten_tabellen",
    "grade": 4,
    "title": "Daten, Tabellen & Diagramme",
    "types": [
      "tabellen",
      "daten_entdecken_k4"
    ]
  },
  {
    "id": "k4_sachaufgaben_komplex",
    "grade": 4,
    "title": "Komplexe mehrschrittige Sachaufgaben",
    "types": [
      "sachaufgaben_k4",
      "sachaufgaben_entdecken_k4"
    ]
  },
  ...[1,2,3,4].map(grade => ({ id: `k${grade}_zahlenraetsel`, grade, title: `Zahlenrätsel (bis ${[0,'20','100','1.000','1.000.000'][grade]})`, types: ['kopfrechnen', 'zahlenraetsel'], defaultSelectedTypes: ['zahlenraetsel'] })),
  { id: 'k1_zr10_zahlenraetsel', grade: 1, title: 'Zahlenrätsel (bis 10)', types: ['kopfrechnen', 'zahlenraetsel'], defaultSelectedTypes: ['zahlenraetsel'] },
]

export const TASK_TYPES_KLASSE_1_2: MathTaskTypeEntry[] = Array.from(
  new Set(MATH_TOPIC_ROUTES.filter(r => r.grade <= 2).flatMap(r => r.types))
).map(id => ({ id, label: MATHE_KEY_TO_LABEL[id] || id }))

export const TASK_TYPES_KLASSE_3_4: MathTaskTypeEntry[] = Array.from(
  new Set(MATH_TOPIC_ROUTES.filter(r => r.grade >= 3).flatMap(r => r.types))
).map(id => ({ id, label: MATHE_KEY_TO_LABEL[id] || id }))

const normalize = (value: string) => value.normalize('NFC').toLowerCase().replace(/\s+/g, ' ').trim()

// Historical UI IDs differ from audit IDs; resolve them explicitly, never by a substring.
const aliases: Record<string, string> = {
  k1_raum_lage: 'k1_geometrie_lage', k1_raum_formen: 'k1_geometrie_formen', k1_groessen_geld: 'k1_geld',
  k2_einmaleins_alle: 'k2_division_umkehr', k2_raum_koerper: 'k2_geometrie_koerper',
  k2_groessen_laengen: 'k2_laengen_messen', k2_groessen_geld: 'k2_geld_komma',
  k2_groessen_zeit: 'k2_uhrzeit_kalender', k2_daten_diagramme: 'k2_daten_kombinatorik',
  k3_zr1000_stellenwerte: 'k3_zr1000_orientierung', k3_schriftlich_plusminus: 'k3_zr1000_schriftlich',
  k3_zehner_einmaleins: 'k3_mult_div', k3_raum_geometrie: 'k3_geometrie',
  k4_raum_flaechen_umfang: 'k4_flaeche_umfang',
  k4_groessen_laengen_komma: 'k4_groessen_laengen',
  k4_groessen_gewichte_bruchteile: 'k4_groessen_gewichte',
}

export function resolveMathTopicRoute(grade: number, query: string): MathTopicRoute | undefined {
  const key = normalize(query || '')
  if (!key) return undefined
  const direct = MATH_TOPIC_ROUTES.find(t => t.grade === grade && (normalize(t.id) === key || normalize(t.title) === key))
  if (direct) return direct
  const ui = LEHRPLANPLUS_MATHE_DATENBANK.find(t => t.klasse === grade && (normalize(t.id) === key || normalize(t.titel) === key))
  const catalog = (LEHRPLAN_MATHE[grade] || []).find(t => normalize(t.id) === key || normalize(t.label) === key)
  const id = (ui?.id || catalog?.id || key).replace(/^by_/, '')
  // Keep the content of combined legacy lessons instead of silently dropping a domain.
  const combinedTypes: Record<string, string[]> = {
    k3_groessen_gewichte: ['gewichte_umrechnen_k3', 'waagen_ablesen', 'messbecher_ablesen'],
    k3_groessen_zeit_geld: ['zeitpunkt_zeitdauer', 'zeiteinheiten_k3', 'geld_schriftlich'],
    k3_groessen_einheiten: ['gewichte_umrechnen_k3', 'laengen_umrechnen_k3', 'geld_schriftlich'],
    k4_sachaufgaben_hohlmasse: ['gewichte_hohlmasse', 'sachaufgaben_k4'],
  }
  if ((ui || catalog) && combinedTypes[id]) {
    return { id, grade, title: ui?.titel || catalog!.label, types: combinedTypes[id] }
  }
  return MATH_TOPIC_ROUTES.find(t => t.grade === grade && t.id === (aliases[id] || id))
}
