/**
 * DEUTSCH-WORTLISTE FÜR DIE 1. KLASSE (LEHRPLANPLUS BAYERN)
 * Kindgerechter, lautgetreuer Grundwortschatz für Erstleser.
 * Enthält Silbentrennung, Anlaut, Inlaute, Endung, Vokale (Könige) und Icons.
 */

export interface DeutschWort {
  wort: string
  artikel: 'der' | 'die' | 'das'
  silben: string[]
  anlaut: string
  inlaute: string[]
  endung: string
  vokalListe: string[]
  kategorie: string
  iconKey: string
  schwierig: boolean
}

export const DEUTSCH_ICON_KEYS: readonly string[] = [
  'car',
  'cat',
  'dog',
  'sun',
  'tree',
  'house',
  'fish',
  'apple',
  'book',
  'ball',
  'star',
  'flower',
  'lama',
  'owl',
  'crown',
  'pencil',
  'frog',
  'leaf',
  'clock',
  'cloud',
  'bear',
  'banana',
  'boat',
  'moon',
  'heart',
  'mouse',
  'mushroom',
  'rocket',
  'elephant',
  'lion',
  'scissors',
  'cup',
  'umbrella',
  'snail',
  'bread',
  'rose',
  'duck',
  'suitcase',
  'run',
  'sofa',
  'cheese',
  'grandma',
] as const

export function normalizeIconKey(input: string): string {
  if (!input) return ''
  const clean = input
    .toLowerCase()
    .trim()
    .replace(/ä/g, 'ae')
    .replace(/ö/g, 'oe')
    .replace(/ü/g, 'ue')
    .replace(/ß/g, 'ss')
    .replace(/[^a-z0-9_-]/g, '')

  const aliases: Record<string, string> = {
    auto: 'car',
    autos: 'car',
    katze: 'cat',
    katzen: 'cat',
    hund: 'dog',
    hunde: 'dog',
    sonne: 'sun',
    wonne: 'sun',
    baum: 'tree',
    baeume: 'tree',
    trees: 'tree',
    haus: 'house',
    haeuser: 'house',
    home: 'house',
    fisch: 'fish',
    fische: 'fish',
    apfel: 'apple',
    aepfel: 'apple',
    buch: 'book',
    buecher: 'book',
    ball: 'ball',
    baelle: 'ball',
    fussball: 'ball',
    circle: 'ball',
    stern: 'star',
    sterne: 'star',
    blume: 'flower',
    blumen: 'flower',
    rose: 'rose',
    rosen: 'rose',
    bread: 'bread',
    brot: 'bread',
    brote: 'bread',
    duck: 'duck',
    ente: 'duck',
    enten: 'duck',
    suitcase: 'suitcase',
    koffer: 'suitcase',
    koffers: 'suitcase',
    reisetasche: 'suitcase',
    briefcase: 'suitcase',
    run: 'run',
    laufen: 'run',
    laeuft: 'run',
    rennt: 'run',
    rennen: 'run',
    sofa: 'sofa',
    sofas: 'sofa',
    couch: 'sofa',
    armchair: 'sofa',
    cheese: 'cheese',
    kaese: 'cheese',
    lama: 'lama',
    lamas: 'lama',
    eule: 'owl',
    eulen: 'owl',
    krone: 'crown',
    kronen: 'crown',
    stift: 'pencil',
    stifte: 'pencil',
    bleistift: 'pencil',
    pen: 'pencil',
    pentool: 'pencil',
    frosch: 'frog',
    froesche: 'frog',
    blatt: 'leaf',
    blaetter: 'leaf',
    uhr: 'clock',
    uhren: 'clock',
    wolke: 'cloud',
    wolken: 'cloud',
    baer: 'bear',
    baeren: 'bear',
    banane: 'banana',
    bananen: 'banana',
    schiff: 'boat',
    schiffe: 'boat',
    ship: 'boat',
    boot: 'boat',
    boote: 'boat',
    mond: 'moon',
    herz: 'heart',
    herzen: 'heart',
    maus: 'mouse',
    maeuse: 'mouse',
    pilz: 'mushroom',
    pilze: 'mushroom',
    rakete: 'rocket',
    raketen: 'rocket',
    elefant: 'elephant',
    elefanten: 'elephant',
    loewe: 'lion',
    loewen: 'lion',
    schere: 'scissors',
    scheren: 'scissors',
    tasse: 'cup',
    tassen: 'cup',
    coffee: 'cup',
    schirm: 'umbrella',
    schirme: 'umbrella',
    regenschirm: 'umbrella',
    schnecke: 'snail',
    schnecken: 'snail',
    oma: 'grandma',
    omas: 'grandma',
    omi: 'grandma',
    grossmutter: 'grandma',
    großmutter: 'grandma',
    grandma: 'grandma',
  }

  return aliases[clean] || clean
}

export function hasDeutschIcon(name: string): boolean {
  if (!name) return false
  const normalized = normalizeIconKey(name)
  return DEUTSCH_ICON_KEYS.includes(normalized)
}

export const DEUTSCH_WORTLISTE_KLASSE_1: DeutschWort[] = [
  // --- FAMILIE & MENSCHEN ---
  {
    wort: 'Oma',
    artikel: 'die',
    silben: ['O', 'ma'],
    anlaut: 'O',
    inlaute: ['m'],
    endung: 'a',
    vokalListe: ['O', 'a'],
    kategorie: 'Familie',
    iconKey: 'grandma',
    schwierig: false,
  },
  {
    wort: 'Opa',
    artikel: 'der',
    silben: ['O', 'pa'],
    anlaut: 'O',
    inlaute: ['p'],
    endung: 'a',
    vokalListe: ['O', 'a'],
    kategorie: 'Familie',
    iconKey: '',
    schwierig: false,
  },
  {
    wort: 'Mama',
    artikel: 'die',
    silben: ['Ma', 'ma'],
    anlaut: 'M',
    inlaute: ['a', 'm'],
    endung: 'a',
    vokalListe: ['a', 'a'],
    kategorie: 'Familie',
    iconKey: 'heart',
    schwierig: false,
  },
  {
    wort: 'Papa',
    artikel: 'der',
    silben: ['Pa', 'pa'],
    anlaut: 'P',
    inlaute: ['a', 'p'],
    endung: 'a',
    vokalListe: ['a', 'a'],
    kategorie: 'Familie',
    iconKey: '',
    schwierig: false,
  },
  {
    wort: 'Baby',
    artikel: 'das',
    silben: ['Ba', 'by'],
    anlaut: 'B',
    inlaute: ['a', 'b'],
    endung: 'y',
    vokalListe: ['a', 'y'],
    kategorie: 'Familie',
    iconKey: '',
    schwierig: false,
  },

  // --- TIERE ---
  {
    wort: 'Lama',
    artikel: 'das',
    silben: ['La', 'ma'],
    anlaut: 'L',
    inlaute: ['a', 'm'],
    endung: 'a',
    vokalListe: ['a', 'a'],
    kategorie: 'Tiere',
    iconKey: 'lama',
    schwierig: false,
  },
  {
    wort: 'Esel',
    artikel: 'der',
    silben: ['E', 'sel'],
    anlaut: 'E',
    inlaute: ['s'],
    endung: 'el',
    vokalListe: ['E', 'e'],
    kategorie: 'Tiere',
    iconKey: '',
    schwierig: false,
  },
  {
    wort: 'Igel',
    artikel: 'der',
    silben: ['I', 'gel'],
    anlaut: 'I',
    inlaute: ['g'],
    endung: 'el',
    vokalListe: ['I', 'e'],
    kategorie: 'Tiere',
    iconKey: '',
    schwierig: false,
  },
  {
    wort: 'Hund',
    artikel: 'der',
    silben: ['Hund'],
    anlaut: 'H',
    inlaute: ['u', 'n'],
    endung: 'd',
    vokalListe: ['u'],
    kategorie: 'Tiere',
    iconKey: 'dog',
    schwierig: false,
  },
  {
    wort: 'Katze',
    artikel: 'die',
    silben: ['Kat', 'ze'],
    anlaut: 'K',
    inlaute: ['a', 't', 'z'],
    endung: 'e',
    vokalListe: ['a', 'e'],
    kategorie: 'Tiere',
    iconKey: 'cat',
    schwierig: false,
  },
  {
    wort: 'Maus',
    artikel: 'die',
    silben: ['Maus'],
    anlaut: 'M',
    inlaute: ['au'],
    endung: 's',
    vokalListe: ['au'],
    kategorie: 'Tiere',
    iconKey: 'mouse',
    schwierig: false,
  },
  {
    wort: 'Fisch',
    artikel: 'der',
    silben: ['Fisch'],
    anlaut: 'F',
    inlaute: ['i'],
    endung: 'sch',
    vokalListe: ['i'],
    kategorie: 'Tiere',
    iconKey: 'fish',
    schwierig: false,
  },
  {
    wort: 'Ente',
    artikel: 'die',
    silben: ['En', 'te'],
    anlaut: 'E',
    inlaute: ['n', 't'],
    endung: 'e',
    vokalListe: ['E', 'e'],
    kategorie: 'Tiere',
    iconKey: 'duck',
    schwierig: false,
  },
  {
    wort: 'Frosch',
    artikel: 'der',
    silben: ['Frosch'],
    anlaut: 'F',
    inlaute: ['r', 'o'],
    endung: 'sch',
    vokalListe: ['o'],
    kategorie: 'Tiere',
    iconKey: 'frog',
    schwierig: false,
  },
  {
    wort: 'Zebra',
    artikel: 'das',
    silben: ['Ze', 'bra'],
    anlaut: 'Z',
    inlaute: ['e', 'b', 'r'],
    endung: 'a',
    vokalListe: ['e', 'a'],
    kategorie: 'Tiere',
    iconKey: '',
    schwierig: false,
  },
  {
    wort: 'Affe',
    artikel: 'der',
    silben: ['Af', 'fe'],
    anlaut: 'A',
    inlaute: ['f'],
    endung: 'e',
    vokalListe: ['A', 'e'],
    kategorie: 'Tiere',
    iconKey: '',
    schwierig: false,
  },
  {
    wort: 'Elefant',
    artikel: 'der',
    silben: ['E', 'le', 'fant'],
    anlaut: 'E',
    inlaute: ['l', 'e', 'f', 'a', 'n'],
    endung: 't',
    vokalListe: ['E', 'e', 'a'],
    kategorie: 'Tiere',
    iconKey: 'elephant',
    schwierig: true,
  },
  {
    wort: 'Wal',
    artikel: 'der',
    silben: ['Wal'],
    anlaut: 'W',
    inlaute: ['a'],
    endung: 'l',
    vokalListe: ['a'],
    kategorie: 'Tiere',
    iconKey: '',
    schwierig: false,
  },
  {
    wort: 'Hase',
    artikel: 'der',
    silben: ['Ha', 'se'],
    anlaut: 'H',
    inlaute: ['a', 's'],
    endung: 'e',
    vokalListe: ['a', 'e'],
    kategorie: 'Tiere',
    iconKey: '',
    schwierig: false,
  },
  {
    wort: 'Fuchs',
    artikel: 'der',
    silben: ['Fuchs'],
    anlaut: 'F',
    inlaute: ['u', 'ch'],
    endung: 's',
    vokalListe: ['u'],
    kategorie: 'Tiere',
    iconKey: '',
    schwierig: false,
  },
  {
    wort: 'Vogel',
    artikel: 'der',
    silben: ['Vo', 'gel'],
    anlaut: 'V',
    inlaute: ['o', 'g'],
    endung: 'el',
    vokalListe: ['o', 'e'],
    kategorie: 'Tiere',
    iconKey: '',
    schwierig: false,
  },
  {
    wort: 'Löwe',
    artikel: 'der',
    silben: ['Lö', 'we'],
    anlaut: 'L',
    inlaute: ['ö', 'w'],
    endung: 'e',
    vokalListe: ['ö', 'e'],
    kategorie: 'Tiere',
    iconKey: 'lion',
    schwierig: false,
  },
  {
    wort: 'Bär',
    artikel: 'der',
    silben: ['Bär'],
    anlaut: 'B',
    inlaute: ['ä'],
    endung: 'r',
    vokalListe: ['ä'],
    kategorie: 'Tiere',
    iconKey: 'bear',
    schwierig: false,
  },
  {
    wort: 'Pferd',
    artikel: 'das',
    silben: ['Pferd'],
    anlaut: 'Pf',
    inlaute: ['e', 'r'],
    endung: 'd',
    vokalListe: ['e'],
    kategorie: 'Tiere',
    iconKey: '',
    schwierig: false,
  },
  {
    wort: 'Dino',
    artikel: 'der',
    silben: ['Di', 'no'],
    anlaut: 'D',
    inlaute: ['i', 'n'],
    endung: 'o',
    vokalListe: ['i', 'o'],
    kategorie: 'Tiere',
    iconKey: '',
    schwierig: false,
  },

  // --- NATUR & WETTER ---
  {
    wort: 'Sonne',
    artikel: 'die',
    silben: ['Son', 'ne'],
    anlaut: 'S',
    inlaute: ['o', 'n'],
    endung: 'e',
    vokalListe: ['o', 'e'],
    kategorie: 'Natur',
    iconKey: 'sun',
    schwierig: false,
  },
  {
    wort: 'Mond',
    artikel: 'der',
    silben: ['Mond'],
    anlaut: 'M',
    inlaute: ['o', 'n'],
    endung: 'd',
    vokalListe: ['o'],
    kategorie: 'Natur',
    iconKey: 'moon',
    schwierig: false,
  },
  {
    wort: 'Stern',
    artikel: 'der',
    silben: ['Stern'],
    anlaut: 'St',
    inlaute: ['e', 'r'],
    endung: 'n',
    vokalListe: ['e'],
    kategorie: 'Natur',
    iconKey: 'star',
    schwierig: false,
  },
  {
    wort: 'Wolke',
    artikel: 'die',
    silben: ['Wol', 'ke'],
    anlaut: 'W',
    inlaute: ['o', 'l', 'k'],
    endung: 'e',
    vokalListe: ['o', 'e'],
    kategorie: 'Natur',
    iconKey: 'cloud',
    schwierig: false,
  },
  {
    wort: 'Blume',
    artikel: 'die',
    silben: ['Blu', 'me'],
    anlaut: 'B',
    inlaute: ['l', 'u', 'm'],
    endung: 'e',
    vokalListe: ['u', 'e'],
    kategorie: 'Natur',
    iconKey: 'flower',
    schwierig: false,
  },
  {
    wort: 'Baum',
    artikel: 'der',
    silben: ['Baum'],
    anlaut: 'B',
    inlaute: ['au'],
    endung: 'm',
    vokalListe: ['au'],
    kategorie: 'Natur',
    iconKey: 'tree',
    schwierig: false,
  },
  {
    wort: 'Rose',
    artikel: 'die',
    silben: ['Ro', 'se'],
    anlaut: 'R',
    inlaute: ['o', 's'],
    endung: 'e',
    vokalListe: ['o', 'e'],
    kategorie: 'Natur',
    iconKey: 'rose',
    schwierig: false,
  },
  {
    wort: 'Feder',
    artikel: 'die',
    silben: ['Fe', 'der'],
    anlaut: 'F',
    inlaute: ['e', 'd'],
    endung: 'er',
    vokalListe: ['e', 'e'],
    kategorie: 'Natur',
    iconKey: '',
    schwierig: false,
  },
  {
    wort: 'Ast',
    artikel: 'der',
    silben: ['Ast'],
    anlaut: 'A',
    inlaute: ['s'],
    endung: 't',
    vokalListe: ['A'],
    kategorie: 'Natur',
    iconKey: '',
    schwierig: false,
  },

  // --- ESSEN & TRINKEN ---
  {
    wort: 'Apfel',
    artikel: 'der',
    silben: ['Ap', 'fel'],
    anlaut: 'A',
    inlaute: ['p', 'f'],
    endung: 'el',
    vokalListe: ['A', 'e'],
    kategorie: 'Essen',
    iconKey: 'apple',
    schwierig: false,
  },
  {
    wort: 'Birne',
    artikel: 'die',
    silben: ['Bir', 'ne'],
    anlaut: 'B',
    inlaute: ['i', 'r', 'n'],
    endung: 'e',
    vokalListe: ['i', 'e'],
    kategorie: 'Essen',
    iconKey: '',
    schwierig: false,
  },
  {
    wort: 'Banane',
    artikel: 'die',
    silben: ['Ba', 'na', 'ne'],
    anlaut: 'B',
    inlaute: ['a', 'n', 'a', 'n'],
    endung: 'e',
    vokalListe: ['a', 'a', 'e'],
    kategorie: 'Essen',
    iconKey: 'banana',
    schwierig: false,
  },
  {
    wort: 'Melone',
    artikel: 'die',
    silben: ['Me', 'lo', 'ne'],
    anlaut: 'M',
    inlaute: ['e', 'l', 'o', 'n'],
    endung: 'e',
    vokalListe: ['e', 'o', 'e'],
    kategorie: 'Essen',
    iconKey: '',
    schwierig: false,
  },
  {
    wort: 'Tomate',
    artikel: 'die',
    silben: ['To', 'ma', 'te'],
    anlaut: 'T',
    inlaute: ['o', 'm', 'a', 't'],
    endung: 'e',
    vokalListe: ['o', 'a', 'e'],
    kategorie: 'Essen',
    iconKey: '',
    schwierig: false,
  },
  {
    wort: 'Suppe',
    artikel: 'die',
    silben: ['Sup', 'pe'],
    anlaut: 'S',
    inlaute: ['u', 'p'],
    endung: 'e',
    vokalListe: ['u', 'e'],
    kategorie: 'Essen',
    iconKey: '',
    schwierig: false,
  },
  {
    wort: 'Brot',
    artikel: 'das',
    silben: ['Brot'],
    anlaut: 'B',
    inlaute: ['r', 'o'],
    endung: 't',
    vokalListe: ['o'],
    kategorie: 'Essen',
    iconKey: 'bread',
    schwierig: false,
  },
  {
    wort: 'Käse',
    artikel: 'der',
    silben: ['Kä', 'se'],
    anlaut: 'K',
    inlaute: ['ä', 's'],
    endung: 'e',
    vokalListe: ['ä', 'e'],
    kategorie: 'Essen',
    iconKey: 'cheese',
    schwierig: false,
  },
  {
    wort: 'Salat',
    artikel: 'der',
    silben: ['Sa', 'lat'],
    anlaut: 'S',
    inlaute: ['a', 'l', 'a'],
    endung: 't',
    vokalListe: ['a', 'a'],
    kategorie: 'Essen',
    iconKey: '',
    schwierig: false,
  },

  // --- SCHULE & SCHREIBEN ---
  {
    wort: 'Buch',
    artikel: 'das',
    silben: ['Buch'],
    anlaut: 'B',
    inlaute: ['u'],
    endung: 'ch',
    vokalListe: ['u'],
    kategorie: 'Schule',
    iconKey: 'book',
    schwierig: false,
  },
  {
    wort: 'Heft',
    artikel: 'das',
    silben: ['Heft'],
    anlaut: 'H',
    inlaute: ['e', 'f'],
    endung: 't',
    vokalListe: ['e'],
    kategorie: 'Schule',
    iconKey: '',
    schwierig: false,
  },
  {
    wort: 'Stift',
    artikel: 'der',
    silben: ['Stift'],
    anlaut: 'St',
    inlaute: ['i', 'f'],
    endung: 't',
    vokalListe: ['i'],
    kategorie: 'Schule',
    iconKey: 'pencil',
    schwierig: false,
  },
  {
    wort: 'Pinsel',
    artikel: 'der',
    silben: ['Pin', 'sel'],
    anlaut: 'P',
    inlaute: ['i', 'n', 's'],
    endung: 'el',
    vokalListe: ['i', 'e'],
    kategorie: 'Schule',
    iconKey: '',
    schwierig: false,
  },
  {
    wort: 'Schere',
    artikel: 'die',
    silben: ['Sche', 're'],
    anlaut: 'Sch',
    inlaute: ['e', 'r'],
    endung: 'e',
    vokalListe: ['e', 'e'],
    kategorie: 'Schule',
    iconKey: 'scissors',
    schwierig: false,
  },
  {
    wort: 'Tafel',
    artikel: 'die',
    silben: ['Ta', 'fel'],
    anlaut: 'T',
    inlaute: ['a', 'f'],
    endung: 'el',
    vokalListe: ['a', 'e'],
    kategorie: 'Schule',
    iconKey: '',
    schwierig: false,
  },
  {
    wort: 'Lupe',
    artikel: 'die',
    silben: ['Lu', 'pe'],
    anlaut: 'L',
    inlaute: ['u', 'p'],
    endung: 'e',
    vokalListe: ['u', 'e'],
    kategorie: 'Schule',
    iconKey: '',
    schwierig: false,
  },

  // --- SPIELZEUG & FAHRZEUGE ---
  {
    wort: 'Ball',
    artikel: 'der',
    silben: ['Ball'],
    anlaut: 'B',
    inlaute: ['a'],
    endung: 'll',
    vokalListe: ['a'],
    kategorie: 'Spielzeug',
    iconKey: 'ball',
    schwierig: false,
  },
  {
    wort: 'Puppe',
    artikel: 'die',
    silben: ['Pup', 'pe'],
    anlaut: 'P',
    inlaute: ['u', 'p'],
    endung: 'e',
    vokalListe: ['u', 'e'],
    kategorie: 'Spielzeug',
    iconKey: '',
    schwierig: false,
  },
  {
    wort: 'Auto',
    artikel: 'das',
    silben: ['Au', 'to'],
    anlaut: 'Au',
    inlaute: ['t'],
    endung: 'o',
    vokalListe: ['au', 'o'],
    kategorie: 'Fahrzeuge',
    iconKey: 'car',
    schwierig: false,
  },
  {
    wort: 'Roller',
    artikel: 'der',
    silben: ['Rol', 'ler'],
    anlaut: 'R',
    inlaute: ['o', 'l'],
    endung: 'er',
    vokalListe: ['o', 'e'],
    kategorie: 'Fahrzeuge',
    iconKey: '',
    schwierig: false,
  },
  {
    wort: 'Zug',
    artikel: 'der',
    silben: ['Zug'],
    anlaut: 'Z',
    inlaute: ['u'],
    endung: 'g',
    vokalListe: ['u'],
    kategorie: 'Fahrzeuge',
    iconKey: '',
    schwierig: false,
  },
  {
    wort: 'Schiff',
    artikel: 'das',
    silben: ['Schiff'],
    anlaut: 'Sch',
    inlaute: ['i'],
    endung: 'ff',
    vokalListe: ['i'],
    kategorie: 'Fahrzeuge',
    iconKey: 'boat',
    schwierig: false,
  },
  {
    wort: 'Rakete',
    artikel: 'die',
    silben: ['Ra', 'ke', 'te'],
    anlaut: 'R',
    inlaute: ['a', 'k', 'e', 't'],
    endung: 'e',
    vokalListe: ['a', 'e', 'e'],
    kategorie: 'Spielzeug',
    iconKey: 'rocket',
    schwierig: false,
  },
  {
    wort: 'Ufo',
    artikel: 'das',
    silben: ['U', 'fo'],
    anlaut: 'U',
    inlaute: ['f'],
    endung: 'o',
    vokalListe: ['U', 'o'],
    kategorie: 'Fahrzeuge',
    iconKey: '',
    schwierig: false,
  },

  // --- HAUS & ALLTAG ---
  {
    wort: 'Haus',
    artikel: 'das',
    silben: ['Haus'],
    anlaut: 'H',
    inlaute: ['au'],
    endung: 's',
    vokalListe: ['au'],
    kategorie: 'Alltag',
    iconKey: 'house',
    schwierig: false,
  },
  {
    wort: 'Sofa',
    artikel: 'das',
    silben: ['So', 'fa'],
    anlaut: 'S',
    inlaute: ['o', 'f'],
    endung: 'a',
    vokalListe: ['o', 'a'],
    kategorie: 'Alltag',
    iconKey: 'sofa',
    schwierig: false,
  },
  {
    wort: 'Bett',
    artikel: 'das',
    silben: ['Bett'],
    anlaut: 'B',
    inlaute: ['e'],
    endung: 'tt',
    vokalListe: ['e'],
    kategorie: 'Alltag',
    iconKey: '',
    schwierig: false,
  },
  {
    wort: 'Tisch',
    artikel: 'der',
    silben: ['Tisch'],
    anlaut: 'T',
    inlaute: ['i'],
    endung: 'sch',
    vokalListe: ['i'],
    kategorie: 'Alltag',
    iconKey: '',
    schwierig: false,
  },
  {
    wort: 'Stuhl',
    artikel: 'der',
    silben: ['Stuhl'],
    anlaut: 'St',
    inlaute: ['u', 'h'],
    endung: 'l',
    vokalListe: ['u'],
    kategorie: 'Alltag',
    iconKey: '',
    schwierig: false,
  },
  {
    wort: 'Lampe',
    artikel: 'die',
    silben: ['Lam', 'pe'],
    anlaut: 'L',
    inlaute: ['a', 'm', 'p'],
    endung: 'e',
    vokalListe: ['a', 'e'],
    kategorie: 'Alltag',
    iconKey: '',
    schwierig: false,
  },
  {
    wort: 'Tasse',
    artikel: 'die',
    silben: ['Tas', 'se'],
    anlaut: 'T',
    inlaute: ['a', 's'],
    endung: 'e',
    vokalListe: ['a', 'e'],
    kategorie: 'Alltag',
    iconKey: 'cup',
    schwierig: false,
  },
  {
    wort: 'Glas',
    artikel: 'das',
    silben: ['Glas'],
    anlaut: 'G',
    inlaute: ['l', 'a'],
    endung: 's',
    vokalListe: ['a'],
    kategorie: 'Alltag',
    iconKey: '',
    schwierig: false,
  },
  {
    wort: 'Kanne',
    artikel: 'die',
    silben: ['Kan', 'ne'],
    anlaut: 'K',
    inlaute: ['a', 'n'],
    endung: 'e',
    vokalListe: ['a', 'e'],
    kategorie: 'Alltag',
    iconKey: '',
    schwierig: false,
  },
  {
    wort: 'Besen',
    artikel: 'der',
    silben: ['Be', 'sen'],
    anlaut: 'B',
    inlaute: ['e', 's'],
    endung: 'en',
    vokalListe: ['e', 'e'],
    kategorie: 'Alltag',
    iconKey: '',
    schwierig: false,
  },
  {
    wort: 'Koffer',
    artikel: 'der',
    silben: ['Kof', 'fer'],
    anlaut: 'K',
    inlaute: ['o', 'f'],
    endung: 'er',
    vokalListe: ['o', 'e'],
    kategorie: 'Alltag',
    iconKey: 'suitcase',
    schwierig: false,
  },
  {
    wort: 'Krone',
    artikel: 'die',
    silben: ['Kro', 'ne'],
    anlaut: 'K',
    inlaute: ['r', 'o', 'n'],
    endung: 'e',
    vokalListe: ['o', 'e'],
    kategorie: 'Alltag',
    iconKey: 'crown',
    schwierig: false,
  },
  {
    wort: 'Hut',
    artikel: 'der',
    silben: ['Hut'],
    anlaut: 'H',
    inlaute: ['u'],
    endung: 't',
    vokalListe: ['u'],
    kategorie: 'Kleidung',
    iconKey: '',
    schwierig: false,
  },
  {
    wort: 'Nase',
    artikel: 'die',
    silben: ['Na', 'se'],
    anlaut: 'N',
    inlaute: ['a', 's'],
    endung: 'e',
    vokalListe: ['a', 'e'],
    kategorie: 'Körper',
    iconKey: '',
    schwierig: false,
  },
  {
    wort: 'Auge',
    artikel: 'das',
    silben: ['Au', 'ge'],
    anlaut: 'Au',
    inlaute: ['g'],
    endung: 'e',
    vokalListe: ['au', 'e'],
    kategorie: 'Körper',
    iconKey: '',
    schwierig: false,
  },
  {
    wort: 'Arm',
    artikel: 'der',
    silben: ['Arm'],
    anlaut: 'A',
    inlaute: ['r'],
    endung: 'm',
    vokalListe: ['A'],
    kategorie: 'Körper',
    iconKey: '',
    schwierig: false,
  },
]

/**
 * Filtert Wörter nach exakter Silbenanzahl (z. B. 1, 2 oder 3).
 */
export function getWoerterNachSilben(anzahl: number): DeutschWort[] {
  return DEUTSCH_WORTLISTE_KLASSE_1.filter((w) => w.silben.length === anzahl)
}

/**
 * Filtert Wörter nach bestimmtem Anlaut (z. B. 'M', 'A', 'S', 'Sch').
 */
export function getWoerterNachAnlaut(anlaut: string): DeutschWort[] {
  const norm = anlaut.toLowerCase().trim()
  return DEUTSCH_WORTLISTE_KLASSE_1.filter((w) => w.anlaut.toLowerCase() === norm)
}

/**
 * Filtert Wörter nach thematischer Kategorie.
 */
export function getWoerterNachKategorie(kategorie: string): DeutschWort[] {
  const norm = kategorie.toLowerCase().trim()
  return DEUTSCH_WORTLISTE_KLASSE_1.filter((w) => w.kategorie.toLowerCase() === norm)
}

/**
 * Liefert nur einfache Wörter (nicht als schwierig markiert).
 */
export function getWoerterEinfach(): DeutschWort[] {
  return DEUTSCH_WORTLISTE_KLASSE_1.filter((w) => !w.schwierig)
}

/**
 * Wählt zufällige Wörter ohne Duplikate aus.
 * Optional kann eine Filterfunktion übergeben werden.
 */
export function getRandomWoerter(
  count: number,
  filterFn?: (w: DeutschWort) => boolean
): DeutschWort[] {
  let pool = filterFn ? DEUTSCH_WORTLISTE_KLASSE_1.filter(filterFn) : [...DEUTSCH_WORTLISTE_KLASSE_1]
  if (pool.length === 0) {
    pool = [...DEUTSCH_WORTLISTE_KLASSE_1]
  }

  // Fisher-Yates Permutation
  const shuffled = [...pool]
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    const temp = shuffled[i]
    shuffled[i] = shuffled[j]
    shuffled[j] = temp
  }

  return shuffled.slice(0, Math.min(count, shuffled.length))
}


// ==========================================
// REIMPAARE FÜR DIE 1. KLASSE
// ==========================================

export interface ReimPaar {
  wort1: string
  wort2: string
  iconKey1: string
  iconKey2: string
  reimEndung: string
  falscheWoerter: string[]
}

export const REIM_PAARE_KLASSE_1: ReimPaar[] = [
  { wort1: 'Haus', wort2: 'Maus', iconKey1: 'house', iconKey2: 'mouse', reimEndung: 'aus', falscheWoerter: ['Baum', 'Hund', 'Fisch'] },
  { wort1: 'Hund', wort2: 'Mund', iconKey1: 'dog', iconKey2: '', reimEndung: 'und', falscheWoerter: ['Katze', 'Ball', 'Brot'] },
  { wort1: 'Fisch', wort2: 'Tisch', iconKey1: 'fish', iconKey2: '', reimEndung: 'isch', falscheWoerter: ['Auto', 'Maus', 'Stern'] },
  { wort1: 'Rose', wort2: 'Hose', iconKey1: 'rose', iconKey2: '', reimEndung: 'ose', falscheWoerter: ['Apfel', 'Lama', 'Schiff'] },
  { wort1: 'Katze', wort2: 'Tatze', iconKey1: 'cat', iconKey2: '', reimEndung: 'atze', falscheWoerter: ['Vogel', 'Haus', 'Uhr'] },
  { wort1: 'Sonne', wort2: 'Tonne', iconKey1: 'sun', iconKey2: '', reimEndung: 'onne', falscheWoerter: ['Mond', 'Wolke', 'Blume'] },
  { wort1: 'Schiff', wort2: 'Riff', iconKey1: 'boat', iconKey2: '', reimEndung: 'iff', falscheWoerter: ['Wasser', 'Boot', 'Meer'] },
  { wort1: 'Stern', wort2: 'Kern', iconKey1: 'star', iconKey2: '', reimEndung: 'ern', falscheWoerter: ['Himmel', 'Nacht', 'Licht'] },
  { wort1: 'Baum', wort2: 'Traum', iconKey1: 'tree', iconKey2: '', reimEndung: 'aum', falscheWoerter: ['Wald', 'Blatt', 'Ast'] },
  { wort1: 'Ball', wort2: 'Knall', iconKey1: 'ball', iconKey2: '', reimEndung: 'all', falscheWoerter: ['Spiel', 'Kind', 'Tor'] },
  { wort1: 'Krone', wort2: 'Bohne', iconKey1: 'crown', iconKey2: '', reimEndung: 'ohne', falscheWoerter: ['König', 'Gold', 'Schloss'] },
  { wort1: 'Ente', wort2: 'Rente', iconKey1: 'duck', iconKey2: '', reimEndung: 'ente', falscheWoerter: ['See', 'Gans', 'Vogel'] },
  { wort1: 'Maus', wort2: 'Haus', iconKey1: 'mouse', iconKey2: 'house', reimEndung: 'aus', falscheWoerter: ['Käse', 'Katze', 'Loch'] },
  { wort1: 'Schere', wort2: 'Beere', iconKey1: 'scissors', iconKey2: '', reimEndung: 'eere', falscheWoerter: ['Papier', 'Stift', 'Schule'] },
]

// ==========================================
// EINZAHL & MEHRZAHL FÜR DIE 1. KLASSE
// ==========================================

export interface EinzahlMehrzahlPaar {
  einzahlWort: string
  mehrzahlWort: string
  einzahlArtikel: 'der' | 'die' | 'das'
  mehrzahlArtikel: 'die'
  anzahlPlural: number
  iconKey: string
  endung: string
}

export const EINZAHL_MEHRZAHL_LISTE_KLASSE_1: EinzahlMehrzahlPaar[] = [
  { einzahlWort: 'Hund', mehrzahlWort: 'Hunde', einzahlArtikel: 'der', mehrzahlArtikel: 'die', anzahlPlural: 3, iconKey: 'dog', endung: '-e' },
  { einzahlWort: 'Katze', mehrzahlWort: 'Katzen', einzahlArtikel: 'die', mehrzahlArtikel: 'die', anzahlPlural: 2, iconKey: 'cat', endung: '-n' },
  { einzahlWort: 'Auto', mehrzahlWort: 'Autos', einzahlArtikel: 'das', mehrzahlArtikel: 'die', anzahlPlural: 4, iconKey: 'car', endung: '-s' },
  { einzahlWort: 'Baum', mehrzahlWort: 'Bäume', einzahlArtikel: 'der', mehrzahlArtikel: 'die', anzahlPlural: 3, iconKey: 'tree', endung: '-e (Umlaut)' },
  { einzahlWort: 'Haus', mehrzahlWort: 'Häuser', einzahlArtikel: 'das', mehrzahlArtikel: 'die', anzahlPlural: 2, iconKey: 'house', endung: '-er (Umlaut)' },
  { einzahlWort: 'Fisch', mehrzahlWort: 'Fische', einzahlArtikel: 'der', mehrzahlArtikel: 'die', anzahlPlural: 5, iconKey: 'fish', endung: '-e' },
  { einzahlWort: 'Apfel', mehrzahlWort: 'Äpfel', einzahlArtikel: 'der', mehrzahlArtikel: 'die', anzahlPlural: 4, iconKey: 'apple', endung: 'Umlaut' },
  { einzahlWort: 'Buch', mehrzahlWort: 'Bücher', einzahlArtikel: 'das', mehrzahlArtikel: 'die', anzahlPlural: 3, iconKey: 'book', endung: '-er (Umlaut)' },
  { einzahlWort: 'Blume', mehrzahlWort: 'Blumen', einzahlArtikel: 'die', mehrzahlArtikel: 'die', anzahlPlural: 4, iconKey: 'flower', endung: '-n' },
  { einzahlWort: 'Stern', mehrzahlWort: 'Sterne', einzahlArtikel: 'der', mehrzahlArtikel: 'die', anzahlPlural: 5, iconKey: 'star', endung: '-e' },
  { einzahlWort: 'Ball', mehrzahlWort: 'Bälle', einzahlArtikel: 'der', mehrzahlArtikel: 'die', anzahlPlural: 3, iconKey: 'ball', endung: '-e (Umlaut)' },
  { einzahlWort: 'Maus', mehrzahlWort: 'Mäuse', einzahlArtikel: 'die', mehrzahlArtikel: 'die', anzahlPlural: 2, iconKey: 'mouse', endung: '-e (Umlaut)' },
  { einzahlWort: 'Pilz', mehrzahlWort: 'Pilze', einzahlArtikel: 'der', mehrzahlArtikel: 'die', anzahlPlural: 3, iconKey: 'mushroom', endung: '-e' },
  { einzahlWort: 'Boot', mehrzahlWort: 'Boote', einzahlArtikel: 'das', mehrzahlArtikel: 'die', anzahlPlural: 2, iconKey: 'boat', endung: '-e' },
  { einzahlWort: 'Lama', mehrzahlWort: 'Lamas', einzahlArtikel: 'das', mehrzahlArtikel: 'die', anzahlPlural: 3, iconKey: 'lama', endung: '-s' },
  { einzahlWort: 'Eule', mehrzahlWort: 'Eulen', einzahlArtikel: 'die', mehrzahlArtikel: 'die', anzahlPlural: 2, iconKey: 'owl', endung: '-n' },
]

// ==========================================
// SCHLANGENSÄTZE FÜR DIE 1. KLASSE
// ==========================================

export interface Schlangensatz {
  schlangentext: string
  woerter: string[]
  satz: string
  iconKey: string
}

export const SCHLANGENSAETZE_LISTE_KLASSE_1: Schlangensatz[] = [
  { schlangentext: 'OMARUFTOPA', woerter: ['Oma', 'ruft', 'Opa.'], satz: 'Oma ruft Opa.', iconKey: 'heart' },
  { schlangentext: 'DIESONNESCHEINT', woerter: ['Die', 'Sonne', 'scheint.'], satz: 'Die Sonne scheint.', iconKey: 'sun' },
  { schlangentext: 'DASLAMAFRISSTGRAS', woerter: ['Das', 'Lama', 'frisst', 'Gras.'], satz: 'Das Lama frisst Gras.', iconKey: 'lama' },
  { schlangentext: 'DERHUNDBELLTLAUT', woerter: ['Der', 'Hund', 'bellt', 'laut.'], satz: 'Der Hund bellt laut.', iconKey: 'dog' },
  { schlangentext: 'MAMAMALTEINBILD', woerter: ['Mama', 'malt', 'ein', 'Bild.'], satz: 'Mama malt ein Bild.', iconKey: 'pencil' },
  { schlangentext: 'DERFISCHSCHWIMMT', woerter: ['Der', 'Fisch', 'schwimmt.'], satz: 'Der Fisch schwimmt.', iconKey: 'fish' },
  { schlangentext: 'WIRLESENEINBUCH', woerter: ['Wir', 'lesen', 'ein', 'Buch.'], satz: 'Wir lesen ein Buch.', iconKey: 'book' },
  { schlangentext: 'DIEKATZESCHLAEFT', woerter: ['Die', 'Katze', 'schläft.'], satz: 'Die Katze schläft.', iconKey: 'cat' },
  { schlangentext: 'DERAPFELISTSUESS', woerter: ['Der', 'Apfel', 'ist', 'süß.'], satz: 'Der Apfel ist süß.', iconKey: 'apple' },
  { schlangentext: 'DASAUTOFAEHRT', woerter: ['Das', 'Auto', 'fährt.'], satz: 'Das Auto fährt.', iconKey: 'car' },
  { schlangentext: 'EINFROSCHHUEPFT', woerter: ['Ein', 'Frosch', 'hüpft.'], satz: 'Ein Frosch hüpft.', iconKey: 'frog' },
]

// ==========================================
// SATZZEICHEN FÜR DIE 1. KLASSE (. und ?)
// ==========================================

export interface SatzzeichenAufgabe {
  satzOhneZeichen: string
  zeichen: '.' | '?'
  typ: 'aussage' | 'frage'
  satzMitZeichen: string
}

export const SATZZEICHEN_LISTE_KLASSE_1: SatzzeichenAufgabe[] = [
  { satzOhneZeichen: 'Das Lama frisst Gras', zeichen: '.', typ: 'aussage', satzMitZeichen: 'Das Lama frisst Gras.' },
  { satzOhneZeichen: 'Wo ist der Hund', zeichen: '?', typ: 'frage', satzMitZeichen: 'Wo ist der Hund?' },
  { satzOhneZeichen: 'Die Sonne scheint warm', zeichen: '.', typ: 'aussage', satzMitZeichen: 'Die Sonne scheint warm.' },
  { satzOhneZeichen: 'Hast du den Ball', zeichen: '?', typ: 'frage', satzMitZeichen: 'Hast du den Ball?' },
  { satzOhneZeichen: 'Mama liest ein Buch', zeichen: '.', typ: 'aussage', satzMitZeichen: 'Mama liest ein Buch.' },
  { satzOhneZeichen: 'Wie heißt die Katze', zeichen: '?', typ: 'frage', satzMitZeichen: 'Wie heißt die Katze?' },
  { satzOhneZeichen: 'Der Apfel schmeckt gut', zeichen: '.', typ: 'aussage', satzMitZeichen: 'Der Apfel schmeckt gut.' },
  { satzOhneZeichen: 'Schwimmt der Fisch im See', zeichen: '?', typ: 'frage', satzMitZeichen: 'Schwimmt der Fisch im See?' },
  { satzOhneZeichen: 'Papa baut ein Haus', zeichen: '.', typ: 'aussage', satzMitZeichen: 'Papa baut ein Haus.' },
  { satzOhneZeichen: 'Wer malt die Blume', zeichen: '?', typ: 'frage', satzMitZeichen: 'Wer malt die Blume?' },
  { satzOhneZeichen: 'Das Auto fährt schnell', zeichen: '.', typ: 'aussage', satzMitZeichen: 'Das Auto fährt schnell.' },
  { satzOhneZeichen: 'Kann der Frosch hüpfen', zeichen: '?', typ: 'frage', satzMitZeichen: 'Kann der Frosch hüpfen?' },
]

// ==========================================
// WORTARTEN FÜR DIE 1. KLASSE (Nomen & Verben)
// ==========================================

export interface WortartEintrag {
  wort: string
  wortart: 'Nomen' | 'Verb'
  bezeichnung: 'Namenwort' | 'Tunwort'
  iconKey: string
  beispielsatz: string
}

export const WORTARTEN_LISTE_KLASSE_1: WortartEintrag[] = [
  { wort: 'Hund', wortart: 'Nomen', bezeichnung: 'Namenwort', iconKey: 'dog', beispielsatz: 'Der Hund bellt.' },
  { wort: 'laufen', wortart: 'Verb', bezeichnung: 'Tunwort', iconKey: 'run', beispielsatz: 'Kinder laufen schnell.' },
  { wort: 'Katze', wortart: 'Nomen', bezeichnung: 'Namenwort', iconKey: 'cat', beispielsatz: 'Die Katze schnurrt.' },
  { wort: 'malen', wortart: 'Verb', bezeichnung: 'Tunwort', iconKey: 'pencil', beispielsatz: 'Wir malen gern.' },
  { wort: 'Sonne', wortart: 'Nomen', bezeichnung: 'Namenwort', iconKey: 'sun', beispielsatz: 'Die Sonne lacht.' },
  { wort: 'schlafen', wortart: 'Verb', bezeichnung: 'Tunwort', iconKey: 'moon', beispielsatz: 'Alle schlafen tief.' },
  { wort: 'Baum', wortart: 'Nomen', bezeichnung: 'Namenwort', iconKey: 'tree', beispielsatz: 'Der Baum ist grün.' },
  { wort: 'singen', wortart: 'Verb', bezeichnung: 'Tunwort', iconKey: 'fallback', beispielsatz: 'Vögel singen laut.' },
  { wort: 'Auto', wortart: 'Nomen', bezeichnung: 'Namenwort', iconKey: 'car', beispielsatz: 'Das Auto hupt.' },
  { wort: 'springen', wortart: 'Verb', bezeichnung: 'Tunwort', iconKey: 'frog', beispielsatz: 'Frösche springen.' },
  { wort: 'Haus', wortart: 'Nomen', bezeichnung: 'Namenwort', iconKey: 'house', beispielsatz: 'Das Haus ist groß.' },
  { wort: 'lesen', wortart: 'Verb', bezeichnung: 'Tunwort', iconKey: 'book', beispielsatz: 'Ich lese ein Buch.' },
  { wort: 'Fisch', wortart: 'Nomen', bezeichnung: 'Namenwort', iconKey: 'fish', beispielsatz: 'Der Fisch schwimmt.' },
  { wort: 'klettern', wortart: 'Verb', bezeichnung: 'Tunwort', iconKey: 'tree', beispielsatz: 'Affen klettern hoch.' },
]

// ==========================================
// BUCHSTABEN-TRAINING (A–Z) FÜR DIE 1. KLASSE
// ==========================================

export interface BuchstabenTrainingEintrag {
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

export const BUCHSTABEN_TRAINING_LISTE_KLASSE_1: BuchstabenTrainingEintrag[] = [
  {
    buchstabeGross: 'A',
    buchstabeKlein: 'a',
    anzeige: 'A a',
    spurenText: 'A a A a',
    woerterReihe: ['Affe', 'Auto', 'Maus', 'Ball', 'Apfel'],
    zielBuchstaben: ['A', 'a'],
    vorkommenCount: 6,
    iconKey: 'apple',
    tipp: 'Spure zuerst das große A und das kleine a nach. Kreise dann alle A und a in den Wörtern ein!',
  },
  {
    buchstabeGross: 'M',
    buchstabeKlein: 'm',
    anzeige: 'M m',
    spurenText: 'M m M m',
    woerterReihe: ['Mama', 'Maus', 'Lama', 'Baum', 'Mond'],
    zielBuchstaben: ['M', 'm'],
    vorkommenCount: 7,
    iconKey: 'mouse',
    tipp: 'Spure das M und m nach. Kreise alle M und m in den Wörtern ein!',
  },
  {
    buchstabeGross: 'L',
    buchstabeKlein: 'l',
    anzeige: 'L l',
    spurenText: 'L l L l',
    woerterReihe: ['Lama', 'Ball', 'Igel', 'Blume', 'Roller'],
    zielBuchstaben: ['L', 'l'],
    vorkommenCount: 7,
    iconKey: 'lama',
    tipp: 'Spure das L und l nach. Finde alle L und l in den Wörtern!',
  },
  {
    buchstabeGross: 'O',
    buchstabeKlein: 'o',
    anzeige: 'O o',
    spurenText: 'O o O o',
    woerterReihe: ['Oma', 'Opa', 'Rose', 'Mond', 'Boot'],
    zielBuchstaben: ['O', 'o'],
    vorkommenCount: 6,
    iconKey: 'moon',
    tipp: 'Schreibe das runde O und o in die Zeile. Kreise alle O und o ein!',
  },
  {
    buchstabeGross: 'S',
    buchstabeKlein: 's',
    anzeige: 'S s',
    spurenText: 'S s S s',
    woerterReihe: ['Sonne', 'Esel', 'Haus', 'Fisch', 'Stern'],
    zielBuchstaben: ['S', 's'],
    vorkommenCount: 5,
    iconKey: 'sun',
    tipp: 'Spure die Schlangenbuchstaben S und s nach. Kreise alle S und s ein!',
  },
  {
    buchstabeGross: 'E',
    buchstabeKlein: 'e',
    anzeige: 'E e',
    spurenText: 'E e E e',
    woerterReihe: ['Esel', 'Ente', 'Rose', 'Katze', 'Stern'],
    zielBuchstaben: ['E', 'e'],
    vorkommenCount: 6,
    iconKey: 'footprints',
    tipp: 'Spure das E und e sorgfältig nach. Finde alle E und e!',
  },
  {
    buchstabeGross: 'I',
    buchstabeKlein: 'i',
    anzeige: 'I i',
    spurenText: 'I i I i',
    woerterReihe: ['Igel', 'Fisch', 'Bild', 'Pinsel', 'Schiff'],
    zielBuchstaben: ['I', 'i'],
    vorkommenCount: 5,
    iconKey: 'sparkles',
    tipp: 'Achte beim kleinen i auf den Punkt. Kreise alle I und i ein!',
  },
  {
    buchstabeGross: 'T',
    buchstabeKlein: 't',
    anzeige: 'T t',
    spurenText: 'T t T t',
    woerterReihe: ['Tafel', 'Tisch', 'Katze', 'Ente', 'Auto'],
    zielBuchstaben: ['T', 't'],
    vorkommenCount: 6,
    iconKey: 'fallback',
    tipp: 'Spure T und t gerade nach. Kreise alle T und t ein!',
  },
  {
    buchstabeGross: 'R',
    buchstabeKlein: 'r',
    anzeige: 'R r',
    spurenText: 'R r R r',
    woerterReihe: ['Rose', 'Roller', 'Frosch', 'Stern', 'Uhr'],
    zielBuchstaben: ['R', 'r'],
    vorkommenCount: 6,
    iconKey: 'flower',
    tipp: 'Spure R und r nach. Finde alle R und r in der Reihe!',
  },
  {
    buchstabeGross: 'F',
    buchstabeKlein: 'f',
    anzeige: 'F f',
    spurenText: 'F f F f',
    woerterReihe: ['Fisch', 'Frosch', 'Affe', 'Schiff', 'Feder'],
    zielBuchstaben: ['F', 'f'],
    vorkommenCount: 7,
    iconKey: 'fish',
    tipp: 'Spure das F und f nach. Kreise alle F und f ein!',
  },
  {
    buchstabeGross: 'B',
    buchstabeKlein: 'b',
    anzeige: 'B b',
    spurenText: 'B b B b',
    woerterReihe: ['Ball', 'Baum', 'Buch', 'Blume', 'Baby'],
    zielBuchstaben: ['B', 'b'],
    vorkommenCount: 6,
    iconKey: 'ball',
    tipp: 'Spure das B mit zwei Bäuchen und das kleine b mit einem Bauch nach!',
  },
  {
    buchstabeGross: 'P',
    buchstabeKlein: 'p',
    anzeige: 'P p',
    spurenText: 'P p P p',
    woerterReihe: ['Papa', 'Puppe', 'Pinsel', 'Apfel', 'Pilz'],
    zielBuchstaben: ['P', 'p'],
    vorkommenCount: 7,
    iconKey: 'mushroom',
    tipp: 'Achte auf den Keller beim kleinen p! Kreise alle P und p ein.',
  },
]

// ==========================================
// LAUTVERBINDUNGEN (ZWIELAUTE & MEHRGRAPHEME)
// ==========================================

export interface LautverbindungEintrag {
  laut: 'ei' | 'au' | 'eu' | 'sch' | 'ch' | 'st' | 'sp' | 'pf'
  anzeigeLaut: string
  wort: string
  lueckenWort: string
  fehlenderLaut: string
  optionen: string[]
  iconKey: string
  artikel: 'der' | 'die' | 'das'
  tipp?: string
}

export const LAUTVERBINDUNGEN_LISTE_KLASSE_1: LautverbindungEintrag[] = [
  { laut: 'ei', anzeigeLaut: 'Ei / ei', wort: 'Eis', lueckenWort: '_ _ s', fehlenderLaut: 'Ei', optionen: ['Ei', 'Au', 'Eu'], iconKey: 'sparkles', artikel: 'das' },
  { laut: 'ei', anzeigeLaut: 'Ei / ei', wort: 'Bein', lueckenWort: 'B _ _ n', fehlenderLaut: 'ei', optionen: ['ei', 'au', 'eu'], iconKey: 'fallback', artikel: 'das' },
  { laut: 'ei', anzeigeLaut: 'Ei / ei', wort: 'Seil', lueckenWort: 'S _ _ l', fehlenderLaut: 'ei', optionen: ['ei', 'au', 'eu'], iconKey: 'fallback', artikel: 'das' },
  { laut: 'au', anzeigeLaut: 'Au / au', wort: 'Maus', lueckenWort: 'M _ _ s', fehlenderLaut: 'au', optionen: ['au', 'ei', 'eu'], iconKey: 'mouse', artikel: 'die' },
  { laut: 'au', anzeigeLaut: 'Au / au', wort: 'Haus', lueckenWort: 'H _ _ s', fehlenderLaut: 'au', optionen: ['au', 'ei', 'eu'], iconKey: 'house', artikel: 'das' },
  { laut: 'au', anzeigeLaut: 'Au / au', wort: 'Baum', lueckenWort: 'B _ _ m', fehlenderLaut: 'au', optionen: ['au', 'ei', 'eu'], iconKey: 'tree', artikel: 'der' },
  { laut: 'au', anzeigeLaut: 'Au / au', wort: 'Auto', lueckenWort: '_ _ to', fehlenderLaut: 'Au', optionen: ['Au', 'Ei', 'Eu'], iconKey: 'car', artikel: 'das' },
  { laut: 'eu', anzeigeLaut: 'Eu / eu', wort: 'Eule', lueckenWort: '_ _ le', fehlenderLaut: 'Eu', optionen: ['Eu', 'Au', 'Ei'], iconKey: 'owl', artikel: 'die' },
  { laut: 'eu', anzeigeLaut: 'Eu / eu', wort: 'Feuer', lueckenWort: 'F _ _ er', fehlenderLaut: 'eu', optionen: ['eu', 'au', 'ei'], iconKey: 'sparkles', artikel: 'das' },
  { laut: 'sch', anzeigeLaut: 'Sch / sch', wort: 'Schaf', lueckenWort: '_ _ _ af', fehlenderLaut: 'Sch', optionen: ['Sch', 'St', 'Sp'], iconKey: 'fallback', artikel: 'das' },
  { laut: 'sch', anzeigeLaut: 'Sch / sch', wort: 'Fisch', lueckenWort: 'Fi _ _ _', fehlenderLaut: 'sch', optionen: ['sch', 'ch', 'st'], iconKey: 'fish', artikel: 'der' },
  { laut: 'sch', anzeigeLaut: 'Sch / sch', wort: 'Schere', lueckenWort: '_ _ _ ere', fehlenderLaut: 'Sch', optionen: ['Sch', 'Sp', 'St'], iconKey: 'scissors', artikel: 'die' },
  { laut: 'ch', anzeigeLaut: 'Ch / ch', wort: 'Buch', lueckenWort: 'Bu _ _', fehlenderLaut: 'ch', optionen: ['ch', 'sch', 'pf'], iconKey: 'book', artikel: 'das' },
  { laut: 'ch', anzeigeLaut: 'Ch / ch', wort: 'Dach', lueckenWort: 'Da _ _', fehlenderLaut: 'ch', optionen: ['ch', 'sch', 'st'], iconKey: 'house', artikel: 'das' },
  { laut: 'st', anzeigeLaut: 'St / st', wort: 'Stern', lueckenWort: '_ _ ern', fehlenderLaut: 'St', optionen: ['St', 'Sp', 'Sch'], iconKey: 'star', artikel: 'der' },
  { laut: 'st', anzeigeLaut: 'St / st', wort: 'Stift', lueckenWort: '_ _ ift', fehlenderLaut: 'St', optionen: ['St', 'Sp', 'Pf'], iconKey: 'pencil', artikel: 'der' },
  { laut: 'sp', anzeigeLaut: 'Sp / sp', wort: 'Spinne', lueckenWort: '_ _ inne', fehlenderLaut: 'Sp', optionen: ['Sp', 'St', 'Sch'], iconKey: 'fallback', artikel: 'die' },
  { laut: 'pf', anzeigeLaut: 'Pf / pf', wort: 'Pferd', lueckenWort: '_ _ erd', fehlenderLaut: 'Pf', optionen: ['Pf', 'St', 'Sp'], iconKey: '', artikel: 'das' },
  { laut: 'pf', anzeigeLaut: 'Pf / pf', wort: 'Apfel', lueckenWort: 'A _ _ el', fehlenderLaut: 'pf', optionen: ['pf', 'ch', 'st'], iconKey: 'apple', artikel: 'der' },
]

// ==========================================
// LESE-MAL-AUFTRÄGE FÜR DIE 1. KLASSE
// ==========================================

export interface LeseMalAuftragEintrag {
  satz: string
  auftrag: string
  silben: string[]
  iconKey: string
  zielFarbe: string
  farbHex: string
  loesungHinweis: string
}

export const LESE_MAL_AUFTRAEGE_LISTE_KLASSE_1: LeseMalAuftragEintrag[] = [
  {
    satz: 'Die Sonne scheint und ist gelb.',
    auftrag: 'Male die Sonne gelb aus.',
    silben: ['Die', 'Son', 'ne', 'scheint', 'und', 'ist', 'gelb.'],
    iconKey: 'sun',
    zielFarbe: 'gelb',
    farbHex: '#eab308',
    loesungHinweis: 'Sonne in kräftigem Gelb angemalt.',
  },
  {
    satz: 'Der Apfel ist rund und rot.',
    auftrag: 'Male den Apfel rot an.',
    silben: ['Der', 'Ap', 'fel', 'ist', 'rund', 'und', 'rot.'],
    iconKey: 'apple',
    zielFarbe: 'rot',
    farbHex: '#dc2626',
    loesungHinweis: 'Apfel in leuchtendem Rot ausgemalt.',
  },
  {
    satz: 'Der Fisch schwimmt und ist blau.',
    auftrag: 'Male den Fisch blau an.',
    silben: ['Der', 'Fisch', 'schwimmt', 'und', 'ist', 'blau.'],
    iconKey: 'fish',
    zielFarbe: 'blau',
    farbHex: '#2563eb',
    loesungHinweis: 'Fisch in klarem Blau koloriert.',
  },
  {
    satz: 'Der Baum hat eine grüne Krone.',
    auftrag: 'Male den Baum grün aus.',
    silben: ['Der', 'Baum', 'hat', 'ei', 'ne', 'grü', 'ne', 'Kro', 'ne.'],
    iconKey: 'tree',
    zielFarbe: 'grün',
    farbHex: '#16a34a',
    loesungHinweis: 'Baumkrone in sattem Grün ausgemalt.',
  },
  {
    satz: 'Der Stern leuchtet gelb am Himmel.',
    auftrag: 'Male den Stern gelb an.',
    silben: ['Der', 'Stern', 'leuch', 'tet', 'gelb', 'am', 'Him', 'mel.'],
    iconKey: 'star',
    zielFarbe: 'gelb',
    farbHex: '#eab308',
    loesungHinweis: 'Stern in goldgelber Farbe ausgefüllt.',
  },
  {
    satz: 'Das Haus hat ein rotes Dach.',
    auftrag: 'Male das Haus rot an.',
    silben: ['Das', 'Haus', 'hat', 'ein', 'ro', 'tes', 'Dach.'],
    iconKey: 'house',
    zielFarbe: 'rot',
    farbHex: '#dc2626',
    loesungHinweis: 'Hausdach in warmem Rot koloriert.',
  },
  {
    satz: 'Der Pilz hat einen braunen Hut.',
    auftrag: 'Male den Pilz braun an.',
    silben: ['Der', 'Pilz', 'hat', 'ei', 'nen', 'brau', 'nen', 'Hut.'],
    iconKey: 'mushroom',
    zielFarbe: 'braun',
    farbHex: '#92400e',
    loesungHinweis: 'Pilzhut in Natur-Braun angemalt.',
  },
  {
    satz: 'Die Blume duftet und ist rosa.',
    auftrag: 'Male die Blume rosa an.',
    silben: ['Die', 'Blu', 'me', 'duf', 'tet', 'und', 'ist', 'ro', 'sa.'],
    iconKey: 'flower',
    zielFarbe: 'rosa',
    farbHex: '#ec4899',
    loesungHinweis: 'Blütenblätter in zartem Rosa bemalt.',
  },
  {
    satz: 'Das Auto hupt und ist blau.',
    auftrag: 'Male das Auto blau aus.',
    silben: ['Das', 'Au', 'to', 'hupt', 'und', 'ist', 'blau.'],
    iconKey: 'car',
    zielFarbe: 'blau',
    farbHex: '#2563eb',
    loesungHinweis: 'Auto in kräftigem Blau koloriert.',
  },
  {
    satz: 'Der Frosch quakt und ist grün.',
    auftrag: 'Male den Frosch grün an.',
    silben: ['Der', 'Frosch', 'quakt', 'und', 'ist', 'grün.'],
    iconKey: 'frog',
    zielFarbe: 'grün',
    farbHex: '#16a34a',
    loesungHinweis: 'Frosch in lebendigem Grün ausgemalt.',
  },
]

// ==========================================
// ABSCHREIB-ÜBUNGEN FÜR DIE 1. KLASSE
// ==========================================

export interface AbschreibUebungEintrag {
  vorlageSatz: string
  silben: string[]
  woerterAnzahl: number
  tipp: string
  iconKey: string
}

export const ABSCHREIB_UEBUNGEN_LISTE_KLASSE_1: AbschreibUebungEintrag[] = [
  {
    vorlageSatz: 'Das Lama ist da.',
    silben: ['Das', 'La', 'ma', 'ist', 'da.'],
    woerterAnzahl: 4,
    tipp: 'Achte auf den großen Anfangsbuchstaben und den Punkt am Ende!',
    iconKey: 'lama',
  },
  {
    vorlageSatz: 'Die Katze schläft tief.',
    silben: ['Die', 'Kat', 'ze', 'schläft', 'tief.'],
    woerterAnzahl: 4,
    tipp: 'Denke an den Abstand zwischen den Wörtern!',
    iconKey: 'cat',
  },
  {
    vorlageSatz: 'Der Hund bellt laut.',
    silben: ['Der', 'Hund', 'bellt', 'laut.'],
    woerterAnzahl: 4,
    tipp: 'Schreibe sauber in die Zeilen Dach, Wohnzimmer und Keller.',
    iconKey: 'dog',
  },
  {
    vorlageSatz: 'Mama malt ein Haus.',
    silben: ['Ma', 'ma', 'malt', 'ein', 'Haus.'],
    woerterAnzahl: 4,
    tipp: 'Mama und Haus werden mit großem Buchstaben geschrieben.',
    iconKey: 'house',
  },
  {
    vorlageSatz: 'Die Sonne scheint warm.',
    silben: ['Die', 'Son', 'ne', 'scheint', 'warm.'],
    woerterAnzahl: 4,
    tipp: 'Lies das Wort erst ganz, bevor du es aufschreibst.',
    iconKey: 'sun',
  },
  {
    vorlageSatz: 'Wir lesen ein Buch.',
    silben: ['Wir', 'le', 'sen', 'ein', 'Buch.'],
    woerterAnzahl: 4,
    tipp: 'Setze nach dem letzten Wort einen deutlichen Punkt.',
    iconKey: 'book',
  },
  {
    vorlageSatz: 'Der Fisch schwimmt schnell.',
    silben: ['Der', 'Fisch', 'schwimmt', 'schnell.'],
    woerterAnzahl: 4,
    tipp: 'Achte auf die Buchstaben mit Unterlängen (Keller)!',
    iconKey: 'fish',
  },
  {
    vorlageSatz: 'Der Apfel ist rot und süß.',
    silben: ['Der', 'Ap', 'fel', 'ist', 'rot', 'und', 'süß.'],
    woerterAnzahl: 6,
    tipp: 'Lass zwischen jedem Wort genau einen Fingerbreit Platz.',
    iconKey: 'apple',
  },
  {
    vorlageSatz: 'Papa fährt ein blaues Auto.',
    silben: ['Pa', 'pa', 'fährt', 'ein', 'blau', 'es', 'Au', 'to.'],
    woerterAnzahl: 5,
    tipp: 'Schreibe den Satz ruhig und fehlerfrei ab.',
    iconKey: 'car',
  },
  {
    vorlageSatz: 'Ein kleiner Frosch hüpft.',
    silben: ['Ein', 'klei', 'ner', 'Frosch', 'hüpft.'],
    woerterAnzahl: 4,
    tipp: 'Vergiss nicht das p im Keller bei hüpft!',
    iconKey: 'frog',
  },
]

// ==========================================
// GROSS- UND KLEINSCHREIBUNG FÜR DIE 1. KLASSE
// ==========================================

export interface GrossKleinschreibungKorrektur {
  wortFalsch: string
  wortRichtig: string
  grund: 'Satzanfang' | 'Namenwort'
}

export interface GrossKleinschreibungEintrag {
  fehlerSatz: string
  korrekterSatz: string
  korrekturen: GrossKleinschreibungKorrektur[]
  iconKey: string
  erklaerung: string
}

export const GROSS_KLEINSCHREIBUNG_LISTE_KLASSE_1: GrossKleinschreibungEintrag[] = [
  {
    fehlerSatz: 'das lama frisst gras.',
    korrekterSatz: 'Das Lama frisst Gras.',
    korrekturen: [
      { wortFalsch: 'das', wortRichtig: 'Das', grund: 'Satzanfang' },
      { wortFalsch: 'lama', wortRichtig: 'Lama', grund: 'Namenwort' },
      { wortFalsch: 'gras', wortRichtig: 'Gras', grund: 'Namenwort' },
    ],
    iconKey: 'lama',
    erklaerung: 'Das steht am Satzanfang (groß). Lama und Gras sind Namenwörter (groß).',
  },
  {
    fehlerSatz: 'der hund bellt laut.',
    korrekterSatz: 'Der Hund bellt laut.',
    korrekturen: [
      { wortFalsch: 'der', wortRichtig: 'Der', grund: 'Satzanfang' },
      { wortFalsch: 'hund', wortRichtig: 'Hund', grund: 'Namenwort' },
    ],
    iconKey: 'dog',
    erklaerung: 'Der steht am Satzanfang (groß). Hund ist ein Tier und Namenwort (groß).',
  },
  {
    fehlerSatz: 'die sonne scheint hell.',
    korrekterSatz: 'Die Sonne scheint hell.',
    korrekturen: [
      { wortFalsch: 'die', wortRichtig: 'Die', grund: 'Satzanfang' },
      { wortFalsch: 'sonne', wortRichtig: 'Sonne', grund: 'Namenwort' },
    ],
    iconKey: 'sun',
    erklaerung: 'Die ist der Satzanfang (groß). Sonne ist ein Ding/Namenwort (groß).',
  },
  {
    fehlerSatz: 'mama malt eine blume.',
    korrekterSatz: 'Mama malt eine Blume.',
    korrekturen: [
      { wortFalsch: 'mama', wortRichtig: 'Mama', grund: 'Satzanfang' },
      { wortFalsch: 'blume', wortRichtig: 'Blume', grund: 'Namenwort' },
    ],
    iconKey: 'flower',
    erklaerung: 'Mama ist Satzanfang und Person (groß). Blume ist eine Pflanze/Namenwort (groß).',
  },
  {
    fehlerSatz: 'im garten steht ein baum.',
    korrekterSatz: 'Im Garten steht ein Baum.',
    korrekturen: [
      { wortFalsch: 'im', wortRichtig: 'Im', grund: 'Satzanfang' },
      { wortFalsch: 'garten', wortRichtig: 'Garten', grund: 'Namenwort' },
      { wortFalsch: 'baum', wortRichtig: 'Baum', grund: 'Namenwort' },
    ],
    iconKey: 'tree',
    erklaerung: 'Im steht am Satzanfang (groß). Garten und Baum sind Namenwörter (groß).',
  },
  {
    fehlerSatz: 'das auto fährt schnell.',
    korrekterSatz: 'Das Auto fährt schnell.',
    korrekturen: [
      { wortFalsch: 'das', wortRichtig: 'Das', grund: 'Satzanfang' },
      { wortFalsch: 'auto', wortRichtig: 'Auto', grund: 'Namenwort' },
    ],
    iconKey: 'car',
    erklaerung: 'Das ist der Satzanfang (groß). Auto ist ein Fahrzeug/Namenwort (groß).',
  },
  {
    fehlerSatz: 'wir lesen ein buch.',
    korrekterSatz: 'Wir lesen ein Buch.',
    korrekturen: [
      { wortFalsch: 'wir', wortRichtig: 'Wir', grund: 'Satzanfang' },
      { wortFalsch: 'buch', wortRichtig: 'Buch', grund: 'Namenwort' },
    ],
    iconKey: 'book',
    erklaerung: 'Wir steht am Satzanfang (groß). Buch ist ein Gegenstand/Namenwort (groß).',
  },
  {
    fehlerSatz: 'die katze fängt eine maus.',
    korrekterSatz: 'Die Katze fängt eine Maus.',
    korrekturen: [
      { wortFalsch: 'die', wortRichtig: 'Die', grund: 'Satzanfang' },
      { wortFalsch: 'katze', wortRichtig: 'Katze', grund: 'Namenwort' },
      { wortFalsch: 'maus', wortRichtig: 'Maus', grund: 'Namenwort' },
    ],
    iconKey: 'cat',
    erklaerung: 'Die ist Satzanfang (groß). Katze und Maus sind Tiere/Namenwörter (groß).',
  },
]

