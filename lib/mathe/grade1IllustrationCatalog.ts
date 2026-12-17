/**
 * Central MOSS-Image illustration mapping for all Grade 1 Mathematics task families.
 * Uses verified local MOSS-Image transparent cutouts under /illustrations/moss/
 * (existing 06..41 + newly generated Grade 1 math textbook motifs 42..55).
 *
 * Pure display metadata: never changes mathematical values, counts, or writing fields.
 */

export interface Grade1IllustrationSpec {
  id: string
  src: string
  alt: string
  badgeLabel: string
  /** Subtle warm textbook accent color (neutralized automatically in B/W mode). */
  accent: string
  softBg: string
  /** Optional secondary motif (e.g. Riese alongside Zwerg, Sonne alongside Kalender). */
  secondarySrc?: string
  secondaryAlt?: string
}

const MOSS = (file: string) => `/illustrations/moss/${file}.png`

export const GRADE1_ILLUSTRATED_TASK_TYPES = [
  'kopfrechnen',
  'groesser_kleiner_gleich',
  'nachbarzahlen',
  'aufgabenfamilien',
  'zahlenstrahl_20',
  'analogieaufgaben',
  'verdoppeln_einzeln',
  'halbieren_einzeln',
  'zehnerstopp',
  'sachaufgaben',
  'zahlenraetsel',
  'geld_zaehlen',
  'geld_rechnen',
  'geld_vergleich',
  'uhrzeit_ablesen',
  'uhrzeit_zeichnen',
  'wochentage',
  'geometrie_formen_zaehlen',
  'geometrie_muster',
  'punktgitter_figuren',
  'punktgitter_spiegeln',
  'raum_gitter_orientierung',
  'raum_pfeile_zaehlen',
  'raum_gitter_zeichnen',
  'strichliste_ablesen',
  'strichliste_zeichnen',
  'strichliste_zaehlen',
  // Klasse 2 · Thema 1: Orientierung im Hunderterraum & Stellenwerte (Z/E)
  'zahlenkreuz_k2',
  'stellenwertraetsel_k2',
  'nachbarzehner_einzeln_k2',
  'hunderterfeld_zaehlen',
  'hunderterfeld_ergaenzen100',
  'zehnerstangen_einer',
  'stellenwert_ze_einzeln',
  'ergaenzen100',
  'nachbarzahlen_k2',
  // Klasse 2 · Thema 2: Zahlenfolgen, Nachbarzahlen & Vergleiche bis 100
  'zahlenfolgen',
  // Klasse 2 · Themen 5–7: Addition/Subtraktion ZR 100, Kleines 1×1 & Division
  'halbschriftlich_addition_k2',
  'halbschriftlich_subtraktion_k2',
  'kopfrechnen_k2',
  'einmaleins_punktefeld',
  'einmaleins',
  'einmaleins_kernaufgaben',
  'einmaleins_quadratzahlen',
  'einmaleins_tauschaufgaben',
  'division',
  'division_rest',
  'einmaleins_umkehr',
] as const

export type Grade1IllustratedTaskType = (typeof GRADE1_ILLUSTRATED_TASK_TYPES)[number]

const TYPE_SET = new Set<string>(GRADE1_ILLUSTRATED_TASK_TYPES)

const RUNTIME_ALIASES: Record<string, Grade1IllustratedTaskType> = {
  rechengeschichten: 'sachaufgaben',
  geometrie_punktgitter: 'punktgitter_figuren',
  vergleich: 'groesser_kleiner_gleich',
  analogie: 'analogieaufgaben',
  verdoppeln_halbieren: 'verdoppeln_einzeln',
  rechnen: 'kopfrechnen',
}

export function resolveGrade1IllustratedType(type: string): Grade1IllustratedTaskType | undefined {
  if (TYPE_SET.has(type)) return type as Grade1IllustratedTaskType
  return RUNTIME_ALIASES[type]
}

export function isGrade1IllustratedTaskType(type: string): type is Grade1IllustratedTaskType {
  return Boolean(resolveGrade1IllustratedType(type))
}

export const GRADE1_TASK_ILLUSTRATIONS: Record<Grade1IllustratedTaskType, Grade1IllustrationSpec> = {
  kopfrechnen: {
    id: '07-bleistift',
    src: MOSS('07-bleistift'),
    alt: 'Bleistift',
    badgeLabel: 'Rechenheft',
    accent: '#d97706',
    softBg: '#fffbeb',
    secondarySrc: MOSS('32-gluehbirne'),
    secondaryAlt: 'Idee',
  },
  groesser_kleiner_gleich: {
    id: '42-krokodil',
    src: MOSS('42-krokodil'),
    alt: 'Rechen-Krokodil',
    badgeLabel: 'Vergleichs-Krokodil',
    accent: '#15803d',
    softBg: '#f0fdf4',
  },
  nachbarzahlen: {
    id: '43-lokomotive',
    src: MOSS('43-lokomotive'),
    alt: 'Zahlenzug-Lokomotive',
    badgeLabel: 'Zahlenzug',
    accent: '#b91c1c',
    softBg: '#fef2f2',
  },
  aufgabenfamilien: {
    id: '39-haus',
    src: MOSS('39-haus'),
    alt: 'Aufgaben-Haus',
    badgeLabel: 'Aufgaben-Haus',
    accent: '#c2410c',
    softBg: '#fff7ed',
  },
  zahlenstrahl_20: {
    id: '18-frosch',
    src: MOSS('18-frosch'),
    alt: 'Rechen-Frosch',
    badgeLabel: 'Froschsprung',
    accent: '#15803d',
    softBg: '#f0fdf4',
  },
  analogieaufgaben: {
    id: '44-zwerg',
    src: MOSS('44-zwerg'),
    alt: 'Zwergaufgabe',
    badgeLabel: 'Zwerg & Riese',
    accent: '#0369a1',
    softBg: '#f0f9ff',
    secondarySrc: MOSS('45-riese'),
    secondaryAlt: 'Riesenaufgabe',
  },
  verdoppeln_einzeln: {
    id: '46-spiegel',
    src: MOSS('46-spiegel'),
    alt: 'Spiegel zum Verdoppeln',
    badgeLabel: 'Spiegel-Verdoppeln',
    accent: '#0f766e',
    softBg: '#f0fdfa',
    secondarySrc: MOSS('22-marienkaefer'),
    secondaryAlt: 'Marienkäfer',
  },
  halbieren_einzeln: {
    id: '22-marienkaefer',
    src: MOSS('22-marienkaefer'),
    alt: 'Marienkäfer zum Halbieren',
    badgeLabel: 'Gerecht teilen',
    accent: '#be123c',
    softBg: '#fff1f2',
    secondarySrc: MOSS('46-spiegel'),
    secondaryAlt: 'Spiegel',
  },
  zehnerstopp: {
    id: '18-frosch',
    src: MOSS('18-frosch'),
    alt: 'Rechen-Frosch',
    badgeLabel: 'Sprung bis zur 10',
    accent: '#15803d',
    softBg: '#f0fdf4',
    secondarySrc: MOSS('13-hase'),
    secondaryAlt: 'Hase',
  },
  sachaufgaben: {
    id: '25-buch',
    src: MOSS('25-buch'),
    alt: 'Geschichtenbuch',
    badgeLabel: 'Rechengeschichte',
    accent: '#7c3aed',
    softBg: '#faf5ff',
  },
  zahlenraetsel: {
    id: '31-lupe',
    src: MOSS('31-lupe'),
    alt: 'Detektiv-Lupe',
    badgeLabel: 'Zahlen-Detektiv',
    accent: '#1d4ed8',
    softBg: '#eff6ff',
    secondarySrc: MOSS('17-eule'),
    secondaryAlt: 'Schlaue Eule',
  },
  geld_zaehlen: {
    id: '49-sparschwein',
    src: MOSS('49-sparschwein'),
    alt: 'Sparschwein',
    badgeLabel: 'Sparschwein',
    accent: '#be185d',
    softBg: '#fdf2f8',
  },
  geld_rechnen: {
    id: '50-einkaufskorb',
    src: MOSS('50-einkaufskorb'),
    alt: 'Einkaufskorb',
    badgeLabel: 'Einkaufen',
    accent: '#b45309',
    softBg: '#fffbeb',
  },
  geld_vergleich: {
    id: '49-sparschwein',
    src: MOSS('49-sparschwein'),
    alt: 'Sparschwein',
    badgeLabel: 'Geld vergleichen',
    accent: '#be185d',
    softBg: '#fdf2f8',
  },
  uhrzeit_ablesen: {
    id: '51-wecker',
    src: MOSS('51-wecker'),
    alt: 'Wecker',
    badgeLabel: 'Uhrzeit-Wecker',
    accent: '#b91c1c',
    softBg: '#fef2f2',
  },
  uhrzeit_zeichnen: {
    id: '51-wecker',
    src: MOSS('51-wecker'),
    alt: 'Wecker',
    badgeLabel: 'Zeiger-Werkstatt',
    accent: '#b91c1c',
    softBg: '#fef2f2',
  },
  wochentage: {
    id: '52-kalender',
    src: MOSS('52-kalender'),
    alt: 'Wochenkalender',
    badgeLabel: 'Wochenkalender',
    accent: '#0369a1',
    softBg: '#f0f9ff',
    secondarySrc: MOSS('37-sonne'),
    secondaryAlt: 'Wochenende-Sonne',
  },
  geometrie_formen_zaehlen: {
    id: '53-lineal',
    src: MOSS('53-lineal'),
    alt: 'Holzlineal',
    badgeLabel: 'Formen-Werkstatt',
    accent: '#b45309',
    softBg: '#fffbeb',
  },
  geometrie_muster: {
    id: '29-pinsel',
    src: MOSS('29-pinsel'),
    alt: 'Muster-Pinsel',
    badgeLabel: 'Muster-Atelier',
    accent: '#c2410c',
    softBg: '#fff7ed',
  },
  punktgitter_figuren: {
    id: '53-lineal',
    src: MOSS('53-lineal'),
    alt: 'Holzlineal',
    badgeLabel: 'Zeichen-Werkstatt',
    accent: '#b45309',
    softBg: '#fffbeb',
  },
  punktgitter_spiegeln: {
    id: '46-spiegel',
    src: MOSS('46-spiegel'),
    alt: 'Spiegel',
    badgeLabel: 'Spiegel-Werkstatt',
    accent: '#0f766e',
    softBg: '#f0fdfa',
  },
  raum_gitter_orientierung: {
    id: '54-kompass',
    src: MOSS('54-kompass'),
    alt: 'Kompass',
    badgeLabel: 'Lage-Kompass',
    accent: '#1d4ed8',
    softBg: '#eff6ff',
  },
  raum_pfeile_zaehlen: {
    id: '54-kompass',
    src: MOSS('54-kompass'),
    alt: 'Kompass',
    badgeLabel: 'Wegweiser',
    accent: '#1d4ed8',
    softBg: '#eff6ff',
  },
  raum_gitter_zeichnen: {
    id: '54-kompass',
    src: MOSS('54-kompass'),
    alt: 'Kompass',
    badgeLabel: 'Lage-Plan',
    accent: '#1d4ed8',
    softBg: '#eff6ff',
  },
  strichliste_ablesen: {
    id: '55-klemmbrett',
    src: MOSS('55-klemmbrett'),
    alt: 'Klemmbrett',
    badgeLabel: 'Zähl-Klemmbrett',
    accent: '#92400e',
    softBg: '#fffbeb',
  },
  strichliste_zeichnen: {
    id: '55-klemmbrett',
    src: MOSS('55-klemmbrett'),
    alt: 'Klemmbrett',
    badgeLabel: 'Strichlisten-Brett',
    accent: '#92400e',
    softBg: '#fffbeb',
  },
  strichliste_zaehlen: {
    id: '55-klemmbrett',
    src: MOSS('55-klemmbrett'),
    alt: 'Klemmbrett',
    badgeLabel: 'Forscher-Tabelle',
    accent: '#92400e',
    softBg: '#fffbeb',
  },
  zahlenkreuz_k2: {
    id: '34-puzzleteil',
    src: MOSS('34-puzzleteil'),
    alt: 'Puzzleteil',
    badgeLabel: 'Zahlenkreuz',
    accent: '#0369a1',
    softBg: '#f0f9ff',
  },
  stellenwertraetsel_k2: {
    id: '31-lupe',
    src: MOSS('31-lupe'),
    alt: 'Detektiv-Lupe',
    badgeLabel: 'Stellenwert-Detektiv',
    accent: '#1d4ed8',
    softBg: '#eff6ff',
    secondarySrc: MOSS('17-eule'),
    secondaryAlt: 'Schlaue Eule',
  },
  nachbarzehner_einzeln_k2: {
    id: '43-lokomotive',
    src: MOSS('43-lokomotive'),
    alt: 'Zahlenzug',
    badgeLabel: 'Zehner-Zug',
    accent: '#b91c1c',
    softBg: '#fef2f2',
  },
  hunderterfeld_zaehlen: {
    id: '30-farbkasten',
    src: MOSS('30-farbkasten'),
    alt: 'Hunderterfeld',
    badgeLabel: 'Hunderterfeld',
    accent: '#0f766e',
    softBg: '#f0fdfa',
  },
  hunderterfeld_ergaenzen100: {
    id: '30-farbkasten',
    src: MOSS('30-farbkasten'),
    alt: 'Hunderterfeld',
    badgeLabel: 'Bis zur 100',
    accent: '#0f766e',
    softBg: '#f0fdfa',
  },
  zehnerstangen_einer: {
    id: '39-haus',
    src: MOSS('39-haus'),
    alt: 'Bündel-Haus',
    badgeLabel: 'Zehner & Einer',
    accent: '#c2410c',
    softBg: '#fff7ed',
  },
  stellenwert_ze_einzeln: {
    id: '39-haus',
    src: MOSS('39-haus'),
    alt: 'Stellenwert-Haus',
    badgeLabel: 'Stellenwerttafel',
    accent: '#c2410c',
    softBg: '#fff7ed',
  },
  ergaenzen100: {
    id: '32-gluehbirne',
    src: MOSS('32-gluehbirne'),
    alt: 'Rechentrick',
    badgeLabel: 'Hunderter-Trick',
    accent: '#d97706',
    softBg: '#fffbeb',
  },
  nachbarzahlen_k2: {
    id: '43-lokomotive',
    src: MOSS('43-lokomotive'),
    alt: 'Zahlenzug',
    badgeLabel: 'Nachbar-Zug',
    accent: '#b91c1c',
    softBg: '#fef2f2',
  },
  zahlenfolgen: {
    id: '43-lokomotive',
    src: MOSS('43-lokomotive'),
    alt: 'Zahlenfolge-Zug',
    badgeLabel: 'Zahlenfolge-Zug',
    accent: '#0369a1',
    softBg: '#f0f9ff',
  },
  halbschriftlich_addition_k2: {
    id: '07-bleistift',
    src: MOSS('07-bleistift'),
    alt: 'Rechenstift',
    badgeLabel: 'Schrittweise Plus',
    accent: '#15803d',
    softBg: '#f0fdf4',
  },
  halbschriftlich_subtraktion_k2: {
    id: '07-bleistift',
    src: MOSS('07-bleistift'),
    alt: 'Rechenstift',
    badgeLabel: 'Schrittweise Minus',
    accent: '#b91c1c',
    softBg: '#fef2f2',
  },
  kopfrechnen_k2: {
    id: '32-gluehbirne',
    src: MOSS('32-gluehbirne'),
    alt: 'Kopf-Rechenidee',
    badgeLabel: 'Kopfrechnen bis 100',
    accent: '#d97706',
    softBg: '#fffbeb',
  },
  einmaleins_punktefeld: {
    id: '30-farbkasten',
    src: MOSS('30-farbkasten'),
    alt: 'Punktefeld',
    badgeLabel: '1×1-Punktefeld',
    accent: '#0369a1',
    softBg: '#f0f9ff',
  },
  einmaleins: {
    id: '17-eule',
    src: MOSS('17-eule'),
    alt: 'Schlaue Eule',
    badgeLabel: 'Kleines 1×1',
    accent: '#7c3aed',
    softBg: '#faf5ff',
  },
  einmaleins_kernaufgaben: {
    id: '32-gluehbirne',
    src: MOSS('32-gluehbirne'),
    alt: 'Kernaufgaben-Trick',
    badgeLabel: 'Kernaufgaben',
    accent: '#d97706',
    softBg: '#fffbeb',
  },
  einmaleins_quadratzahlen: {
    id: '34-puzzleteil',
    src: MOSS('34-puzzleteil'),
    alt: 'Quadrat-Puzzle',
    badgeLabel: 'Quadratzahlen',
    accent: '#0f766e',
    softBg: '#f0fdfa',
  },
  einmaleins_tauschaufgaben: {
    id: '46-spiegel',
    src: MOSS('46-spiegel'),
    alt: 'Tausch-Spiegel',
    badgeLabel: 'Tauschaufgaben',
    accent: '#0f766e',
    softBg: '#f0fdfa',
  },
  division: {
    id: '22-marienkaefer',
    src: MOSS('22-marienkaefer'),
    alt: 'Gerecht teilen',
    badgeLabel: 'Geteiltaufgaben',
    accent: '#be123c',
    softBg: '#fff1f2',
  },
  division_rest: {
    id: '22-marienkaefer',
    src: MOSS('22-marienkaefer'),
    alt: 'Teilen mit Rest',
    badgeLabel: 'Teilen mit Rest',
    accent: '#be123c',
    softBg: '#fff1f2',
  },
  einmaleins_umkehr: {
    id: '39-haus',
    src: MOSS('39-haus'),
    alt: 'Aufgaben-Haus',
    badgeLabel: 'Aufgabenfamilie',
    accent: '#c2410c',
    softBg: '#fff7ed',
  },
}

export function getGrade1TaskIllustration(type: string): Grade1IllustrationSpec | undefined {
  const canonical = resolveGrade1IllustratedType(type)
  return canonical ? GRADE1_TASK_ILLUSTRATIONS[canonical] : undefined
}

const CONTEXT_MOTIFS: Array<{ pattern: RegExp; src: string; alt: string }> = [
  { pattern: /apfel|äpfel/i, src: MOSS('06-apfel'), alt: 'Apfel' },
  { pattern: /birne|birnen/i, src: MOSS('47-birne'), alt: 'Birne' },
  { pattern: /banane|bananen/i, src: MOSS('48-banane'), alt: 'Banane' },
  { pattern: /bleistift|stift|stifte|buntstift/i, src: MOSS('07-bleistift'), alt: 'Stift' },
  { pattern: /ranzen|schulranzen|schule|klasse/i, src: MOSS('08-schulranzen'), alt: 'Schulranzen' },
  { pattern: /buch|bücher|heft|hefte/i, src: MOSS('25-buch'), alt: 'Buch' },
  { pattern: /ballon|luftballon/i, src: MOSS('41-luftballon'), alt: 'Luftballon' },
  { pattern: /katze|katzen/i, src: MOSS('11-katze'), alt: 'Katze' },
  { pattern: /hund|hunde/i, src: MOSS('12-hund'), alt: 'Hund' },
  { pattern: /hase|hasen|kaninchen/i, src: MOSS('13-hase'), alt: 'Hase' },
  { pattern: /fisch|fische/i, src: MOSS('20-fisch'), alt: 'Fisch' },
  { pattern: /blume|blumen|sonnenblume/i, src: MOSS('23-sonnenblume'), alt: 'Blume' },
  { pattern: /auto|autos/i, src: MOSS('40-auto'), alt: 'Auto' },
  { pattern: /schmetterling/i, src: MOSS('10-schmetterling'), alt: 'Schmetterling' },
  { pattern: /karotte|möhre/i, src: MOSS('24-karotte'), alt: 'Karotte' },
  { pattern: /marienkäfer|käfer/i, src: MOSS('22-marienkaefer'), alt: 'Marienkäfer' },
  { pattern: /frosch|frösche/i, src: MOSS('18-frosch'), alt: 'Frosch' },
  { pattern: /eule|eulen/i, src: MOSS('17-eule'), alt: 'Eule' },
  { pattern: /biene|bienen/i, src: MOSS('21-biene'), alt: 'Biene' },
  { pattern: /schere|bastel/i, src: MOSS('26-schere'), alt: 'Schere' },
  { pattern: /pinsel|farbe|mal/i, src: MOSS('29-pinsel'), alt: 'Pinsel' },
  { pattern: /haus|häuser/i, src: MOSS('39-haus'), alt: 'Haus' },
  { pattern: /baum|bäume|blatt|blätter/i, src: MOSS('38-baum'), alt: 'Baum' },
  { pattern: /sonne|sommer/i, src: MOSS('37-sonne'), alt: 'Sonne' },
]

/** Matches a German word-problem prompt or tally category label to a fitting MOSS-Image motif. */
export function matchContextIllustration(text: string): { src: string; alt: string } | undefined {
  for (const entry of CONTEXT_MOTIFS) {
    if (entry.pattern.test(text)) return { src: entry.src, alt: entry.alt }
  }
  return undefined
}
