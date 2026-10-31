/**
 * DEUTSCH-WORTLISTE UND SPRACHMATERIAL FÜR DIE 3. KLASSE (LEHRPLANPLUS BAYERN)
 * 
 * Enthält 100 % didaktisch fundiertes, kindgerechtes Sprachmaterial für:
 * 1. Wortfamilien, Wortstamm, Vor- und Nachsilben
 * 2. Zeitformen der Verben (Präsens, Präteritum, Perfekt - regelmäßig & unregelmäßig)
 * 3. Die 4 Fälle des Nomens (Nominativ, Genitiv, Dativ, Akkusativ)
 * 4. Satzglieder & Umstellprobe
 * 5. Subjekt & Prädikat (inkl. ein- und zweiteiliger Prädikate)
 * 6. Dehnung (ie, Dehnungs-h, Doppelvokale) & Schärfung (ck, tz, doppelte Mitlaute)
 * 7. Sachtexte und Geschichten mit gezielten Verständnisfragen
 */

// ==========================================
// 1. WORTFAMILIEN, WORTSTAMM & SILBENBAUSTEINE
// ==========================================

export interface WortbausteinWort {
  wort: string
  vorsilbe?: string
  stamm: string
  nachsilbe?: string
  wortart: 'Nomen' | 'Verb' | 'Adjektiv'
}

export interface WortfamilieEntry {
  stamm: string
  bedeutung: string
  grundwort: string
  beispielWoerter: WortbausteinWort[]
  vorsilbenPaare: {
    vorsilbe: string
    vollstaendigesWort: string
    bedeutung: string
  }[]
  nachsilbenPaare: {
    nachsilbe: string
    vollstaendigesWort: string
    wortart: 'Nomen' | 'Adjektiv'
    erklaerung: string
  }[]
}

export const VORSILBEN_LISTE_KLASSE_3 = [
  'ab', 'an', 'auf', 'aus', 'be', 'ein', 'ent', 'mit', 'um', 'ver', 'vor', 'zer',
] as const

export const NACHSILBEN_LISTE_KLASSE_3 = [
  'ung', 'heit', 'keit', 'ig', 'lich', 'los', 'bar', 'nis',
] as const

export const WORTFAMILIEN_KLASSE_3: WortfamilieEntry[] = [
  {
    stamm: 'fahr',
    bedeutung: 'sich mit einem Fortbewegungsmittel fortbewegen',
    grundwort: 'fahren',
    beispielWoerter: [
      { wort: 'fahren', stamm: 'fahr', wortart: 'Verb' },
      { wort: 'Abfahrt', vorsilbe: 'ab', stamm: 'fahr', nachsilbe: 't', wortart: 'Nomen' },
      { wort: 'Vorfahrt', vorsilbe: 'vor', stamm: 'fahr', nachsilbe: 't', wortart: 'Nomen' },
      { wort: 'mitfahren', vorsilbe: 'mit', stamm: 'fahr', nachsilbe: 'en', wortart: 'Verb' },
      { wort: 'verfahren', vorsilbe: 'ver', stamm: 'fahr', nachsilbe: 'en', wortart: 'Verb' },
      { wort: 'Ausfahrt', vorsilbe: 'aus', stamm: 'fahr', nachsilbe: 't', wortart: 'Nomen' },
      { wort: 'fahrbar', stamm: 'fahr', nachsilbe: 'bar', wortart: 'Adjektiv' },
      { wort: 'Fahrrad', stamm: 'fahr', wortart: 'Nomen' },
      { wort: 'Fahrer', stamm: 'fahr', nachsilbe: 'er', wortart: 'Nomen' },
    ],
    vorsilbenPaare: [
      { vorsilbe: 'ab', vollstaendigesWort: 'abfahren', bedeutung: 'die Reise beginnen' },
      { vorsilbe: 'vor', vollstaendigesWort: 'vorfahren', bedeutung: 'vor ein Gebäude fahren' },
      { vorsilbe: 'mit', vollstaendigesWort: 'mitfahren', bedeutung: 'zusammen mit anderen fahren' },
      { vorsilbe: 'ver', vollstaendigesWort: 'verfahren', bedeutung: 'den falschen Weg nehmen' },
      { vorsilbe: 'aus', vollstaendigesWort: 'ausfahren', bedeutung: 'die Autobahn verlassen' },
      { vorsilbe: 'an', vollstaendigesWort: 'anfahren', bedeutung: 'in Bewegung setzen' },
    ],
    nachsilbenPaare: [
      { nachsilbe: 'bar', vollstaendigesWort: 'fahrbar', wortart: 'Adjektiv', erklaerung: 'kann befahren werden' },
      { nachsilbe: 'ung', vollstaendigesWort: 'Erfahrung', wortart: 'Nomen', erklaerung: 'Wissen aus Erlebnissen' },
      { nachsilbe: 'lich', vollstaendigesWort: 'gefährlich', wortart: 'Adjektiv', erklaerung: 'voller Gefahr' },
    ],
  },
  {
    stamm: 'spiel',
    bedeutung: 'sich spielerisch beschäftigen oder musizieren',
    grundwort: 'spielen',
    beispielWoerter: [
      { wort: 'spielen', stamm: 'spiel', nachsilbe: 'en', wortart: 'Verb' },
      { wort: 'Mitspieler', vorsilbe: 'mit', stamm: 'spiel', nachsilbe: 'er', wortart: 'Nomen' },
      { wort: 'Vorspiel', vorsilbe: 'vor', stamm: 'spiel', wortart: 'Nomen' },
      { wort: 'verspielen', vorsilbe: 'ver', stamm: 'spiel', nachsilbe: 'en', wortart: 'Verb' },
      { wort: 'ausspielen', vorsilbe: 'aus', stamm: 'spiel', nachsilbe: 'en', wortart: 'Verb' },
      { wort: 'anspielen', vorsilbe: 'an', stamm: 'spiel', nachsilbe: 'en', wortart: 'Verb' },
      { wort: 'spielerisch', stamm: 'spiel', nachsilbe: 'erisch', wortart: 'Adjektiv' },
      { wort: 'Spielplatz', stamm: 'spiel', wortart: 'Nomen' },
      { wort: 'Spielfeld', stamm: 'spiel', wortart: 'Nomen' },
    ],
    vorsilbenPaare: [
      { vorsilbe: 'mit', vollstaendigesWort: 'mitspielen', bedeutung: 'an einem Spiel teilnehmen' },
      { vorsilbe: 'vor', vollstaendigesWort: 'vorspielen', bedeutung: 'etwas auf einem Instrument vorführen' },
      { vorsilbe: 'ver', vollstaendigesWort: 'verspielen', bedeutung: 'beim Spiel einen Fehler machen' },
      { vorsilbe: 'aus', vollstaendigesWort: 'ausspielen', bedeutung: 'einen Spielzug ausführen' },
      { vorsilbe: 'an', vollstaendigesWort: 'anspielen', bedeutung: 'den Ball zu jemandem passen' },
    ],
    nachsilbenPaare: [
      { nachsilbe: 'erisch', vollstaendigesWort: 'spielerisch', wortart: 'Adjektiv', erklaerung: 'leicht wie ein Spiel' },
      { nachsilbe: 'ung', vollstaendigesWort: 'Ausspielung', wortart: 'Nomen', erklaerung: 'die Handlung des Ausspielens' },
    ],
  },
  {
    stamm: 'les',
    bedeutung: 'geschriebene Wörter mit den Augen erfassen',
    grundwort: 'lesen',
    beispielWoerter: [
      { wort: 'lesen', stamm: 'les', nachsilbe: 'en', wortart: 'Verb' },
      { wort: 'vorlesen', vorsilbe: 'vor', stamm: 'les', nachsilbe: 'en', wortart: 'Verb' },
      { wort: 'mitlesen', vorsilbe: 'mit', stamm: 'les', nachsilbe: 'en', wortart: 'Verb' },
      { wort: 'verlesen', vorsilbe: 'ver', stamm: 'les', nachsilbe: 'en', wortart: 'Verb' },
      { wort: 'auslesen', vorsilbe: 'aus', stamm: 'les', nachsilbe: 'en', wortart: 'Verb' },
      { wort: 'Lesung', stamm: 'les', nachsilbe: 'ung', wortart: 'Nomen' },
      { wort: 'lesbar', stamm: 'les', nachsilbe: 'bar', wortart: 'Adjektiv' },
      { wort: 'leserlich', stamm: 'les', nachsilbe: 'erlich', wortart: 'Adjektiv' },
      { wort: 'Lesebuch', stamm: 'les', wortart: 'Nomen' },
    ],
    vorsilbenPaare: [
      { vorsilbe: 'vor', vollstaendigesWort: 'vorlesen', bedeutung: 'einen Text laut für andere sprechen' },
      { vorsilbe: 'mit', vollstaendigesWort: 'mitlesen', bedeutung: 'während jemand liest im Text mitfolgen' },
      { vorsilbe: 'ver', vollstaendigesWort: 'verlesen', bedeutung: 'falsch oder ungenau ablesen' },
      { vorsilbe: 'aus', vollstaendigesWort: 'auslesen', bedeutung: 'ein ganzes Buch zu Ende lesen' },
    ],
    nachsilbenPaare: [
      { nachsilbe: 'ung', vollstaendigesWort: 'Lesung', wortart: 'Nomen', erklaerung: 'öffentlicher Vortrag eines Textes' },
      { nachsilbe: 'bar', vollstaendigesWort: 'lesbar', wortart: 'Adjektiv', erklaerung: 'gut zu entziffern' },
      { nachsilbe: 'erlich', vollstaendigesWort: 'leserlich', wortart: 'Adjektiv', erklaerung: 'in sauberer Handschrift' },
    ],
  },
  {
    stamm: 'bau',
    bedeutung: 'etwas herstellen, errichten oder bepflanzen',
    grundwort: 'bauen',
    beispielWoerter: [
      { wort: 'bauen', stamm: 'bau', nachsilbe: 'en', wortart: 'Verb' },
      { wort: 'anbauen', vorsilbe: 'an', stamm: 'bau', nachsilbe: 'en', wortart: 'Verb' },
      { wort: 'umbauen', vorsilbe: 'um', stamm: 'bau', nachsilbe: 'en', wortart: 'Verb' },
      { wort: 'aufbauen', vorsilbe: 'auf', stamm: 'bau', nachsilbe: 'en', wortart: 'Verb' },
      { wort: 'abbauen', vorsilbe: 'ab', stamm: 'bau', nachsilbe: 'en', wortart: 'Verb' },
      { wort: 'Gebäude', vorsilbe: 'ge', stamm: 'bäu', nachsilbe: 'de', wortart: 'Nomen' },
      { wort: 'baulich', stamm: 'bau', nachsilbe: 'lich', wortart: 'Adjektiv' },
      { wort: 'Baustelle', stamm: 'bau', wortart: 'Nomen' },
    ],
    vorsilbenPaare: [
      { vorsilbe: 'an', vollstaendigesWort: 'anbauen', bedeutung: 'Gemüse im Garten pflanzen' },
      { vorsilbe: 'auf', vollstaendigesWort: 'aufbauen', bedeutung: 'aus Einzelteilen zusammensetzen' },
      { vorsilbe: 'ab', vollstaendigesWort: 'abbauen', bedeutung: 'ein Zelt oder Gerüst wieder zerlegen' },
      { vorsilbe: 'um', vollstaendigesWort: 'umbauen', bedeutung: 'ein Zimmer oder Haus verändern' },
    ],
    nachsilbenPaare: [
      { nachsilbe: 'lich', vollstaendigesWort: 'baulich', wortart: 'Adjektiv', erklaerung: 'das Bauen betreffend' },
      { nachsilbe: 'bar', vollstaendigesWort: 'bebaubar', wortart: 'Adjektiv', erklaerung: 'kann bebaut werden' },
    ],
  },
  {
    stamm: 'sag',
    bedeutung: 'Worte mündlich mitteilen',
    grundwort: 'sagen',
    beispielWoerter: [
      { wort: 'sagen', stamm: 'sag', nachsilbe: 'en', wortart: 'Verb' },
      { wort: 'absagen', vorsilbe: 'ab', stamm: 'sag', nachsilbe: 'en', wortart: 'Verb' },
      { wort: 'vorsagen', vorsilbe: 'vor', stamm: 'sag', nachsilbe: 'en', wortart: 'Verb' },
      { wort: 'ansagen', vorsilbe: 'an', stamm: 'sag', nachsilbe: 'en', wortart: 'Verb' },
      { wort: 'aussagen', vorsilbe: 'aus', stamm: 'sag', nachsilbe: 'en', wortart: 'Verb' },
      { wort: 'Aussage', vorsilbe: 'aus', stamm: 'sag', nachsilbe: 'e', wortart: 'Nomen' },
      { wort: 'Ansage', vorsilbe: 'an', stamm: 'sag', nachsilbe: 'e', wortart: 'Nomen' },
      { wort: 'unsäglich', stamm: 'säg', nachsilbe: 'lich', wortart: 'Adjektiv' },
    ],
    vorsilbenPaare: [
      { vorsilbe: 'ab', vollstaendigesWort: 'absagen', bedeutung: 'einen Termin rückgängig machen' },
      { vorsilbe: 'vor', vollstaendigesWort: 'vorsagen', bedeutung: 'jemandem heimlich die Lösung zuflüstern' },
      { vorsilbe: 'an', vollstaendigesWort: 'ansagen', bedeutung: 'etwas offiziell ankündigen' },
      { vorsilbe: 'aus', vollstaendigesWort: 'aussagen', bedeutung: 'vor Gericht oder der Polizei berichten' },
    ],
    nachsilbenPaare: [
      { nachsilbe: 'ung', vollstaendigesWort: 'Sagung', wortart: 'Nomen', erklaerung: 'mündliche Überlieferung' },
      { nachsilbe: 'lich', vollstaendigesWort: 'unsäglich', wortart: 'Adjektiv', erklaerung: 'unbeschreiblich schlimm' },
    ],
  },
  {
    stamm: 'wohn',
    bedeutung: 'an einem Ort sein Zuhause haben',
    grundwort: 'wohnen',
    beispielWoerter: [
      { wort: 'wohnen', stamm: 'wohn', nachsilbe: 'en', wortart: 'Verb' },
      { wort: 'bewohnen', vorsilbe: 'be', stamm: 'wohn', nachsilbe: 'en', wortart: 'Verb' },
      { wort: 'einwohnen', vorsilbe: 'ein', stamm: 'wohn', nachsilbe: 'en', wortart: 'Verb' },
      { wort: 'Wohnung', stamm: 'wohn', nachsilbe: 'ung', wortart: 'Nomen' },
      { wort: 'wohnlich', stamm: 'wohn', nachsilbe: 'lich', wortart: 'Adjektiv' },
      { wort: 'wohnungslos', stamm: 'wohn', nachsilbe: 'los', wortart: 'Adjektiv' },
      { wort: 'Wohnort', stamm: 'wohn', wortart: 'Nomen' },
      { wort: 'Wohnzimmer', stamm: 'wohn', wortart: 'Nomen' },
    ],
    vorsilbenPaare: [
      { vorsilbe: 'be', vollstaendigesWort: 'bewohnen', bedeutung: 'in einem Haus oder Zimmer leben' },
      { vorsilbe: 'bei', vollstaendigesWort: 'beiwohnen', bedeutung: 'an einem Ereignis teilnehmen' },
    ],
    nachsilbenPaare: [
      { nachsilbe: 'ung', vollstaendigesWort: 'Wohnung', wortart: 'Nomen', erklaerung: 'Räume zum Wohnen' },
      { nachsilbe: 'lich', vollstaendigesWort: 'wohnlich', wortart: 'Adjektiv', erklaerung: 'gemütlich eingerichtet' },
      { nachsilbe: 'los', vollstaendigesWort: 'wohnungslos', wortart: 'Adjektiv', erklaerung: 'ohne eigene Bleibe' },
    ],
  },
  {
    stamm: 'fuehr',
    bedeutung: 'jemanden leiten oder ein Fahrzeug steuern',
    grundwort: 'führen',
    beispielWoerter: [
      { wort: 'führen', stamm: 'führ', nachsilbe: 'en', wortart: 'Verb' },
      { wort: 'anführen', vorsilbe: 'an', stamm: 'führ', nachsilbe: 'en', wortart: 'Verb' },
      { wort: 'ausführen', vorsilbe: 'aus', stamm: 'führ', nachsilbe: 'en', wortart: 'Verb' },
      { wort: 'verführen', vorsilbe: 'ver', stamm: 'führ', nachsilbe: 'en', wortart: 'Verb' },
      { wort: 'Führung', stamm: 'führ', nachsilbe: 'ung', wortart: 'Nomen' },
      { wort: 'Führer', stamm: 'führ', nachsilbe: 'er', wortart: 'Nomen' },
      { wort: 'Führerschein', stamm: 'führ', wortart: 'Nomen' },
    ],
    vorsilbenPaare: [
      { vorsilbe: 'an', vollstaendigesWort: 'anführen', bedeutung: 'eine Gruppe leiten' },
      { vorsilbe: 'aus', vollstaendigesWort: 'ausführen', bedeutung: 'einen Plan in die Tat umsetzen' },
      { vorsilbe: 'ver', vollstaendigesWort: 'verführen', bedeutung: 'zu etwas Unüberlegtem verlocken' },
    ],
    nachsilbenPaare: [
      { nachsilbe: 'ung', vollstaendigesWort: 'Führung', wortart: 'Nomen', erklaerung: 'Rundgang mit Erklärungen' },
    ],
  },
  {
    stamm: 'freund',
    bedeutung: 'Zuneigung und Verbundenheit zu Menschen',
    grundwort: 'Freund',
    beispielWoerter: [
      { wort: 'Freund', stamm: 'freund', wortart: 'Nomen' },
      { wort: 'Freundschaft', stamm: 'freund', nachsilbe: 'schaft', wortart: 'Nomen' },
      { wort: 'freundlich', stamm: 'freund', nachsilbe: 'lich', wortart: 'Adjektiv' },
      { wort: 'Freundlichkeit', stamm: 'freund', nachsilbe: 'keit', wortart: 'Nomen' },
      { wort: 'befreundet', vorsilbe: 'be', stamm: 'freund', nachsilbe: 'et', wortart: 'Adjektiv' },
      { wort: 'freundlos', stamm: 'freund', nachsilbe: 'los', wortart: 'Adjektiv' },
    ],
    vorsilbenPaare: [
      { vorsilbe: 'be', vollstaendigesWort: 'befreunden', bedeutung: 'Freundschaft schließen' },
    ],
    nachsilbenPaare: [
      { nachsilbe: 'lich', vollstaendigesWort: 'freundlich', wortart: 'Adjektiv', erklaerung: 'nett und aufgeschlossen' },
      { nachsilbe: 'keit', vollstaendigesWort: 'Freundlichkeit', wortart: 'Nomen', erklaerung: 'höfliches und warmes Verhalten' },
      { nachsilbe: 'los', vollstaendigesWort: 'freundlos', wortart: 'Adjektiv', erklaerung: 'ohne Freunde sein' },
      { nachsilbe: 'schaft', vollstaendigesWort: 'Freundschaft', wortart: 'Nomen', erklaerung: 'enge Bindung zwischen Freunden' },
    ],
  },
]

// Weitere isolierte Übungen für Vor- und Nachsilben
export const NACHSILBEN_UEBUNGEN_LISTE = [
  { stamm: 'sicher', nachsilbe: 'heit', zielWort: 'Sicherheit', wortart: 'Nomen' as const, regel: '-heit macht Adjektive zu Nomen' },
  { stamm: 'sauber', nachsilbe: 'keit', zielWort: 'Sauberkeit', wortart: 'Nomen' as const, regel: '-keit macht Adjektive zu Nomen' },
  { stamm: 'hoffen', nachsilbe: 'ung', zielWort: 'Hoffnung', wortart: 'Nomen' as const, regel: '-ung macht Verben zu Nomen' },
  { stamm: 'warnen', nachsilbe: 'ung', zielWort: 'Warnung', wortart: 'Nomen' as const, regel: '-ung macht Verben zu Nomen' },
  { stamm: 'sonne', nachsilbe: 'ig', zielWort: 'sonnig', wortart: 'Adjektiv' as const, regel: '-ig bildet Adjektive (Wie-Wörter)' },
  { stamm: 'mut', nachsilbe: 'ig', zielWort: 'mutig', wortart: 'Adjektiv' as const, regel: '-ig bildet Adjektive (Wie-Wörter)' },
  { stamm: 'kind', nachsilbe: 'lich', zielWort: 'kindlich', wortart: 'Adjektiv' as const, regel: '-lich bildet Adjektive' },
  { stamm: 'kraft', nachsilbe: 'los', zielWort: 'kraftlos', wortart: 'Adjektiv' as const, regel: '-los bedeutet "ohne etwas"' },
  { stamm: 'schlaf', nachsilbe: 'los', zielWort: 'schlaflos', wortart: 'Adjektiv' as const, regel: '-los bedeutet "ohne etwas"' },
  { stamm: 'dunkel', nachsilbe: 'heit', zielWort: 'Dunkelheit', wortart: 'Nomen' as const, regel: '-heit macht Adjektive zu Nomen' },
  { stamm: 'gesund', nachsilbe: 'heit', zielWort: 'Gesundheit', wortart: 'Nomen' as const, regel: '-heit macht Adjektive zu Nomen' },
  { stamm: 'müde', nachsilbe: 'keit', zielWort: 'Müdigkeit', wortart: 'Nomen' as const, regel: '-keit macht Adjektive zu Nomen' },
]

export const VORSILBEN_UEBUNGEN_LISTE = [
  { grundwort: 'decken', vorsilbe: 'ent', neuesWort: 'entdecken', bedeutung: 'etwas Neues finden' },
  { grundwort: 'schließen', vorsilbe: 'ab', neuesWort: 'abschließen', bedeutung: 'mit dem Schlüssel zusperren' },
  { grundwort: 'bauen', vorsilbe: 'an', neuesWort: 'anbauen', bedeutung: 'ein Gebäude erweitern oder Pflanzen säen' },
  { grundwort: 'lesen', vorsilbe: 'vor', neuesWort: 'vorlesen', bedeutung: 'laut für jemanden lesen' },
  { grundwort: 'gehen', vorsilbe: 'mit', neuesWort: 'mitgehen', bedeutung: 'jemanden begleiten' },
  { grundwort: 'laufen', vorsilbe: 'aus', neuesWort: 'auslaufen', bedeutung: 'Flüssigkeit verliert sich' },
  { grundwort: 'rechnen', vorsilbe: 'ver', neuesWort: 'verrechnen', bedeutung: 'einen Rechenfehler machen' },
  { grundwort: 'reißen', vorsilbe: 'zer', neuesWort: 'zerreißen', bedeutung: 'in viele Stücke reißen' },
  { grundwort: 'brennen', vorsilbe: 'ab', neuesWort: 'abbrennen', bedeutung: 'durch Feuer zerstört werden' },
  { grundwort: 'schreiben', vorsilbe: 'ab', neuesWort: 'abschreiben', bedeutung: 'von einer Vorlage kopieren' },
]

// ==========================================
// 2. ZEITFORMEN DER VERBEN (PRÄSENS, PRÄTERITUM, PERFEKT)
// ==========================================

export interface VerbFormenEntry {
  infinitiv: string
  stamm: string
  istRegelmaessig: boolean
  praesensEr: string
  praeteritumEr: string
  perfektEr: string // z.B. "hat gespielt", "ist gegangen"
  hilfsverb: 'haben' | 'sein'
  partizip2: string
  beispielsatz: {
    praesens: string
    praeteritum: string
    perfekt: string
  }
}

export const VERBEN_ZEITFORMEN_LISTE_KLASSE_3: VerbFormenEntry[] = [
  {
    infinitiv: 'gehen',
    stamm: 'geh',
    istRegelmaessig: false,
    praesensEr: 'er geht',
    praeteritumEr: 'er ging',
    perfektEr: 'er ist gegangen',
    hilfsverb: 'sein',
    partizip2: 'gegangen',
    beispielsatz: {
      praesens: 'Paul geht zügig zur Schule.',
      praeteritum: 'Paul ging zügig zur Schule.',
      perfekt: 'Paul ist zügig zur Schule gegangen.',
    },
  },
  {
    infinitiv: 'sehen',
    stamm: 'seh',
    istRegelmaessig: false,
    praesensEr: 'er sieht',
    praeteritumEr: 'er sah',
    perfektEr: 'er hat gesehen',
    hilfsverb: 'haben',
    partizip2: 'gesehen',
    beispielsatz: {
      praesens: 'Emma sieht ein Reh am Waldrand.',
      praeteritum: 'Emma sah ein Reh am Waldrand.',
      perfekt: 'Emma hat ein Reh am Waldrand gesehen.',
    },
  },
  {
    infinitiv: 'rufen',
    stamm: 'ruf',
    istRegelmaessig: false,
    praesensEr: 'er ruft',
    praeteritumEr: 'er rief',
    perfektEr: 'er hat gerufen',
    hilfsverb: 'haben',
    partizip2: 'gerufen',
    beispielsatz: {
      praesens: 'Der Schiedsrichter ruft die Spieler heran.',
      praeteritum: 'Der Schiedsrichter rief die Spieler heran.',
      perfekt: 'Der Schiedsrichter hat die Spieler herangerufen.',
    },
  },
  {
    infinitiv: 'laufen',
    stamm: 'lauf',
    istRegelmaessig: false,
    praesensEr: 'er läuft',
    praeteritumEr: 'er lief',
    perfektEr: 'er ist gelaufen',
    hilfsverb: 'sein',
    partizip2: 'gelaufen',
    beispielsatz: {
      praesens: 'Der Hund läuft über die Wiese.',
      praeteritum: 'Der Hund lief über die Wiese.',
      perfekt: 'Der Hund ist über die Wiese gelaufen.',
    },
  },
  {
    infinitiv: 'backen',
    stamm: 'back',
    istRegelmaessig: false,
    praesensEr: 'er backt',
    praeteritumEr: 'er backte / buk',
    perfektEr: 'er hat gebacken',
    hilfsverb: 'haben',
    partizip2: 'gebacken',
    beispielsatz: {
      praesens: 'Oma backt einen duftenden Apfelkuchen.',
      praeteritum: 'Oma backte einen duftenden Apfelkuchen.',
      perfekt: 'Oma hat einen duftenden Apfelkuchen gebacken.',
    },
  },
  {
    infinitiv: 'helfen',
    stamm: 'helf',
    istRegelmaessig: false,
    praesensEr: 'er hilft',
    praeteritumEr: 'er half',
    perfektEr: 'er hat geholfen',
    hilfsverb: 'haben',
    partizip2: 'geholfen',
    beispielsatz: {
      praesens: 'Leon hilft seiner kleinen Schwester.',
      praeteritum: 'Leon half seiner kleinen Schwester.',
      perfekt: 'Leon hat seiner kleinen Schwester geholfen.',
    },
  },
  {
    infinitiv: 'singen',
    stamm: 'sing',
    istRegelmaessig: false,
    praesensEr: 'er singt',
    praeteritumEr: 'er sang',
    perfektEr: 'er hat gesungen',
    hilfsverb: 'haben',
    partizip2: 'gesungen',
    beispielsatz: {
      praesens: 'Der Schulchor singt ein fröhliches Lied.',
      praeteritum: 'Der Schulchor sang ein fröhliches Lied.',
      perfekt: 'Der Schulchor hat ein fröhliches Lied gesungen.',
    },
  },
  {
    infinitiv: 'spielen',
    stamm: 'spiel',
    istRegelmaessig: true,
    praesensEr: 'er spielt',
    praeteritumEr: 'er spielte',
    perfektEr: 'er hat gespielt',
    hilfsverb: 'haben',
    partizip2: 'gespielt',
    beispielsatz: {
      praesens: 'Tim spielt mit seinen Freunden Fußball.',
      praeteritum: 'Tim spielte mit seinen Freunden Fußball.',
      perfekt: 'Tim hat mit seinen Freunden Fußball gespielt.',
    },
  },
  {
    infinitiv: 'malen',
    stamm: 'mal',
    istRegelmaessig: true,
    praesensEr: 'er malt',
    praeteritumEr: 'er malte',
    perfektEr: 'er hat gemalt',
    hilfsverb: 'haben',
    partizip2: 'gemalt',
    beispielsatz: {
      praesens: 'Sarah malt eine bunte Landschaft.',
      praeteritum: 'Sarah malte eine bunte Landschaft.',
      perfekt: 'Sarah hat eine bunte Landschaft gemalt.',
    },
  },
  {
    infinitiv: 'hören',
    stamm: 'hör',
    istRegelmaessig: true,
    praesensEr: 'er hört',
    praeteritumEr: 'er hörte',
    perfektEr: 'er hat gehört',
    hilfsverb: 'haben',
    partizip2: 'gehört',
    beispielsatz: {
      praesens: 'Felix hört das Rauschen des Meeres.',
      praeteritum: 'Felix hörte das Rauschen des Meeres.',
      perfekt: 'Felix hat das Rauschen des Meeres gehört.',
    },
  },
  {
    infinitiv: 'bauen',
    stamm: 'bau',
    istRegelmaessig: true,
    praesensEr: 'er baut',
    praeteritumEr: 'er baute',
    perfektEr: 'er hat gebaut',
    hilfsverb: 'haben',
    partizip2: 'gebaut',
    beispielsatz: {
      praesens: 'Die Kinder bauen eine feste Schneeburg.',
      praeteritum: 'Die Kinder bauten eine feste Schneeburg.',
      perfekt: 'Die Kinder haben eine feste Schneeburg gebaut.',
    },
  },
  {
    infinitiv: 'wohnen',
    stamm: 'wohn',
    istRegelmaessig: true,
    praesensEr: 'er wohnt',
    praeteritumEr: 'er wohnte',
    perfektEr: 'er hat gewohnt',
    hilfsverb: 'haben',
    partizip2: 'gewohnt',
    beispielsatz: {
      praesens: 'Familie Meier wohnt in einem gelben Haus.',
      praeteritum: 'Familie Meier wohnte in einem gelben Haus.',
      perfekt: 'Familie Meier hat in einem gelben Haus gewohnt.',
    },
  },
  {
    infinitiv: 'schreiben',
    stamm: 'schreib',
    istRegelmaessig: false,
    praesensEr: 'er schreibt',
    praeteritumEr: 'er schrieb',
    perfektEr: 'er hat geschrieben',
    hilfsverb: 'haben',
    partizip2: 'geschrieben',
    beispielsatz: {
      praesens: 'Anna schreibt einen langen Brief.',
      praeteritum: 'Anna schrieb einen langen Brief.',
      perfekt: 'Anna hat einen langen Brief geschrieben.',
    },
  },
  {
    infinitiv: 'lachen',
    stamm: 'lach',
    istRegelmaessig: true,
    praesensEr: 'er lacht',
    praeteritumEr: 'er lachte',
    perfektEr: 'er hat gelacht',
    hilfsverb: 'haben',
    partizip2: 'gelacht',
    beispielsatz: {
      praesens: 'Die ganze Klasse lacht über den Witz.',
      praeteritum: 'Die ganze Klasse lachte über den Witz.',
      perfekt: 'Die ganze Klasse hat über den Witz gelacht.',
    },
  },
  {
    infinitiv: 'springen',
    stamm: 'spring',
    istRegelmaessig: false,
    praesensEr: 'er springt',
    praeteritumEr: 'er sprang',
    perfektEr: 'er ist gesprungen',
    hilfsverb: 'sein',
    partizip2: 'gesprungen',
    beispielsatz: {
      praesens: 'Das Kätzchen springt über die Pfütze.',
      praeteritum: 'Das Kätzchen sprang über die Pfütze.',
      perfekt: 'Das Kätzchen ist über die Pfütze gesprungen.',
    },
  },
]

// ==========================================
// 3. DIE 4 FÄLLE DES NOMENS (KASUS)
// ==========================================

export interface VierFaelleSatzEntry {
  id: string
  satzMitMarkierung: string
  markiertesNomen: string
  fall: 'Nominativ' | 'Genitiv' | 'Dativ' | 'Akkusativ'
  fallBezeichnung: '1. Fall (Wer-Fall)' | '2. Fall (Wessen-Fall)' | '3. Fall (Wem-Fall)' | '4. Fall (Wen-Fall)'
  frageWort: 'Wer oder was?' | 'Wessen?' | 'Wem oder was?' | 'Wen oder was?'
  frageSatz: string
  antwort: string
}

export const VIER_FAELLE_LISTE_KLASSE_3: VierFaelleSatzEntry[] = [
  // 1. Fall (Nominativ)
  {
    id: 'k3_fall_nom_1',
    satzMitMarkierung: '[Der treue Hund] bewacht das Haus.',
    markiertesNomen: 'Der treue Hund',
    fall: 'Nominativ',
    fallBezeichnung: '1. Fall (Wer-Fall)',
    frageWort: 'Wer oder was?',
    frageSatz: 'Wer oder was bewacht das Haus?',
    antwort: 'Der treue Hund',
  },
  {
    id: 'k3_fall_nom_2',
    satzMitMarkierung: '[Die kluge Lehrerin] erklärt die Rechenaufgabe.',
    markiertesNomen: 'Die kluge Lehrerin',
    fall: 'Nominativ',
    fallBezeichnung: '1. Fall (Wer-Fall)',
    frageWort: 'Wer oder was?',
    frageSatz: 'Wer oder was erklärt die Rechenaufgabe?',
    antwort: 'Die kluge Lehrerin',
  },
  {
    id: 'k3_fall_nom_3',
    satzMitMarkierung: '[Das bunte Segelboot] gleitet über den See.',
    markiertesNomen: 'Das bunte Segelboot',
    fall: 'Nominativ',
    fallBezeichnung: '1. Fall (Wer-Fall)',
    frageWort: 'Wer oder was?',
    frageSatz: 'Wer oder was gleitet über den See?',
    antwort: 'Das bunte Segelboot',
  },
  {
    id: 'k3_fall_nom_4',
    satzMitMarkierung: '[Die fröhlichen Kinder] lachen auf dem Pausenhof.',
    markiertesNomen: 'Die fröhlichen Kinder',
    fall: 'Nominativ',
    fallBezeichnung: '1. Fall (Wer-Fall)',
    frageWort: 'Wer oder was?',
    frageSatz: 'Wer oder was lacht auf dem Pausenhof?',
    antwort: 'Die fröhlichen Kinder',
  },

  // 2. Fall (Genitiv)
  {
    id: 'k3_fall_gen_1',
    satzMitMarkierung: 'Das Fell [des zahmen Kaninchens] ist samtweich.',
    markiertesNomen: 'des zahmen Kaninchens',
    fall: 'Genitiv',
    fallBezeichnung: '2. Fall (Wessen-Fall)',
    frageWort: 'Wessen?',
    frageSatz: 'Wessen Fell ist samtweich?',
    antwort: 'des zahmen Kaninchens',
  },
  {
    id: 'k3_fall_gen_2',
    satzMitMarkierung: 'Der Reifen [des schnellen Fahrrads] hat ein Loch.',
    markiertesNomen: 'des schnellen Fahrrads',
    fall: 'Genitiv',
    fallBezeichnung: '2. Fall (Wessen-Fall)',
    frageWort: 'Wessen?',
    frageSatz: 'Wessen Reifen hat ein Loch?',
    antwort: 'des schnellen Fahrrads',
  },
  {
    id: 'k3_fall_gen_3',
    satzMitMarkierung: 'Die Stimme [der berühmten Sängerin] begeistert alle.',
    markiertesNomen: 'der berühmten Sängerin',
    fall: 'Genitiv',
    fallBezeichnung: '2. Fall (Wessen-Fall)',
    frageWort: 'Wessen?',
    frageSatz: 'Wessen Stimme begeistert alle?',
    antwort: 'der berühmten Sängerin',
  },
  {
    id: 'k3_fall_gen_4',
    satzMitMarkierung: 'Die Krone [des alten Baumes] spendet kühlen Schatten.',
    markiertesNomen: 'des alten Baumes',
    fall: 'Genitiv',
    fallBezeichnung: '2. Fall (Wessen-Fall)',
    frageWort: 'Wessen?',
    frageSatz: 'Wessen Krone spendet kühlen Schatten?',
    antwort: 'des alten Baumes',
  },

  // 3. Fall (Dativ)
  {
    id: 'k3_fall_dat_1',
    satzMitMarkierung: 'Max schenkt [seinem besten Freund] ein Buch zum Geburtstag.',
    markiertesNomen: 'seinem besten Freund',
    fall: 'Dativ',
    fallBezeichnung: '3. Fall (Wem-Fall)',
    frageWort: 'Wem oder was?',
    frageSatz: 'Wem schenkt Max ein Buch zum Geburtstag?',
    antwort: 'seinem besten Freund',
  },
  {
    id: 'k3_fall_dat_2',
    satzMitMarkierung: 'Die Ärztin hilft [dem verletzten Vogel] vorsichtig.',
    markiertesNomen: 'dem verletzten Vogel',
    fall: 'Dativ',
    fallBezeichnung: '3. Fall (Wem-Fall)',
    frageWort: 'Wem oder was?',
    frageSatz: 'Wem hilft die Ärztin vorsichtig?',
    antwort: 'dem verletzten Vogel',
  },
  {
    id: 'k3_fall_dat_3',
    satzMitMarkierung: 'Wir vertrauen [der erfahrenen Bergführerin] vollkommen.',
    markiertesNomen: 'der erfahrenen Bergführerin',
    fall: 'Dativ',
    fallBezeichnung: '3. Fall (Wem-Fall)',
    frageWort: 'Wem oder was?',
    frageSatz: 'Wem vertrauen wir vollkommen?',
    antwort: 'der erfahrenen Bergführerin',
  },
  {
    id: 'k3_fall_dat_4',
    satzMitMarkierung: 'Der Kellner bringt [den hungrigen Gästen] das Essen.',
    markiertesNomen: 'den hungrigen Gästen',
    fall: 'Dativ',
    fallBezeichnung: '3. Fall (Wem-Fall)',
    frageWort: 'Wem oder was?',
    frageSatz: 'Wem bringt der Kellner das Essen?',
    antwort: 'den hungrigen Gästen',
  },

  // 4. Fall (Akkusativ)
  {
    id: 'k3_fall_akk_1',
    satzMitMarkierung: 'Lukas öffnet [das große Schultor] mit einem Schlüssel.',
    markiertesNomen: 'das große Schultor',
    fall: 'Akkusativ',
    fallBezeichnung: '4. Fall (Wen-Fall)',
    frageWort: 'Wen oder was?',
    frageSatz: 'Wen oder was öffnet Lukas mit einem Schlüssel?',
    antwort: 'das große Schultor',
  },
  {
    id: 'k3_fall_akk_2',
    satzMitMarkierung: 'Die Katze beobachtet [die kleine Maus] ganz aufmerksam.',
    markiertesNomen: 'die kleine Maus',
    fall: 'Akkusativ',
    fallBezeichnung: '4. Fall (Wen-Fall)',
    frageWort: 'Wen oder was?',
    frageSatz: 'Wen oder was beobachtet die Katze ganz aufmerksam?',
    antwort: 'die kleine Maus',
  },
  {
    id: 'k3_fall_akk_3',
    satzMitMarkierung: 'Opa pflanzt [einen jungen Kirschbaum] im Garten ein.',
    markiertesNomen: 'einen jungen Kirschbaum',
    fall: 'Akkusativ',
    fallBezeichnung: '4. Fall (Wen-Fall)',
    frageWort: 'Wen oder was?',
    frageSatz: 'Wen oder was pflanzt Opa im Garten ein?',
    antwort: 'einen jungen Kirschbaum',
  },
  {
    id: 'k3_fall_akk_4',
    satzMitMarkierung: 'Die Klasse schreibt [ein spannendes Diktat] in Deutsch.',
    markiertesNomen: 'ein spannendes Diktat',
    fall: 'Akkusativ',
    fallBezeichnung: '4. Fall (Wen-Fall)',
    frageWort: 'Wen oder was?',
    frageSatz: 'Wen oder was schreibt die Klasse in Deutsch?',
    antwort: 'ein spannendes Diktat',
  },
]

// ==========================================
// 4. SATZGLIEDER & UMSTELLPROBE
// ==========================================

export interface UmstellprobeEntry {
  id: string
  ausgangssatz: string
  satzglieder: string[] // z.B. ['Am Nachmittag', 'spielt', 'Lukas', 'mit seinem Hund']
  umstellung1: string
  umstellung2: string
  umstellung3?: string
  tipp: string
}

export const UMSTELLPROBE_LISTE_KLASSE_3: UmstellprobeEntry[] = [
  {
    id: 'k3_umstell_1',
    ausgangssatz: 'Am Nachmittag spielt Lukas mit seinem Hund im Garten.',
    satzglieder: ['Am Nachmittag', 'spielt', 'Lukas', 'mit seinem Hund', 'im Garten'],
    umstellung1: 'Lukas spielt am Nachmittag mit seinem Hund im Garten.',
    umstellung2: 'Im Garten spielt Lukas am Nachmittag mit seinem Hund.',
    umstellung3: 'Mit seinem Hund spielt Lukas am Nachmittag im Garten.',
    tipp: 'Das Prädikat (spielt) bleibt in Aussagesätzen fast immer an Position 2!',
  },
  {
    id: 'k3_umstell_2',
    ausgangssatz: 'Heute liest Frau Sommer den Kindern ein Märchen vor.',
    satzglieder: ['Heute', 'liest', 'Frau Sommer', 'den Kindern', 'ein Märchen vor'],
    umstellung1: 'Frau Sommer liest heute den Kindern ein Märchen vor.',
    umstellung2: 'Ein Märchen liest Frau Sommer heute den Kindern vor.',
    umstellung3: 'Den Kindern liest Frau Sommer heute ein Märchen vor.',
    tipp: 'Achte auf das zweiteilige Prädikat: liest ... vor!',
  },
  {
    id: 'k3_umstell_3',
    ausgangssatz: 'Im Winter füttert die Försterin die Rehe im tiefen Schnee.',
    satzglieder: ['Im Winter', 'füttert', 'die Försterin', 'die Rehe', 'im tiefen Schnee'],
    umstellung1: 'Die Försterin füttert im Winter die Rehe im tiefen Schnee.',
    umstellung2: 'Im tiefen Schnee füttert die Försterin im Winter die Rehe.',
    umstellung3: 'Die Rehe füttert die Försterin im Winter im tiefen Schnee.',
    tipp: 'Wörter, die zusammengehören, darfst du bei der Umstellprobe nicht trennen.',
  },
  {
    id: 'k3_umstell_4',
    ausgangssatz: 'Geduldig wartet der kleine Junge an der roten Ampel.',
    satzglieder: ['Geduldig', 'wartet', 'der kleine Junge', 'an der roten Ampel'],
    umstellung1: 'Der kleine Junge wartet geduldig an der roten Ampel.',
    umstellung2: 'An der roten Ampel wartet der kleine Junge geduldig.',
    tipp: '"Der kleine Junge" ist ein einziges Satzglied (Subjekt) und bleibt zusammen.',
  },
  {
    id: 'k3_umstell_5',
    ausgangssatz: 'Mit lauter Stimme ruft der Schiedsrichter den Spieler heran.',
    satzglieder: ['Mit lauter Stimme', 'ruft', 'der Schiedsrichter', 'den Spieler heran'],
    umstellung1: 'Der Schiedsrichter ruft den Spieler mit lauter Stimme heran.',
    umstellung2: 'Den Spieler ruft der Schiedsrichter mit lauter Stimme heran.',
    tipp: 'Prüfe durch lautes Lesen, ob der Satz nach dem Umstellen sinnvoll klingt.',
  },
  {
    id: 'k3_umstell_6',
    ausgangssatz: 'Jeden Morgen singt die Amsel ein wunderschönes Lied auf dem Dach.',
    satzglieder: ['Jeden Morgen', 'singt', 'die Amsel', 'ein wunderschönes Lied', 'auf dem Dach'],
    umstellung1: 'Die Amsel singt jeden Morgen auf dem Dach ein wunderschönes Lied.',
    umstellung2: 'Auf dem Dach singt die Amsel jeden Morgen ein wunderschönes Lied.',
    umstellung3: 'Ein wunderschönes Lied singt die Amsel jeden Morgen auf dem Dach.',
    tipp: 'Satzglieder können aus einem oder mehreren Wörtern bestehen.',
  },
]

// ==========================================
// 5. SUBJEKT & PRÄDIKAT BESTIMMEN
// ==========================================

export interface SubjektPraedikatEntry {
  id: string
  satz: string
  subjekt: string
  subjektFrage: string
  praedikat: string
  praedikatFrage: string
  istZweiteilig: boolean
  praedikatTeile?: [string, string]
  satzgliederUebersicht: string[]
}

export const SUBJEKT_PRAEDIKAT_LISTE_KLASSE_3: SubjektPraedikatEntry[] = [
  {
    id: 'k3_sp_1',
    satz: 'Der fleißige Biber fällt einen dicken Baum am Ufer.',
    subjekt: 'Der fleißige Biber',
    subjektFrage: 'Wer oder was fällt einen dicken Baum am Ufer?',
    praedikat: 'fällt',
    praedikatFrage: 'Was tut der fleißige Biber?',
    istZweiteilig: false,
    satzgliederUebersicht: ['Der fleißige Biber', 'fällt', 'einen dicken Baum', 'am Ufer'],
  },
  {
    id: 'k3_sp_2',
    satz: 'Pia öffnet das Fenster im Klassenzimmer weit.',
    subjekt: 'Pia',
    subjektFrage: 'Wer oder was öffnet das Fenster weit?',
    praedikat: 'öffnet',
    praedikatFrage: 'Was tut Pia?',
    istZweiteilig: false,
    satzgliederUebersicht: ['Pia', 'öffnet', 'das Fenster', 'im Klassenzimmer', 'weit'],
  },
  {
    id: 'k3_sp_3',
    satz: 'Die schnellen Läufer kommen erschöpft im Ziel an.',
    subjekt: 'Die schnellen Läufer',
    subjektFrage: 'Wer oder was kommt erschöpft im Ziel an?',
    praedikat: 'kommen an',
    praedikatFrage: 'Was tun die schnellen Läufer?',
    istZweiteilig: true,
    praedikatTeile: ['kommen', 'an'],
    satzgliederUebersicht: ['Die schnellen Läufer', 'kommen', 'erschöpft', 'im Ziel', 'an'],
  },
  {
    id: 'k3_sp_4',
    satz: 'Mein großer Bruder hat gestern ein spannendes Buch gelesen.',
    subjekt: 'Mein großer Bruder',
    subjektFrage: 'Wer oder was hat gestern ein spannendes Buch gelesen?',
    praedikat: 'hat gelesen',
    praedikatFrage: 'Was hat mein großer Bruder getan?',
    istZweiteilig: true,
    praedikatTeile: ['hat', 'gelesen'],
    satzgliederUebersicht: ['Mein großer Bruder', 'hat', 'gestern', 'ein spannendes Buch', 'gelesen'],
  },
  {
    id: 'k3_sp_5',
    satz: 'Der alte Kapitän steuert das Schiff sicher in den Hafen.',
    subjekt: 'Der alte Kapitän',
    subjektFrage: 'Wer oder was steuert das Schiff sicher in den Hafen?',
    praedikat: 'steuert',
    praedikatFrage: 'Was tut der alte Kapitän?',
    istZweiteilig: false,
    satzgliederUebersicht: ['Der alte Kapitän', 'steuert', 'das Schiff', 'sicher', 'in den Hafen'],
  },
  {
    id: 'k3_sp_6',
    satz: 'Marlene packt ihre Schulsachen ordentlich in die Tasche ein.',
    subjekt: 'Marlene',
    subjektFrage: 'Wer oder was packt ihre Schulsachen ordentlich ein?',
    praedikat: 'packt ein',
    praedikatFrage: 'Was tut Marlene?',
    istZweiteilig: true,
    praedikatTeile: ['packt', 'ein'],
    satzgliederUebersicht: ['Marlene', 'packt', 'ihre Schulsachen', 'ordentlich', 'in die Tasche', 'ein'],
  },
  {
    id: 'k3_sp_7',
    satz: 'Die neugierigen Erdmännchen beobachten aufmerksam die Umgebung.',
    subjekt: 'Die neugierigen Erdmännchen',
    subjektFrage: 'Wer oder was beobachtet aufmerksam die Umgebung?',
    praedikat: 'beobachten',
    praedikatFrage: 'Was tun die neugierigen Erdmännchen?',
    istZweiteilig: false,
    satzgliederUebersicht: ['Die neugierigen Erdmännchen', 'beobachten', 'aufmerksam', 'die Umgebung'],
  },
  {
    id: 'k3_sp_8',
    satz: 'Opa hat im Garten köstliche Erdbeeren gepflückt.',
    subjekt: 'Opa',
    subjektFrage: 'Wer oder was hat im Garten köstliche Erdbeeren gepflückt?',
    praedikat: 'hat gepflückt',
    praedikatFrage: 'Was hat Opa getan?',
    istZweiteilig: true,
    praedikatTeile: ['hat', 'gepflückt'],
    satzgliederUebersicht: ['Opa', 'hat', 'im Garten', 'köstliche Erdbeeren', 'gepflückt'],
  },
]

// ==========================================
// 6. DEHNUNG & SCHÄRFUNG (RECHTSCHREIBSTRATEGIEN)
// ==========================================

export interface DehnungSchaerfungEntry {
  id: string
  wort: string
  lueckenWort: string
  phaenomen: 'ie' | 'dehnungs_h' | 'doppelvokal' | 'doppelkonsonanten' | 'ck' | 'tz'
  kategorie: 'dehnung' | 'schaerfung'
  vokallaenge: 'lang' | 'kurz'
  loesung: string
  optionen: string[]
  erklaerung: string
  regelText: string
}

export const DEHNUNG_SCHAERFUNG_LISTE_KLASSE_3: DehnungSchaerfungEntry[] = [
  // Dehnung: ie
  {
    id: 'k3_ds_ie_1',
    wort: 'Biene',
    lueckenWort: 'B___ne',
    phaenomen: 'ie',
    kategorie: 'dehnung',
    vokallaenge: 'lang',
    loesung: 'ie',
    optionen: ['ie', 'i', 'ih', 'ieh'],
    erklaerung: 'Das i wird lang gesprochen. In den meisten deutschen Wörtern schreibt man langes i als ie.',
    regelText: 'Lang gesprochenes [i:] wird meistens mit ie geschrieben.',
  },
  {
    id: 'k3_ds_ie_2',
    wort: 'Wiese',
    lueckenWort: 'W___se',
    phaenomen: 'ie',
    kategorie: 'dehnung',
    vokallaenge: 'lang',
    loesung: 'ie',
    optionen: ['ie', 'i', 'ih', 'ieh'],
    erklaerung: 'Lang gesprochener Vokal: Wie-se. Daher schreiben wir ie.',
    regelText: 'Lang gesprochenes [i:] wird meistens mit ie geschrieben.',
  },
  {
    id: 'k3_ds_ie_3',
    wort: 'fliegen',
    lueckenWort: 'fl___gen',
    phaenomen: 'ie',
    kategorie: 'dehnung',
    vokallaenge: 'lang',
    loesung: 'ie',
    optionen: ['ie', 'i', 'ih', 'ieh'],
    erklaerung: 'Beim Schwingen hört man das lange i: flie-gen.',
    regelText: 'Lang gesprochenes [i:] wird meistens mit ie geschrieben.',
  },
  // Dehnung: Dehnungs-h
  {
    id: 'k3_ds_h_1',
    wort: 'Zahn',
    lueckenWort: 'Za___n',
    phaenomen: 'dehnungs_h',
    kategorie: 'dehnung',
    vokallaenge: 'lang',
    loesung: 'h',
    optionen: ['h', '-', 'ah', 'hh'],
    erklaerung: 'Das a wird lang gesprochen und steht vor einem n. Das stumme h verlängert den Vokal.',
    regelText: 'Vor l, m, n und r steht nach einem langen Vokal oft ein Dehnungs-h.',
  },
  {
    id: 'k3_ds_h_2',
    wort: 'Uhr',
    lueckenWort: 'U___r',
    phaenomen: 'dehnungs_h',
    kategorie: 'dehnung',
    vokallaenge: 'lang',
    loesung: 'h',
    optionen: ['h', '-', 'uh', 'r'],
    erklaerung: 'Langer Vokal u vor r. Man schreibt Uhr mit Dehnungs-h.',
    regelText: 'Vor l, m, n und r steht nach einem langen Vokal oft ein Dehnungs-h.',
  },
  {
    id: 'k3_ds_h_3',
    wort: 'Fahne',
    lueckenWort: 'Fa___ne',
    phaenomen: 'dehnungs_h',
    kategorie: 'dehnung',
    vokallaenge: 'lang',
    loesung: 'h',
    optionen: ['h', '-', 'ah', 'hn'],
    erklaerung: 'Silben: Fah-ne. Das h gehört zur ersten Silbe und dehnt das a.',
    regelText: 'Vor l, m, n und r steht nach einem langen Vokal oft ein Dehnungs-h.',
  },
  // Dehnung: Doppelvokal
  {
    id: 'k3_ds_dv_1',
    wort: 'Boot',
    lueckenWort: 'B___t',
    phaenomen: 'doppelvokal',
    kategorie: 'dehnung',
    vokallaenge: 'lang',
    loesung: 'oo',
    optionen: ['oo', 'o', 'oh', 'oa'],
    erklaerung: 'Manche Wörter mit langem Vokal haben einen Doppelvokal: Boot, Moor, Zoo.',
    regelText: 'Einige Wörter dehnen den Vokal durch Verdopplung: aa, ee oder oo.',
  },
  {
    id: 'k3_ds_dv_2',
    wort: 'See',
    lueckenWort: 'S___',
    phaenomen: 'doppelvokal',
    kategorie: 'dehnung',
    vokallaenge: 'lang',
    loesung: 'ee',
    optionen: ['ee', 'e', 'eh', 'ei'],
    erklaerung: 'Langes e am Wortende: See, Tee, Schnee haben doppeltes e.',
    regelText: 'Einige Wörter dehnen den Vokal durch Verdopplung: aa, ee oder oo.',
  },
  {
    id: 'k3_ds_dv_3',
    wort: 'Haar',
    lueckenWort: 'H___r',
    phaenomen: 'doppelvokal',
    kategorie: 'dehnung',
    vokallaenge: 'lang',
    loesung: 'aa',
    optionen: ['aa', 'a', 'ah', 'ar'],
    erklaerung: 'Haar, Paar und Saat werden mit doppeltem a geschrieben.',
    regelText: 'Einige Wörter dehnen den Vokal durch Verdopplung: aa, ee oder oo.',
  },
  // Schärfung: ck statt k
  {
    id: 'k3_ds_ck_1',
    wort: 'Bäcker',
    lueckenWort: 'Bä___er',
    phaenomen: 'ck',
    kategorie: 'schaerfung',
    vokallaenge: 'kurz',
    loesung: 'ck',
    optionen: ['ck', 'k', 'kk', 'ch'],
    erklaerung: 'Das ä wird kurz und betont gesprochen. Nach kurzem Vokal steht ck, niemals doppeltes kk!',
    regelText: 'Nach kurzem, betontem Vokal steht ck statt k.',
  },
  {
    id: 'k3_ds_ck_2',
    wort: 'Schnecke',
    lueckenWort: 'Schne___e',
    phaenomen: 'ck',
    kategorie: 'schaerfung',
    vokallaenge: 'kurz',
    loesung: 'ck',
    optionen: ['ck', 'k', 'kk', 'cke'],
    erklaerung: 'Kurzer Vokal e: Schnek-ke. Da man im Deutschen nicht kk schreibt, schreiben wir ck.',
    regelText: 'Nach kurzem, betontem Vokal steht ck statt k.',
  },
  {
    id: 'k3_ds_ck_3',
    wort: 'Brücke',
    lueckenWort: 'Brü___e',
    phaenomen: 'ck',
    kategorie: 'schaerfung',
    vokallaenge: 'kurz',
    loesung: 'ck',
    optionen: ['ck', 'k', 'kk', 'ch'],
    erklaerung: 'Kurzer Vokal ü: Nach kurzem Vokal folgt ck.',
    regelText: 'Nach kurzem, betontem Vokal steht ck statt k.',
  },
  // Schärfung: tz statt z
  {
    id: 'k3_ds_tz_1',
    wort: 'Katze',
    lueckenWort: 'Ka___e',
    phaenomen: 'tz',
    kategorie: 'schaerfung',
    vokallaenge: 'kurz',
    loesung: 'tz',
    optionen: ['tz', 'z', 'zz', 'ts'],
    erklaerung: 'Das a ist kurz gesprochen. Nach kurzem Vokal schreiben wir tz statt zz!',
    regelText: 'Nach kurzem Vokal steht tz statt z.',
  },
  {
    id: 'k3_ds_tz_2',
    wort: 'Blitz',
    lueckenWort: 'Bli___',
    phaenomen: 'tz',
    kategorie: 'schaerfung',
    vokallaenge: 'kurz',
    loesung: 'tz',
    optionen: ['tz', 'z', 'zz', 'ts'],
    erklaerung: 'Das i ist kurz gesprochen: Blitz. Daher tz.',
    regelText: 'Nach kurzem Vokal steht tz statt z.',
  },
  {
    id: 'k3_ds_tz_3',
    wort: 'Mütze',
    lueckenWort: 'Mü___e',
    phaenomen: 'tz',
    kategorie: 'schaerfung',
    vokallaenge: 'kurz',
    loesung: 'tz',
    optionen: ['tz', 'z', 'zz', 'tse'],
    erklaerung: 'Silbentrennung: Müt-ze. Nach kurzem Umlaut ü schreiben wir tz.',
    regelText: 'Nach kurzem Vokal steht tz statt z.',
  },
  // Schärfung: Doppelkonsonanten (ll, mm, nn, tt, ss, pp, ff)
  {
    id: 'k3_ds_dk_1',
    wort: 'Sommer',
    lueckenWort: 'So___er',
    phaenomen: 'doppelkonsonanten',
    kategorie: 'schaerfung',
    vokallaenge: 'kurz',
    loesung: 'mm',
    optionen: ['mm', 'm', 'hm', 'nn'],
    erklaerung: 'Kurzer Vokal o: Som-mer. Die Silbengrenze trennt die beiden m.',
    regelText: 'Nach kurzem Vokal verdoppelt sich der Mitlaut (ll, mm, nn, tt, pp, ff, ss).',
  },
  {
    id: 'k3_ds_dk_2',
    wort: 'Sonne',
    lueckenWort: 'So___e',
    phaenomen: 'doppelkonsonanten',
    kategorie: 'schaerfung',
    vokallaenge: 'kurz',
    loesung: 'nn',
    optionen: ['nn', 'n', 'hn', 'mm'],
    erklaerung: 'Kurzes o: Son-ne. Deshalb doppeltes n.',
    regelText: 'Nach kurzem Vokal verdoppelt sich der Mitlaut (ll, mm, nn, tt, pp, ff, ss).',
  },
  {
    id: 'k3_ds_dk_3',
    wort: 'Teller',
    lueckenWort: 'Te___er',
    phaenomen: 'doppelkonsonanten',
    kategorie: 'schaerfung',
    vokallaenge: 'kurz',
    loesung: 'll',
    optionen: ['ll', 'l', 'hl', 'rl'],
    erklaerung: 'Kurzes e: Tel-ler. Doppeltes l nach kurzem Selbstlaut.',
    regelText: 'Nach kurzem Vokal verdoppelt sich der Mitlaut (ll, mm, nn, tt, pp, ff, ss).',
  },
  {
    id: 'k3_ds_dk_4',
    wort: 'Schlitten',
    lueckenWort: 'Schli___en',
    phaenomen: 'doppelkonsonanten',
    kategorie: 'schaerfung',
    vokallaenge: 'kurz',
    loesung: 'tt',
    optionen: ['tt', 't', 'th', 'dt'],
    erklaerung: 'Kurzes i: Schlit-ten. Doppeltes t.',
    regelText: 'Nach kurzem Vokal verdoppelt sich der Mitlaut (ll, mm, nn, tt, pp, ff, ss).',
  },
]

// ==========================================
// 7. LESETEXTE MIT VERSTÄNDNISFRAGEN (3. KLASSE)
// ==========================================

export interface Lesetext3Entry {
  id: string
  titel: string
  thema: string
  text: string
  saetze: string[]
  fragen: {
    id: string
    frage: string
    optionen: string[]
    richtigeOptionIndex: number
    musterAntwort: string
    zeilenHinweis: string
  }[]
}

export const LESETEXTE_LISTE_KLASSE_3: Lesetext3Entry[] = [
  {
    id: 'k3_text_1',
    titel: 'Das Geheimnis des Igels',
    thema: 'Tiere im Jahreslauf',
    text:
      'Im goldenen Herbst bereitet sich der Igel sorgfältig auf die kalte Jahreszeit vor. Er frisst sich eine dicke Fettschicht an, indem er viele Schnecken, Regenwürmer und Käfer verspeist. Unter einem Haufen aus trockenem Laub und Zweigen baut er ein geschütztes Winternest. Sobald die Temperaturen sinken, fällt der kleine Stacheltier in einen tiefen Winterschlaf. Während dieses langen Schlafs schlägt sein Herz viel langsamer und seine Körpertemperatur sinkt deutlich ab. Erst wenn die warme Frühlingssonne den Waldboden erwärmt, erwacht der Igel wieder hungrig.',
    saetze: [
      'Im goldenen Herbst bereitet sich der Igel sorgfältig auf die kalte Jahreszeit vor.',
      'Er frisst sich eine dicke Fettschicht an, indem er viele Schnecken, Regenwürmer und Käfer verspeist.',
      'Unter einem Haufen aus trockenem Laub und Zweigen baut er ein geschütztes Winternest.',
      'Sobald die Temperaturen sinken, fällt der kleine Stacheltier in einen tiefen Winterschlaf.',
      'Während dieses langen Schlafs schlägt sein Herz viel langsamer und seine Körpertemperatur sinkt deutlich ab.',
      'Erst wenn die warme Frühlingssonne den Waldboden erwärmt, erwacht der Igel wieder hungrig.',
    ],
    fragen: [
      {
        id: 'q1',
        frage: 'Womit frisst sich der Igel seine lebenswichtige Fettschicht an?',
        optionen: [
          'Mit saftigen Beeren und Pilzen',
          'Mit Schnecken, Regenwürmern und Käfern',
          'Mit Nüssen und Eicheln aus dem Wald',
          'Mit frischem Gras und Löwenzahn',
        ],
        richtigeOptionIndex: 1,
        musterAntwort: 'Der Igel frisst viele Schnecken, Regenwürmer und Käfer.',
        zeilenHinweis: 'Siehe Satz 2',
      },
      {
        id: 'q2',
        frage: 'Was passiert mit dem Körper des Igels während des Winterschlafs?',
        optionen: [
          'Sein Herz schlägt viel langsamer und seine Temperatur sinkt.',
          'Er wächst besonders schnell und wechselt seine Stacheln.',
          'Er läuft im Schlaf durch den Wald, um Futter zu suchen.',
          'Seine Körpertemperatur steigt stark an.',
        ],
        richtigeOptionIndex: 0,
        musterAntwort: 'Sein Herz schlägt viel langsamer und seine Körpertemperatur sinkt deutlich ab.',
        zeilenHinweis: 'Siehe Satz 5',
      },
      {
        id: 'q3',
        frage: 'Wann wacht der Igel aus seinem Winterschlaf auf?',
        optionen: [
          'Mitten im kalten Januar bei Neuschnee',
          'Wenn die Frühlingssonne den Waldboden erwärmt',
          'Sobald es im Herbst das erste Mal stürmt',
          'Genau um Mitternacht zu Silvester',
        ],
        richtigeOptionIndex: 1,
        musterAntwort: 'Er erwacht, wenn die warme Frühlingssonne den Waldboden erwärmt.',
        zeilenHinweis: 'Siehe Satz 6',
      },
    ],
  },
  {
    id: 'k3_text_2',
    titel: 'Das fleißige Volk der Honigbienen',
    thema: 'Insekten & Natur',
    text:
      'In einem Bienenstock leben viele tausend Honigbienen friedlich und geordnet zusammen. Die Bienenkönigin ist die Mutter aller Bienen und legt unermüdlich winzige Eier in die Waben. Tausende Arbeiterinnen sammeln den ganzen Tag über süßen Nektar und bunten Blütenstaub. Bei ihrem Flug von Blüte zu Blüte bestäuben sie wichtige Obstbäume und Blumen. Im Bienenstock verarbeiten die Stockbienen den Nektar zu köstlichem, gesundem Honig. Im Winter drängen sich alle Bienen eng um ihre Königin, um sich gegenseitig zu wärmen.',
    saetze: [
      'In einem Bienenstock leben viele tausend Honigbienen friedlich und geordnet zusammen.',
      'Die Bienenkönigin ist die Mutter aller Bienen und legt unermüdlich winzige Eier in die Waben.',
      'Tausende Arbeiterinnen sammeln den ganzen Tag über süßen Nektar und bunten Blütenstaub.',
      'Bei ihrem Flug von Blüte zu Blüte bestäuben sie wichtige Obstbäume und Blumen.',
      'Im Bienenstock verarbeiten die Stockbienen den Nektar zu köstlichem, gesundem Honig.',
      'Im Winter drängen sich alle Bienen eng um ihre Königin, um sich gegenseitig zu wärmen.',
    ],
    fragen: [
      {
        id: 'q1',
        frage: 'Welche zentrale Aufgabe hat die Bienenkönigin im Bienenstock?',
        optionen: [
          'Sie verteidigt den Stock vor Wespen.',
          'Sie legt unermüdlich winzige Eier in die Waben.',
          'Sie fliegt zu den buntesten Blumen und sammelt Honig.',
          'Sie baut neue Waben aus Wachs.',
        ],
        richtigeOptionIndex: 1,
        musterAntwort: 'Die Königin legt unermüdlich Eier in die Waben.',
        zeilenHinweis: 'Siehe Satz 2',
      },
      {
        id: 'q2',
        frage: 'Was bewirken die Arbeiterinnen ganz nebenbei beim Sammeln von Nektar?',
        optionen: [
          'Sie vertreiben schädliche Blattläuse von den Blättern.',
          'Sie bestäuben Obstbäume und Blumen.',
          'Sie schneiden welke Blüten mit ihren Mundwerkzeugen ab.',
          'Sie locken andere Insekten an.',
        ],
        richtigeOptionIndex: 1,
        musterAntwort: 'Sie bestäuben beim Blütenbesuch Obstbäume und Blumen.',
        zeilenHinweis: 'Siehe Satz 4',
      },
      {
        id: 'q3',
        frage: 'Wie schützen sich die Bienen im kalten Winter vor dem Erfrieren?',
        optionen: [
          'Sie fliegen in den warmen Süden nach Afrika.',
          'Sie graben sich tief in die warme Erde ein.',
          'Sie drängen sich eng um die Königin und wärmen sich gegenseitig.',
          'Sie schlafen einzeln in hohlen Pflanzenstängeln.',
        ],
        richtigeOptionIndex: 2,
        musterAntwort: 'Sie drängen sich eng um die Königin und wärmen sich gegenseitig.',
        zeilenHinweis: 'Siehe Satz 6',
      },
    ],
  },
  {
    id: 'k3_text_3',
    titel: 'Wie entsteht ein bunter Regenbogen?',
    thema: 'Wetter & Phänomene',
    text:
      'Ein Regenbogen ist ein faszinierendes Naturschauspiel, das Sonne und Regen gleichzeitig erfordert. Wenn das weiße Sonnenlicht auf schwebende Regentropfen trifft, wird es gebrochen und gespiegelt. Die kleinen Wassertropfen wirken dabei wie winzige Glasprismen in der Luft. Dadurch teilt sich das weiße Licht in seine leuchtenden Spektralfarben auf. Am Himmel sehen wir dann ein farbenprächtiges Band von Rot über Gelb und Grün bis hin zu Blau und Violett. Um einen Regenbogen zu sehen, muss die Sonne immer genau hinter deinem Rücken stehen.',
    saetze: [
      'Ein Regenbogen ist ein faszinierendes Naturschauspiel, das Sonne und Regen gleichzeitig erfordert.',
      'Wenn das weiße Sonnenlicht auf schwebende Regentropfen trifft, wird es gebrochen und gespiegelt.',
      'Die kleinen Wassertropfen wirken dabei wie winzige Glasprismen in der Luft.',
      'Dadurch teilt sich das weiße Licht in seine leuchtenden Spektralfarben auf.',
      'Am Himmel sehen wir dann ein farbenprächtiges Band von Rot über Gelb und Grün bis hin zu Blau und Violett.',
      'Um einen Regenbogen zu sehen, muss die Sonne immer genau hinter deinem Rücken stehen.',
    ],
    fragen: [
      {
        id: 'q1',
        frage: 'Welche zwei Wetterelemente müssen gleichzeitig auftreten, damit ein Regenbogen sichtbar wird?',
        optionen: [
          'Schnee und eisiger Wind',
          'Sonne und Regen gleichzeitig',
          'Dichter Nebel und Dunkelheit',
          'Blitz und donnernder Hagel',
        ],
        richtigeOptionIndex: 1,
        musterAntwort: 'Es müssen gleichzeitig Sonnenschein und Regentropfen vorhanden sein.',
        zeilenHinweis: 'Siehe Satz 1',
      },
      {
        id: 'q2',
        frage: 'Wie wirken die schwebenden Regentropfen auf das weiße Licht?',
        optionen: [
          'Sie schlucken das gesamte Licht, sodass es dunkel wird.',
          'Sie wirken wie winzige Prismen und spalten das Licht auf.',
          'Sie färben das Sonnenlicht ausschließlich blau.',
          'Sie reflektieren das Licht wie eine Lupe und erwärmen die Luft.',
        ],
        richtigeOptionIndex: 1,
        musterAntwort: 'Sie wirken wie winzige Prismen und teilen das Licht in Spektralfarben auf.',
        zeilenHinweis: 'Siehe Satz 3 und 4',
      },
      {
        id: 'q3',
        frage: 'Wo muss die Sonne stehen, wenn du einen Regenbogen am Himmel betrachten möchtest?',
        optionen: [
          'Genau über deinem Kopf zur Mittagszeit',
          'Hinter deinem Rücken',
          'Direkt vor deinen Augen hinter den Wolken',
          'Sie muss bereits komplett untergegangen sein',
        ],
        richtigeOptionIndex: 1,
        musterAntwort: 'Die Sonne muss genau hinter dem Rücken des Beobachters stehen.',
        zeilenHinweis: 'Siehe Satz 6',
      },
    ],
  },
  {
    id: 'k3_text_4',
    titel: 'Das Wunder des Waldes im Herbst',
    thema: 'Bäume & Wald',
    text:
      'Im Herbst verwandelt sich der Laubwald in ein leuchtendes Meer aus bunten Farben. Die Bäume ziehen vor dem frostigen Winter den grünen Blattfarbstoff Chlorophyll aus ihren Blättern zurück. Die wertvollen Nährstoffe werden im kräftigen Stamm und in den tiefen Wurzeln sicher gespeichert. Zurück bleiben leuchtend gelbe, orangefarbene und tiefrote Farbstoffe in den Blättern. Schließlich bildet der Baum eine Trennschicht am Stiel und lässt die welken Blätter zu Boden fallen. Auf dem Waldboden bildet das welke Laub eine wärmende Decke für viele kleine Bodentiere.',
    saetze: [
      'Im Herbst verwandelt sich der Laubwald in ein leuchtendes Meer aus bunten Farben.',
      'Die Bäume ziehen vor dem frostigen Winter den grünen Blattfarbstoff Chlorophyll aus ihren Blättern zurück.',
      'Die wertvollen Nährstoffe werden im kräftigen Stamm und in den tiefen Wurzeln sicher gespeichert.',
      'Zurück bleiben leuchtend gelbe, orangefarbene und tiefrote Farbstoffe in den Blättern.',
      'Schließlich bildet der Baum eine Trennschicht am Stiel und lässt die welken Blätter zu Boden fallen.',
      'Auf dem Waldboden bildet das welke Laub eine wärmende Decke für viele kleine Bodentiere.',
    ],
    fragen: [
      {
        id: 'q1',
        frage: 'Welchen Farbstoff ziehen Laubbäume im Herbst aus ihren Blättern zurück?',
        optionen: [
          'Den roten Wurzelfarbstoff',
          'Den grünen Blattfarbstoff Chlorophyll',
          'Den gelben Rindenfarbstoff',
          'Wasser und Blütenstaub',
        ],
        richtigeOptionIndex: 1,
        musterAntwort: 'Die Bäume ziehen den grünen Blattfarbstoff Chlorophyll zurück.',
        zeilenHinweis: 'Siehe Satz 2',
      },
      {
        id: 'q2',
        frage: 'Wo speichern die Bäume die geretteten Nährstoffe für den Winter?',
        optionen: [
          'In den vertrockneten Früchten',
          'Im kräftigen Stamm und in den tiefen Wurzeln',
          'In den herabgefallenen Blättern am Boden',
          'In den äußeren Spitzen der dünnen Zweige',
        ],
        richtigeOptionIndex: 1,
        musterAntwort: 'Sie speichern sie sicher im Stamm und in den Wurzeln.',
        zeilenHinweis: 'Siehe Satz 3',
      },
      {
        id: 'q3',
        frage: 'Welchen Nutzen hat die Laubschicht am Boden für die Waldbewohner?',
        optionen: [
          'Sie dient als gefährliche Rutschbahn.',
          'Sie bildet eine wärmende Schutzdecke für viele kleine Bodentiere.',
          'Sie vertreibt alle Ameisen und Würmer aus dem Wald.',
          'Sie sorgt dafür, dass kein Regenwasser mehr in den Boden sickert.',
        ],
        richtigeOptionIndex: 1,
        musterAntwort: 'Sie bildet eine wärmende Decke und schützt kleine Bodentiere vor Frost.',
        zeilenHinweis: 'Siehe Satz 6',
      },
    ],
  },
  {
    id: 'k3_text_5',
    titel: 'Die abenteuerliche Reise der Zugvögel',
    thema: 'Vögel & Reise',
    text:
      'Jeden Spätsommer machen sich Millionen Zugvögel wie Störche und Schwalben auf eine gefährliche Reise. Da im kalten Winter bei uns Insekten und Frösche rar werden, fliegen sie nach Afrika. Für diese weite Strecke von mehreren tausend Kilometern orientieren sie sich meisterhaft am Magnetfeld der Erde. Außerdem nutzen die Vögel tagsüber den Stand der Sonne und nachts das Muster der Sterne. Viele Arten fliegen in einer V-förmigen Keilformation, um wertvolle Flugkraft im Windschatten zu sparen. Erst im sonnigen Frühling kehren die gefiederten Reisenden wieder zu ihren alten Nestern zurück.',
    saetze: [
      'Jeden Spätsommer machen sich Millionen Zugvögel wie Störche und Schwalben auf eine gefährliche Reise.',
      'Da im kalten Winter bei uns Insekten und Frösche rar werden, fliegen sie nach Afrika.',
      'Für diese weite Strecke von mehreren tausend Kilometern orientieren sie sich meisterhaft am Magnetfeld der Erde.',
      'Außerdem nutzen die Vögel tagsüber den Stand der Sonne und nachts das Muster der Sterne.',
      'Viele Arten fliegen in einer V-förmigen Keilformation, um wertvolle Flugkraft im Windschatten zu sparen.',
      'Erst im sonnigen Frühling kehren die gefiederten Reisenden wieder zu ihren alten Nestern zurück.',
    ],
    fragen: [
      {
        id: 'q1',
        frage: 'Aus welchem Hauptgrund verlassen Zugvögel wie der Storch im Herbst unsere Heimat?',
        optionen: [
          'Weil ihnen das Regenwetter nicht gefällt',
          'Weil im Winter Insekten und Nahrung bei uns knapp werden',
          'Weil sie in Afrika ihre Eier ausbrüten möchten',
          'Weil die Bäume keine Blätter mehr tragen',
        ],
        richtigeOptionIndex: 1,
        musterAntwort: 'Im Winter finden sie bei uns kaum noch Insekten, Frösche und Nahrung.',
        zeilenHinweis: 'Siehe Satz 2',
      },
      {
        id: 'q2',
        frage: 'Woran orientieren sich die Vögel während ihres Fluges?',
        optionen: [
          'An Schildern und Kirchtürmen der Städte',
          'Am Magnetfeld der Erde sowie an Sonne und Sternen',
          'Ausschließlich an den Wellen des Meeres',
          'Sie folgen zufällig den Autos auf den Straßen',
        ],
        richtigeOptionIndex: 1,
        musterAntwort: 'Sie nutzen das Magnetfeld der Erde sowie Sonne und Sterne zur Navigation.',
        zeilenHinweis: 'Siehe Satz 3 und 4',
      },
      {
        id: 'q3',
        frage: 'Welchen Vorteil bietet vielen Vögeln die V-förmige Flugformation?',
        optionen: [
          'Sie können sich im Flug besser unterhalten.',
          'Sie sparen wertvolle Flugkraft im Windschatten der Vorderflieger.',
          'Sie sehen für Feinde am Boden wie ein einziges Riesentier aus.',
          'Sie können im Flug schlafen.',
        ],
        richtigeOptionIndex: 1,
        musterAntwort: 'Sie sparen durch den Windschatten Kraft für die weite Strecke.',
        zeilenHinweis: 'Siehe Satz 5',
      },
    ],
  },
  {
    id: 'k3_text_6',
    titel: 'Das Geheimnis des ewigen Wasserkreislaufs',
    thema: 'Wasser & Natur',
    text:
      'Wasser ist auf unserer Erde ständig in Bewegung und geht niemals verloren. Wenn die Sonne auf Seen, Flüsse und Meere scheint, erwärmt sich das Wasser langsam. Es verdunstet als unsichtbarer Wasserdampf und steigt in den kühlen Himmel auf. Hoch oben kühlt der Dampf ab und winzige Tröpfchen schließen sich zu dichten Wolken zusammen. Werden die Tröpfchen zu schwer, fallen sie als Regen oder Schnee zurück zur Erde. Das Wasser versickert im Boden, füllt das Grundwasser auf und fließt zurück ins Meer.',
    saetze: [
      'Wasser ist auf unserer Erde ständig in Bewegung und geht niemals verloren.',
      'Wenn die Sonne auf Seen, Flüsse und Meere scheint, erwärmt sich das Wasser langsam.',
      'Es verdunstet als unsichtbarer Wasserdampf und steigt in den kühlen Himmel auf.',
      'Hoch oben kühlt der Dampf ab und winzige Tröpfchen schließen sich zu dichten Wolken zusammen.',
      'Werden die Tröpfchen zu schwer, fallen sie als Regen oder Schnee zurück zur Erde.',
      'Das Wasser versickert im Boden, füllt das Grundwasser auf und fließt zurück ins Meer.',
    ],
    fragen: [
      {
        id: 'q1',
        frage: 'Was passiert mit dem Wasser, wenn die Sonne auf Seen und Meere scheint?',
        optionen: [
          'Es friert sofort zu Eisblöcken.',
          'Es erwärmt sich und verdunstet als unsichtbarer Wasserdampf.',
          'Es verfärbt sich giftgrün.',
          'Es verschwindet für immer von der Erde.',
        ],
        richtigeOptionIndex: 1,
        musterAntwort: 'Das Wasser erwärmt sich und steigt als Wasserdampf in den Himmel auf.',
        zeilenHinweis: 'Siehe Satz 2 und 3',
      },
      {
        id: 'q2',
        frage: 'Wie entstehen die Wolken am Himmel?',
        optionen: [
          'Aus Rauch von Fabrikschornsteinen',
          'Aus abgekühltem Wasserdampf, der winzige Tröpfchen bildet',
          'Aus Flugzeugstreifen und Staub',
          'Aus getrockneten Pflanzensamen',
        ],
        richtigeOptionIndex: 1,
        musterAntwort: 'Der abgekühlte Wasserdampf schließt sich zu feinen Wassertröpfchen zusammen.',
        zeilenHinweis: 'Siehe Satz 4',
      },
      {
        id: 'q3',
        frage: 'Wohin fließt das versickerte Regenwasser am Ende?',
        optionen: [
          'Es bleibt für immer im Sand gefangen.',
          'Es füllt das Grundwasser auf und fließt über Bäche und Flüsse zurück ins Meer.',
          'Es verwandelt sich in Stein.',
          'Es verdampft sofort beim Auftreffen auf die Erde.',
        ],
        richtigeOptionIndex: 1,
        musterAntwort: 'Es füllt das Grundwasser auf und fließt schließlich wieder ins Meer.',
        zeilenHinweis: 'Siehe Satz 6',
      },
    ],
  },
]
