/**
 * DEUTSCH-WORTLISTE UND SPRACHMATERIAL FÜR KLASSE 2 (LEHRPLANPLUS BAYERN)
 * 100 % deterministisch – kindgerechtes Wortmaterial für Zweitklässler.
 *
 * Beinhaltet:
 * - 30+ Nomen (max. 3 Silben, lautgetreu bzw. lehrplankonform)
 * - 15+ Verben mit Präsens und Präteritum (KEIN Perfekt)
 * - 15+ Adjektive
 * - Wortbausteine (Vorsilben ver-, vor-, ab-, mit-, an-; Nachsilben -ig, -lich, -bar, -los)
 * - Komposita-Paare
 * - Satzarten & Satzzeichen
 * - Subjekt & Prädikat Sätze
 */

export interface DeutschWort2 {
  wort: string
  artikel: 'der' | 'die' | 'das'
  silben: string[]
  anlaut: string
  vokalListe: string[]
  mehrzahl: string
  kategorie: string
  wortart: 'Nomen' | 'Verb' | 'Adjektiv'
  zeitformen?: { praesens: string; praeteritum: string }
  wortfamilie?: string[]
}

export const DEUTSCH_WORTLISTE_KLASSE_2: DeutschWort2[] = [
  // --- NOMEN (30 Stück) ---
  { wort: 'Heft', artikel: 'das', silben: ['Heft'], anlaut: 'H', vokalListe: ['e'], mehrzahl: 'Hefte', kategorie: 'Schule', wortart: 'Nomen', wortfamilie: ['heften', 'Heftchen'] },
  { wort: 'Stift', artikel: 'der', silben: ['Stift'], anlaut: 'St', vokalListe: ['i'], mehrzahl: 'Stifte', kategorie: 'Schule', wortart: 'Nomen', wortfamilie: ['Farbstift', 'Bleistift'] },
  { wort: 'Tasche', artikel: 'die', silben: ['Ta', 'sche'], anlaut: 'T', vokalListe: ['a', 'e'], mehrzahl: 'Taschen', kategorie: 'Schule', wortart: 'Nomen', wortfamilie: ['Schultasche'] },
  { wort: 'Schule', artikel: 'die', silben: ['Schu', 'le'], anlaut: 'Sch', vokalListe: ['u', 'e'], mehrzahl: 'Schulen', kategorie: 'Schule', wortart: 'Nomen', wortfamilie: ['Schulkind', 'schulisch'] },
  { wort: 'Fenster', artikel: 'das', silben: ['Fens', 'ter'], anlaut: 'F', vokalListe: ['e', 'e'], mehrzahl: 'Fenster', kategorie: 'Haus', wortart: 'Nomen' },
  { wort: 'Blume', artikel: 'die', silben: ['Blu', 'me'], anlaut: 'B', vokalListe: ['u', 'e'], mehrzahl: 'Blumen', kategorie: 'Natur', wortart: 'Nomen', wortfamilie: ['Blumentopf', 'blühen'] },
  { wort: 'Baum', artikel: 'der', silben: ['Baum'], anlaut: 'B', vokalListe: ['au'], mehrzahl: 'Bäume', kategorie: 'Natur', wortart: 'Nomen', wortfamilie: ['Baumhaus', 'Baumstamm'] },
  { wort: 'Garten', artikel: 'der', silben: ['Gar', 'ten'], anlaut: 'G', vokalListe: ['a', 'e'], mehrzahl: 'Gärten', kategorie: 'Haus', wortart: 'Nomen', wortfamilie: ['Gärtner'] },
  { wort: 'Katze', artikel: 'die', silben: ['Kat', 'ze'], anlaut: 'K', vokalListe: ['a', 'e'], mehrzahl: 'Katzen', kategorie: 'Tiere', wortart: 'Nomen', wortfamilie: ['Kätzchen'] },
  { wort: 'Hund', artikel: 'der', silben: ['Hund'], anlaut: 'H', vokalListe: ['u'], mehrzahl: 'Hunde', kategorie: 'Tiere', wortart: 'Nomen', wortfamilie: ['Hundehütte'] },
  { wort: 'Vogel', artikel: 'der', silben: ['Vo', 'gel'], anlaut: 'V', vokalListe: ['o', 'e'], mehrzahl: 'Vögel', kategorie: 'Tiere', wortart: 'Nomen', wortfamilie: ['Vogelnest'] },
  { wort: 'Fisch', artikel: 'der', silben: ['Fisch'], anlaut: 'F', vokalListe: ['i'], mehrzahl: 'Fische', kategorie: 'Tiere', wortart: 'Nomen', wortfamilie: ['fischen', 'Fischer'] },
  { wort: 'Buch', artikel: 'das', silben: ['Buch'], anlaut: 'B', vokalListe: ['u'], mehrzahl: 'Bücher', kategorie: 'Schule', wortart: 'Nomen', wortfamilie: ['Bücherei', 'Lesebuch'] },
  { wort: 'Tisch', artikel: 'der', silben: ['Tisch'], anlaut: 'T', vokalListe: ['i'], mehrzahl: 'Tische', kategorie: 'Möbel', wortart: 'Nomen', wortfamilie: ['Tischtuch'] },
  { wort: 'Stuhl', artikel: 'der', silben: ['Stuhl'], anlaut: 'St', vokalListe: ['u'], mehrzahl: 'Stühle', kategorie: 'Möbel', wortart: 'Nomen' },
  { wort: 'Lampe', artikel: 'die', silben: ['Lam', 'pe'], anlaut: 'L', vokalListe: ['a', 'e'], mehrzahl: 'Lampen', kategorie: 'Möbel', wortart: 'Nomen' },
  { wort: 'Haus', artikel: 'das', silben: ['Haus'], anlaut: 'H', vokalListe: ['au'], mehrzahl: 'Häuser', kategorie: 'Gebäude', wortart: 'Nomen', wortfamilie: ['Haustür', 'häuslich'] },
  { wort: 'Tür', artikel: 'die', silben: ['Tür'], anlaut: 'T', vokalListe: ['ü'], mehrzahl: 'Türen', kategorie: 'Haus', wortart: 'Nomen' },
  { wort: 'Bett', artikel: 'das', silben: ['Bett'], anlaut: 'B', vokalListe: ['e'], mehrzahl: 'Betten', kategorie: 'Möbel', wortart: 'Nomen' },
  { wort: 'Küche', artikel: 'die', silben: ['Kü', 'che'], anlaut: 'K', vokalListe: ['ü', 'e'], mehrzahl: 'Küchen', kategorie: 'Haus', wortart: 'Nomen' },
  { wort: 'Apfel', artikel: 'der', silben: ['Ap', 'fel'], anlaut: 'A', vokalListe: ['a', 'e'], mehrzahl: 'Äpfel', kategorie: 'Essen', wortart: 'Nomen', wortfamilie: ['Apfelbaum'] },
  { wort: 'Birne', artikel: 'die', silben: ['Bir', 'ne'], anlaut: 'B', vokalListe: ['i', 'e'], mehrzahl: 'Birnen', kategorie: 'Essen', wortart: 'Nomen' },
  { wort: 'Banane', artikel: 'die', silben: ['Ba', 'na', 'ne'], anlaut: 'B', vokalListe: ['a', 'a', 'e'], mehrzahl: 'Bananen', kategorie: 'Essen', wortart: 'Nomen' },
  { wort: 'Brot', artikel: 'das', silben: ['Brot'], anlaut: 'B', vokalListe: ['o'], mehrzahl: 'Brote', kategorie: 'Essen', wortart: 'Nomen' },
  { wort: 'Milch', artikel: 'die', silben: ['Milch'], anlaut: 'M', vokalListe: ['i'], mehrzahl: 'Milch', kategorie: 'Essen', wortart: 'Nomen' },
  { wort: 'Wasser', artikel: 'das', silben: ['Was', 'ser'], anlaut: 'W', vokalListe: ['a', 'e'], mehrzahl: 'Wasser', kategorie: 'Essen', wortart: 'Nomen', wortfamilie: ['wässrig'] },
  { wort: 'Sonne', artikel: 'die', silben: ['Son', 'ne'], anlaut: 'S', vokalListe: ['o', 'e'], mehrzahl: 'Sonnen', kategorie: 'Natur', wortart: 'Nomen', wortfamilie: ['sonnig'] },
  { wort: 'Mond', artikel: 'der', silben: ['Mond'], anlaut: 'M', vokalListe: ['o'], mehrzahl: 'Monde', kategorie: 'Natur', wortart: 'Nomen' },
  { wort: 'Stern', artikel: 'der', silben: ['Stern'], anlaut: 'St', vokalListe: ['e'], mehrzahl: 'Sterne', kategorie: 'Natur', wortart: 'Nomen', wortfamilie: ['sternenklar'] },
  { wort: 'Wolke', artikel: 'die', silben: ['Wol', 'ke'], anlaut: 'W', vokalListe: ['o', 'e'], mehrzahl: 'Wolken', kategorie: 'Natur', wortart: 'Nomen', wortfamilie: ['wolkig'] },

  // --- VERBEN (15 Stück) mit Präsens & Präteritum ---
  { wort: 'spielen', artikel: 'das', silben: ['spie', 'len'], anlaut: 'Sp', vokalListe: ['ie', 'e'], mehrzahl: '', kategorie: 'Aktivität', wortart: 'Verb', zeitformen: { praesens: 'spielt', praeteritum: 'spielte' }, wortfamilie: ['Spiel', 'Spieler'] },
  { wort: 'malen', artikel: 'das', silben: ['ma', 'len'], anlaut: 'M', vokalListe: ['a', 'e'], mehrzahl: '', kategorie: 'Aktivität', wortart: 'Verb', zeitformen: { praesens: 'malt', praeteritum: 'malte' }, wortfamilie: ['Maler', 'Gemälde'] },
  { wort: 'lesen', artikel: 'das', silben: ['le', 'sen'], anlaut: 'L', vokalListe: ['e', 'e'], mehrzahl: '', kategorie: 'Aktivität', wortart: 'Verb', zeitformen: { praesens: 'liest', praeteritum: 'las' }, wortfamilie: ['Leser', 'Lesebuch'] },
  { wort: 'schreiben', artikel: 'das', silben: ['schrei', 'ben'], anlaut: 'Sch', vokalListe: ['ei', 'e'], mehrzahl: '', kategorie: 'Aktivität', wortart: 'Verb', zeitformen: { praesens: 'schreibt', praeteritum: 'schrieb' }, wortfamilie: ['Schrift'] },
  { wort: 'laufen', artikel: 'das', silben: ['lau', 'fen'], anlaut: 'L', vokalListe: ['au', 'e'], mehrzahl: '', kategorie: 'Bewegung', wortart: 'Verb', zeitformen: { praesens: 'läuft', praeteritum: 'lief' }, wortfamilie: ['Läufer'] },
  { wort: 'springen', artikel: 'das', silben: ['sprin', 'gen'], anlaut: 'Sp', vokalListe: ['i', 'e'], mehrzahl: '', kategorie: 'Bewegung', wortart: 'Verb', zeitformen: { praesens: 'springt', praeteritum: 'sprang' }, wortfamilie: ['Sprung'] },
  { wort: 'essen', artikel: 'das', silben: ['es', 'sen'], anlaut: 'E', vokalListe: ['e', 'e'], mehrzahl: '', kategorie: 'Alltag', wortart: 'Verb', zeitformen: { praesens: 'isst', praeteritum: 'aß' }, wortfamilie: ['Essen'] },
  { wort: 'trinken', artikel: 'das', silben: ['trin', 'ken'], anlaut: 'Tr', vokalListe: ['i', 'e'], mehrzahl: '', kategorie: 'Alltag', wortart: 'Verb', zeitformen: { praesens: 'trinkt', praeteritum: 'trank' }, wortfamilie: ['Getränk'] },
  { wort: 'schlafen', artikel: 'das', silben: ['schla', 'fen'], anlaut: 'Sch', vokalListe: ['a', 'e'], mehrzahl: '', kategorie: 'Alltag', wortart: 'Verb', zeitformen: { praesens: 'schläft', praeteritum: 'schlief' }, wortfamilie: ['Schlaf'] },
  { wort: 'sehen', artikel: 'das', silben: ['se', 'hen'], anlaut: 'S', vokalListe: ['e', 'e'], mehrzahl: '', kategorie: 'Sinne', wortart: 'Verb', zeitformen: { praesens: 'sieht', praeteritum: 'sah' } },
  { wort: 'hören', artikel: 'das', silben: ['hö', 'ren'], anlaut: 'H', vokalListe: ['ö', 'e'], mehrzahl: '', kategorie: 'Sinne', wortart: 'Verb', zeitformen: { praesens: 'hört', praeteritum: 'hörte' } },
  { wort: 'helfen', artikel: 'das', silben: ['hel', 'fen'], anlaut: 'H', vokalListe: ['e', 'e'], mehrzahl: '', kategorie: 'Alltag', wortart: 'Verb', zeitformen: { praesens: 'hilft', praeteritum: 'half' }, wortfamilie: ['Hilfe', 'Helfer'] },
  { wort: 'kaufen', artikel: 'das', silben: ['kau', 'fen'], anlaut: 'K', vokalListe: ['au', 'e'], mehrzahl: '', kategorie: 'Alltag', wortart: 'Verb', zeitformen: { praesens: 'kauft', praeteritum: 'kaufte' }, wortfamilie: ['Kauf'] },
  { wort: 'fahren', artikel: 'das', silben: ['fah', 'ren'], anlaut: 'F', vokalListe: ['a', 'e'], mehrzahl: '', kategorie: 'Bewegung', wortart: 'Verb', zeitformen: { praesens: 'fährt', praeteritum: 'fuhr' }, wortfamilie: ['Fahrt', 'Fahrrad'] },
  { wort: 'bauen', artikel: 'das', silben: ['bau', 'en'], anlaut: 'B', vokalListe: ['au', 'e'], mehrzahl: '', kategorie: 'Aktivität', wortart: 'Verb', zeitformen: { praesens: 'baut', praeteritum: 'baute' }, wortfamilie: ['Bau', 'Baustelle'] },

  // --- ADJEKTIVE (15 Stück) ---
  { wort: 'schön', artikel: 'das', silben: ['schön'], anlaut: 'Sch', vokalListe: ['ö'], mehrzahl: '', kategorie: 'Eigenschaft', wortart: 'Adjektiv' },
  { wort: 'groß', artikel: 'das', silben: ['groß'], anlaut: 'Gr', vokalListe: ['o'], mehrzahl: '', kategorie: 'Eigenschaft', wortart: 'Adjektiv' },
  { wort: 'klein', artikel: 'das', silben: ['klein'], anlaut: 'Kl', vokalListe: ['ei'], mehrzahl: '', kategorie: 'Eigenschaft', wortart: 'Adjektiv' },
  { wort: 'alt', artikel: 'das', silben: ['alt'], anlaut: 'A', vokalListe: ['a'], mehrzahl: '', kategorie: 'Eigenschaft', wortart: 'Adjektiv' },
  { wort: 'neu', artikel: 'das', silben: ['neu'], anlaut: 'N', vokalListe: ['eu'], mehrzahl: '', kategorie: 'Eigenschaft', wortart: 'Adjektiv' },
  { wort: 'warm', artikel: 'das', silben: ['warm'], anlaut: 'W', vokalListe: ['a'], mehrzahl: '', kategorie: 'Eigenschaft', wortart: 'Adjektiv' },
  { wort: 'kalt', artikel: 'das', silben: ['kalt'], anlaut: 'K', vokalListe: ['a'], mehrzahl: '', kategorie: 'Eigenschaft', wortart: 'Adjektiv' },
  { wort: 'hell', artikel: 'das', silben: ['hell'], anlaut: 'H', vokalListe: ['e'], mehrzahl: '', kategorie: 'Eigenschaft', wortart: 'Adjektiv' },
  { wort: 'dunkel', artikel: 'das', silben: ['dun', 'kel'], anlaut: 'D', vokalListe: ['u', 'e'], mehrzahl: '', kategorie: 'Eigenschaft', wortart: 'Adjektiv' },
  { wort: 'schnell', artikel: 'das', silben: ['schnell'], anlaut: 'Sch', vokalListe: ['e'], mehrzahl: '', kategorie: 'Eigenschaft', wortart: 'Adjektiv' },
  { wort: 'langsam', artikel: 'das', silben: ['lang', 'sam'], anlaut: 'L', vokalListe: ['a', 'a'], mehrzahl: '', kategorie: 'Eigenschaft', wortart: 'Adjektiv' },
  { wort: 'laut', artikel: 'das', silben: ['laut'], anlaut: 'L', vokalListe: ['au'], mehrzahl: '', kategorie: 'Eigenschaft', wortart: 'Adjektiv' },
  { wort: 'leise', artikel: 'das', silben: ['lei', 'se'], anlaut: 'L', vokalListe: ['ei', 'e'], mehrzahl: '', kategorie: 'Eigenschaft', wortart: 'Adjektiv' },
  { wort: 'froh', artikel: 'das', silben: ['froh'], anlaut: 'Fr', vokalListe: ['o'], mehrzahl: '', kategorie: 'Gefühl', wortart: 'Adjektiv' },
  { wort: 'traurig', artikel: 'das', silben: ['trau', 'rig'], anlaut: 'Tr', vokalListe: ['au', 'i'], mehrzahl: '', kategorie: 'Gefühl', wortart: 'Adjektiv' },
]

export const WORTBAUSTEINE_KLASSE_2 = [
  { stamm: 'spiel', vorsilbe: 'vor', nachsilbe: 'en', ergebnis: 'vorspielen' },
  { stamm: 'les', vorsilbe: 'vor', nachsilbe: 'en', ergebnis: 'vorlesen' },
  { stamm: 'bau', vorsilbe: 'um', nachsilbe: 'en', ergebnis: 'umbauen' },
  { stamm: 'mal', vorsilbe: 'an', nachsilbe: 'en', ergebnis: 'anmalen' },
  { stamm: 'fahr', vorsilbe: 'ab', nachsilbe: 'en', ergebnis: 'abfahren' },
  { stamm: 'kauf', vorsilbe: 'ein', nachsilbe: 'en', ergebnis: 'einkaufen' },
  { stamm: 'traur', vorsilbe: '', nachsilbe: 'ig', ergebnis: 'traurig' },
  { stamm: 'sonn', vorsilbe: '', nachsilbe: 'ig', ergebnis: 'sonnig' },
  { stamm: 'wind', vorsilbe: '', nachsilbe: 'ig', ergebnis: 'windig' },
  { stamm: 'kind', vorsilbe: '', nachsilbe: 'lich', ergebnis: 'kindlich' },
]

export const KOMPOSITA_KLASSE_2 = [
  { teil1: 'Haus', teil2: 'Tür', kompositum: 'Haustür', artikel: 'die' as const },
  { teil1: 'Baum', teil2: 'Haus', kompositum: 'Baumhaus', artikel: 'das' as const },
  { teil1: 'Schule', teil2: 'Tasche', kompositum: 'Schultasche', artikel: 'die' as const },
  { teil1: 'Hand', teil2: 'Schuh', kompositum: 'Handschuh', artikel: 'der' as const },
  { teil1: 'Sonne', teil2: 'Brille', kompositum: 'Sonnenbrille', artikel: 'die' as const },
  { teil1: 'Fuß', teil2: 'Ball', kompositum: 'Fußball', artikel: 'der' as const },
  { teil1: 'Tisch', teil2: 'Lampe', kompositum: 'Tischlampe', artikel: 'die' as const },
  { teil1: 'Buch', teil2: 'Regal', kompositum: 'Buchregal', artikel: 'das' as const },
  { teil1: 'Apfel', teil2: 'Baum', kompositum: 'Apfelbaum', artikel: 'der' as const },
  { teil1: 'Winter', teil2: 'Schnee', kompositum: 'Winterschnee', artikel: 'der' as const },
]

export const SATZARTEN_KLASSE_2 = [
  { satz: 'Der Hund rennt durch den Garten', satzart: 'Aussagesatz' as const, zeichen: '.' as const },
  { satz: 'Wo hast du dein rotes Heft', satzart: 'Fragesatz' as const, zeichen: '?' as const },
  { satz: 'Komm schnell her', satzart: 'Ausrufesatz' as const, zeichen: '!' as const },
  { satz: 'Die Katze schläft auf dem Sofa', satzart: 'Aussagesatz' as const, zeichen: '.' as const },
  { satz: 'Wann gehen wir endlich auf den Spielplatz', satzart: 'Fragesatz' as const, zeichen: '?' as const },
  { satz: 'Pass gut auf dich auf', satzart: 'Ausrufesatz' as const, zeichen: '!' as const },
  { satz: 'Das Kind liest ein schönes Buch', satzart: 'Aussagesatz' as const, zeichen: '.' as const },
  { satz: 'Wer hat den letzten Apfel gegessen', satzart: 'Fragesatz' as const, zeichen: '?' as const },
]

export const SUBJEKT_PRAEDIKAT_KLASSE_2 = [
  { satz: 'Emma malt ein schönes Bild.', subjekt: 'Emma', praedikat: 'malt' },
  { satz: 'Der Hund bellt laut.', subjekt: 'Der Hund', praedikat: 'bellt' },
  { satz: 'Lukas liest ein spannendes Buch.', subjekt: 'Lukas', praedikat: 'liest' },
  { satz: 'Die Kinder spielen im Hof.', subjekt: 'Die Kinder', praedikat: 'spielen' },
  { satz: 'Das Eichhörnchen klettert flink auf den Baum.', subjekt: 'Das Eichhörnchen', praedikat: 'klettert' },
  { satz: 'Der Bäcker backt frisches Brot.', subjekt: 'Der Bäcker', praedikat: 'backt' },
  { satz: 'Die Vögel singen fröhlich im Wald.', subjekt: 'Die Vögel', praedikat: 'singen' },
  { satz: 'Mia schläft ruhig in ihrem Bett.', subjekt: 'Mia', praedikat: 'schläft' },
]

export const GROSS_KLEIN_KLASSE_2 = [
  { satz: 'Der Hund bellt laut.', fehlerSatz: 'der hund bellt laut.', fehlerWort: 'der / hund' },
  { satz: 'Die Katze trinkt Milch.', fehlerSatz: 'die katze trinkt milch.', fehlerWort: 'die / katze / milch' },
  { satz: 'Lukas baut ein großes Haus.', fehlerSatz: 'lukas baut ein großes haus.', fehlerWort: 'lukas / haus' },
  { satz: 'Die Sonne scheint warm.', fehlerSatz: 'die sonne scheint warm.', fehlerWort: 'die / sonne' },
  { satz: 'Wir pflücken rote Äpfel.', fehlerSatz: 'wir pflücken rote äpfel.', fehlerWort: 'wir / äpfel' },
  { satz: 'Das Kind liest ein Buch.', fehlerSatz: 'das kind liest ein buch.', fehlerWort: 'das / kind / buch' },
]
