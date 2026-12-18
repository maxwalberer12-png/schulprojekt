/**
 * LEHRPLANPLUS BAYERN – DEUTSCH KATALOG (KLASSE 1)
 * Lückenlose Lehrplan-Matrix nach LehrplanPLUS Grundschule Bayern:
 * 1. Sprechen und Zuhören (Hör- & Lautschulung, Reime, Phonologische Bewusstheit)
 * 2. Schriftspracherwerb (Silbenbögen, Königsbuchstaben, Buchstabeneinführung, Lautverbindungen)
 * 3. Lesen – mit Texten und Medien umgehen (Erstlesen, Lesespuren, Lese-Mal-Aufträge)
 * 4. Sprache und Sprachgebrauch untersuchen (Begleiter/Artikel, Einzahl/Mehrzahl, Nomen & Verben, Groß-/Kleinschreibung)
 * 5. Texte verfassen (Purzelwörter, Schlangensätze, Richtig abschreiben, Satzzeichen)
 */

export interface DeutschThema {
  id: string
  label: string
  bereich: string
  kompetenzZitat: string
  regeln: string[]
  erlaubteAufgabentypen: string[]
  defaultSelectedTypes: string[]
}

export const LEHRPLAN_DEUTSCH_KLASSE_1: DeutschThema[] = [
  {
    id: 'k1_de_anlaute',
    label: 'Anlaute & Buchstaben erkennen (Hör- & Lautschulung)',
    bereich: 'Sprechen und Zuhören / Sprache untersuchen',
    kompetenzZitat:
      'Die Schülerinnen und Schüler erfassen die Lautstruktur von Wörtern (Anlaut, Inlaut, Auslaut), unterscheiden Laute auditiv und ordnen ihnen die entsprechenden Schriftzeichen zu.',
    regeln: [
      'Lautgetreue, kindgerechte Wörter der Grundstufe',
      'Fokus auf deutliche Anlaute (Vokale A, E, I, O, U und häufige Konsonanten M, L, S, R, F, B, P, T, K)',
      'Akustische Lautschulung & Phonologische Bewusstheit',
      'Optische und auditive Zuordnung von Laut zu Großbuchstabe',
    ],
    erlaubteAufgabentypen: ['anlaute', 'lueckenwoerter', 'silbenboegen'],
    defaultSelectedTypes: ['anlaute', 'silbenboegen'],
  },
  {
    id: 'k1_de_reime',
    label: 'Reimwörter & Reimpaare (Phonologische Bewusstheit)',
    bereich: 'Sprechen und Zuhören',
    kompetenzZitat:
      'Die Schülerinnen und Schüler erkennen und bilden Reimwörter und erfassen spielerisch klangliche Ähnlichkeiten in Lautfolgen und Wortendungen.',
    regeln: [
      'Klassische, lautgetreue Reimpaare für Erstklässler (z. B. Haus – Maus, Fisch – Tisch, Hund – Mund)',
      'Schärfung der phonologischen Bewusstheit im weiteren Sinn',
      'Bildgestütztes Verbinden und Erkennen von Reimpaaren',
      'Unterscheidung gleicher und ungleicher Wortauslaute',
    ],
    erlaubteAufgabentypen: ['reimwoerter', 'silbenboegen', 'anlaute'],
    defaultSelectedTypes: ['reimwoerter', 'silbenboegen'],
  },
  {
    id: 'k1_de_silben',
    label: 'Silben schwingen & Silbenbögen (Zwei- und Dreisilber)',
    bereich: 'Schriftspracherwerb',
    kompetenzZitat:
      'Die Schülerinnen und Schüler gliedern gesprochene und geschriebene Wörter in Silben, schwingen Silben rhythmisch und markieren Silbengrenzen mit Silbenbögen.',
    regeln: [
      'Wortmaterial vorrangig mit zwei und drei Silben (z. B. Ma-ma, So-fa, Ba-na-ne)',
      'Rhythmisch-motorisches Schwingen und Klatschen von Sprechsilben',
      'Markieren der Silbengrenzen mit geschwungenen Silbenbögen unter dem Wort',
      'Kennzeichnen von Silbenkernen (Königsbuchstaben / Vokale)',
    ],
    erlaubteAufgabentypen: ['silbenboegen', 'anlaute', 'lueckenwoerter'],
    defaultSelectedTypes: ['silbenboegen', 'lueckenwoerter'],
  },
  {
    id: 'k1_de_koenigsbuchstaben',
    label: 'Königsbuchstaben & Vokale (A, E, I, O, U)',
    bereich: 'Schriftspracherwerb',
    kompetenzZitat:
      'Die Schülerinnen und Schüler identifizieren die Königsbuchstaben (Vokale) als Silbenkerne und setzen sie in Wörtern und Lautstrukturen gezielt ein.',
    regeln: [
      'Jede Silbe hat genau einen König / Vokal als stimmhaften Kern',
      'Ergänzen fehlender Königsbuchstaben in lautgetreuen Wortruinen',
      'Fokus auf die 5 Vokale A, E, I, O, U und Umlaute',
      'Didaktische Kronen-Markierung zur visuellen Festigung',
    ],
    erlaubteAufgabentypen: ['lueckenwoerter', 'silbenboegen', 'anlaute'],
    defaultSelectedTypes: ['lueckenwoerter', 'silbenboegen'],
  },
  {
    id: 'k1_de_buchstabeneinfuehrung',
    label: 'Buchstabeneinführung & Druckschrift (A–Z)',
    bereich: 'Schriftspracherwerb / Schreiben',
    kompetenzZitat:
      'Die Schülerinnen und Schüler lernen die Formen der Druckschrift (Groß- und Kleinbuchstaben) kennen, spuren sie bewegungsrichtig nach und schreiben sie formklar in die Häuschen-Lineatur.',
    regeln: [
      'Groß- und Kleinbuchstaben optisch und motorisch erfassen',
      'Nachspuren im exakten 1:1:1 Häuschen-Liniensystem (Dach, Wohnzimmer, Keller)',
      'Zielbuchstaben in vorgegebenen Wörtern identifizieren und einkreisen',
    ],
    erlaubteAufgabentypen: ['buchstaben_training', 'anlaute', 'abschreib_uebung'],
    defaultSelectedTypes: ['buchstaben_training', 'anlaute'],
  },
  {
    id: 'k1_de_lautverbindungen',
    label: 'Schwierige Lautverbindungen (Zwielaute & Mehrgrapheme)',
    bereich: 'Schriftspracherwerb / Sprache untersuchen',
    kompetenzZitat:
      'Die Schülerinnen und Schüler erfassen besondere Lautverbindungen (Au/au, Ei/ei, Eu/eu, Sch/sch, Ch/ch, St/st, Sp/sp, Pf/pf) auditiv und visuell und wenden sie beim Lesen und Schreiben lautgetreu an.',
    regeln: [
      'Gezieltes Hören und Einsetzen von Diphthongen (Au, Ei, Eu) und Mehrgraphemen (Sch, Ch, St, Sp, Pf)',
      'Lückentexte mit Buchstabenauswahlkästchen',
      'Akustische Differenzierung ähnlicher Lautverbindungen',
    ],
    erlaubteAufgabentypen: ['lautverbindungen', 'lueckenwoerter', 'silbenboegen'],
    defaultSelectedTypes: ['lautverbindungen', 'silbenboegen'],
  },
  {
    id: 'k1_de_erstes_lesen_schreiben',
    label: 'Erstes Lesen & Schreiben (Lautgetreue Wörter)',
    bereich: 'Lesen – mit Texten und Medien umgehen',
    kompetenzZitat:
      'Die Schülerinnen und Schüler erlesen und schreiben lautgetreue Wörter der Grundstufe unter Anwendung von Laut-Buchstaben-Zuordnungen flüssig und sinnentnehmend.',
    regeln: [
      'Einfache lautgetreue Wörter mit klarer Konsonant-Vokal-Struktur',
      'Synthetisierendes Zusammenlauten von Buchstaben zu Silben und Wörtern',
      'Sinnentnehmendes Lesen einfacher Aussagen mit Bildkontrolle',
      'Schreibübungen auf bayerischer Grundschullineatur 1',
    ],
    erlaubteAufgabentypen: ['lesespur_einfach', 'lueckenwoerter', 'silbenboegen', 'purzelwoerter'],
    defaultSelectedTypes: ['lesespur_einfach', 'lueckenwoerter', 'silbenboegen'],
  },
  {
    id: 'k1_de_lese_mal_auftraege',
    label: 'Sinnerfassendes Lesen (Lese- & Malaufträge)',
    bereich: 'Lesen – mit Texten und Medien umgehen',
    kompetenzZitat:
      'Die Schülerinnen und Schüler lesen kurze, kindgerechte Sätze sinnentnehmend, überprüfen ihr Textverständnis durch Lese-Mal-Aufträge und ordnen Texten passende Bildelemente zu.',
    regeln: [
      'Kurze Erstlese-Sätze (2–5 Wörter) mit hoher Anschaulichkeit',
      'Zuordnung zum passenden Bild oder Ausführen eines einfachen Leseauftrags',
      'Silbenschrift-Unterstützung für schwächere Leserinnen und Leser',
    ],
    erlaubteAufgabentypen: ['lese_mal_auftrag', 'lesespur_einfach', 'reimwoerter'],
    defaultSelectedTypes: ['lese_mal_auftrag', 'lesespur_einfach'],
  },
  {
    id: 'k1_de_artikel',
    label: 'Namenwörter & Begleiter (der, die, das)',
    bereich: 'Sprache und Sprachgebrauch untersuchen',
    kompetenzZitat:
      'Die Schülerinnen und Schüler erkennen Namenwörter (Nomen) als Bezeichnungen für Menschen, Tiere, Pflanzen und Dinge und ordnen ihnen die passenden Begleiter (der, die, das) zu.',
    regeln: [
      'Grundbegriff des Namenworts / Nomens und Kennzeichnung durch Großschreibung',
      'Sichere Zuordnung der drei bestimmten Artikel: der (männlich), die (weiblich), das (sächlich)',
      'Bildgestützte Nomen-Begleiter-Paare mit handschriftlicher Festigung auf Lineatur 1',
    ],
    erlaubteAufgabentypen: ['artikel_zuordnen', 'einzahl_mehrzahl', 'wortarten_einfach'],
    defaultSelectedTypes: ['artikel_zuordnen', 'einzahl_mehrzahl'],
  },
  {
    id: 'k1_de_einzahl_mehrzahl',
    label: 'Einzahl und Mehrzahl (Singular & Plural)',
    bereich: 'Sprache und Sprachgebrauch untersuchen',
    kompetenzZitat:
      'Die Schülerinnen und Schüler bilden zu gegebener Einzahl die Mehrzahlform, erkennen typische Mehrzahlendungen (-e, -en, -er) sowie Umlautungen und wenden diese sicher an.',
    regeln: [
      'Veränderung von Nomen beim Übergang von einem Gegenstand zu vielen Gegenständen',
      'Erkennen von Plural-Signalen: ein Hund ➔ viele Hunde, eine Katze ➔ viele Katzen',
      'Umlautwechsel wie Baum ➔ Bäume, Apfel ➔ Äpfel',
      'Schreibzeile auf Lineatur 1 für die korrekte Mehrzahlform',
    ],
    erlaubteAufgabentypen: ['einzahl_mehrzahl', 'artikel_zuordnen', 'wortarten_einfach'],
    defaultSelectedTypes: ['einzahl_mehrzahl', 'artikel_zuordnen'],
  },
  {
    id: 'k1_de_wortarten',
    label: 'Wortarten entdecken (Namenwörter & Tunwörter)',
    bereich: 'Sprache und Sprachgebrauch untersuchen',
    kompetenzZitat:
      'Die Schülerinnen und Schüler unterscheiden grundlegende Wortarten (Namenwörter/Nomen und Tunwörter/Verben) und wenden Kennzeichen wie Großschreibung bzw. Handlungen an.',
    regeln: [
      'Namenwörter (Nomen): bezeichnen Dinge/Lebewesen, haben Begleiter, werden großgeschrieben',
      'Tunwörter (Verben): bezeichnen Handlungen (Was tut jemand?), werden kleingeschrieben',
      'Didaktische Farbzuordnung (z. B. Blau für Nomen, Rot für Verben)',
    ],
    erlaubteAufgabentypen: ['wortarten_einfach', 'artikel_zuordnen', 'schlangensaetze'],
    defaultSelectedTypes: ['wortarten_einfach', 'artikel_zuordnen'],
  },
  {
    id: 'k1_de_gross_kleinschreibung',
    label: 'Groß- und Kleinschreibung (Satzanfang & Namenwörter)',
    bereich: 'Sprache und Sprachgebrauch untersuchen',
    kompetenzZitat:
      'Die Schülerinnen und Schüler erkennen elementare Rechtschreibmuster: Sie schreiben den ersten Buchstaben am Satzanfang sowie Namenwörter (Nomen) groß.',
    regeln: [
      'Regel 1: Satzanfänge werden immer großgeschrieben',
      'Regel 2: Namenwörter (Mensch, Tier, Pflanze, Ding) haben Begleiter und werden großgeschrieben',
      'Fehlerhaft kleingeschriebene Satzanfänge und Nomen korrigieren',
    ],
    erlaubteAufgabentypen: ['gross_kleinschreibung', 'wortarten_einfach', 'satzzeichen'],
    defaultSelectedTypes: ['gross_kleinschreibung', 'satzzeichen'],
  },
  {
    id: 'k1_de_abschreiben',
    label: 'Richtig abschreiben & Erste Sätze schreiben',
    bereich: 'Texte verfassen / Sprache untersuchen',
    kompetenzZitat:
      'Die Schülerinnen und Schüler schreiben kurze Wörter und Sätze fehlerfrei von einer Vorlage ab, halten Wortabstände ein und nutzen Hilfspunkte und Lineaturen.',
    regeln: [
      'Buchstabengetreues Abschreiben mit Blickspannungs-Training',
      'Wortabstandspunkte als didaktische Orientierung',
      'Schreiben in die 1.-Klasse-Lineatur (1:1:1 mit Häuschen)',
    ],
    erlaubteAufgabentypen: ['abschreib_uebung', 'schlangensaetze', 'gross_kleinschreibung'],
    defaultSelectedTypes: ['abschreib_uebung', 'schlangensaetze'],
  },
  {
    id: 'k1_de_saetze_satzzeichen',
    label: 'Satzbildung, Schlangensätze & Satzzeichen (. und ?)',
    bereich: 'Texte verfassen & Sprache reflektieren',
    kompetenzZitat:
      'Die Schülerinnen und Schüler erfassen Wortgrenzen in Schlangensätzen, ordnen Wörter zu vollständigen Sätzen und schließen Aussagesätze mit einem Punkt und Fragesätze mit einem Fragezeichen ab.',
    regeln: [
      'Wortabstände erkennen und Schlangensätze mit Trennstrichen gliedern',
      'Purzelwörter und Wortbausteine zu sinnvollen Aussagen zusammensetzen',
      'Großschreibung am Satzanfang beachten',
      'Satzschlusszeichen setzen: Punkt (.) bei Aussagen, Fragezeichen (?) bei Fragen',
    ],
    erlaubteAufgabentypen: ['schlangensaetze', 'satzzeichen', 'purzelwoerter', 'lesespur_einfach'],
    defaultSelectedTypes: ['schlangensaetze', 'satzzeichen'],
  },
]

export const LEHRPLAN_DEUTSCH_KLASSE_2: DeutschThema[] = [
  {
    id: 'k2_de_lautbuchstabe',
    label: 'Laut-Buchstaben-Zuordnung & Rechtschreibstrategien',
    bereich: 'Richtig schreiben',
    kompetenzZitat:
      'Die Schülerinnen und Schüler wenden die Laut-Buchstaben-Zuordnung sicher an, nutzen die Silbenstrategie und schreiben lautgetreue Wörter regelgeleitet.',
    regeln: [
      'Lautgetreue Wörter mit bis zu 3 Silben sicher erfassen',
      'Alle 26 Buchstaben sowie Umlaute und Zwielaute anwenden',
      'Akustische Lautortung: Laut am Anfang, in der Mitte oder am Ende',
    ],
    erlaubteAufgabentypen: ['lautbuchstabe_k2', 'silbentrennung_k2', 'silben_k2'],
    defaultSelectedTypes: ['lautbuchstabe_k2', 'silben_k2'],
  },
  {
    id: 'k2_de_wortarten',
    label: 'Wortarten: Nomen, Verben & Adjektive',
    bereich: 'Sprache und Sprachgebrauch untersuchen',
    kompetenzZitat:
      'Die Schülerinnen und Schüler unterscheiden Nomen, Verben und Adjektive, wenden die Großschreibung von Nomen an und erkennen die Bedeutung von Wortarten im Satz.',
    regeln: [
      'Nomen (Namenwörter) großschreiben und mit Begleitern verbinden',
      'Verben (Tunwörter) als Handlungen und Geschehen verstehen',
      'Adjektive (Wiewörter) als Eigenschaften erkennen',
    ],
    erlaubteAufgabentypen: ['nomen_verb_adjektiv_k2', 'artikel_k2', 'gross_kleinschreibung_k2', 'wortbausteine_k2', 'komposita_k2'],
    defaultSelectedTypes: ['nomen_verb_adjektiv_k2', 'artikel_k2'],
  },
  {
    id: 'k2_de_satzlehre',
    label: 'Satzarten, Satzzeichen & erste Satzglieder',
    bereich: 'Sprache und Sprachgebrauch untersuchen',
    kompetenzZitat:
      'Die Schülerinnen und Schüler erkennen und unterscheiden Satzarten (Aussagesatz, Fragesatz, Ausrufesatz), setzen Satzzeichen regelgerecht und bestimmen Subjekt und Prädikat in einfachen Sätzen.',
    regeln: [
      'Aussagesatz mit Punkt (.) beenden',
      'Fragesatz mit Fragezeichen (?) beenden',
      'Ausrufesatz mit Ausrufezeichen (!) beenden',
      'Erste Satzglieder (Subjekt: Wer oder was? / Prädikat: Was tut?) ermitteln',
    ],
    erlaubteAufgabentypen: ['satzarten_k2', 'satzzeichen_k2', 'subjekt_praedikat_k2'],
    defaultSelectedTypes: ['satzarten_k2', 'satzzeichen_k2'],
  },
  {
    id: 'k2_de_zeitformen',
    label: 'Zeitformen: Gegenwart (Präsens) & Vergangenheit (Präteritum)',
    bereich: 'Sprache und Sprachgebrauch untersuchen',
    kompetenzZitat:
      'Die Schülerinnen und Schüler unterscheiden und verwenden Gegenwart (Präsens) und einfache Vergangenheit (Präteritum) und formen Verben sicher um.',
    regeln: [
      'Präsens für das gegenwärtige Geschehen (heute)',
      'Präteritum für vergangene Handlungen (gestern / früher)',
      'Keine Perfekt- oder Futurformen in Klasse 2',
    ],
    erlaubteAufgabentypen: ['zeitformen_k2', 'nomen_verb_adjektiv_k2'],
    defaultSelectedTypes: ['zeitformen_k2'],
  },
  {
    id: 'k2_de_silben_woerter',
    label: 'Silben, Wortbausteine & zusammengesetzte Wörter',
    bereich: 'Schriftspracherwerb / Richtig schreiben',
    kompetenzZitat:
      'Die Schülerinnen und Schüler gliedern Wörter in Silben, erkennen Wortbausteine (Vorsilben, Nachsilben, Stamm) und bilden und verstehen zusammengesetzte Wörter.',
    regeln: [
      'Silbenschwingen und Worttrennung am Zeilenende',
      'Zusammengesetzte Nomen: Der hintere Wortteil bestimmt den Begleiter',
      'Einfache Vorsilben (vor-, ab-, um-) und Nachsilben (-ig, -lich)',
    ],
    erlaubteAufgabentypen: ['silben_k2', 'wortbausteine_k2', 'komposita_k2', 'silbentrennung_k2', 'gross_kleinschreibung_k2'],
    defaultSelectedTypes: ['silben_k2', 'komposita_k2'],
  },
  {
    id: 'k2_de_woerterbuch_abc',
    label: 'ABC & Wörterbuch-Training (Alphabetisch ordnen)',
    bereich: 'Richtig schreiben / Arbeitstechniken',
    kompetenzZitat:
      'Die Schülerinnen und Schüler ordnen Wörter nach dem 1. und 2. Buchstaben alphabetisch und nutzen erste Nachschlagetechniken im Grundschulwörterbuch.',
    regeln: [
      'Sicherer Umgang mit dem Alphabet (Buchstabennachbarn)',
      'Alphabetisches Ordnen nach dem 1. und 2. Buchstaben',
    ],
    erlaubteAufgabentypen: ['woerterbuch_abc_k2'],
    defaultSelectedTypes: ['woerterbuch_abc_k2'],
  },
]

export const LEHRPLAN_DEUTSCH_KLASSE_3: DeutschThema[] = [
  {
    id: 'k3_de_wortbausteine',
    label: 'Wortfamilien, Wortstamm & Wortbausteine (Vor- und Nachsilben)',
    bereich: 'Sprache und Sprachgebrauch untersuchen',
    kompetenzZitat:
      'Die Schülerinnen und Schüler untersuchen den Aufbau von Wörtern aus Wortbausteinen (Stamm, Vor- und Nachsilben), leiten Wortfamilien ab und nutzen morphologisches Wissen zur Rechtschreibung und Wortbedeutung.',
    regeln: [
      'Wortstamm als unveränderlicher Bedeutungskern erkennen',
      'Vorsilben (ab-, vor-, mit-, ver-, ent-, aus-, an-) verändern die Bedeutung des Verbs/Worts',
      'Nachsilben (-ung, -heit, -keit, -ig, -lich, -los) bestimmen und ändern Wortarten',
      'Wortfamilien durch gemeinsame Stammformen und Ableitungen bilden',
    ],
    erlaubteAufgabentypen: ['wortstamm_bausteine', 'dehnung_schaerfung_3'],
    defaultSelectedTypes: ['wortstamm_bausteine'],
  },
  {
    id: 'k3_de_zeitformen',
    label: 'Zeitformen der Verben: Gegenwart (Präsens), 1. & 2. Vergangenheit (Präteritum & Perfekt)',
    bereich: 'Sprache und Sprachgebrauch untersuchen',
    kompetenzZitat:
      'Die Schülerinnen und Schüler verwenden Zeitformen (Präsens, Präteritum, Perfekt) funktionsgerecht, wandeln Verben formensicher um und reflektieren den Wechsel von mündlicher und schriftlicher Erzählzeit.',
    regeln: [
      'Präsens für Gegenwärtiges und zeitlose Tatsachen verwenden',
      'Präteritum als typische schriftliche Erzählzeit in Geschichten und Berichten anwenden',
      'Perfekt aus Hilfsverb (haben/sein) und Partizip II als mündliche Vergangenheitsform bilden',
      'Regelmäßige (schwache) und unregelmäßige (starke) Verbformen formensicher beherrschen',
    ],
    erlaubteAufgabentypen: ['zeitformen_3', 'subjekt_praedikat'],
    defaultSelectedTypes: ['zeitformen_3'],
  },
  {
    id: 'k3_de_vier_faelle',
    label: 'Die 4 Fälle des Nomens (Wer-Fall, Wessen-Fall, Wem-Fall, Wen-Fall)',
    bereich: 'Sprache und Sprachgebrauch untersuchen',
    kompetenzZitat:
      'Die Schülerinnen und Schüler bestimmen die vier Fälle des Nomens (Nominativ, Genitiv, Dativ, Akkusativ) mithilfe gezielter Fragen und wenden die passenden Artikel- und Nomenendungen an.',
    regeln: [
      '1. Fall: Nominativ (Wer oder was?)',
      '2. Fall: Genitiv (Wessen?)',
      '3. Fall: Dativ (Wem oder was?)',
      '4. Fall: Akkusativ (Wen oder was?)',
      'Veränderung von Begleitern (der/des/dem/den etc.) und Nomen-Endungen (z. B. des Hundes) erkennen',
    ],
    erlaubteAufgabentypen: ['vier_faelle_3', 'satzglieder_3', 'subjekt_praedikat'],
    defaultSelectedTypes: ['vier_faelle_3'],
  },
  {
    id: 'k3_de_satzglieder',
    label: 'Satzglieder untersuchen: Umstellprobe, Subjekt (Satzgegenstand) & Prädikat (Satzaussage)',
    bereich: 'Sprache und Sprachgebrauch untersuchen',
    kompetenzZitat:
      'Die Schülerinnen und Schüler ermitteln Satzglieder durch die Umstellprobe, benennen Subjekt und Prädikat und formulieren Sätze durch gezielte Umstellung abwechslungsreich.',
    regeln: [
      'Umstellprobe: Wörter, die beim Umstellen zusammenbleiben, bilden ein Satzglied',
      'Subjekt (Satzgegenstand) mit der Frage "Wer oder was?" ermitteln (steht im Nominativ)',
      'Prädikat (Satzaussage) mit der Frage "Was tut das Subjekt?" bestimmen (enthält das finite Verb)',
      'Zweiteilige Prädikate (z. B. "ruft an", "hat gelesen") als Sinneinheit erkennen',
    ],
    erlaubteAufgabentypen: ['umstellprobe_3', 'subjekt_praedikat', 'vier_faelle_3'],
    defaultSelectedTypes: ['umstellprobe_3', 'subjekt_praedikat'],
  },
  {
    id: 'k3_de_rechtschreibung',
    label: 'Rechtschreibtraining: Dehnung (ie, Dehnungs-h, Doppelvokale) & Schärfung (ck, tz, doppelte Mitlaute)',
    bereich: 'Richtig schreiben',
    kompetenzZitat:
      'Die Schülerinnen und Schüler wenden Rechtschreibstrategien zur Dehnung (ie, stummes h, Doppelvokal) und Schärfung (ck, tz, Konsonantendopplung) regelgeleitet an und begründen Schreibung durch Vokallänge.',
    regeln: [
      'Vokallänge durch lautes Schwingen und Klingenlassen prüfen (lang oder kurz)',
      'Nach kurzem Vokal: doppelter Mitlaut (ll, mm, nn, tt...), ck statt kk, tz statt zz',
      'Nach langem Vokal: langes i wird meist als ie geschrieben, Dehnungs-h oder Doppelvokal (aa, ee, oo)',
      'Silbenschwingen und Wortfamilien zur Ableitung nutzen',
    ],
    erlaubteAufgabentypen: ['dehnung_schaerfung_3', 'wortstamm_bausteine'],
    defaultSelectedTypes: ['dehnung_schaerfung_3'],
  },
  {
    id: 'k3_de_rechtschreib_strategien',
    label: 'Rechtschreib-Strategien: Verlängern (d/t, b/p, g/k) & Ableiten (ä/äu)',
    bereich: 'Richtig schreiben',
    kompetenzZitat:
      'Die Schülerinnen und Schüler wenden die Rechtschreibstrategien Verlängern und Ableiten gezielt an, um Auslautverhärtung und Umlaute sicher zu schreiben.',
    regeln: [
      'Verlängern am Wortende (Hund → Hunde, Korb → Körbe, Berg → Berge)',
      'Ableiten von verwandten Wörtern mit a/au (Bäume ← Baum, kälter ← kalt)',
    ],
    erlaubteAufgabentypen: ['rechtschreib_strategien_3'],
    defaultSelectedTypes: ['rechtschreib_strategien_3'],
  },
  {
    id: 'k3_de_aufsatz_vorgang',
    label: 'Aufsatz-Werkstatt: Vorgangsbeschreibung & Anleitung',
    bereich: 'Texte verfassen',
    kompetenzZitat:
      'Die Schülerinnen und Schüler gliedern Handlungsabläufe logisch, nutzen treffende zeitliche Satzanfänge sowie präzise Verben im Präsens.',
    regeln: [
      'Logische Reihenfolge der Schritte einhalten',
      'Abwechslungsreiche Satzanfänge (Zuerst, Danach, Anschließend, Zum Schluss)',
      'Sachliche Sprache im Präsens mit genauen Verben',
    ],
    erlaubteAufgabentypen: ['aufsatz_vorgang_3'],
    defaultSelectedTypes: ['aufsatz_vorgang_3'],
  },
  {
    id: 'k3_de_literatur_gedicht',
    label: 'Literatur: Gedichte, Reime & Fabeln untersuchen',
    bereich: 'Lesen – mit Texten und weiteren Medien umgehen',
    kompetenzZitat:
      'Die Schülerinnen und Schüler erschließen Gedichte und Fabeln, benennen formale Merkmale (Strophe, Vers, Reim) und deuten einfache Aussagen.',
    regeln: ['Strophe, Vers und Paarreim unterscheiden', 'Typische Fabel-Tiere und die Moral am Ende erkennen'],
    erlaubteAufgabentypen: ['literatur_gedicht_3'],
    defaultSelectedTypes: ['literatur_gedicht_3'],
  },
  {
    id: 'k3_de_text_ueberarbeiten',
    label: 'Schreibkonferenz: Texte überarbeiten & treffende Wörter wählen',
    bereich: 'Schreiben – Texte planen, schreiben und überarbeiten',
    kompetenzZitat:
      'Die Schülerinnen und Schüler überarbeiten eigene und fremde Texte kriteriengeleitet (Satzanfänge, Wortwahl, Rechtschreibung).',
    regeln: ['Wortwiederholungen vermeiden', 'Treffende Verben und Adjektive einsetzen'],
    erlaubteAufgabentypen: ['text_ueberarbeiten_3'],
    defaultSelectedTypes: ['text_ueberarbeiten_3'],
  },
]

export const LEHRPLAN_DEUTSCH_KLASSE_4: DeutschThema[] = [
  {
    id: 'k4_de_satzglieder',
    label: 'Satzglieder-Profis: Subjekt, Prädikat, Objekte (3. & 4. Fall) sowie Orts- und Zeitangaben',
    bereich: 'Sprache und Sprachgebrauch untersuchen',
    kompetenzZitat:
      'Die Schülerinnen und Schüler bestimmen Satzglieder (Subjekt, Prädikat, Dativobjekt, Akkusativobjekt, adverbiale Bestimmungen des Ortes und der Zeit) gezielt mithilfe von Fragen und der Umstellprobe und wenden Fachbegriffe sicher an.',
    regeln: [
      'Subjekt (Satzgegenstand) mit "Wer oder was?" erfragen (steht im 1. Fall / Nominativ)',
      'Prädikat (Satzaussage) mit "Was tut das Subjekt?" ermitteln (einteilige oder mehrteilige Verbformen)',
      'Dativobjekt (Wem-Objekt) mit "Wem oder was?" bestimmen (3. Fall)',
      'Akkusativobjekt (Wen-Objekt) mit "Wen oder was?" bestimmen (4. Fall)',
      'Adverbiale Bestimmungen: Ortsangabe ("Wo? Wohin? Woher?") und Zeitangabe ("Wann? Wie lange?") erfragen',
      'Umstellprobe anwenden: Satzglieder als bewegliche Sinneinheiten im Satz erkennen und gezielt umstellen',
    ],
    erlaubteAufgabentypen: ['satzglieder_4_komplett', 'woertliche_rede_4'],
    defaultSelectedTypes: ['satzglieder_4_komplett'],
  },
  {
    id: 'k4_de_woertliche_rede',
    label: 'Wörtliche Rede & Redebegleitsatz (vorangestellt, nachgestellt, eingeschoben)',
    bereich: 'Sprache und Sprachgebrauch untersuchen / Richtig schreiben',
    kompetenzZitat:
      'Die Schülerinnen und Schüler setzen Redezeichen und Satzzeichen bei vorangestelltem, nachgestelltem und eingeschobenem Begleitsatz regelgerecht und gestalten Dialoge in Texten lebendig.',
    regeln: [
      'Vorangestellter Begleitsatz: Begleitsatz: „Wörtliche Rede.“',
      'Nachgestellter Begleitsatz: „Wörtliche Rede!/?“, Begleitsatz. bzw. „Aussage,“, Begleitsatz.',
      'Eingeschobener Begleitsatz: „Wörtliche Rede,“, rief ..., „Fortsetzung der Rede.“',
      'Treffende und abwechslungsreiche Redeverben nutzen (z. B. flüsterte, jubelte, erwiderte, schimpfte, warnte)',
      'Redezeichen (Anführungszeichen unten „ und oben “) normgerecht setzen',
    ],
    erlaubteAufgabentypen: ['woertliche_rede_4', 'das_oder_dass'],
    defaultSelectedTypes: ['woertliche_rede_4'],
  },
  {
    id: 'k4_de_zeitstufen',
    label: 'Alle Zeitstufen sicher anwenden: Vergangenheit (Präteritum/Perfekt), Gegenwart (Präsens) & Zukunft (Futur I)',
    bereich: 'Sprache und Sprachgebrauch untersuchen',
    kompetenzZitat:
      'Die Schülerinnen und Schüler bilden und unterscheiden alle vier Zeitstufen (Präsens, Präteritum, Perfekt, Futur I), erkennen deren Funktion und wenden sie in eigenen Texten formensicher an.',
    regeln: [
      'Gegenwart (Präsens): Gegenwärtiges, Zukünftiges oder zeitlos Gültiges ausdrücken',
      '1. Vergangenheit (Präteritum): Typische schriftliche Erzählzeit in Büchern, Berichten und Erzählungen',
      '2. Vergangenheit (Perfekt): Mündliche Vergangenheitsform, gebildet aus Hilfsverb (haben/sein) und Partizip II',
      'Zukunft (Futur I): Zukünftige Vorhaben und Vermutungen mit dem Hilfsverb "werden" und dem Infinitiv ausdrücken',
      'Regelmäßige und unregelmäßige Verben in allen vier Zeitstufen sicher konjugieren',
    ],
    erlaubteAufgabentypen: ['futur_zeitstufen_4', 'satzglieder_4_komplett'],
    defaultSelectedTypes: ['futur_zeitstufen_4'],
  },
  {
    id: 'k4_de_rechtschreibung',
    label: 'Rechtschreib-Schwerpunkte: s-Laute (s, ss, ß), das oder dass & schwierige Rechtschreibfälle',
    bereich: 'Richtig schreiben',
    kompetenzZitat:
      'Die Schülerinnen und Schüler wenden Rechtschreibstrategien zu den s-Lauten (s, ss, ß) sowie die Ersatzprobe zur Unterscheidung von das und dass sicher an und begründen ihre Schreibung regelgeleitet.',
    regeln: [
      'Nach kurzem Vokal folgt meist der doppelte s-Laut: "ss" (z. B. Fluss, Schloss, Kuss)',
      'Nach langem Vokal oder Doppellaut (Diphthong) folgt "ß" (z. B. Straße, Gruß, Fleiß, draußen)',
      'Stimmhafter s-Laut oder durch Auslautverhärtung/Verlängerung ermittelt: "s" (z. B. Nase, Glas ➔ Gläser)',
      'Ersatzprobe: Kann "das" durch "dieses", "jenes" oder "welches" ersetzt werden, schreibt man "das" (Artikel oder Pronomen); andernfalls Konjunktion "dass"',
    ],
    erlaubteAufgabentypen: ['das_oder_dass', 's_laute_4'],
    defaultSelectedTypes: ['das_oder_dass', 's_laute_4'],
  },
  {
    id: 'k4_de_grammatik_lesen',
    label: 'Sprachbetrachtung & Lesekompetenz: Steigerung von Adjektiven, Pronomen & Präpositionen sowie anspruchsvolle Sachtexte',
    bereich: 'Lesen – mit Texten und Medien umgehen / Sprache untersuchen',
    kompetenzZitat:
      'Die Schülerinnen und Schüler erfassen anspruchsvolle Sachtexte sinnentnehmend, beantworten Detailfragen und wenden grammatische Strukturen wie Adjektivsteigerung (Positiv, Komparativ, Superlativ), Pronomen und Präpositionen mit dem passenden Fall sicher an.',
    regeln: [
      'Adjektive steigern: Grundstufe (Positiv), Höherstufe (Komparativ mit -er), Höchststufe (Superlativ mit am ...-sten)',
      'Unregelmäßige Steigerungen sicher anwenden (gut – besser – am besten; viel – mehr – am meisten; hoch – höher – am höchsten)',
      'Pronomen als Stellvertreter und Begleiter (Personalpronomen, Possessivpronomen) erkennen und anwenden',
      'Präpositionen mit Dativ (mit, nach, von, zu) und Akkusativ (für, ohne, gegen, durch) sicher zuordnen',
      'Sachtexte strukturiert lesen, Schlüsselwörter markieren und Fragen präzise beantworten',
    ],
    erlaubteAufgabentypen: ['adjektive_steigern_4', 'pronomen_praepositionen_4', 'lesetext_4klasse'],
    defaultSelectedTypes: ['adjektive_steigern_4', 'pronomen_praepositionen_4'],
  },
  {
    id: 'k4_de_aufsatz_brief',
    label: 'Aufsatz-Werkstatt: Brief, Einladung & Bildergeschichte planen',
    bereich: 'Texte verfassen',
    kompetenzZitat:
      'Die Schülerinnen und Schüler beherrschen formale Merkmale von Briefen und Einladungen und gliedern Erzähltexte in Einleitung, Hauptteil und Schluss.',
    regeln: [
      'Briefaufbau: Ort & Datum, Anrede mit Komma, Hauptteil, Grußformel ohne Satzzeichen',
      'Einladung: W-Fragen vollständig beantworten',
      'Bildergeschichte: Einleitung, Höhepunkt und runder Schluss mit treffenden Verben',
    ],
    erlaubteAufgabentypen: ['aufsatz_brief_4'],
    defaultSelectedTypes: ['aufsatz_brief_4'],
  },
  {
    id: 'k4_de_woerterbuch_profi',
    label: 'Wörterbucharbeit: Grundformen bilden & nach dem 3. Buchstaben ordnen',
    bereich: 'Richtig schreiben / Arbeitstechniken',
    kompetenzZitat:
      'Die Schülerinnen und Schüler führen gebeugte Wörter sicher auf ihre Nachschlageform zurück und orientieren sich zügig im Wörterbuch.',
    regeln: [
      'Verben im Infinitiv, Nomen im Singular, Adjektive in der Grundstufe nachschlagen',
      'Exaktes alphabetisches Ordnen bis zum 3. und 4. Buchstaben',
    ],
    erlaubteAufgabentypen: ['woerterbuch_profi_4'],
    defaultSelectedTypes: ['woerterbuch_profi_4'],
  },
  {
    id: 'k4_de_literatur_maerchen',
    label: 'Literatur & Lesestrategien: Märchen-Merkmale & Textstellen belegen',
    bereich: 'Lesen – mit Texten und weiteren Medien umgehen',
    kompetenzZitat:
      'Die Schülerinnen und Schüler untersuchen typische Merkmale von Volksmärchen und nutzen Lesestrategien zum Belegen von Aussagen am Text.',
    regeln: ['Märchenformeln, magische Zahlen und Gegensätze erkennen', 'Schlüsselwörter markieren und Textstellen belegen'],
    erlaubteAufgabentypen: ['literatur_maerchen_4'],
    defaultSelectedTypes: ['literatur_maerchen_4'],
  },
]

export const LEHRPLAN_DEUTSCH: Record<number, DeutschThema[]> = {
  1: LEHRPLAN_DEUTSCH_KLASSE_1,
  2: LEHRPLAN_DEUTSCH_KLASSE_2,
  3: LEHRPLAN_DEUTSCH_KLASSE_3,
  4: LEHRPLAN_DEUTSCH_KLASSE_4,
}

/**
 * Alle 16 verbindlichen Aufgabentypen für Deutsch Klasse 1
 */
export const DEUTSCH_TASK_TYPES_KLASSE_1 = [
  'silbenboegen',
  'anlaute',
  'purzelwoerter',
  'lueckenwoerter',
  'lesespur_einfach',
  'reimwoerter',
  'artikel_zuordnen',
  'einzahl_mehrzahl',
  'schlangensaetze',
  'satzzeichen',
  'wortarten_einfach',
  'buchstaben_training',
  'lautverbindungen',
  'lese_mal_auftrag',
  'abschreib_uebung',
  'gross_kleinschreibung',
] as const

export type DeutschTaskTypeKlasse1 = (typeof DEUTSCH_TASK_TYPES_KLASSE_1)[number]

/**
 * Verbindliche Aufgabentypen für Deutsch Klasse 2
 */
export const DEUTSCH_TASK_TYPES_KLASSE_2 = [
  'silben_k2',
  'lautbuchstabe_k2',
  'wortbausteine_k2',
  'nomen_verb_adjektiv_k2',
  'gross_kleinschreibung_k2',
  'artikel_k2',
  'satzarten_k2',
  'satzzeichen_k2',
  'subjekt_praedikat_k2',
  'komposita_k2',
  'silbentrennung_k2',
  'zeitformen_k2',
  'woerterbuch_abc_k2',
] as const

export type DeutschTaskTypeKlasse2 = (typeof DEUTSCH_TASK_TYPES_KLASSE_2)[number]

/**
 * Verbindliche Aufgabentypen für Deutsch Klasse 3
 */
export const DEUTSCH_TASK_TYPES_KLASSE_3 = [
  'wortstamm_bausteine',
  'zeitformen_3',
  'vier_faelle_3',
  'umstellprobe_3',
  'subjekt_praedikat',
  'dehnung_schaerfung_3',
  'lesetext_3klasse',
  'rechtschreib_strategien_3',
  'aufsatz_vorgang_3',
  'literatur_gedicht_3',
  'text_ueberarbeiten_3',
] as const

export type DeutschTaskTypeKlasse3 = (typeof DEUTSCH_TASK_TYPES_KLASSE_3)[number]

/**
 * Verbindliche Aufgabentypen für Deutsch Klasse 4
 */
export const DEUTSCH_TASK_TYPES_KLASSE_4 = [
  'satzglieder_4_komplett',
  'woertliche_rede_4',
  'das_oder_dass',
  's_laute_4',
  'futur_zeitstufen_4',
  'adjektive_steigern_4',
  'pronomen_praepositionen_4',
  'lesetext_4klasse',
  'aufsatz_brief_4',
  'woerterbuch_profi_4',
  'literatur_maerchen_4',
] as const

export type DeutschTaskTypeKlasse4 = (typeof DEUTSCH_TASK_TYPES_KLASSE_4)[number]

/**
 * Sprechende UI- und Header-Labels für die Deutsch-Aufgabentypen
 */
export const DEUTSCH_KEY_TO_LABEL_MAP: Record<string, string> = {
  // Klasse 1
  silbenboegen: 'Silben schwingen & Bögen zeichnen',
  anlaute: 'Anlaute hören & zuordnen',
  purzelwoerter: 'Purzelwörter entwirren',
  lueckenwoerter: 'Königsbuchstaben einsetzen (Lückenwörter)',
  lesespur_einfach: 'Einfache Lesespur & Satz-Bild-Zuordnung',
  reimwoerter: 'Reimwörter verbinden & finden',
  artikel_zuordnen: 'Begleiter zuordnen (der, die, das)',
  einzahl_mehrzahl: 'Einzahl und Mehrzahl',
  schlangensaetze: 'Schlangensätze trennen & schreiben',
  satzzeichen: 'Satzzeichen setzen (. und ?)',
  wortarten_einfach: 'Wortarten: Nomen & Verben',
  buchstaben_training: 'Buchstaben-Training (Nachspuren & Einkreisen)',
  lautverbindungen: 'Lautverbindungen (ei, au, eu, sch, ch)',
  lese_mal_auftrag: 'Lese-Mal-Aufträge (Satz-Bild-Zuordnung)',
  abschreib_uebung: 'Abschreib-Übung (Lineatur 1)',
  gross_kleinschreibung: 'Groß- und Kleinschreibung (Satzanfang & Nomen)',

  // Klasse 2
  silben_k2: 'Silben schwingen & Silbenbögen',
  lautbuchstabe_k2: 'Laut-Buchstaben-Zuordnung & Hörschulung',
  wortbausteine_k2: 'Wortbausteine & Wortfamilien',
  nomen_verb_adjektiv_k2: 'Wortarten: Nomen, Verben & Adjektive',
  gross_kleinschreibung_k2: 'Groß- und Kleinschreibung (Nomen & Satzanfang)',
  artikel_k2: 'Artikel zuordnen (der, die, das)',
  satzarten_k2: 'Satzarten (Aussage-, Frage-, Ausrufesatz)',
  satzzeichen_k2: 'Satzzeichen setzen (. ? !)',
  subjekt_praedikat_k2: 'Erste Satzglieder: Subjekt & Prädikat',
  komposita_k2: 'Zusammengesetzte Nomen (Komposita)',
  silbentrennung_k2: 'Silbentrennung am Zeilenende',
  zeitformen_k2: 'Zeitformen: Gegenwart (Präsens) & Vergangenheit (Präteritum)',
  woerterbuch_abc_k2: 'ABC & Wörterbuch-Training (AB I–III)',

  // Klasse 3
  wortstamm_bausteine: 'Wortstamm & Wortbausteine (Vor- und Nachsilben)',
  zeitformen_3: 'Zeitformen der Verben (Präsens, Präteritum, Perfekt)',
  vier_faelle_3: 'Die 4 Fälle des Nomens (Wer-, Wessen-, Wem-, Wen-Fall)',
  umstellprobe_3: 'Satzglieder & Umstellprobe',
  subjekt_praedikat: 'Subjekt & Prädikat bestimmen',
  dehnung_schaerfung_3: 'Dehnung & Schärfung (ie, h, ck, tz, Doppellaute)',
  lesetext_3klasse: 'Lesetext mit Verständnisfragen (3. Klasse)',
  satzglieder_3: 'Satzglieder untersuchen (Klasse 3)',
  rechtschreib_strategien_3: 'Rechtschreib-Strategien: Verlängern & Ableiten (AB I–III)',
  aufsatz_vorgang_3: 'Aufsatz-Werkstatt: Vorgangsbeschreibung (AB I–III)',
  literatur_gedicht_3: 'Literatur: Gedichte & Fabeln (AB I–III)',
  text_ueberarbeiten_3: 'Texte überarbeiten & Schreibkonferenz (AB I–III)',

  // Klasse 4
  satzglieder_4_komplett: 'Satzglieder bestimmen (Subjekt, Prädikat, Objekte, Adverbiale)',
  woertliche_rede_4: 'Wörtliche Rede & Redebegleitsatz (vor-, nachgestellt, eingeschoben)',
  das_oder_dass: 'das oder dass (Ersatzprobe mit dieses / jenes / welches)',
  s_laute_4: 's-Laute unterscheiden (s, ss oder ß)',
  futur_zeitstufen_4: 'Die 4 Zeitstufen (Präsens, Präteritum, Perfekt, Futur I)',
  adjektive_steigern_4: 'Adjektive steigern (Positiv, Komparativ, Superlativ)',
  pronomen_praepositionen_4: 'Pronomen & Präpositionen (Fälle und Begleiter)',
  lesetext_4klasse: 'Lesetext mit Verständnisfragen (4. Klasse)',
  aufsatz_brief_4: 'Aufsatz-Werkstatt: Brief & Bildergeschichte (AB I–III)',
  woerterbuch_profi_4: 'Wörterbucharbeit & Grundformen (AB I–III)',
  literatur_maerchen_4: 'Literatur: Märchen & Lesestrategien (AB I–III)',
}

/**
 * Übersetzt sichtbare Deutsch-Chips und ihre Mengen gemeinsam in Generator-Schlüssel.
 */
export function resolveDeutschTaskSelection(selectedTaskTypes: string[], taskCounts: Record<string, number>) {
  const keysByLabel = new Map(Object.entries(DEUTSCH_KEY_TO_LABEL_MAP).map(([key, label]) => [label, key]))
  const counts: Record<string, number> = {}
  const keys = selectedTaskTypes.map(label => {
    const selectedKey = keysByLabel.get(label) || label
    // The legacy grade-three chip emits an Umstellprobe, including its counts.
    const key = selectedKey === 'satzglieder_3' ? 'umstellprobe_3' : selectedKey
    const count = taskCounts[label] ?? taskCounts[selectedKey] ?? taskCounts[key]
    if (count !== undefined) counts[key] = count
    return key
  })
  return { selectedTaskTypes: keys, taskCounts: counts }
}

/** Holt die Produkt-Themen der angegebenen Jahrgangsstufe. */
export function getDeutschThemen(grade: number): DeutschThema[] {
  return LEHRPLAN_DEUTSCH[grade] || LEHRPLAN_DEUTSCH[1] || []
}

/**
 * Sucht ein Deutsch-Thema anhand von ID oder Textsuche (Titel/Label).
 */
export function findDeutschThema(idOrLabel: string, grade = 1): DeutschThema | undefined {
  const themen = getDeutschThemen(grade)
  const norm = (idOrLabel || '').toLowerCase().trim()

  // 1. Exakter ID-Match
  const byId = themen.find((t) => t.id === idOrLabel)
  if (byId) return byId

  // 2. Exakter oder teilweiser Label-Match
  const byLabel = themen.find(
    (t) => t.label.toLowerCase() === norm || t.label.toLowerCase().includes(norm) || norm.includes(t.label.toLowerCase())
  )
  if (byLabel) return byLabel

  // 3. Keyword-Matching
  const byKeyword = themen.find((t) => {
    // Klasse 1 Keywords
    if (norm.includes('buchstabe') && (t.id.includes('buchstaben') || t.id.includes('anlaute'))) return true
    if (norm.includes('lautverbindung') || norm.includes('zwielaut') || norm.includes('diphthong')) return t.id.includes('lautverbindungen')
    if (norm.includes('anlaut') && t.id.includes('anlaute')) return true
    if (norm.includes('reim') && t.id.includes('reime')) return true
    if (norm.includes('silbe') && t.id.includes('silben')) return true
    if ((norm.includes('könig') || norm.includes('vokal')) && t.id.includes('koenigsbuchstaben')) return true
    if ((norm.includes('lese-mal') || norm.includes('malauftrag')) && t.id.includes('lese_mal')) return true
    if (norm.includes('abschreib') && t.id.includes('abschreiben')) return true
    if (norm.includes('groß') || norm.includes('klein')) return t.id.includes('gross_kleinschreibung')
    if (norm.includes('lesen') && (t.id.includes('erstes_lesen') || t.id.includes('lesetext'))) return true
    if (norm.includes('artikel') || norm.includes('begleiter')) return t.id.includes('artikel')
    if (norm.includes('mehrzahl') || norm.includes('einzahl') || norm.includes('plural')) return t.id.includes('einzahl_mehrzahl')
    if (norm.includes('wortart') || norm.includes('tunwort') || norm.includes('namenwort')) return t.id.includes('wortarten')
    if (norm.includes('schlangen') || norm.includes('zeichen')) return t.id.includes('saetze')

    // Klasse 2 Keywords
    if (grade === 2 || t.id.startsWith('k2_')) {
      if (norm.includes('laut-buchstabe') || norm.includes('lautbuchstabe') || norm.includes('rechtschreibstrategie')) return t.id.includes('lautbuchstabe')
      if (norm.includes('wortart') || norm.includes('nomen') || norm.includes('verb') || norm.includes('adjektiv')) return t.id.includes('wortarten')
      if (norm.includes('satzart') || norm.includes('ausrufesatz') || norm.includes('fragesatz') || (norm.includes('satzzeichen') && t.id.includes('satzlehre'))) return t.id.includes('satzlehre')
      if (norm.includes('zeitform') || norm.includes('präsens') || norm.includes('präteritum')) return t.id.includes('zeitformen')
      if (norm.includes('komposita') || norm.includes('zusammengesetzt') || norm.includes('silbentrenn') || (norm.includes('silbe') && t.id.includes('silben_woerter'))) return t.id.includes('silben_woerter')
    }

    // Klasse 3 Keywords
    if (norm.includes('wortstamm') || norm.includes('wortbaustein') || norm.includes('baustein') || norm.includes('vorsilbe') || norm.includes('nachsilbe') || norm.includes('wortfamilie')) {
      return t.id.includes('wortbausteine')
    }
    if ((norm.includes('zeitform') || norm.includes('präsens') || norm.includes('präteritum') || norm.includes('perfekt')) && !norm.includes('futur')) {
      if (t.id.includes('zeitformen')) return true
    }
    if (norm.includes('fall') || norm.includes('fälle') || norm.includes('nominativ') || norm.includes('genitiv') || norm.includes('dativ') || norm.includes('akkusativ') || norm.includes('kasus')) {
      if (t.id.includes('vier_faelle')) return true
    }
    if ((norm.includes('umstellprobe') || norm.includes('subjekt') || norm.includes('prädikat')) && (grade === 3 || t.id.startsWith('k3_'))) {
      if (t.id.includes('satzglieder')) return true
    }
    if ((norm.includes('dehnung') || norm.includes('schärfung') || norm.includes('doppelvokal') || norm.includes('mitlaut') || norm.includes('stummes h') || norm.includes('dehnungs-h')) && (grade === 3 || t.id.startsWith('k3_'))) {
      if (t.id.includes('rechtschreibung')) return true
    }

    // Klasse 4 Keywords
    if (norm.includes('satzglieder 4') || norm.includes('dativobjekt') || norm.includes('akkusativobjekt') || norm.includes('adverbial') || norm.includes('ortsangabe') || norm.includes('zeitangabe') || (norm.includes('satzglied') && (grade === 4 || t.id.startsWith('k4_')))) {
      if (t.id.includes('satzglieder')) return true
    }
    if (norm.includes('rede') || norm.includes('wörtliche') || norm.includes('woertliche') || norm.includes('begleitsatz') || norm.includes('eingeschoben') || norm.includes('anführungszeichen')) {
      if (t.id.includes('woertliche_rede')) return true
    }
    if (norm.includes('futur') || norm.includes('zukunft') || norm.includes('zeitstufen') || ((norm.includes('präsens') || norm.includes('präteritum') || norm.includes('perfekt')) && (grade === 4 || t.id.startsWith('k4_')))) {
      if (t.id.includes('zeitstufen')) return true
    }
    if (norm.includes('das oder dass') || norm.includes('dass') || norm.includes('s-laut') || norm.includes('ß') || norm.includes('ss') || ((norm.includes('rechtschreib') || norm.includes('ersatzprobe')) && (grade === 4 || t.id.startsWith('k4_')))) {
      if (t.id.includes('rechtschreibung')) return true
    }
    if (norm.includes('steiger') || norm.includes('adjektiv') || norm.includes('komparativ') || norm.includes('superlativ') || norm.includes('pronomen') || norm.includes('präposition') || norm.includes('praeposition') || (norm.includes('lesetext') && (grade === 4 || t.id.startsWith('k4_')))) {
      if (t.id.includes('grammatik_lesen')) return true
    }

    return false
  })
  if (byKeyword) return byKeyword

  // 4. Suche klassenübergreifend
  for (const g of Object.keys(LEHRPLAN_DEUTSCH).map(Number)) {
    const list = LEHRPLAN_DEUTSCH[g] || []
    const match = list.find((t) => t.id === idOrLabel || t.label.toLowerCase().includes(norm))
    if (match) return match
  }

  return undefined
}
