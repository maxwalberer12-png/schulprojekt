/**
 * DEUTSCH-WORTLISTE UND SPRACHMATERIAL FÜR DIE 4. KLASSE (LEHRPLANPLUS BAYERN)
 * 
 * 100 % didaktisch fundiertes, anspruchsvolles und kindgerechtes Sprachmaterial für:
 * 1. Satzglieder-Profis: Subjekt, Prädikat, Dativobjekt, Akkusativobjekt, Zeit- & Ortsangaben (SATZGLIEDER_4_LISTE)
 * 2. Wörtliche Rede & Redebegleitsatz: vorangestellt, nachgestellt, eingeschoben (WOERTLICHE_REDE_4_LISTE)
 * 3. das oder dass: Ersatzprobe mit dieses / jenes / welches (DAS_ODER_DASS_LISTE)
 * 4. s-Laute: s, ss und ß nach kurzen/langen Vokalen & Diphthongen (S_LAUTE_4_LISTE)
 * 5. Alle 4 Zeitstufen: Präsens, Präteritum, Perfekt & Futur I (FUTUR_ZEITSTUFEN_4_LISTE)
 * 6. Adjektive steigern: Positiv, Komparativ, Superlativ (ADJEKTIVE_STEIGERN_4_LISTE)
 * 7. Pronomen & Präpositionen: Fälle und Begleiter (PRONOMEN_PRAEPOSITIONEN_4_LISTE)
 * 8. Anspruchsvolle Sachtexte mit differenzierten Verständnisfragen (LESETEXTE_LISTE_KLASSE_4)
 */

// ==========================================
// 1. SATZGLIEDER (KLASSE 4)
// ==========================================

export interface SatzgliedElement {
  text: string
  frage: string
}

export interface Satzglieder4Entry {
  id: string
  satz: string
  satzglieder: string[]
  subjekt: SatzgliedElement
  praedikat: SatzgliedElement
  dativobjekt: SatzgliedElement
  akkusativobjekt: SatzgliedElement
  adverbialeOrt: SatzgliedElement
  adverbialeZeit: SatzgliedElement
  umstellVarianten: string[]
}

export const SATZGLIEDER_4_LISTE: Satzglieder4Entry[] = [
  {
    id: 'sg4-1',
    satz: 'Jeden Morgen füttert der Förster den Rehen im dichten Wald frisches Heu.',
    satzglieder: ['Jeden Morgen', 'füttert', 'der Förster', 'den Rehen', 'im dichten Wald', 'frisches Heu'],
    subjekt: {
      text: 'der Förster',
      frage: 'Wer oder was füttert den Rehen im dichten Wald frisches Heu?',
    },
    praedikat: {
      text: 'füttert',
      frage: 'Was tut der Förster?',
    },
    dativobjekt: {
      text: 'den Rehen',
      frage: 'Wem füttert der Förster frisches Heu?',
    },
    akkusativobjekt: {
      text: 'frisches Heu',
      frage: 'Wen oder was füttert der Förster?',
    },
    adverbialeOrt: {
      text: 'im dichten Wald',
      frage: 'Wo füttert der Förster den Rehen frisches Heu?',
    },
    adverbialeZeit: {
      text: 'Jeden Morgen',
      frage: 'Wann füttert der Förster den Rehen im dichten Wald frisches Heu?',
    },
    umstellVarianten: [
      'Im dichten Wald füttert der Förster den Rehen jeden Morgen frisches Heu.',
      'Den Rehen füttert der Förster jeden Morgen im dichten Wald frisches Heu.',
      'Frisches Heu füttert der Förster jeden Morgen den Rehen im dichten Wald.',
    ],
  },
  {
    id: 'sg4-2',
    satz: 'Gestern schenkte die Großmutter dem aufgeregten Jungen im Wohnzimmer ein spannendes Buch.',
    satzglieder: ['Gestern', 'schenkte', 'die Großmutter', 'dem aufgeregten Jungen', 'im Wohnzimmer', 'ein spannendes Buch'],
    subjekt: {
      text: 'die Großmutter',
      frage: 'Wer oder was schenkte dem aufgeregten Jungen im Wohnzimmer ein Buch?',
    },
    praedikat: {
      text: 'schenkte',
      frage: 'Was tat die Großmutter?',
    },
    dativobjekt: {
      text: 'dem aufgeregten Jungen',
      frage: 'Wem schenkte die Großmutter gestern ein spannendes Buch?',
    },
    akkusativobjekt: {
      text: 'ein spannendes Buch',
      frage: 'Wen oder was schenkte die Großmutter?',
    },
    adverbialeOrt: {
      text: 'im Wohnzimmer',
      frage: 'Wo schenkte die Großmutter dem Jungen das Buch?',
    },
    adverbialeZeit: {
      text: 'Gestern',
      frage: 'Wann schenkte die Großmutter dem Jungen das Buch?',
    },
    umstellVarianten: [
      'Die Großmutter schenkte dem aufgeregten Jungen gestern im Wohnzimmer ein spannendes Buch.',
      'Ein spannendes Buch schenkte die Großmutter gestern dem aufgeregten Jungen im Wohnzimmer.',
      'Dem aufgeregten Jungen schenkte die Großmutter gestern im Wohnzimmer ein spannendes Buch.',
    ],
  },
  {
    id: 'sg4-3',
    satz: 'Am Nachmittag zeigte der Lehrer den neugierigen Kindern im Chemieraum ein faszinierendes Experiment.',
    satzglieder: ['Am Nachmittag', 'zeigte', 'der Lehrer', 'den neugierigen Kindern', 'im Chemieraum', 'ein faszinierendes Experiment'],
    subjekt: {
      text: 'der Lehrer',
      frage: 'Wer oder was zeigte den Kindern das Experiment?',
    },
    praedikat: {
      text: 'zeigte',
      frage: 'Was tat der Lehrer?',
    },
    dativobjekt: {
      text: 'den neugierigen Kindern',
      frage: 'Wem zeigte der Lehrer ein faszinierendes Experiment?',
    },
    akkusativobjekt: {
      text: 'ein faszinierendes Experiment',
      frage: 'Wen oder was zeigte der Lehrer den neugierigen Kindern?',
    },
    adverbialeOrt: {
      text: 'im Chemieraum',
      frage: 'Wo zeigte der Lehrer das Experiment?',
    },
    adverbialeZeit: {
      text: 'Am Nachmittag',
      frage: 'Wann zeigte der Lehrer den Kindern das Experiment?',
    },
    umstellVarianten: [
      'Der Lehrer zeigte den neugierigen Kindern am Nachmittag im Chemieraum ein faszinierendes Experiment.',
      'Im Chemieraum zeigte der Lehrer den neugierigen Kindern am Nachmittag ein faszinierendes Experiment.',
      'Den neugierigen Kindern zeigte der Lehrer am Nachmittag im Chemieraum ein faszinierendes Experiment.',
    ],
  },
  {
    id: 'sg4-4',
    satz: 'Vor dem Mittagessen überreichte der Briefträger der freundlichen Nachbarin an der Haustür ein schweres Paket.',
    satzglieder: ['Vor dem Mittagessen', 'überreichte', 'der Briefträger', 'der freundlichen Nachbarin', 'an der Haustür', 'ein schweres Paket'],
    subjekt: {
      text: 'der Briefträger',
      frage: 'Wer oder was überreichte das Paket?',
    },
    praedikat: {
      text: 'überreichte',
      frage: 'Was tat der Briefträger?',
    },
    dativobjekt: {
      text: 'der freundlichen Nachbarin',
      frage: 'Wem überreichte der Briefträger ein schweres Paket?',
    },
    akkusativobjekt: {
      text: 'ein schweres Paket',
      frage: 'Wen oder was überreichte der Briefträger?',
    },
    adverbialeOrt: {
      text: 'an der Haustür',
      frage: 'Wo überreichte der Briefträger das Paket?',
    },
    adverbialeZeit: {
      text: 'Vor dem Mittagessen',
      frage: 'Wann überreichte der Briefträger der Nachbarin das Paket?',
    },
    umstellVarianten: [
      'Der Briefträger überreichte der freundlichen Nachbarin vor dem Mittagessen an der Haustür ein schweres Paket.',
      'An der Haustür überreichte der Briefträger der freundlichen Nachbarin vor dem Mittagessen ein schweres Paket.',
      'Ein schweres Paket überreichte der Briefträger vor dem Mittagessen der freundlichen Nachbarin an der Haustür.',
    ],
  },
  {
    id: 'sg4-5',
    satz: 'Am frühen Abend servierte der Koch den hungrigen Gästen im Restaurant eine heiße Gemüsesuppe.',
    satzglieder: ['Am frühen Abend', 'servierte', 'der Koch', 'den hungrigen Gästen', 'im Restaurant', 'eine heiße Gemüsesuppe'],
    subjekt: {
      text: 'der Koch',
      frage: 'Wer oder was servierte die Gemüsesuppe?',
    },
    praedikat: {
      text: 'servierte',
      frage: 'Was tat der Koch?',
    },
    dativobjekt: {
      text: 'den hungrigen Gästen',
      frage: 'Wem servierte der Koch eine heiße Gemüsesuppe?',
    },
    akkusativobjekt: {
      text: 'eine heiße Gemüsesuppe',
      frage: 'Wen oder was servierte der Koch den Gästen?',
    },
    adverbialeOrt: {
      text: 'im Restaurant',
      frage: 'Wo servierte der Koch den Gästen die Suppe?',
    },
    adverbialeZeit: {
      text: 'Am frühen Abend',
      frage: 'Wann servierte der Koch den Gästen die Suppe?',
    },
    umstellVarianten: [
      'Der Koch servierte den hungrigen Gästen am frühen Abend im Restaurant eine heiße Gemüsesuppe.',
      'Den hungrigen Gästen servierte der Koch am frühen Abend im Restaurant eine heiße Gemüsesuppe.',
      'Eine heiße Gemüsesuppe servierte der Koch den hungrigen Gästen am frühen Abend im Restaurant.',
    ],
  },
  {
    id: 'sg4-6',
    satz: 'Während der Pause lieh Lukas seiner besten Freundin auf dem Schulhof einen bunten Füller.',
    satzglieder: ['Während der Pause', 'lieh', 'Lukas', 'seiner besten Freundin', 'auf dem Schulhof', 'einen bunten Füller'],
    subjekt: {
      text: 'Lukas',
      frage: 'Wer oder was lieh den Füller?',
    },
    praedikat: {
      text: 'lieh',
      frage: 'Was tat Lukas?',
    },
    dativobjekt: {
      text: 'seiner besten Freundin',
      frage: 'Wem lieh Lukas einen bunten Füller?',
    },
    akkusativobjekt: {
      text: 'einen bunten Füller',
      frage: 'Wen oder was lieh Lukas seiner besten Freundin?',
    },
    adverbialeOrt: {
      text: 'auf dem Schulhof',
      frage: 'Wo lieh Lukas seiner Freundin den Füller?',
    },
    adverbialeZeit: {
      text: 'Während der Pause',
      frage: 'Wann lieh Lukas seiner besten Freundin den Füller?',
    },
    umstellVarianten: [
      'Lukas lieh seiner besten Freundin während der Pause auf dem Schulhof einen bunten Füller.',
      'Auf dem Schulhof lieh Lukas seiner besten Freundin während der Pause einen bunten Füller.',
      'Einen bunten Füller lieh Lukas während der Pause seiner besten Freundin auf dem Schulhof.',
    ],
  },
  {
    id: 'sg4-7',
    satz: 'Heute brachte das Mädchen dem verletzten Igel im Garten einen Teller mit Futter.',
    satzglieder: ['Heute', 'brachte', 'das Mädchen', 'dem verletzten Igel', 'im Garten', 'einen Teller mit Futter'],
    subjekt: {
      text: 'das Mädchen',
      frage: 'Wer oder was brachte das Futter?',
    },
    praedikat: {
      text: 'brachte',
      frage: 'Was tat das Mädchen?',
    },
    dativobjekt: {
      text: 'dem verletzten Igel',
      frage: 'Wem brachte das Mädchen einen Teller mit Futter?',
    },
    akkusativobjekt: {
      text: 'einen Teller mit Futter',
      frage: 'Wen oder was brachte das Mädchen?',
    },
    adverbialeOrt: {
      text: 'im Garten',
      frage: 'Wo brachte das Mädchen dem Igel Futter?',
    },
    adverbialeZeit: {
      text: 'Heute',
      frage: 'Wann brachte das Mädchen dem Igel Futter?',
    },
    umstellVarianten: [
      'Das Mädchen brachte dem verletzten Igel heute im Garten einen Teller mit Futter.',
      'Im Garten brachte das Mädchen heute dem verletzten Igel einen Teller mit Futter.',
      'Einen Teller mit Futter brachte das Mädchen heute dem verletzten Igel im Garten.',
    ],
  },
  {
    id: 'sg4-8',
    satz: 'Nach der Schule erklärte die Schülerin ihrem jüngeren Bruder am Schreibtisch eine schwere Rechenaufgabe.',
    satzglieder: ['Nach der Schule', 'erklärte', 'die Schülerin', 'ihrem jüngeren Bruder', 'am Schreibtisch', 'eine schwere Rechenaufgabe'],
    subjekt: {
      text: 'die Schülerin',
      frage: 'Wer oder was erklärte die Rechenaufgabe?',
    },
    praedikat: {
      text: 'erklärte',
      frage: 'Was tat die Schülerin?',
    },
    dativobjekt: {
      text: 'ihrem jüngeren Bruder',
      frage: 'Wem erklärte die Schülerin die Aufgabe?',
    },
    akkusativobjekt: {
      text: 'eine schwere Rechenaufgabe',
      frage: 'Wen oder was erklärte die Schülerin?',
    },
    adverbialeOrt: {
      text: 'am Schreibtisch',
      frage: 'Wo erklärte die Schülerin ihrem Bruder die Aufgabe?',
    },
    adverbialeZeit: {
      text: 'Nach der Schule',
      frage: 'Wann erklärte die Schülerin die Aufgabe?',
    },
    umstellVarianten: [
      'Die Schülerin erklärte ihrem jüngeren Bruder nach der Schule am Schreibtisch eine schwere Rechenaufgabe.',
      'Am Schreibtisch erklärte die Schülerin nach der Schule ihrem jüngeren Bruder eine schwere Rechenaufgabe.',
      'Ihrem jüngeren Bruder erklärte die Schülerin nach der Schule am Schreibtisch eine schwere Rechenaufgabe.',
    ],
  },
  {
    id: 'sg4-9',
    satz: 'Am Samstag verkaufte die fleißige Bäuerin den Touristen auf dem Marktplatz frische Erdbeeren.',
    satzglieder: ['Am Samstag', 'verkaufte', 'die fleißige Bäuerin', 'den Touristen', 'auf dem Marktplatz', 'frische Erdbeeren'],
    subjekt: {
      text: 'die fleißige Bäuerin',
      frage: 'Wer oder was verkaufte die Erdbeeren?',
    },
    praedikat: {
      text: 'verkaufte',
      frage: 'Was tat die Bäuerin?',
    },
    dativobjekt: {
      text: 'den Touristen',
      frage: 'Wem verkaufte die Bäuerin Erdbeeren?',
    },
    akkusativobjekt: {
      text: 'frische Erdbeeren',
      frage: 'Wen oder was verkaufte die Bäuerin?',
    },
    adverbialeOrt: {
      text: 'auf dem Marktplatz',
      frage: 'Wo verkaufte die Bäuerin die Erdbeeren?',
    },
    adverbialeZeit: {
      text: 'Am Samstag',
      frage: 'Wann verkaufte die Bäuerin die Erdbeeren?',
    },
    umstellVarianten: [
      'Die fleißige Bäuerin verkaufte den Touristen am Samstag auf dem Marktplatz frische Erdbeeren.',
      'Auf dem Marktplatz verkaufte die fleißige Bäuerin am Samstag den Touristen frische Erdbeeren.',
      'Frische Erdbeeren verkaufte die fleißige Bäuerin am Samstag den Touristen auf dem Marktplatz.',
    ],
  },
  {
    id: 'sg4-10',
    satz: 'In den Sommerferien schickte der Junge seinen Großeltern aus den Bergen eine schöne Ansichtskarte.',
    satzglieder: ['In den Sommerferien', 'schickte', 'der Junge', 'seinen Großeltern', 'aus den Bergen', 'eine schöne Ansichtskarte'],
    subjekt: {
      text: 'der Junge',
      frage: 'Wer oder was schickte die Ansichtskarte?',
    },
    praedikat: {
      text: 'schickte',
      frage: 'Was tat der Junge?',
    },
    dativobjekt: {
      text: 'seinen Großeltern',
      frage: 'Wem schickte der Junge eine Postkarte?',
    },
    akkusativobjekt: {
      text: 'eine schöne Ansichtskarte',
      frage: 'Wen oder was schickte der Junge?',
    },
    adverbialeOrt: {
      text: 'aus den Bergen',
      frage: 'Woher schickte der Junge die Ansichtskarte?',
    },
    adverbialeZeit: {
      text: 'In den Sommerferien',
      frage: 'Wann schickte der Junge seinen Großeltern die Karte?',
    },
    umstellVarianten: [
      'Der Junge schickte seinen Großeltern in den Sommerferien aus den Bergen eine schöne Ansichtskarte.',
      'Aus den Bergen schickte der Junge in den Sommerferien seinen Großeltern eine schöne Ansichtskarte.',
      'Eine schöne Ansichtskarte schickte der Junge seinen Großeltern in den Sommerferien aus den Bergen.',
    ],
  },
  {
    id: 'sg4-11',
    satz: 'Am frühen Morgen reichte die Mutter dem müden Kind am Küchentisch ein warmes Glas Milch.',
    satzglieder: ['Am frühen Morgen', 'reichte', 'die Mutter', 'dem müden Kind', 'am Küchentisch', 'ein warmes Glas Milch'],
    subjekt: {
      text: 'die Mutter',
      frage: 'Wer oder was reichte das Glas Milch?',
    },
    praedikat: {
      text: 'reichte',
      frage: 'Was tat die Mutter?',
    },
    dativobjekt: {
      text: 'dem müden Kind',
      frage: 'Wem reichte die Mutter ein warmes Glas Milch?',
    },
    akkusativobjekt: {
      text: 'ein warmes Glas Milch',
      frage: 'Wen oder was reichte die Mutter?',
    },
    adverbialeOrt: {
      text: 'am Küchentisch',
      frage: 'Wo reichte die Mutter dem Kind das Glas?',
    },
    adverbialeZeit: {
      text: 'Am frühen Morgen',
      frage: 'Wann reichte die Mutter dem Kind die Milch?',
    },
    umstellVarianten: [
      'Die Mutter reichte dem müden Kind am frühen Morgen am Küchentisch ein warmes Glas Milch.',
      'Am Küchentisch reichte die Mutter am frühen Morgen dem müden Kind ein warmes Glas Milch.',
      'Ein warmes Glas Milch reichte die Mutter dem müden Kind am frühen Morgen am Küchentisch.',
    ],
  },
  {
    id: 'sg4-12',
    satz: 'Vor dem Finale überreichte der Trainer den glücklichen Spielern in der Kabine die neuen Trikots.',
    satzglieder: ['Vor dem Finale', 'überreichte', 'der Trainer', 'den glücklichen Spielern', 'in der Kabine', 'die neuen Trikots'],
    subjekt: {
      text: 'der Trainer',
      frage: 'Wer oder was überreichte die Trikots?',
    },
    praedikat: {
      text: 'überreichte',
      frage: 'Was tat der Trainer?',
    },
    dativobjekt: {
      text: 'den glücklichen Spielern',
      frage: 'Wem überreichte der Trainer die neuen Trikots?',
    },
    akkusativobjekt: {
      text: 'die neuen Trikots',
      frage: 'Wen oder was überreichte der Trainer?',
    },
    adverbialeOrt: {
      text: 'in der Kabine',
      frage: 'Wo überreichte der Trainer die Trikots?',
    },
    adverbialeZeit: {
      text: 'Vor dem Finale',
      frage: 'Wann überreichte der Trainer den Spielern die Trikots?',
    },
    umstellVarianten: [
      'Der Trainer überreichte den glücklichen Spielern vor dem Finale in der Kabine die neuen Trikots.',
      'In der Kabine überreichte der Trainer vor dem Finale den glücklichen Spielern die neuen Trikots.',
      'Die neuen Trikots überreichte der Trainer vor dem Finale in der Kabine den glücklichen Spielern.',
    ],
  },
]

// ==========================================
// 2. WÖRTLICHE REDE & REDEBEGLEITSATZ
// ==========================================

export type BegleitsatzStellung = 'vorangestellt' | 'nachgestellt' | 'eingeschoben'
export type RedeSatzart = 'aussagesatz' | 'fragesatz' | 'ausrufesatz'

export interface WoertlicheRedeEntry {
  id: string
  stellung: BegleitsatzStellung
  satzart: RedeSatzart
  sprecher: string
  redeverb: string
  begleitsatz: string
  rede: string
  ganzerSatz: string
  ohneZeichen: string
  erklaerungRegel: string
}

export const WOERTLICHE_REDE_4_LISTE: WoertlicheRedeEntry[] = [
  // 5x vorangestellter Begleitsatz
  {
    id: 'wr4-1',
    stellung: 'vorangestellt',
    satzart: 'ausrufesatz',
    sprecher: 'Peter',
    redeverb: 'rief',
    begleitsatz: 'Peter rief laut über den Pausenhof',
    rede: 'Komm schnell herüber!',
    ganzerSatz: 'Peter rief laut über den Pausenhof: „Komm schnell herüber!“',
    ohneZeichen: 'Peter rief laut über den Pausenhof Komm schnell herüber',
    erklaerungRegel: 'Vorangestellter Begleitsatz: Doppelpunkt nach dem Begleitsatz, Anführungszeichen unten zu Beginn der Rede, Ausrufezeichen am Ende und Anführungszeichen oben.',
  },
  {
    id: 'wr4-2',
    stellung: 'vorangestellt',
    satzart: 'fragesatz',
    sprecher: 'Die Lehrerin',
    redeverb: 'fragte',
    begleitsatz: 'Die Lehrerin fragte freundlich in die Runde',
    rede: 'Wer hat die schwere Matheaufgabe schon gelöst?',
    ganzerSatz: 'Die Lehrerin fragte freundlich in die Runde: „Wer hat die schwere Matheaufgabe schon gelöst?“',
    ohneZeichen: 'Die Lehrerin fragte freundlich in die Runde Wer hat die schwere Matheaufgabe schon gelöst',
    erklaerungRegel: 'Vorangestellter Begleitsatz: Doppelpunkt vor der Rede, Fragezeichen vor dem schließenden Anführungszeichen oben.',
  },
  {
    id: 'wr4-3',
    stellung: 'vorangestellt',
    satzart: 'aussagesatz',
    sprecher: 'Lena',
    redeverb: 'flüsterte',
    begleitsatz: 'Lena flüsterte geheimnisvoll',
    rede: 'Ich kenne das geheime Versteck im Baumhaus.',
    ganzerSatz: 'Lena flüsterte geheimnisvoll: „Ich kenne das geheime Versteck im Baumhaus.“',
    ohneZeichen: 'Lena flüsterte geheimnisvoll Ich kenne das geheime Versteck im Baumhaus',
    erklaerungRegel: 'Vorangestellter Begleitsatz: Nach dem Begleitsatz steht ein Doppelpunkt. Der Schlusspunkt steht vor dem oberen Anführungszeichen.',
  },
  {
    id: 'wr4-4',
    stellung: 'vorangestellt',
    satzart: 'ausrufesatz',
    sprecher: 'Der Bademeister',
    redeverb: 'warnte',
    begleitsatz: 'Der Bademeister warnte mit lauter Stimme',
    rede: 'Rennt nicht so schnell am Beckenrand!',
    ganzerSatz: 'Der Bademeister warnte mit lauter Stimme: „Rennt nicht so schnell am Beckenrand!“',
    ohneZeichen: 'Der Bademeister warnte mit lauter Stimme Rennt nicht so schnell am Beckenrand',
    erklaerungRegel: 'Vorangestellter Begleitsatz mit Ausrufezeichen innerhalb der Rede vor dem schließenden Anführungszeichen.',
  },
  {
    id: 'wr4-5',
    stellung: 'vorangestellt',
    satzart: 'aussagesatz',
    sprecher: 'Opa',
    redeverb: 'erklärte',
    begleitsatz: 'Opa erklärte den Kindern geduldig',
    rede: 'Früher gab es noch keine Smartphones und Computer.',
    ganzerSatz: 'Opa erklärte den Kindern geduldig: „Früher gab es noch keine Smartphones und Computer.“',
    ohneZeichen: 'Opa erklärte den Kindern geduldig Früher gab es noch keine Smartphones und Computer',
    erklaerungRegel: 'Vorangestellter Begleitsatz mit Doppelpunkt und vollständigem Aussagesatz in Anführungszeichen.',
  },

  // 5x nachgestellter Begleitsatz
  {
    id: 'wr4-6',
    stellung: 'nachgestellt',
    satzart: 'fragesatz',
    sprecher: 'Der Wanderer',
    redeverb: 'fragte',
    begleitsatz: 'fragte der erschöpfte Wanderer',
    rede: 'Wann fährt der nächste Bus zum Bahnhof ab?',
    ganzerSatz: '„Wann fährt der nächste Bus zum Bahnhof ab?“, fragte der erschöpfte Wanderer.',
    ohneZeichen: 'Wann fährt der nächste Bus zum Bahnhof ab fragte der erschöpfte Wanderer',
    erklaerungRegel: 'Nachgestellter Begleitsatz: Das Fragezeichen bleibt in der wörtlichen Rede erhalten, danach folgt das obere Anführungszeichen, ein Komma und der kleingeschriebene Begleitsatz.',
  },
  {
    id: 'wr4-7',
    stellung: 'nachgestellt',
    satzart: 'ausrufesatz',
    sprecher: 'Jonas',
    redeverb: 'jubelte',
    begleitsatz: 'jubelte Jonas überglücklich',
    rede: 'Wir haben den Pokal gewonnen!',
    ganzerSatz: '„Wir haben den Pokal gewonnen!“, jubelte Jonas überglücklich.',
    ohneZeichen: 'Wir haben den Pokal gewonnen jubelte Jonas überglücklich',
    erklaerungRegel: 'Nachgestellter Begleitsatz: Das Ausrufezeichen steht in der Rede vor dem oberen Anführungszeichen, gefolgt von einem Komma.',
  },
  {
    id: 'wr4-8',
    stellung: 'nachgestellt',
    satzart: 'aussagesatz',
    sprecher: 'Marie',
    redeverb: 'beichtete',
    begleitsatz: 'beichtete Marie mit leiser Stimme',
    rede: 'Ich habe leider meinen Hausschlüssel verloren',
    ganzerSatz: '„Ich habe leider meinen Hausschlüssel verloren“, beichtete Marie mit leiser Stimme.',
    ohneZeichen: 'Ich habe leider meinen Hausschlüssel verloren beichtete Marie mit leiser Stimme',
    erklaerungRegel: 'WICHTIG bei nachgestelltem Begleitsatz: Bei Aussagesätzen entfällt der Punkt in der Rede! Stattdessen folgt nach dem oberen Anführungszeichen ein Komma.',
  },
  {
    id: 'wr4-9',
    stellung: 'nachgestellt',
    satzart: 'ausrufesatz',
    sprecher: 'Paul',
    redeverb: 'warnte',
    begleitsatz: 'warnte Paul im letzten Moment',
    rede: 'Pass auf die glatte Eisfläche auf!',
    ganzerSatz: '„Pass auf die glatte Eisfläche auf!“, warnte Paul im letzten Moment.',
    ohneZeichen: 'Pass auf die glatte Eisfläche auf warnte Paul im letzten Moment',
    erklaerungRegel: 'Ausrufezeichen bleibt vor dem oberen Anführungszeichen stehen, danach folgt ein Komma.',
  },
  {
    id: 'wr4-10',
    stellung: 'nachgestellt',
    satzart: 'aussagesatz',
    sprecher: 'Der Klassenlehrer',
    redeverb: 'versprach',
    begleitsatz: 'versprach der Klassenlehrer lächelnd',
    rede: 'Morgen machen wir einen Ausflug in den Kletterwald',
    ganzerSatz: '„Morgen machen wir einen Ausflug in den Kletterwald“, versprach der Klassenlehrer lächelnd.',
    ohneZeichen: 'Morgen machen wir einen Ausflug in den Kletterwald versprach der Klassenlehrer lächelnd',
    erklaerungRegel: 'Kein Schlusspunkt in der wörtlichen Rede, Anführungszeichen oben, Komma, Begleitsatz mit Schlusspunkt.',
  },

  // 5x eingeschobener Begleitsatz
  {
    id: 'wr4-11',
    stellung: 'eingeschoben',
    satzart: 'aussagesatz',
    sprecher: 'Felix',
    redeverb: 'schlug vor',
    begleitsatz: 'schlug Felix begeistert vor',
    rede: 'Heute Nachmittag können wir zusammen eine Baumhütte bauen.',
    ganzerSatz: '„Heute Nachmittag“, schlug Felix begeistert vor, „können wir zusammen eine Baumhütte bauen.“',
    ohneZeichen: 'Heute Nachmittag schlug Felix begeistert vor können wir zusammen eine Baumhütte bauen',
    erklaerungRegel: 'Eingeschobener Begleitsatz: Erster Teil der Rede in Anführungszeichen, Komma, Begleitsatz, Komma, zweiter Teil der Rede in Anführungszeichen (kleingeschrieben, falls der Satz weitergeht).',
  },
  {
    id: 'wr4-12',
    stellung: 'eingeschoben',
    satzart: 'aussagesatz',
    sprecher: 'Mama',
    redeverb: 'überlegte',
    begleitsatz: 'überlegte Mama ruhig',
    rede: 'Wenn es morgen regnet, bleiben wir einfach gemütlich zu Hause.',
    ganzerSatz: '„Wenn es morgen regnet“, überlegte Mama ruhig, „bleiben wir einfach gemütlich zu Hause.“',
    ohneZeichen: 'Wenn es morgen regnet überlegte Mama ruhig bleiben wir einfach gemütlich zu Hause',
    erklaerungRegel: 'Der Begleitsatz wird beidseitig von Kommas eingerahmt: „Teil 1“, sagte ..., „Teil 2.“',
  },
  {
    id: 'wr4-13',
    stellung: 'eingeschoben',
    satzart: 'fragesatz',
    sprecher: 'Sophie',
    redeverb: 'flüsterte',
    begleitsatz: 'flüsterte Sophie erstaunt',
    rede: 'Hast du schon gehört, dass wir eine neue Schülerin bekommen?',
    ganzerSatz: '„Hast du schon gehört“, flüsterte Sophie erstaunt, „dass wir eine neue Schülerin bekommen?“',
    ohneZeichen: 'Hast du schon gehört flüsterte Sophie erstaunt dass wir eine neue Schülerin bekommen',
    erklaerungRegel: 'Eingeschobener Begleitsatz bei einer Frage: Das Fragezeichen steht ganz am Schluss vor dem zweiten oberen Anführungszeichen.',
  },
  {
    id: 'wr4-14',
    stellung: 'eingeschoben',
    satzart: 'ausrufesatz',
    sprecher: 'Der Bergführer',
    redeverb: 'rief',
    begleitsatz: 'rief der Bergführer bestimmt',
    rede: 'Vorsicht an der Kante, denn die Steine sind sehr rutschig!',
    ganzerSatz: '„Vorsicht an der Kante“, rief der Bergführer bestimmt, „denn die Steine sind sehr rutschig!“',
    ohneZeichen: 'Vorsicht an der Kante rief der Bergführer bestimmt denn die Steine sind sehr rutschig',
    erklaerungRegel: 'Der eingeschobene Begleitsatz unterbricht den Satz. Nach Teil 1 steht ein Komma außerhalb des oberen Anführungszeichens, vor Teil 2 ebenfalls ein Komma.',
  },
  {
    id: 'wr4-15',
    stellung: 'eingeschoben',
    satzart: 'aussagesatz',
    sprecher: 'Timmy',
    redeverb: 'bat',
    begleitsatz: 'bat Timmy höflich',
    rede: 'Gib mir bitte die Schere, damit ich den Karton zuschneiden kann.',
    ganzerSatz: '„Gib mir bitte die Schere“, bat Timmy höflich, „damit ich den Karton zuschneiden kann.“',
    ohneZeichen: 'Gib mir bitte die Schere bat Timmy höflich damit ich den Karton zuschneiden kann',
    erklaerungRegel: '„Rede Teil 1“, bat Timmy höflich, „Rede Teil 2.“ Beide Teile der Rede werden mit Redezeichen umschlossen.',
  },
]

// ==========================================
// 3. DAS ODER DASS (ERSATZPROBE)
// ==========================================

export interface DasOderDassEntry {
  id: string
  satzMitLuecke: string
  ganzerSatz: string
  loesung: 'das' | 'dass'
  wortart: 'Artikel' | 'Relativpronomen' | 'Konjunktion'
  ersatzprobe: string
  istErsatzprobeMoeglich: boolean
}

export const DAS_ODER_DASS_LISTE: DasOderDassEntry[] = [
  {
    id: 'dod-1',
    satzMitLuecke: 'Ich habe im Fenster gesehen, _____ das Licht noch brannte.',
    ganzerSatz: 'Ich habe im Fenster gesehen, dass das Licht noch brannte.',
    loesung: 'dass',
    wortart: 'Konjunktion',
    ersatzprobe: 'Keine Ersatzprobe möglich (Bindewort/Konjunktion verbindet Haupt- und Nebensatz).',
    istErsatzprobeMoeglich: false,
  },
  {
    id: 'dod-2',
    satzMitLuecke: '_____ alte Fahrrad, das im Schuppen steht, gehört meinem Opa.',
    ganzerSatz: 'Das alte Fahrrad, das im Schuppen steht, gehört meinem Opa.',
    loesung: 'das',
    wortart: 'Artikel',
    ersatzprobe: 'Ersatzprobe möglich: "Dieses alte Fahrrad..." -> Artikel.',
    istErsatzprobeMoeglich: true,
  },
  {
    id: 'dod-3',
    satzMitLuecke: 'Das Buch, _____ auf dem Tisch liegt, ist fesselnd.',
    ganzerSatz: 'Das Buch, das auf dem Tisch liegt, ist fesselnd.',
    loesung: 'das',
    wortart: 'Relativpronomen',
    ersatzprobe: 'Ersatzprobe möglich: "Das Buch, welches auf dem Tisch liegt..." -> Relativpronomen.',
    istErsatzprobeMoeglich: true,
  },
  {
    id: 'dod-4',
    satzMitLuecke: 'Es ist wichtig, _____ alle Kinder beim Wandertag festes Schuhwerk tragen.',
    ganzerSatz: 'Es ist wichtig, dass alle Kinder beim Wandertag festes Schuhwerk tragen.',
    loesung: 'dass',
    wortart: 'Konjunktion',
    ersatzprobe: 'Keine Ersatzprobe mit dieses/jenes/welches möglich -> Konjunktion "dass".',
    istErsatzprobeMoeglich: false,
  },
  {
    id: 'dod-5',
    satzMitLuecke: 'Der Hund frisst _____ Futter, das ihm die Bäuerin gibt.',
    ganzerSatz: 'Der Hund frisst das Futter, das ihm die Bäuerin gibt.',
    loesung: 'das',
    wortart: 'Artikel',
    ersatzprobe: 'Ersatzprobe möglich: "...frisst jenes/dieses Futter..." -> Artikel "das".',
    istErsatzprobeMoeglich: true,
  },
  {
    id: 'dod-6',
    satzMitLuecke: 'Ich hoffe sehr, _____ das Wetter am Wochenende sonnig und warm bleibt.',
    ganzerSatz: 'Ich hoffe sehr, dass das Wetter am Wochenende sonnig und warm bleibt.',
    loesung: 'dass',
    wortart: 'Konjunktion',
    ersatzprobe: 'Keine Ersatzprobe möglich: "dass" leitet einen Nebensatz ein.',
    istErsatzprobeMoeglich: false,
  },
  {
    id: 'dod-7',
    satzMitLuecke: '_____ Rätsel, das wir gestern gelöst haben, war ziemlich knifflig.',
    ganzerSatz: 'Das Rätsel, das wir gestern gelöst haben, war ziemlich knifflig.',
    loesung: 'das',
    wortart: 'Artikel',
    ersatzprobe: 'Ersatzprobe: "Dieses Rätsel..." -> bestimmter Artikel "Das".',
    istErsatzprobeMoeglich: true,
  },
  {
    id: 'dod-8',
    satzMitLuecke: 'Weißt du schon, _____ Paul am Samstag seinen Geburtstag im Schwimmbad feiert?',
    ganzerSatz: 'Weißt du schon, dass Paul am Samstag seinen Geburtstag im Schwimmbad feiert?',
    loesung: 'dass',
    wortart: 'Konjunktion',
    ersatzprobe: 'Keine Ersatzprobe mit jenes/welches möglich -> Konjunktion "dass".',
    istErsatzprobeMoeglich: false,
  },
  {
    id: 'dod-9',
    satzMitLuecke: 'Das Geschenk, _____ Mia ausgepackt hat, gefällt ihr riesig.',
    ganzerSatz: 'Das Geschenk, das Mia ausgepackt hat, gefällt ihr riesig.',
    loesung: 'das',
    wortart: 'Relativpronomen',
    ersatzprobe: 'Ersatzprobe möglich: "Das Geschenk, welches Mia ausgepackt hat..." -> bezügliches Fürwort.',
    istErsatzprobeMoeglich: true,
  },
  {
    id: 'dod-10',
    satzMitLuecke: 'Sie versprach ihrer Freundin, _____ sie ihr beim Aufräumen helfen wird.',
    ganzerSatz: 'Sie versprach ihrer Freundin, dass sie ihr beim Aufräumen helfen wird.',
    loesung: 'dass',
    wortart: 'Konjunktion',
    ersatzprobe: 'Konjunktion: verbindet Hauptsatz und Nebensatz.',
    istErsatzprobeMoeglich: false,
  },
  {
    id: 'dod-11',
    satzMitLuecke: 'Ich glaube fest daran, _____ wir das Fußballturnier gewinnen werden.',
    ganzerSatz: 'Ich glaube fest daran, dass wir das Fußballturnier gewinnen werden.',
    loesung: 'dass',
    wortart: 'Konjunktion',
    ersatzprobe: 'Keine Ersatzprobe möglich -> Bindewort "dass" mit Doppel-s.',
    istErsatzprobeMoeglich: false,
  },
  {
    id: 'dod-12',
    satzMitLuecke: '_____ kleine Kaninchen hüpft fröhlich über die saftige Wiese.',
    ganzerSatz: 'Das kleine Kaninchen hüpft fröhlich über die saftige Wiese.',
    loesung: 'das',
    wortart: 'Artikel',
    ersatzprobe: 'Ersatzprobe: "Dieses kleine Kaninchen..." -> Artikel "Das".',
    istErsatzprobeMoeglich: true,
  },
  {
    id: 'dod-13',
    satzMitLuecke: 'Der Lehrer freute sich darüber, _____ alle Kinder konzentriert arbeiteten.',
    ganzerSatz: 'Der Lehrer freute sich darüber, dass alle Kinder konzentriert arbeiteten.',
    loesung: 'dass',
    wortart: 'Konjunktion',
    ersatzprobe: 'Keine Ersatzprobe mit dieses/welches möglich -> Konjunktion "dass".',
    istErsatzprobeMoeglich: false,
  },
  {
    id: 'dod-14',
    satzMitLuecke: 'Das Geheimnis, _____ er mir anvertraut hat, verrate ich niemandem.',
    ganzerSatz: 'Das Geheimnis, das er mir anvertraut hat, verrate ich niemandem.',
    loesung: 'das',
    wortart: 'Relativpronomen',
    ersatzprobe: 'Ersatzprobe: "Das Geheimnis, welches er mir anvertraut hat..." -> Relativpronomen "das".',
    istErsatzprobeMoeglich: true,
  },
  {
    id: 'dod-15',
    satzMitLuecke: 'Felix ärgert sich maßlos darüber, _____ er den Bus knapp verpasst hat.',
    ganzerSatz: 'Felix ärgert sich maßlos darüber, dass er den Bus knapp verpasst hat.',
    loesung: 'dass',
    wortart: 'Konjunktion',
    ersatzprobe: 'Konjunktion verbindet die beiden Teilsätze.',
    istErsatzprobeMoeglich: false,
  },
]

// ==========================================
// 4. S-LAUTE (S, SS, ß)
// ==========================================

export type SLautTyp = 's' | 'ss' | 'ß'

export interface SLauteEntry {
  id: string
  wortMitLuecke: string
  loesung: SLautTyp
  ganzesWort: string
  vokallaenge: 'kurz' | 'lang' | 'diphthong' | 'konsonant'
  beispielsatz: string
  satzMitLuecke: string
  begruendung: string
  verlaengerungsprobe?: string
}

export const S_LAUTE_4_LISTE: SLauteEntry[] = [
  {
    id: 'sl4-1',
    wortMitLuecke: 'das Schlo____',
    loesung: 'ss',
    ganzesWort: 'Schloss',
    vokallaenge: 'kurz',
    beispielsatz: 'Das alte Schloss thront hoch oben auf dem Felsen.',
    satzMitLuecke: 'Das alte Schlo____ thront hoch oben auf dem Felsen.',
    begruendung: 'Nach einem kurzen Vokal (o) folgt der Doppelmitlaut "ss".',
    verlaengerungsprobe: 'Schlös-ser',
  },
  {
    id: 'sl4-2',
    wortMitLuecke: 'der Flu____',
    loesung: 'ss',
    ganzesWort: 'Fluss',
    vokallaenge: 'kurz',
    beispielsatz: 'Der breite Fluss fließt ruhig durch das grüne Tal.',
    satzMitLuecke: 'Der breite Flu____ fließt ruhig durch das grüne Tal.',
    begruendung: 'Das "u" wird kurz gesprochen, daher folgt "ss".',
    verlaengerungsprobe: 'Flüs-se',
  },
  {
    id: 'sl4-3',
    wortMitLuecke: 'die Stra____e',
    loesung: 'ß',
    ganzesWort: 'Straße',
    vokallaenge: 'lang',
    beispielsatz: 'Die Kinder überqueren vorsichtig die breite Straße.',
    satzMitLuecke: 'Die Kinder überqueren vorsichtig die breite Stra____e.',
    begruendung: 'Nach einem lang gesprochenen Vokal (a) folgt ein scharfes "ß".',
    verlaengerungsprobe: 'Stra-ßen',
  },
  {
    id: 'sl4-4',
    wortMitLuecke: 'der Gru____',
    loesung: 'ß',
    ganzesWort: 'Gruß',
    vokallaenge: 'lang',
    beispielsatz: 'Mit einem herzlichen Gruß verabschiedete sich der Gast.',
    satzMitLuecke: 'Mit einem herzlichen Gru____ verabschiedete sich der Gast.',
    begruendung: 'Das "u" in Gruß wird lang gesprochen, daher schreibt man "ß".',
    verlaengerungsprobe: 'Grü-ße',
  },
  {
    id: 'sl4-5',
    wortMitLuecke: 'der Flei____',
    loesung: 'ß',
    ganzesWort: 'Fleiß',
    vokallaenge: 'diphthong',
    beispielsatz: 'Mit großem Fleiß übte Emma täglich auf der Geige.',
    satzMitLuecke: 'Mit großem Flei____ übte Emma täglich auf der Geige.',
    begruendung: 'Nach einem Zwielaut / Diphthong (ei) steht das scharfe "ß".',
    verlaengerungsprobe: 'flei-ßig',
  },
  {
    id: 'sl4-6',
    wortMitLuecke: 'drau____en',
    loesung: 'ß',
    ganzesWort: 'draußen',
    vokallaenge: 'diphthong',
    beispielsatz: 'Die Kinder spielen bei Sonnenschein gerne draußen.',
    satzMitLuecke: 'Die Kinder spielen bei Sonnenschein gerne drau____en.',
    begruendung: 'Nach dem Doppellaut "au" folgt immer ein "ß".',
  },
  {
    id: 'sl4-7',
    wortMitLuecke: 'die Na____e',
    loesung: 's',
    ganzesWort: 'Nase',
    vokallaenge: 'lang',
    beispielsatz: 'Der Schneemann hat eine Karotte als Nase im Gesicht.',
    satzMitLuecke: 'Der Schneemann hat eine Karotte als Na____e im Gesicht.',
    begruendung: 'Der s-Laut ist stimmhaft (summt wie eine Biene), daher einfaches "s".',
  },
  {
    id: 'sl4-8',
    wortMitLuecke: 'das Gla____',
    loesung: 's',
    ganzesWort: 'Glas',
    vokallaenge: 'lang',
    beispielsatz: 'Er trank ein kühles Glas Wasser nach dem Sport.',
    satzMitLuecke: 'Er trank ein kühles Gla____ Wasser nach dem Sport.',
    begruendung: 'Verlängerungsprobe: Glä-ser hat ein weiches, stimmhaftes s -> Auslaut "s".',
    verlaengerungsprobe: 'Glä-ser',
  },
  {
    id: 'sl4-9',
    wortMitLuecke: 'der Ku____',
    loesung: 'ss',
    ganzesWort: 'Kuss',
    vokallaenge: 'kurz',
    beispielsatz: 'Zum Abschied gab die Mutter ihrem Sohn einen Kuss.',
    satzMitLuecke: 'Zum Abschied gab die Mutter ihrem Sohn einen Ku____.',
    begruendung: 'Das "u" ist kurz, die Silbe endet mit kurzem Vokal -> "ss".',
    verlaengerungsprobe: 'Küs-se',
  },
  {
    id: 'sl4-10',
    wortMitLuecke: 'der Fu____',
    loesung: 'ß',
    ganzesWort: 'Fuß',
    vokallaenge: 'lang',
    beispielsatz: 'Der Fußballer traf den Ball mit dem linken Fuß.',
    satzMitLuecke: 'Der Fußballer traf den Ball mit dem linken Fu____.',
    begruendung: 'Das "u" wird lang gezogen -> nach langem Vokal steht "ß".',
    verlaengerungsprobe: 'Fü-ße',
  },
  {
    id: 'sl4-11',
    wortMitLuecke: 'das Fa____',
    loesung: 'ss',
    ganzesWort: 'Fass',
    vokallaenge: 'kurz',
    beispielsatz: 'Im kühlen Keller lagert ein großes Fass mit Apfelsaft.',
    satzMitLuecke: 'Im kühlen Keller lagert ein großes Fa____ mit Apfelsaft.',
    begruendung: 'Kurzer Vokal "a" -> doppelter Mitlaut "ss".',
    verlaengerungsprobe: 'Fäs-ser',
  },
  {
    id: 'sl4-12',
    wortMitLuecke: 'zerrei____en',
    loesung: 'ß',
    ganzesWort: 'zerreißen',
    vokallaenge: 'diphthong',
    beispielsatz: 'Pass gut auf, dass du das Blatt Papier nicht tust zerreißen.',
    satzMitLuecke: 'Pass gut auf, dass du das Blatt Papier nicht tust zerrei____en.',
    begruendung: 'Nach dem Zwielaut "ei" steht ein stimmloses "ß".',
  },
  {
    id: 'sl4-13',
    wortMitLuecke: 'verrei____en',
    loesung: 's',
    ganzesWort: 'verreisen',
    vokallaenge: 'diphthong',
    beispielsatz: 'In den Ferien werden wir für zwei Wochen verreisen.',
    satzMitLuecke: 'In den Ferien werden wir für zwei Wochen verrei____en.',
    begruendung: 'Stimmhafter s-Laut (summt wie eine Biene: rei-sen) -> einfaches "s".',
  },
  {
    id: 'sl4-14',
    wortMitLuecke: 'das Wa____er',
    loesung: 'ss',
    ganzesWort: 'Wasser',
    vokallaenge: 'kurz',
    beispielsatz: 'Im Sommer schmeckt kühles Wasser am besten.',
    satzMitLuecke: 'Im Sommer schmeckt kühles Wa____er am besten.',
    begruendung: 'Kurzer Selbstlaut "a" -> Verdopplung zu "ss".',
  },
  {
    id: 'sl4-15',
    wortMitLuecke: 'der Spa____',
    loesung: 'ß',
    ganzesWort: 'Spaß',
    vokallaenge: 'lang',
    beispielsatz: 'Das Schlittenfahren im Winter macht allen riesigen Spaß.',
    satzMitLuecke: 'Das Schlittenfahren im Winter macht allen riesigen Spa____.',
    begruendung: 'Langer Vokal "a" -> scharfes "ß".',
    verlaengerungsprobe: 'Spä-ße',
  },
  {
    id: 'sl4-16',
    wortMitLuecke: 'die Mau____',
    loesung: 's',
    ganzesWort: 'Maus',
    vokallaenge: 'diphthong',
    beispielsatz: 'Die kleine graue Maus huscht flink in ihr Loch.',
    satzMitLuecke: 'Die kleine graue Mau____ huscht flink in ihr Loch.',
    begruendung: 'Verlängerungsprobe: Mäu-se hat ein stimmhaftes s -> einfaches "s".',
    verlaengerungsprobe: 'Mäu-se',
  },
]

// ==========================================
// 5. ALLE 4 ZEITSTUFEN (FUTUR I, PRÄSENS, PRÄTERITUM, PERFEKT)
// ==========================================

export interface FuturZeitstufenEntry {
  id: string
  infinitiv: string
  person: string
  praesens: string
  praeteritum: string
  perfekt: string
  futur1: string
  hilfsverb: 'haben' | 'sein'
  beispielsatzPraesens: string
  beispielsatzPraeteritum: string
  beispielsatzPerfekt: string
  beispielsatzFutur1: string
}

export const FUTUR_ZEITSTUFEN_4_LISTE: FuturZeitstufenEntry[] = [
  {
    id: 'fz4-1',
    infinitiv: 'laufen',
    person: 'er',
    praesens: 'er läuft',
    praeteritum: 'er lief',
    perfekt: 'er ist gelaufen',
    futur1: 'er wird laufen',
    hilfsverb: 'sein',
    beispielsatzPraesens: 'Er läuft heute schnell zur Schule.',
    beispielsatzPraeteritum: 'Er lief gestern schnell zur Schule.',
    beispielsatzPerfekt: 'Er ist heute früh zur Schule gelaufen.',
    beispielsatzFutur1: 'Er wird morgen schnell zur Schule laufen.',
  },
  {
    id: 'fz4-2',
    infinitiv: 'singen',
    person: 'sie',
    praesens: 'sie singt',
    praeteritum: 'sie sang',
    perfekt: 'sie hat gesungen',
    futur1: 'sie wird singen',
    hilfsverb: 'haben',
    beispielsatzPraesens: 'Sie singt im Schulchor ein fröhliches Lied.',
    beispielsatzPraeteritum: 'Sie sang im Schulchor ein fröhliches Lied.',
    beispielsatzPerfekt: 'Sie hat im Schulchor ein fröhliches Lied gesungen.',
    beispielsatzFutur1: 'Sie wird im Schulchor ein fröhliches Lied singen.',
  },
  {
    id: 'fz4-3',
    infinitiv: 'schreiben',
    person: 'wir',
    praesens: 'wir schreiben',
    praeteritum: 'wir schrieben',
    perfekt: 'wir haben geschrieben',
    futur1: 'wir werden schreiben',
    hilfsverb: 'haben',
    beispielsatzPraesens: 'Wir schreiben einen spannenden Aufsatz.',
    beispielsatzPraeteritum: 'Wir schrieben einen spannenden Aufsatz.',
    beispielsatzPerfekt: 'Wir haben einen spannenden Aufsatz geschrieben.',
    beispielsatzFutur1: 'Wir werden einen spannenden Aufsatz schreiben.',
  },
  {
    id: 'fz4-4',
    infinitiv: 'lesen',
    person: 'du',
    praesens: 'du liest',
    praeteritum: 'du last',
    perfekt: 'du hast gelesen',
    futur1: 'du wirst lesen',
    hilfsverb: 'haben',
    beispielsatzPraesens: 'Du liest ein dickes Buch über Dinosaurier.',
    beispielsatzPraeteritum: 'Du last ein dickes Buch über Dinosaurier.',
    beispielsatzPerfekt: 'Du hast ein dickes Buch über Dinosaurier gelesen.',
    beispielsatzFutur1: 'Du wirst ein dickes Buch über Dinosaurier lesen.',
  },
  {
    id: 'fz4-5',
    infinitiv: 'bauen',
    person: 'ich',
    praesens: 'ich baue',
    praeteritum: 'ich baute',
    perfekt: 'ich habe gebaut',
    futur1: 'ich werde bauen',
    hilfsverb: 'haben',
    beispielsatzPraesens: 'Ich baue ein stabiles Vogelhaus aus Holz.',
    beispielsatzPraeteritum: 'Ich baute ein stabiles Vogelhaus aus Holz.',
    beispielsatzPerfekt: 'Ich habe ein stabiles Vogelhaus aus Holz gebaut.',
    beispielsatzFutur1: 'Ich werde ein stabiles Vogelhaus aus Holz bauen.',
  },
  {
    id: 'fz4-6',
    infinitiv: 'schwimmen',
    person: 'wir',
    praesens: 'wir schwimmen',
    praeteritum: 'wir schwammen',
    perfekt: 'wir sind geschwommen',
    futur1: 'wir werden schwimmen',
    hilfsverb: 'sein',
    beispielsatzPraesens: 'Wir schwimmen durch den klaren Badesee.',
    beispielsatzPraeteritum: 'Wir schwammen durch den klaren Badesee.',
    beispielsatzPerfekt: 'Wir sind durch den klaren Badesee geschwommen.',
    beispielsatzFutur1: 'Wir werden durch den klaren Badesee schwimmen.',
  },
  {
    id: 'fz4-7',
    infinitiv: 'fliegen',
    person: 'die Vögel',
    praesens: 'sie fliegen',
    praeteritum: 'sie flogen',
    perfekt: 'sie sind geflogen',
    futur1: 'sie werden fliegen',
    hilfsverb: 'sein',
    beispielsatzPraesens: 'Die Schwalben fliegen hoch am blauen Himmel.',
    beispielsatzPraeteritum: 'Die Schwalben flogen hoch am blauen Himmel.',
    beispielsatzPerfekt: 'Die Schwalben sind in den warmen Süden geflogen.',
    beispielsatzFutur1: 'Die Schwalben werden im Herbst nach Süden fliegen.',
  },
  {
    id: 'fz4-8',
    infinitiv: 'helfen',
    person: 'er',
    praesens: 'er hilft',
    praeteritum: 'er half',
    perfekt: 'er hat geholfen',
    futur1: 'er wird helfen',
    hilfsverb: 'haben',
    beispielsatzPraesens: 'Er hilft seinem besten Freund bei den Aufgaben.',
    beispielsatzPraeteritum: 'Er half seinem besten Freund bei den Aufgaben.',
    beispielsatzPerfekt: 'Er hat seinem besten Freund bei den Aufgaben geholfen.',
    beispielsatzFutur1: 'Er wird seinem besten Freund gerne helfen.',
  },
  {
    id: 'fz4-9',
    infinitiv: 'reisen',
    person: 'ihr',
    praesens: 'ihr reist',
    praeteritum: 'ihr reistet',
    perfekt: 'ihr seid gereist',
    futur1: 'ihr werdet reisen',
    hilfsverb: 'sein',
    beispielsatzPraesens: 'Ihr reist mit dem Zug in die bayerischen Berge.',
    beispielsatzPraeteritum: 'Ihr reistet mit dem Zug in die bayerischen Berge.',
    beispielsatzPerfekt: 'Ihr seid mit dem Zug in die bayerischen Berge gereist.',
    beispielsatzFutur1: 'Ihr werdet mit dem Zug in die Berge reisen.',
  },
  {
    id: 'fz4-10',
    infinitiv: 'gewinnen',
    person: 'sie',
    praesens: 'sie gewinnt',
    praeteritum: 'sie gewann',
    perfekt: 'sie hat gewonnen',
    futur1: 'sie wird gewinnen',
    hilfsverb: 'haben',
    beispielsatzPraesens: 'Sie gewinnt das spannende Schachturnier.',
    beispielsatzPraeteritum: 'Sie gewann das spannende Schachturnier.',
    beispielsatzPerfekt: 'Sie hat das spannende Schachturnier gewonnen.',
    beispielsatzFutur1: 'Sie wird das spannende Schachturnier gewinnen.',
  },
  {
    id: 'fz4-11',
    infinitiv: 'klettern',
    person: 'die Kinder',
    praesens: 'sie klettern',
    praeteritum: 'sie kletterten',
    perfekt: 'sie sind geklettert',
    futur1: 'sie werden klettern',
    hilfsverb: 'sein',
    beispielsatzPraesens: 'Die Kinder klettern mutig auf den hohen Kletterturm.',
    beispielsatzPraeteritum: 'Die Kinder kletterten mutig auf den hohen Kletterturm.',
    beispielsatzPerfekt: 'Die Kinder sind auf den hohen Kletterturm geklettert.',
    beispielsatzFutur1: 'Die Kinder werden auf den Kletterturm klettern.',
  },
  {
    id: 'fz4-12',
    infinitiv: 'malen',
    person: 'Lukas',
    praesens: 'er malt',
    praeteritum: 'er malte',
    perfekt: 'er hat gemalt',
    futur1: 'er wird malen',
    hilfsverb: 'haben',
    beispielsatzPraesens: 'Er malt ein farbenfrohes Bild von einer Burg.',
    beispielsatzPraeteritum: 'Er malte ein farbenfrohes Bild von einer Burg.',
    beispielsatzPerfekt: 'Er hat ein farbenfrohes Bild von einer Burg gemalt.',
    beispielsatzFutur1: 'Er wird morgen ein neues Bild malen.',
  },
]

// ==========================================
// 6. ADJEKTIVE STEIGERN (POSITIV, KOMPARATIV, SUPERLATIV)
// ==========================================

export interface AdjektiveSteigernEntry {
  id: string
  positiv: string
  komparativ: string
  superlativ: string
  typ: 'regelmaessig' | 'unregelmaessig' | 'umlaut' | 'el_er_ausfall'
  beispielsatz: string
}

export const ADJEKTIVE_STEIGERN_4_LISTE: AdjektiveSteigernEntry[] = [
  {
    id: 'as4-1',
    positiv: 'schnell',
    komparativ: 'schneller',
    superlativ: 'am schnellsten',
    typ: 'regelmaessig',
    beispielsatz: 'Ein Gepard läuft am schnellsten von allen Landsäugetieren.',
  },
  {
    id: 'as4-2',
    positiv: 'gut',
    komparativ: 'besser',
    superlativ: 'am besten',
    typ: 'unregelmaessig',
    beispielsatz: 'Dieses Buch gefällt mir noch besser als das letzte.',
  },
  {
    id: 'as4-3',
    positiv: 'hoch',
    komparativ: 'höher',
    superlativ: 'am höchsten',
    typ: 'unregelmaessig',
    beispielsatz: 'Die Zugspitze ist der höchste Berg Deutschlands.',
  },
  {
    id: 'as4-4',
    positiv: 'nah',
    komparativ: 'näher',
    superlativ: 'am nächsten',
    typ: 'unregelmaessig',
    beispielsatz: 'Der Supermarkt liegt näher als die Bäckerei.',
  },
  {
    id: 'as4-5',
    positiv: 'viel',
    komparativ: 'mehr',
    superlativ: 'am meisten',
    typ: 'unregelmaessig',
    beispielsatz: 'Leon hat die meisten Tore in der Saison geschossen.',
  },
  {
    id: 'as4-6',
    positiv: 'groß',
    komparativ: 'größer',
    superlativ: 'am größten',
    typ: 'umlaut',
    beispielsatz: 'Der Blauwal ist das größte Tier der Erde.',
  },
  {
    id: 'as4-7',
    positiv: 'kalt',
    komparativ: 'kälter',
    superlativ: 'am kältesten',
    typ: 'umlaut',
    beispielsatz: 'Im Januar ist es meistens am kältesten.',
  },
  {
    id: 'as4-8',
    positiv: 'dunkel',
    komparativ: 'dunkler',
    superlativ: 'am dunkelsten',
    typ: 'el_er_ausfall',
    beispielsatz: 'Im Keller ist es noch dunkler als auf dem Dachboden.',
  },
  {
    id: 'as4-9',
    positiv: 'sauer',
    komparativ: 'saurer',
    superlativ: 'am sauersten',
    typ: 'el_er_ausfall',
    beispielsatz: 'Die Zitrone schmeckt saurer als der Apfel.',
  },
  {
    id: 'as4-10',
    positiv: 'fleißig',
    komparativ: 'fleißiger',
    superlativ: 'am fleißigsten',
    typ: 'regelmaessig',
    beispielsatz: 'Die Bienen arbeiten im Sommer am fleißigsten.',
  },
  {
    id: 'as4-11',
    positiv: 'alt',
    komparativ: 'älter',
    superlativ: 'am ältesten',
    typ: 'umlaut',
    beispielsatz: 'Die uralte Eiche ist der älteste Baum im Schlosspark.',
  },
  {
    id: 'as4-12',
    positiv: 'klug',
    komparativ: 'klüger',
    superlativ: 'am klügsten',
    typ: 'umlaut',
    beispielsatz: 'Der Fuchs gilt in vielen Fabeln als das klügste Tier.',
  },
  {
    id: 'as4-13',
    positiv: 'stark',
    komparativ: 'stärker',
    superlativ: 'am stärksten',
    typ: 'umlaut',
    beispielsatz: 'Der Elefant ist stärker als ein Pferd.',
  },
  {
    id: 'as4-14',
    positiv: 'gern',
    komparativ: 'lieber',
    superlativ: 'am liebsten',
    typ: 'unregelmaessig',
    beispielsatz: 'Am liebsten esse ich frische Nudeln mit Tomatensauce.',
  },
  {
    id: 'as4-15',
    positiv: 'teuer',
    komparativ: 'teurer',
    superlativ: 'am teuersten',
    typ: 'el_er_ausfall',
    beispielsatz: 'Das neue Mountainbike war teurer als das alte.',
  },
]

// ==========================================
// 7. PRONOMEN & PRÄPOSITIONEN
// ==========================================

export interface PronomenPraepositionenEntry {
  id: string
  satzMitLuecke: string
  ganzerSatz: string
  loesung: string
  optionen: string[]
  kategorie: 'personalpronomen' | 'possessivpronomen' | 'praeposition_dativ' | 'praeposition_akkusativ'
  fall: 'Nominativ' | 'Dativ' | 'Akkusativ'
  erklaerung: string
}

export const PRONOMEN_PRAEPOSITIONEN_4_LISTE: PronomenPraepositionenEntry[] = [
  {
    id: 'pp4-1',
    satzMitLuecke: 'Lisa besucht ihre Oma. Sie bringt _____ einen frischen Blumenstrauß mit.',
    ganzerSatz: 'Lisa besucht ihre Oma. Sie bringt ihr einen frischen Blumenstrauß mit.',
    loesung: 'ihr',
    optionen: ['ihr', 'sie', 'ihm'],
    kategorie: 'personalpronomen',
    fall: 'Dativ',
    erklaerung: 'Personalpronomen für die Oma im 3. Fall (Wem bringt sie den Strauß? -> ihr).',
  },
  {
    id: 'pp4-2',
    satzMitLuecke: 'Paul hat sein Geodreieck vergessen. Kannst du _____ deines leihen?',
    ganzerSatz: 'Paul hat sein Geodreieck vergessen. Kannst du ihm deines leihen?',
    loesung: 'ihm',
    optionen: ['ihm', 'ihn', 'er'],
    kategorie: 'personalpronomen',
    fall: 'Dativ',
    erklaerung: 'Personalpronomen für Paul im Dativ (Wem leihen? -> ihm).',
  },
  {
    id: 'pp4-3',
    satzMitLuecke: 'Wir spazieren am sonnigen Nachmittag _____ den dichten Stadtpark.',
    ganzerSatz: 'Wir spazieren am sonnigen Nachmittag durch den dichten Stadtpark.',
    loesung: 'durch',
    optionen: ['durch', 'mit', 'aus'],
    kategorie: 'praeposition_akkusativ',
    fall: 'Akkusativ',
    erklaerung: 'Die Präposition "durch" fordert immer den 4. Fall (Akkusativ: durch den Park).',
  },
  {
    id: 'pp4-4',
    satzMitLuecke: 'Nach dem Training trinken die Sportler Wasser _____ ihren Flaschen.',
    ganzerSatz: 'Nach dem Training trinken die Sportler Wasser aus ihren Flaschen.',
    loesung: 'aus',
    optionen: ['aus', 'für', 'gegen'],
    kategorie: 'praeposition_dativ',
    fall: 'Dativ',
    erklaerung: 'Die Präposition "aus" fordert immer den 3. Fall (Dativ: aus den Flaschen).',
  },
  {
    id: 'pp4-5',
    satzMitLuecke: 'Lukas sucht überall nach _____ gelben Federmäppchen.',
    ganzerSatz: 'Lukas sucht überall nach seinem gelben Federmäppchen.',
    loesung: 'seinem',
    optionen: ['seinem', 'ihrem', 'unserem'],
    kategorie: 'possessivpronomen',
    fall: 'Dativ',
    erklaerung: 'Possessivpronomen (Besitzanzeigendes Fürwort) für Lukas nach der Präposition "nach" (Dativ).',
  },
  {
    id: 'pp4-6',
    satzMitLuecke: 'Die Trainerin gratulierte _____ nach dem Turniersieg von ganzem Herzen.',
    ganzerSatz: 'Die Trainerin gratulierte uns nach dem Turniersieg von ganzem Herzen.',
    loesung: 'uns',
    optionen: ['uns', 'wir', 'unser'],
    kategorie: 'personalpronomen',
    fall: 'Dativ',
    erklaerung: 'Personalpronomen der 1. Person Plural im Dativ (Wem gratulierte sie? -> uns).',
  },
  {
    id: 'pp4-7',
    satzMitLuecke: 'Ohne _____ warmen Wintermantel friert der Junge bei Minusgraden.',
    ganzerSatz: 'Ohne seinen warmen Wintermantel friert der Junge bei Minusgraden.',
    loesung: 'seinen',
    optionen: ['seinen', 'seinem', 'sein'],
    kategorie: 'praeposition_akkusativ',
    fall: 'Akkusativ',
    erklaerung: 'Die Präposition "ohne" verlangt zwingend den Akkusativ (ohne wen oder was? -> seinen Mantel).',
  },
  {
    id: 'pp4-8',
    satzMitLuecke: 'Der Hund läuft schwanzwedelnd _____ seinem Herrchen über das Feld.',
    ganzerSatz: 'Der Hund läuft schwanzwedelnd mit seinem Herrchen über das Feld.',
    loesung: 'mit',
    optionen: ['mit', 'für', 'ohne'],
    kategorie: 'praeposition_dativ',
    fall: 'Dativ',
    erklaerung: 'Die Präposition "mit" verlangt den 3. Fall (mit wem? -> mit seinem Herrchen).',
  },
  {
    id: 'pp4-9',
    satzMitLuecke: 'Am Samstag fahren wir alle gemeinsam _____ unseren Großeltern aufs Land.',
    ganzerSatz: 'Am Samstag fahren wir alle gemeinsam zu unseren Großeltern aufs Land.',
    loesung: 'zu',
    optionen: ['zu', 'nach', 'für'],
    kategorie: 'praeposition_dativ',
    fall: 'Dativ',
    erklaerung: 'Die Präposition "zu" steht mit dem 3. Fall (Dativ: zu unseren Großeltern).',
  },
  {
    id: 'pp4-10',
    satzMitLuecke: 'Dieses wunderschöne Geschenk ist extra _____ meine beste Freundin gedacht.',
    ganzerSatz: 'Dieses wunderschöne Geschenk ist extra für meine beste Freundin gedacht.',
    loesung: 'für',
    optionen: ['für', 'mit', 'von'],
    kategorie: 'praeposition_akkusativ',
    fall: 'Akkusativ',
    erklaerung: 'Die Präposition "für" verlangt stets den 4. Fall (für wen? -> meine Freundin).',
  },
  {
    id: 'pp4-11',
    satzMitLuecke: 'Die Katze schleicht neugierig _____ das alte Holzhaus herum.',
    ganzerSatz: 'Die Katze schleicht neugierig um das alte Holzhaus herum.',
    loesung: 'um',
    optionen: ['um', 'bei', 'aus'],
    kategorie: 'praeposition_akkusativ',
    fall: 'Akkusativ',
    erklaerung: 'Die Präposition "um" verlangt immer den 4. Fall (um wen oder was? -> um das Haus).',
  },
  {
    id: 'pp4-12',
    satzMitLuecke: 'Anna und Mia zeigen ihren Eltern stolz _____ kunstvoll gebastelten Laternen.',
    ganzerSatz: 'Anna und Mia zeigen ihren Eltern stolz ihre kunstvoll gebastelten Laternen.',
    loesung: 'ihre',
    optionen: ['ihre', 'seine', 'unsere'],
    kategorie: 'possessivpronomen',
    fall: 'Akkusativ',
    erklaerung: 'Possessivpronomen der 3. Person Plural (ihre Laternen).',
  },
  {
    id: 'pp4-13',
    satzMitLuecke: 'Herr Müller half _____ freundlich beim Tragen der schweren Einkaufstaschen.',
    ganzerSatz: 'Herr Müller half ihnen freundlich beim Tragen der schweren Einkaufstaschen.',
    loesung: 'ihnen',
    optionen: ['ihnen', 'sie', 'ihr'],
    kategorie: 'personalpronomen',
    fall: 'Dativ',
    erklaerung: 'Personalpronomen im 3. Fall Plural (Wem half er? -> ihnen).',
  },
  {
    id: 'pp4-14',
    satzMitLuecke: 'Gegen _____ starken Gegenwind muss man kräftig in die Pedale treten.',
    ganzerSatz: 'Gegen den starken Gegenwind muss man kräftig in die Pedale treten.',
    loesung: 'den',
    optionen: ['den', 'dem', 'des'],
    kategorie: 'praeposition_akkusativ',
    fall: 'Akkusativ',
    erklaerung: 'Die Präposition "gegen" verlangt den Akkusativ (gegen wen oder was? -> den Wind).',
  },
  {
    id: 'pp4-15',
    satzMitLuecke: 'Seit _____ Beginn der vierten Klasse lernen wir fleißig für den Übertritt.',
    ganzerSatz: 'Seit dem Beginn der vierten Klasse lernen wir fleißig für den Übertritt.',
    loesung: 'dem',
    optionen: ['dem', 'den', 'des'],
    kategorie: 'praeposition_dativ',
    fall: 'Dativ',
    erklaerung: 'Die Präposition "seit" verlangt den 3. Fall (seit wann? -> seit dem Beginn).',
  },
]

// ==========================================
// 8. SACHTEXTE MIT VERSTÄNDNISFRAGEN (KLASSE 4)
// ==========================================

export interface Lesetext4Frage {
  id: string
  frage: string
  optionen: string[]
  richtigeOptionIndex: number
  loesung: string
  zeilenHinweis?: string
}

export interface Lesetext4Entry {
  id: string
  titel: string
  thema: string
  text: string
  saetze: string[]
  fragen: Lesetext4Frage[]
}

export const LESETEXTE_LISTE_KLASSE_4: Lesetext4Entry[] = [
  {
    id: 'lt4-1',
    titel: 'Die Honigbiene im Bienenstock',
    thema: 'Natur und Tierwelt',
    text: 'In einem einzigen Bienenstock leben während des Sommers bis zu fünfzigtausend Bienen in einem perfekt organisierten Volk zusammen. Jede Biene erfüllt von Geburt an eine ganz bestimmte Aufgabe. Die einzige Bienenkönigin legt täglich über tausend Eier, um den Fortbestand des gesamten Volkes zu sichern. Junge Arbeitsbienen putzen zuerst die sechseckigen Waben und füttern die geschlüpften Larven mit nahrhaftem Gelee. Später bauen sie mit eigens erzeugtem Wachs neue Zellen und bewachen als mutige Wächterinnen das Flugloch. Erst in der zweiten Lebenshälfte fliegen die Arbeiterinnen als Sammelbienen aus, um Nektar und Blütenstaub einzutragen. Bei der Rückkehr teilen sie den anderen Bienen durch den kunstvollen Schwänzeltanz die exakte Richtung und Entfernung der Futterquelle mit. Durch ihre unermüdliche Bestäubungsleistung sichern die Honigbienen das Überleben zahlloser Pflanzen und sichern damit unsere Ernten.',
    saetze: [
      'In einem einzigen Bienenstock leben während des Sommers bis zu fünfzigtausend Bienen in einem perfekt organisierten Volk zusammen.',
      'Jede Biene erfüllt von Geburt an eine ganz bestimmte Aufgabe.',
      'Die einzige Bienenkönigin legt täglich über tausend Eier, um den Fortbestand des gesamten Volkes zu sichern.',
      'Junge Arbeitsbienen putzen zuerst die sechseckigen Waben und füttern die geschlüpften Larven mit nahrhaftem Gelee.',
      'Später bauen sie mit eigens erzeugtem Wachs neue Zellen und bewachen als mutige Wächterinnen das Flugloch.',
      'Erst in der zweiten Lebenshälfte fliegen die Arbeiterinnen als Sammelbienen aus, um Nektar und Blütenstaub einzutragen.',
      'Bei der Rückkehr teilen sie den anderen Bienen durch den kunstvollen Schwänzeltanz die exakte Richtung und Entfernung der Futterquelle mit.',
      'Durch ihre unermüdliche Bestäubungsleistung sichern die Honigbienen das Überleben zahlloser Pflanzen und sichern damit unsere Ernten.',
    ],
    fragen: [
      {
        id: 'lt4-1-f1',
        frage: 'Welche zentrale Aufgabe hat die Bienenkönigin im Bienenstock?',
        optionen: [
          'Sie baut neue Waben aus Wachs und reinigt den Stock.',
          'Sie legt täglich über tausend Eier für den Fortbestand des Volkes.',
          'Sie bewacht das Flugloch vor feindlichen Wespen.',
          'Sie fliegt aus und sammelt Nektar auf den bunten Blumenwiesen.',
        ],
        richtigeOptionIndex: 1,
        loesung: 'Die Bienenkönigin legt täglich über tausend Eier, um den Fortbestand des gesamten Bienenvolkes zu sichern.',
        zeilenHinweis: 'Satz 3',
      },
      {
        id: 'lt4-1-f2',
        frage: 'Wie verständigen sich die Sammelbienen über den Standort einer Futterquelle?',
        optionen: [
          'Sie stoßen laute Summtöne in unterschiedlichen Tonhöhen aus.',
          'Sie fliegen gemeinsam im Schwarm im Kreis um den Bienenstock.',
          'Sie führen den kunstvollen Schwänzeltanz auf.',
          'Sie hinterlassen eine leuchtende Duftspur auf den Blättern.',
        ],
        richtigeOptionIndex: 2,
        loesung: 'Die Bienen teilen die genaue Richtung und Entfernung der Futterquelle durch den sogenannten Schwänzeltanz mit.',
        zeilenHinweis: 'Satz 7',
      },
      {
        id: 'lt4-1-f3',
        frage: 'Warum sind Bienen für die Natur und die Menschen so unersetzlich wertvoll?',
        optionen: [
          'Weil sie ausschließlich Honig für den Winter produzieren.',
          'Weil sie viele Schädlinge und Raupen im Garten fressen.',
          'Weil sie durch ihre Bestäubungsleistung das Überleben zahlloser Pflanzen sichern.',
          'Weil ihre Waben als biologisches Dämmmaterial genutzt werden können.',
        ],
        richtigeOptionIndex: 2,
        loesung: 'Durch die Bestäubung der Blüten sichern Bienen das Überleben vieler Pflanzenarten und garantieren reichhaltige Ernten von Obst und Gemüse.',
        zeilenHinweis: 'Satz 8',
      },
    ],
  },
  {
    id: 'lt4-2',
    titel: 'Der Wasserkreislauf der Erde',
    thema: 'Geografie und Sachunterricht',
    text: 'Auf unserem blauen Planeten geht kein einziger Tropfen Wasser jemals verloren, da das Wasser sich in einem ewigen Kreislauf bewegt. Die Wärme der Sonnenstrahlen erwärmt die Meere, Seen und Flüsse, wodurch flüssiges Wasser verdunstet und als unsichtbarer Wasserdampf in den Himmel aufsteigt. Auch Pflanzen geben über winzige Spaltöffnungen in ihren Blättern ständig Feuchtigkeit an die Luft ab. In den kälteren Höhenschichten der Atmosphäre kühlt der Wasserdampf ab und kondensiert zu mikroskopisch kleinen Wassertröpfchen, die am Himmel dichte Wolken bilden. Werden diese Tröpfchen in den Wolken zu schwer, fallen sie durch die Schwerkraft als Niederschlag in Form von Regen, Schnee oder Graupel zur Erde zurück. Ein Teil des Wassers versickert tief im Erdreich, wird durch Sand- und Gesteinsschichten gefiltert und sammelt sich schließlich als sauberes Grundwasser. Über ergiebige Quellen, Bäche und große Flüsse fließt das Wasser unaufhörlich zurück in die Ozeane, wo der Kreislauf von Neuem beginnt.',
    saetze: [
      'Auf unserem blauen Planeten geht kein einziger Tropfen Wasser jemals verloren, da das Wasser sich in einem ewigen Kreislauf bewegt.',
      'Die Wärme der Sonnenstrahlen erwärmt die Meere, Seen und Flüsse, wodurch flüssiges Wasser verdunstet und als unsichtbarer Wasserdampf in den Himmel aufsteigt.',
      'Auch Pflanzen geben über winzige Spaltöffnungen in ihren Blättern ständig Feuchtigkeit an die Luft ab.',
      'In den kälteren Höhenschichten der Atmosphäre kühlt der Wasserdampf ab und kondensiert zu mikroskopisch kleinen Wassertröpfchen, die am Himmel dichte Wolken bilden.',
      'Werden diese Tröpfchen in den Wolken zu schwer, fallen sie durch die Schwerkraft als Niederschlag in Form von Regen, Schnee oder Graupel zur Erde zurück.',
      'Ein Teil des Wassers versickert tief im Erdreich, wird durch Sand- und Gesteinsschichten gefiltert und sammelt sich schließlich als sauberes Grundwasser.',
      'Über ergiebige Quellen, Bäche und große Flüsse fließt das Wasser unaufhörlich zurück in die Ozeane, wo der Kreislauf von Neuem beginnt.',
    ],
    fragen: [
      {
        id: 'lt4-2-f1',
        frage: 'Was bringt das flüssige Wasser der Meere und Seen zum Verdunsten?',
        optionen: [
          'Die starke Schwerkraft des Mondes bei Ebbe.',
          'Die Wärme der Sonnenstrahlen.',
          'Der stürmische Wind in den Gebirgen.',
          'Die Kälte in den oberen Luftschichten.',
        ],
        richtigeOptionIndex: 1,
        loesung: 'Die Wärme der Sonneneinstrahlung erwärmt das Wasser und lässt es verdunsten.',
        zeilenHinweis: 'Satz 2',
      },
      {
        id: 'lt4-2-f2',
        frage: 'Was geschieht mit dem Wasserdampf, wenn er in große Höhen aufsteigt?',
        optionen: [
          'Er löst sich im Vakuum des Weltalls für immer auf.',
          'Er kühlt ab, kondensiert zu Tröpfchen und bildet Wolken.',
          'Er verwandelt sich sofort in giftige Gase.',
          'Er wird von den Vögeln eingeatmet.',
        ],
        richtigeOptionIndex: 1,
        loesung: 'In der kalten Atmosphäre kühlt der Wasserdampf ab, kondensiert zu winzigen Wassertröpfchen und bildet dichte Wolken.',
        zeilenHinweis: 'Satz 4',
      },
      {
        id: 'lt4-2-f3',
        frage: 'Wie entsteht das saubere Grundwasser tief in der Erde?',
        optionen: [
          'Es wird in riesigen unterirdischen Fabriken von Maschinen gereinigt.',
          'Es wird direkt aus den Meeren unterirdisch gepumpt.',
          'Regenwasser versickert und wird durch Sand- und Gesteinsschichten natürlich gefiltert.',
          'Es entsteht durch das Schmelzen von glühender Lava im Erdinneren.',
        ],
        richtigeOptionIndex: 2,
        loesung: 'Das im Boden versickernde Regenwasser wird auf seinem Weg durch Gesteins- und Sandschichten gereinigt und sammelt sich als Grundwasser.',
        zeilenHinweis: 'Satz 6',
      },
    ],
  },
  {
    id: 'lt4-3',
    titel: 'Die Römer und ihre Straßen',
    thema: 'Geschichte und Kultur',
    text: 'Vor über zweitausend Jahren errichteten die Römer ein gigantisches Straßennetz von mehr als achtzigtausend Kilometern Länge, das sich über ganz Europa bis nach Bayern erstreckte. Diese meisterhaft gebauten Verkehrswege dienten in erster Linie dazu, dass römische Legionen und Botenreiter schnell in entlegene Provinzen marschieren konnten. Die römischen Ingenieure bauten ihre Straßen fast schnurgerade durch die Landschaft, selbst über steile Gebirgspässe und durch morastige Sümpfe. Ein typischer Straßenkörper bestand aus mehreren sorgfältig geschichteten Lagen aus groben Steinen, Schotter, Sand und einem widerstandsfähigen Pflasterbelag. Damit das Regenwasser zügig abfließen konnte und der Unterbau nicht aufweichte, war die Fahrbahn in der Mitte leicht gewölbt und an den Seiten mit tiefen Abzugsgräben versehen. Entlang der Hauptstraßen stellten die Römer sogenannte Meilensteine auf, auf denen die genaue Entfernung zur nächsten Garnison oder nach Rom eingemeißelt war. Viele moderne Straßen und Autobahnen in Deutschland und Europa folgen noch heute exakt den geraden Trassen, die einst die Römer anlegten.',
    saetze: [
      'Vor über zweitausend Jahren errichteten die Römer ein gigantisches Straßennetz von mehr als achtzigtausend Kilometern Länge, das sich über ganz Europa bis nach Bayern erstreckte.',
      'Diese meisterhaft gebauten Verkehrswege dienten in erster Linie dazu, dass römische Legionen und Botenreiter schnell in entlegene Provinzen marschieren konnten.',
      'Die römischen Ingenieure bauten ihre Straßen fast schnurgerade durch die Landschaft, selbst über steile Gebirgspässe und durch morastige Sümpfe.',
      'Ein typischer Straßenkörper bestand aus mehreren sorgfältig geschichteten Lagen aus groben Steinen, Schotter, Sand und einem widerstandsfähigen Pflasterbelag.',
      'Damit das Regenwasser zügig abfließen konnte und der Unterbau nicht aufweichte, war die Fahrbahn in der Mitte leicht gewölbt und an den Seiten mit tiefen Abzugsgräben versehen.',
      'Entlang der Hauptstraßen stellten die Römer sogenannte Meilensteine auf, auf denen die genaue Entfernung zur nächsten Garnison oder nach Rom eingemeißelt war.',
      'Viele moderne Straßen und Autobahnen in Deutschland und Europa folgen noch heute exakt den geraden Trassen, die einst die Römer anlegten.',
    ],
    fragen: [
      {
        id: 'lt4-3-f1',
        frage: 'Was war der Hauptzweck des riesigen römischen Straßennetzes?',
        optionen: [
          'Es diente ausschließlich dem Transport von Tieren für den Zirkus.',
          'Legionen und Botenreiter sollten schnell in entlegene Reichsteile gelangen.',
          'Es sollte als Begrenzungsmauer gegen feindliche Stämme dienen.',
          'Es wurde gebaut, damit Touristen bequemer Urlaub machen konnten.',
        ],
        richtigeOptionIndex: 1,
        loesung: 'Die Straßen ermöglichten den raschen Marsch römischer Soldaten und die schnelle Nachrichtenübermittlung durch Boten.',
        zeilenHinweis: 'Satz 2',
      },
      {
        id: 'lt4-3-f2',
        frage: 'Welche bauliche Besonderheit schützte die Straßen vor Überschwemmung und Schäden durch Regenwasser?',
        optionen: [
          'Die Straßen wurden komplett mit Holzdächern überdacht.',
          'Die Fahrbahn war in der Mitte leicht gewölbt und besaß seitliche Abzugsgräben.',
          'Man baute die Straßen nur in Gebieten, in denen es niemals regnete.',
          'Die Steine wurden mit dickem Teer und Wachs versiegelt.',
        ],
        richtigeOptionIndex: 1,
        loesung: 'Durch die gewölbte Mitte floss das Wasser nach außen in tiefe Gräben ab, sodass die Straße nicht aufweichte.',
        zeilenHinweis: 'Satz 5',
      },
      {
        id: 'lt4-3-f3',
        frage: 'Welche Information trugen die römischen Meilensteine am Straßenrand?',
        optionen: [
          'Die Namen der Soldaten, die beim Bau der Straße halfen.',
          'Die genaue Entfernung zur nächsten Station oder zur Hauptstadt Rom.',
          'Den aktuellen Goldpreis für Händler und Kaufleute.',
          'Die Wettervorhersage für die kommende Woche.',
        ],
        richtigeOptionIndex: 1,
        loesung: 'Auf den Meilensteinen war die exakte Entfernung zur nächsten Garnison oder direkt nach Rom eingemeißelt.',
        zeilenHinweis: 'Satz 6',
      },
    ],
  },
  {
    id: 'lt4-4',
    titel: 'Tiere im tiefen Winter',
    thema: 'Biologie und Natur',
    text: 'Wenn der Winter mit klirrender Kälte und dichtem Schneefall Einzug hält, haben heimische Wildtiere erstaunliche Überlebensstrategien entwickelt. Man unterscheidet zwischen drei grundlegenden Methoden: der Winterstarre, dem Winterschlaf und der Winterruhe. Wechselwarme Tiere wie Frösche, Eidechsen und Insekten fallen bei eisigen Temperaturen in eine Kältestarre, bei der ihre Körperfunktionen fast vollständig zum Stillstand kommen. Echte Winterschläfer wie der Igel, das Murmeltier oder der Siebenschläfer senken ihre Körpertemperatur drastisch ab und ihr Herz schlägt nur noch wenige Male pro Minute. Sie zehren in diesem monatelangen Tiefschlaf ausschließlich von einer dicken Fettschicht, die sie sich im Herbst mühsam angefressen haben. Tiere in der Winterruhe, wie das Eichhörnchen oder der Braunbär, schlafen zwar viel, ihre Körpertemperatur bleibt jedoch fast normal. Eichhörnchen wachen an milden Wintertagen regelmäßig auf, um versteckte Nüsse und Eicheln aus ihren Vorratslagern zu fressen. Andere Tiere wie Rehe und Hirsche bleiben den ganzen Winter über wach und wechseln ihr Sommerfell gegen ein dichtes, wärmendes Winterfell.',
    saetze: [
      'Wenn der Winter mit klirrender Kälte und dichtem Schneefall Einzug hält, haben heimische Wildtiere erstaunliche Überlebensstrategien entwickelt.',
      'Man unterscheidet zwischen drei grundlegenden Methoden: der Winterstarre, dem Winterschlaf und der Winterruhe.',
      'Wechselwarme Tiere wie Frösche, Eidechsen und Insekten fallen bei eisigen Temperaturen in eine Kältestarre, bei der ihre Körperfunktionen fast vollständig zum Stillstand kommen.',
      'Echte Winterschläfer wie der Igel, das Murmeltier oder der Siebenschläfer senken ihre Körpertemperatur drastisch ab und ihr Herz schlägt nur noch wenige Male pro Minute.',
      'Sie zehren in diesem monatelangen Tiefschlaf ausschließlich von einer dicken Fettschicht, die sie sich im Herbst mühsam angefressen haben.',
      'Tiere in der Winterruhe, wie das Eichhörnchen oder der Braunbär, schlafen zwar viel, ihre Körpertemperatur bleibt jedoch fast normal.',
      'Eichhörnchen wachen an milden Wintertagen regelmäßig auf, um versteckte Nüsse und Eicheln aus ihren Vorratslagern zu fressen.',
      'Andere Tiere wie Rehe und Hirsche bleiben den ganzen Winter über wach und wechseln ihr Sommerfell gegen ein dichtes, wärmendes Winterfell.',
    ],
    fragen: [
      {
        id: 'lt4-4-f1',
        frage: 'Was unterscheidet den echten Winterschlaf (z. B. beim Igel) von der Winterruhe (z. B. beim Eichhörnchen)?',
        optionen: [
          'Beim Winterschlaf bleibt das Tier dauerhaft wach und sucht nach Futter.',
          'Winterschläfer senken ihre Körpertemperatur drastisch und zehren von Fettreserven, während bei der Winterruhe die Temperatur normal bleibt.',
          'Tiere in der Winterruhe vergraben sich tief unter der Erde im Schlamm.',
          'Es gibt überhaupt keinen Unterschied zwischen Winterschlaf und Winterruhe.',
        ],
        richtigeOptionIndex: 1,
        loesung: 'Echte Winterschläfer senken ihre Körpertemperatur und Herztätigkeit stark ab, während Tiere in der Winterruhe ihre normale Temperatur behalten und zwischendurch fressen.',
        zeilenHinweis: 'Satz 4 und 6',
      },
      {
        id: 'lt4-4-f2',
        frage: 'Welche Tierarten verfallen im Winter in eine Kältestarre?',
        optionen: [
          'Gleichwarme Vögel und Säugetiere wie Fuchs und Reh.',
          'Wechselwarme Tiere wie Frösche, Eidechsen und Insekten.',
          'Große Raubtiere wie der Braunbär und der Wolf.',
          'Ausschließlich Eichhörnchen und Siebenschläfer.',
        ],
        richtigeOptionIndex: 1,
        loesung: 'Wechselwarme Tiere wie Frösche und Eidechsen passen sich der Außentemperatur an und verfallen bei Kälte in die Winterstarre.',
        zeilenHinweis: 'Satz 3',
      },
      {
        id: 'lt4-4-f3',
        frage: 'Wie sichern sich Rehe und Hirsche das Überleben im tiefen Schnee?',
        optionen: [
          'Sie graben unterirdische Höhlen und schlafen vier Monate durch.',
          'Sie fliegen wie die Zugvögel über das Mittelmeer nach Afrika.',
          'Sie bleiben wach und wechseln im Herbst zu einem dichten, isolierenden Winterfell.',
          'Sie fressen ausschließlich getrocknete Pilze aus Astgabeln.',
        ],
        richtigeOptionIndex: 2,
        loesung: 'Rehe und Hirsche bleiben den Winter über aktiv und schützen sich mit einem dichten, warmen Winterfell vor der Kälte.',
        zeilenHinweis: 'Satz 8',
      },
    ],
  },
  {
    id: 'lt4-5',
    titel: 'Unser Sonnensystem',
    thema: 'Astronomie und Weltall',
    text: 'Unser Sonnensystem ist vor etwa viereinhalb Milliarden Jahren aus einer riesigen wirbelnden Wolke aus Gas und kosmischem Staub entstanden. Im absoluten Zentrum steht die Sonne, ein gigantischer glühender Stern, der mehr als neunundneunzig Prozent der gesamten Masse des Systems in sich vereint. Um die Sonne kreisen auf elliptischen Umlaufbahnen genau acht Planeten, die man in Gesteinsplaneten und Gasplaneten einteilt. Zu den vier inneren Gesteinsplaneten gehören Merkur, Venus, die Erde und der rötliche Mars, die alle eine feste Oberfläche besitzen. Jenseits des Asteroidengürtels befinden sich die riesigen Gasplaneten Jupiter und Saturn sowie die eisigen Riesen Uranus und Neptun. Jupiter ist der mit Abstand größte Planet unseres Systems und besitzt einen mächtigen Sturm, der seit Jahrhunderten tobt. Saturn wiederum fasziniert Wissenschaftler durch sein prächtiges, weithin sichtbares Ringsystem aus unzähligen Eis- und Gesteinsbrocken. Bis heute ist die Erde der einzige bekannte Himmelskörper im gesamten Universum, auf dem es flüssiges Wasser und lebende Organismen gibt.',
    saetze: [
      'Unser Sonnensystem ist vor etwa viereinhalb Milliarden Jahren aus einer riesigen wirbelnden Wolke aus Gas und kosmischem Staub entstanden.',
      'Im absoluten Zentrum steht die Sonne, ein gigantischer glühender Stern, der mehr als neunundneunzig Prozent der gesamten Masse des Systems in sich vereint.',
      'Um die Sonne kreisen auf elliptischen Umlaufbahnen genau acht Planeten, die man in Gesteinsplaneten und Gasplaneten einteilt.',
      'Zu den vier inneren Gesteinsplaneten gehören Merkur, Venus, die Erde und der rötliche Mars, die alle eine feste Oberfläche besitzen.',
      'Jenseits des Asteroidengürtels befinden sich die riesigen Gasplaneten Jupiter und Saturn sowie die eisigen Riesen Uranus und Neptun.',
      'Jupiter ist der mit Abstand größte Planet unseres Systems und besitzt einen mächtigen Sturm, der seit Jahrhunderten tobt.',
      'Saturn wiederum fasziniert Wissenschaftler durch sein prächtiges, weithin sichtbares Ringsystem aus unzähligen Eis- und Gesteinsbrocken.',
      'Bis heute ist die Erde der einzige bekannte Himmelskörper im gesamten Universum, auf dem es flüssiges Wasser und lebende Organismen gibt.',
    ],
    fragen: [
      {
        id: 'lt4-5-f1',
        frage: 'Welche vier Planeten zählen zu den inneren Gesteinsplaneten mit fester Oberfläche?',
        optionen: [
          'Jupiter, Saturn, Uranus und Neptun.',
          'Merkur, Venus, Erde und Mars.',
          'Pluto, Ceres, Mond und Sonne.',
          'Venus, Mars, Jupiter und Saturn.',
        ],
        richtigeOptionIndex: 1,
        loesung: 'Die vier inneren Planeten mit fester Gesteinskruste sind Merkur, Venus, Erde und Mars.',
        zeilenHinweis: 'Satz 4',
      },
      {
        id: 'lt4-5-f2',
        frage: 'Woraus besteht das berühmte Ringsystem des Planeten Saturn?',
        optionen: [
          'Aus glühender flüssiger Lava und Asche.',
          'Aus festen Goldbarren und Edelsteinen.',
          'Aus unzähligen Brocken aus Eis und Gestein.',
          'Aus dichten Wolken aus reinem Sauerstoff.',
        ],
        richtigeOptionIndex: 2,
        loesung: 'Die Ringe des Saturn bestehen aus zahllosen kleineren und größeren Brocken aus Wassereis und Gesteinsstaub.',
        zeilenHinweis: 'Satz 7',
      },
      {
        id: 'lt4-5-f3',
        frage: 'Was macht unseren Heimatplaneten, die Erde, im Universum so einzigartig?',
        optionen: [
          'Sie ist der größte und schwerste Planet im Weltall.',
          'Sie hat genau vier Monde, die sie umkreisen.',
          'Sie ist der einzige bekannte Himmelskörper mit flüssigem Wasser und Leben.',
          'Auf ihr gibt es die stärksten Sandstürme des Sonnensystems.',
        ],
        richtigeOptionIndex: 2,
        loesung: 'Nur auf der Erde gibt es nach aktuellem Wissensstand lebensfreundliche Bedingungen mit flüssigem Wasser und einer Vielfalt an Leben.',
        zeilenHinweis: 'Satz 8',
      },
    ],
  },
  {
    id: 'lt4-6',
    titel: 'Wie erneuerbare Energien funktionieren',
    thema: 'Technik und Umwelt',
    text: 'Um das Klima unserer Erde zu schützen, stellen immer mehr Länder ihre Stromerzeugung von fossilen Brennstoffen auf erneuerbare Energien um. Fossile Brennstoffe wie Kohle, Erdöl und Erdgas sind nur begrenzt vorhanden und stoßen bei der Verbrennung klimaschädliches Kohlendioxid aus. Erneuerbare Energien hingegen nutzen Quellen, die unerschöpflich sind und die Umwelt nicht mit schädlichen Abgasen belasten. Große Windkraftanlagen nutzen die kinetische Energie des Windes, um gigantische Rotorblätter anzutreiben, die über einen Generator sauberen Strom erzeugen. Auf vielen Hausdächern wandeln glänzende Solarzellen das auftreffende Sonnenlicht durch den photovoltaischen Effekt direkt in elektrische Energie um. Wasserkraftwerke an Stauseen und Flüssen nutzen wiederum die enorme Kraft des fließenden oder herabstürzenden Wassers, um leistungsstarke Turbinen in Drehung zu versetzen. Eine Herausforderung besteht darin, dass Wind und Sonne nicht immer gleichmäßig verfügbar sind, weshalb moderne Speicherbatterien und intelligente Stromnetze immer wichtiger werden. Durch den Ausbau dieser grünen Technologien leisten wir einen unverzichtbaren Beitrag für eine saubere Zukunft unseres Planeten.',
    saetze: [
      'Um das Klima unserer Erde zu schützen, stellen immer mehr Länder ihre Stromerzeugung von fossilen Brennstoffen auf erneuerbare Energien um.',
      'Fossile Brennstoffe wie Kohle, Erdöl und Erdgas sind nur begrenzt vorhanden und stoßen bei der Verbrennung klimaschädliches Kohlendioxid aus.',
      'Erneuerbare Energien hingegen nutzen Quellen, die unerschöpflich sind und die Umwelt nicht mit schädlichen Abgasen belasten.',
      'Große Windkraftanlagen nutzen die kinetische Energie des Windes, um gigantische Rotorblätter anzutreiben, die über einen Generator sauberen Strom erzeugen.',
      'Auf vielen Hausdächern wandeln glänzende Solarzellen das auftreffende Sonnenlicht durch den photovoltaischen Effekt direkt in elektrische Energie um.',
      'Wasserkraftwerke an Stauseen und Flüssen nutzen wiederum die enorme Kraft des fließenden oder herabstürzenden Wassers, um leistungsstarke Turbinen in Drehung zu versetzen.',
      'Eine Herausforderung besteht darin, dass Wind und Sonne nicht immer gleichmäßig verfügbar sind, weshalb moderne Speicherbatterien und intelligente Stromnetze immer wichtiger werden.',
      'Durch den Ausbau dieser grünen Technologien leisten wir einen unverzichtbaren Beitrag für eine saubere Zukunft unseres Planeten.',
    ],
    fragen: [
      {
        id: 'lt4-6-f1',
        frage: 'Was ist der wesentliche Nachteil fossiler Brennstoffe wie Kohle und Erdöl?',
        optionen: [
          'Sie sind völlig kostenlos und überall im Boden unbegrenzt zu finden.',
          'Sie sind endlich und setzen bei der Verbrennung klimaschädliches Kohlendioxid frei.',
          'Sie erzeugen überhaupt keinen Strom in Kraftwerken.',
          'Sie kühlen die Erde zu stark ab.',
        ],
        richtigeOptionIndex: 1,
        loesung: 'Fossile Brennstoffe sind endlich und schädigen das Weltklima durch den Ausstoß von Kohlendioxid (CO2).',
        zeilenHinweis: 'Satz 2',
      },
      {
        id: 'lt4-6-f2',
        frage: 'Wie gewinnen Solarzellen auf Hausdächern elektrische Energie?',
        optionen: [
          'Sie fangen den warmen Sommerwind mit kleinen Propellern ein.',
          'Sie wandeln das Sonnenlicht direkt in Strom um.',
          'Sie fangen Regenwasser auf und leiten es in Turbinen.',
          'Sie verbrennen kleine Holzpellets auf dem Dach.',
        ],
        richtigeOptionIndex: 1,
        loesung: 'Solarzellen nutzen das Licht der Sonne und wandeln es direkt in elektrische Energie um.',
        zeilenHinweis: 'Satz 5',
      },
      {
        id: 'lt4-6-f3',
        frage: 'Welche technische Herausforderung tritt bei Wind- und Sonnenenergie auf?',
        optionen: [
          'Die Rotorblätter drehen sich viel zu schnell für die Generatoren.',
          'Wind und Sonne stehen nicht immer gleichmäßig zur Verfügung, weshalb Speicher nötig sind.',
          'Sonnenlicht kann nur in den Wintermonaten genutzt werden.',
          'Der erzeugte Strom ist zu sauber für Haushaltsgeräte.',
        ],
        richtigeOptionIndex: 1,
        loesung: 'Da die Sonne nicht immer scheint und der Wind schwankt, werden leistungsfähige Batterien und intelligente Netze zur Speicherung gebraucht.',
        zeilenHinweis: 'Satz 7',
      },
    ],
  },
]
