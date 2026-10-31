import React from 'react';

export interface SilbenTextProps {
  text?: string;
  silben?: string[];
  silbenschriftAktiv?: boolean;
  isBwMode?: boolean;
  className?: string;
  size?: 'sm' | 'base' | 'lg' | 'xl' | '2xl';
}

/**
 * Umfangreiches, deterministisches Silbenwörterbuch für den Grundwortschatz
 * der 1. Klasse (nach LehrplanPLUS Bayern & gängigen Fibeln wie Mildenberger / ABC der Tiere / Zebra).
 */
export const GERMAN_GRUNDWORT_SYLLABLES: Record<string, string[]> = {
  // A
  'affe': ['Af', 'fe'],
  'affen': ['Af', 'fen'],
  'ampel': ['Am', 'pel'],
  'ameise': ['A', 'mei', 'se'],
  'apfel': ['Ap', 'fel'],
  'äpfel': ['Äp', 'fel'],
  'ast': ['Ast'],
  'äste': ['Äs', 'te'],
  'auto': ['Au', 'to'],
  'autos': ['Au', 'tos'],
  'abend': ['A', 'bend'],
  'alle': ['al', 'le'],
  'alles': ['al', 'les'],
  'alt': ['alt'],
  'am': ['am'],
  'an': ['an'],
  'antwort': ['Ant', 'wort'],
  'arzt': ['Arzt'],
  'auge': ['Au', 'ge'],
  'augen': ['Au', 'gen'],
  'arm': ['Arm'],
  'arme': ['Ar', 'me'],

  // B
  'baby': ['Ba', 'by'],
  'ball': ['Ball'],
  'bälle': ['Bäl', 'le'],
  'banane': ['Ba', 'na', 'ne'],
  'bananen': ['Ba', 'na', 'nen'],
  'bank': ['Bank'],
  'bär': ['Bär'],
  'bären': ['Bä', 'ren'],
  'baer': ['Baer'],
  'baum': ['Baum'],
  'bäume': ['Bäu', 'me'],
  'bein': ['Bein'],
  'beine': ['Bei', 'ne'],
  'bett': ['Bett'],
  'betten': ['Bet', 'ten'],
  'biene': ['Bie', 'ne'],
  'bienen': ['Bie', 'nen'],
  'bild': ['Bild'],
  'bilder': ['Bil', 'der'],
  'birne': ['Bir', 'ne'],
  'birnen': ['Bir', 'nen'],
  'blatt': ['Blatt'],
  'blätter': ['Blät', 'ter'],
  'blau': ['blau'],
  'blaue': ['blau', 'e'],
  'bleistift': ['Blei', 'stift'],
  'bleistifte': ['Blei', 'stif', 'te'],
  'blume': ['Blu', 'me'],
  'blumen': ['Blu', 'men'],
  'bluse': ['Blu', 'se'],
  'boot': ['Boot'],
  'boote': ['Boo', 'te'],
  'brot': ['Brot'],
  'brote': ['Bro', 'te'],
  'bruder': ['Bru', 'der'],
  'brüder': ['Brü', 'der'],
  'buch': ['Buch'],
  'bücher': ['Bü', 'cher'],
  'bus': ['Bus'],
  'busse': ['Bus', 'se'],

  // C
  'clown': ['Clown'],
  'clowns': ['Clowns'],
  'computer': ['Com', 'pu', 'ter'],

  // D
  'dach': ['Dach'],
  'dächer': ['Dä', 'cher'],
  'dame': ['Da', 'me'],
  'danke': ['Dan', 'ke'],
  'das': ['das'],
  'daumen': ['Dau', 'men'],
  'decke': ['De', 'cke'],
  'decken': ['De', 'cken'],
  'dein': ['dein'],
  'deine': ['dei', 'ne'],
  'der': ['der'],
  'die': ['die'],
  'dir': ['dir'],
  'doch': ['doch'],
  'dort': ['dort'],
  'drache': ['Dra', 'che'],
  'drachen': ['Dra', 'chen'],
  'drei': ['drei'],
  'du': ['du'],

  // E
  'ecke': ['E', 'cke'],
  'ei': ['Ei'],
  'eier': ['Ei', 'er'],
  'eimer': ['Ei', 'mer'],
  'ein': ['ein'],
  'eine': ['ei', 'ne'],
  'einen': ['ei', 'nen'],
  'einem': ['ei', 'nem'],
  'einer': ['ei', 'ner'],
  'eines': ['ei', 'nes'],
  'eins': ['eins'],
  'eis': ['Eis'],
  'elefant': ['E', 'le', 'fant'],
  'elefanten': ['E', 'le', 'fan', 'ten'],
  'eltern': ['El', 'tern'],
  'ende': ['En', 'de'],
  'ente': ['En', 'te'],
  'enten': ['En', 'ten'],
  'erde': ['Er', 'de'],
  'es': ['es'],
  'esel': ['E', 'sel'],
  'essen': ['es', 'sen'],
  'eule': ['Eu', 'le'],
  'eulen': ['Eu', 'len'],

  // F
  'fahrrad': ['Fahr', 'rad'],
  'fahrräder': ['Fahr', 'rä', 'der'],
  'familie': ['Fa', 'mi', 'lie'],
  'feder': ['Fe', 'der'],
  'federn': ['Fe', 'dern'],
  'fenster': ['Fens', 'ter'],
  'ferien': ['Fe', 'ri', 'en'],
  'fest': ['Fest'],
  'feuer': ['Feu', 'er'],
  'finger': ['Fin', 'ger'],
  'fisch': ['Fisch'],
  'fische': ['Fi', 'sche'],
  'flasche': ['Fla', 'sche'],
  'flaschen': ['Fla', 'schen'],
  'fliege': ['Flie', 'ge'],
  'fliegen': ['flie', 'gen'],
  'flugzeug': ['Flug', 'zeug'],
  'fluss': ['Fluss'],
  'flüsse': ['Flüs', 'se'],
  'foto': ['Fo', 'to'],
  'fotos': ['Fo', 'tos'],
  'frau': ['Frau'],
  'frauen': ['Frau', 'en'],
  'frei': ['frei'],
  'fressen': ['fres', 'sen'],
  'frisst': ['frisst'],
  'freund': ['Freund'],
  'freunde': ['Freun', 'de'],
  'frisch': ['frisch'],
  'frosch': ['Frosch'],
  'frösche': ['Frö', 'sche'],
  'frühling': ['Früh', 'ling'],
  'fuchs': ['Fuchs'],
  'füchse': ['Füch', 'se'],
  'fuß': ['Fuß'],
  'füße': ['Fü', 'ße'],
  'fuss': ['Fuss'],
  'fuesse': ['Fues', 'se'],
  'fußball': ['Fuß', 'ball'],

  // G
  'gabel': ['Ga', 'bel'],
  'gabeln': ['Ga', 'beln'],
  'ganz': ['ganz'],
  'garten': ['Gar', 'ten'],
  'gärten': ['Gär', 'ten'],
  'gast': ['Gast'],
  'gäste': ['Gäs', 'te'],
  'geben': ['ge', 'ben'],
  'gibt': ['gibt'],
  'gelb': ['gelb'],
  'gelbe': ['gel', 'be'],
  'geld': ['Geld'],
  'gemüse': ['Ge', 'mü', 'se'],
  'geschenk': ['Ge', 'schenk'],
  'geschenke': ['Ge', 'schen', 'ke'],
  'gesicht': ['Ge', 'sicht'],
  'giraffe': ['Gi', 'raf', 'fe'],
  'giraffen': ['Gi', 'raf', 'fen'],
  'glas': ['Glas'],
  'gläser': ['Glä', 'ser'],
  'glocke': ['Glo', 'cke'],
  'glocken': ['Glo', 'cken'],
  'glück': ['Glück'],
  'gold': ['Gold'],
  'gras': ['Gras'],
  'groß': ['groß'],
  'große': ['gro', 'ße'],
  'gross': ['gross'],
  'grün': ['grün'],
  'grüne': ['grü', 'ne'],
  'gut': ['gut'],
  'gute': ['gu', 'te'],

  // H
  'haare': ['Haa', 're'],
  'hahn': ['Hahn'],
  'halb': ['halb'],
  'hallo': ['Hal', 'lo'],
  'hals': ['Hals'],
  'halten': ['hal', 'ten'],
  'hand': ['Hand'],
  'hände': ['Hän', 'de'],
  'hase': ['Ha', 'se'],
  'hasen': ['Ha', 'sen'],
  'haus': ['Haus'],
  'häuser': ['Häu', 'ser'],
  'heft': ['Heft'],
  'hefte': ['Hef', 'te'],
  'heiß': ['heiß'],
  'hemd': ['Hemd'],
  'hemden': ['Hem', 'den'],
  'herbst': ['Herbst'],
  'herz': ['Herz'],
  'herzen': ['Her', 'zen'],
  'heute': ['heu', 'te'],
  'hier': ['hier'],
  'himmel': ['Him', 'mel'],
  'hinter': ['hin', 'ter'],
  'hoch': ['hoch'],
  'hose': ['Ho', 'se'],
  'hosen': ['Ho', 'sen'],
  'huhn': ['Huhn'],
  'hühner': ['Hüh', 'ner'],
  'hund': ['Hund'],
  'hunde': ['Hun', 'de'],
  'hut': ['Hut'],
  'hüte': ['Hü', 'te'],

  // I
  'ich': ['ich'],
  'igel': ['I', 'gel'],
  'ihr': ['ihr'],
  'ihre': ['ih', 're'],
  'immer': ['im', 'mer'],
  'in': ['in'],
  'insel': ['In', 'sel'],
  'inseln': ['In', 'seln'],
  'ist': ['ist'],

  // J
  'jacke': ['Ja', 'cke'],
  'jacken': ['Ja', 'cken'],
  'jahr': ['Jahr'],
  'jahre': ['Jah', 're'],
  'junge': ['Jun', 'ge'],
  'jungen': ['Jun', 'gen'],

  // K
  'käfer': ['Kä', 'fer'],
  'kaffee': ['Kaf', 'fee'],
  'kamel': ['Ka', 'mel'],
  'kamm': ['Kamm'],
  'käse': ['Kä', 'se'],
  'katze': ['Kat', 'ze'],
  'katzen': ['Kat', 'zen'],
  'keller': ['Kel', 'ler'],
  'kerze': ['Ker', 'ze'],
  'kerzen': ['Ker', 'zen'],
  'kette': ['Ket', 'te'],
  'ketten': ['Ket', 'ten'],
  'kind': ['Kind'],
  'kinder': ['Kin', 'der'],
  'kino': ['Ki', 'no'],
  'kirsche': ['Kir', 'sche'],
  'kirschen': ['Kir', 'schen'],
  'kiste': ['Kis', 'te'],
  'kisten': ['Kis', 'ten'],
  'klasse': ['Klas', 'se'],
  'kleid': ['Kleid'],
  'kleider': ['Klei', 'der'],
  'klein': ['klein'],
  'kleine': ['klei', 'ne'],
  'klettern': ['klet', 'tern'],
  'klingel': ['Klin', 'gel'],
  'knie': ['Knie'],
  'koffer': ['Kof', 'fer'],
  'könig': ['Kö', 'nig'],
  'könige': ['Kö', 'ni', 'ge'],
  'kopf': ['Kopf'],
  'köpfe': ['Köp', 'fe'],
  'korb': ['Korb'],
  'körbe': ['Kör', 'be'],
  'krone': ['Kro', 'ne'],
  'kronen': ['Kro', 'nen'],
  'krokodil': ['Kro', 'ko', 'dil'],
  'krokodile': ['Kro', 'ko', 'di', 'le'],
  'küche': ['Kü', 'che'],
  'küchen': ['Kü', 'chen'],
  'kuchen': ['Ku', 'chen'],
  'kuh': ['Kuh'],
  'kühe': ['Kü', 'he'],

  // L
  'lama': ['La', 'ma'],
  'lamas': ['La', 'mas'],
  'lampe': ['Lam', 'pe'],
  'lampen': ['Lam', 'pen'],
  'land': ['Land'],
  'lang': ['lang'],
  'lange': ['lan', 'ge'],
  'langsam': ['lang', 'sam'],
  'leben': ['le', 'ben'],
  'lehrer': ['Leh', 'rer'],
  'lehrerin': ['Leh', 're', 'rin'],
  'leicht': ['leicht'],
  'lernen': ['ler', 'nen'],
  'lesen': ['le', 'sen'],
  'liest': ['liest'],
  'licht': ['Licht'],
  'lichter': ['Lich', 'ter'],
  'lied': ['Lied'],
  'lieder': ['Lie', 'der'],
  'löffel': ['Löf', 'fel'],
  'löwe': ['Lö', 'we'],
  'löwen': ['Lö', 'wen'],
  'luft': ['Luft'],
  'lustig': ['lus', 'tig'],

  // M
  'mädchen': ['Mäd', 'chen'],
  'malen': ['ma', 'len'],
  'malt': ['malt'],
  'mama': ['Ma', 'ma'],
  'mann': ['Mann'],
  'männer': ['Män', 'ner'],
  'mantel': ['Man', 'tel'],
  'maus': ['Maus'],
  'mäuse': ['Mäu', 'se'],
  'meer': ['Meer'],
  'messer': ['Mes', 'ser'],
  'milch': ['Milch'],
  'minute': ['Mi', 'nu', 'te'],
  'minuten': ['Mi', 'nu', 'ten'],
  'mittag': ['Mit', 'tag'],
  'mond': ['Mond'],
  'monde': ['Mon', 'de'],
  'morgen': ['Mor', 'gen'],
  'mund': ['Mund'],
  'musik': ['Mu', 'sik'],
  'mutter': ['Mut', 'ter'],
  'mütter': ['Müt', 'ter'],
  'mütze': ['Müt', 'ze'],
  'mützen': ['Müt', 'zen'],

  // N
  'nach': ['nach'],
  'nacht': ['Nacht'],
  'nadel': ['Na', 'del'],
  'nadeln': ['Na', 'deln'],
  'nase': ['Na', 'se'],
  'nasen': ['Na', 'sen'],
  'nass': ['nass'],
  'nest': ['Nest'],
  'nester': ['Nes', 'ter'],
  'neu': ['neu'],
  'neue': ['neu', 'e'],
  'nicht': ['nicht'],
  'nuss': ['Nuss'],
  'nüsse': ['Nüs', 'se'],

  // O
  'obst': ['Obst'],
  'ohr': ['Ohr'],
  'ohren': ['Oh', 'ren'],
  'oma': ['O', 'ma'],
  'omas': ['O', 'mas'],
  'onkel': ['On', 'kel'],
  'opa': ['O', 'pa'],
  'opas': ['O', 'pas'],
  'orange': ['O', 'ran', 'ge'],
  'orangen': ['O', 'ran', 'gen'],

  // P
  'paket': ['Pa', 'ket'],
  'pakete': ['Pa', 'ke', 'te'],
  'papier': ['Pa', 'pier'],
  'papagei': ['Pa', 'pa', 'gei'],
  'park': ['Park'],
  'pause': ['Pau', 'se'],
  'pausen': ['Pau', 'sen'],
  'pferd': ['Pferd'],
  'pferde': ['Pfer', 'de'],
  'pilz': ['Pilz'],
  'pilze': ['Pil', 'ze'],
  'pinsel': ['Pin', 'sel'],
  'pirat': ['Pi', 'rat'],
  'piraten': ['Pi', 'ra', 'ten'],
  'pizza': ['Piz', 'za'],
  'platz': ['Platz'],
  'plakat': ['Pla', 'kat'],
  'puppe': ['Pup', 'pe'],
  'puppen': ['Pup', 'pen'],

  // Q
  'quakt': ['quakt'],
  'quaken': ['qua', 'ken'],
  'qualle': ['Qual', 'le'],
  'quallen': ['Qual', 'len'],
  'quark': ['Quark'],
  'quelle': ['Quel', 'le'],
  'quellen': ['Quel', 'len'],
  'quatsch': ['Quatsch'],
  'bequem': ['be', 'quem'],

  // R
  'rad': ['Rad'],
  'rakete': ['Ra', 'ke', 'te'],
  'raketen': ['Ra', 'ke', 'ten'],
  'regen': ['Re', 'gen'],
  'regenbogen': ['Re', 'gen', 'bo', 'gen'],
  'roller': ['Rol', 'ler'],
  'rose': ['Ro', 'se'],
  'rosen': ['Ro', 'sen'],
  'rot': ['rot'],
  'rote': ['ro', 'te'],

  // S
  'salat': ['Sa', 'lat'],
  'sand': ['Sand'],
  'schaf': ['Schaf'],
  'schafe': ['Scha', 'fe'],
  'schere': ['Sche', 're'],
  'scheren': ['Sche', 'ren'],
  'schiff': ['Schiff'],
  'schiffe': ['Schif', 'fe'],
  'schildkröte': ['Schild', 'krö', 'te'],
  'schlange': ['Schlan', 'ge'],
  'schlangen': ['Schlan', 'gen'],
  'schloss': ['Schloss'],
  'schmetterling': ['Schmet', 'ter', 'ling'],
  'schmetterlinge': ['Schmet', 'ter', 'lin', 'ge'],
  'schnee': ['Schnee'],
  'schneemann': ['Schnee', 'mann'],
  'schokolade': ['Scho', 'ko', 'la', 'de'],
  'schön': ['schön'],
  'schöne': ['schö', 'ne'],
  'schuh': ['Schuh'],
  'schuhe': ['Schu', 'he'],
  'schule': ['Schu', 'le'],
  'schulen': ['Schu', 'len'],
  'schultasche': ['Schul', 'ta', 'sche'],
  'schwein': ['Schwein'],
  'schweine': ['Schwei', 'ne'],
  'schwester': ['Schwes', 'ter'],
  'schwestern': ['Schwes', 'tern'],
  'schwimmen': ['schwim', 'men'],
  'schwimmt': ['schwimmt'],
  'see': ['See'],
  'seife': ['Sei', 'fe'],
  'sofa': ['So', 'fa'],
  'sonne': ['Son', 'ne'],
  'spiel': ['Spiel'],
  'spielen': ['spie', 'len'],
  'spielt': ['spielt'],
  'stadt': ['Stadt'],
  'stein': ['Stein'],
  'steine': ['Stei', 'ne'],
  'stern': ['Stern'],
  'sterne': ['Ster', 'ne'],
  'stift': ['Stift'],
  'stifte': ['Stif', 'te'],
  'straße': ['Stra', 'ße'],
  'strumpf': ['Strumpf'],
  'strümpfe': ['Strümp', 'fe'],
  'stuhl': ['Stuhl'],
  'stühle': ['Stüh', 'le'],
  'suppe': ['Sup', 'pe'],
  'suppen': ['Sup', 'pen'],

  // T
  'tafel': ['Ta', 'fel'],
  'tafeln': ['Ta', 'feln'],
  'tag': ['Tag'],
  'tage': ['Ta', 'ge'],
  'tante': ['Tan', 'te'],
  'tanten': ['Tan', 'ten'],
  'tasche': ['Ta', 'sche'],
  'taschen': ['Ta', 'schen'],
  'tasse': ['Tas', 'se'],
  'tassen': ['Tas', 'sen'],
  'teller': ['Tel', 'ler'],
  'teppich': ['Tep', 'pich'],
  'tiger': ['Ti', 'ger'],
  'tisch': ['Tisch'],
  'tische': ['Ti', 'sche'],
  'tochter': ['Toch', 'ter'],
  'tomate': ['To', 'ma', 'te'],
  'tomaten': ['To', 'ma', 'ten'],
  'topf': ['Topf'],
  'töpfe': ['Töp', 'fe'],
  'treppe': ['Trep', 'pe'],
  'treppen': ['Trep', 'pen'],
  'tuch': ['Tuch'],
  'tür': ['Tür'],
  'türen': ['Tü', 'ren'],

  // U
  'uhr': ['Uhr'],
  'uhren': ['Uh', 'ren'],
  'und': ['und'],

  // V
  'vater': ['Va', 'ter'],
  'väter': ['Vä', 'ter'],
  'vogel': ['Vo', 'gel'],
  'vögel': ['Vö', 'gel'],
  'von': ['von'],
  'vor': ['vor'],

  // W
  'wald': ['Wald'],
  'wälder': ['Wäl', 'der'],
  'wasser': ['Was', 'ser'],
  'weg': ['Weg'],
  'weihnachten': ['Weih', 'nach', 'ten'],
  'weiß': ['weiß'],
  'wiese': ['Wie', 'se'],
  'wiesen': ['Wie', 'sen'],
  'wind': ['Wind'],
  'winter': ['Win', 'ter'],
  'wir': ['wir'],
  'wo': ['wo'],
  'wolf': ['Wolf'],
  'wölfe': ['Wöl', 'fe'],
  'wolke': ['Wol', 'ke'],
  'wolken': ['Wol', 'ken'],
  'wurst': ['Wurst'],

  // Z
  'zahn': ['Zahn'],
  'zähne': ['Zäh', 'ne'],
  'zebra': ['Ze', 'bra'],
  'zebras': ['Ze', 'bras'],
  'zeit': ['Zeit'],
  'zelt': ['Zelt'],
  'zelte': ['Zel', 'te'],
  'zimmer': ['Zim', 'mer'],
  'zitrone': ['Zi', 'tro', 'ne'],
  'zitronen': ['Zi', 'tro', 'nen'],
  'zoo': ['Zoo'],
  'zug': ['Zug'],
  'züge': ['Zü', 'ge'],
  'zunge': ['Zun', 'ge'],
  'zwei': ['zwei'],
  'zwerg': ['Zwerg'],
};

/**
 * Regelbasierter Silbentrenner für deutsche Wörter.
 * Berücksichtigt Vokal-Kerne, Diphthonge und deutsche Silbentrennungsregeln
 * (Einzellaut-Konsonant vor Vokal wandert zur Folgesilbe, Konsonantengruppen
 * wie 'sch', 'ch' bleiben ungetrennt, 'ck' bleibt beisammen, Konsonantencluster werden
 * vor dem letzten Konsonanten getrennt).
 */
export function syllabifyWord(rawWord: string): string[] {
  if (!rawWord || rawWord.trim().length === 0) return [];
  const word = rawWord.trim();

  // 1. Bereits getrennte Wörter (z.B. "To-ma-te", "To·ma·te", "To•ma·te", "To/ma/te")
  if (/[-·•/]/.test(word)) {
    const parts = word.split(/[-·•/]+/).filter(Boolean);
    if (parts.length > 0) return parts;
  }

  // 2. Wörterbuch-Abfrage
  const lower = word.toLowerCase();
  const dictHit = GERMAN_GRUNDWORT_SYLLABLES[lower];
  if (dictHit) {
    // Groß-/Kleinschreibung des Originalworts auf die Silben übertragen
    return restoreCapitalization(word, dictHit);
  }

  // Sehr kurze Wörter (<= 3 Buchstaben) sind meist einsilbig
  if (word.length <= 3) {
    return [word];
  }

  // 3. Vokal-Kerne identifizieren
  // Diphthonge werden als Einheit behandelt: ei, ai, au, eu, äu, ie, ui, ey, ay
  // 'u' nach 'q'/'Q' ist im Deutschen Teil des Konsonanten /kv/ und kein Vokalkern (z.B. quakt, Qualle)
  const vowelRegex = /(ei|ai|au|eu|äu|ie|ui|ey|ay|(?<![qQ])[uU]|[aeioäöüyAEIOÄÖÜY])/g;
  const nuclei: { start: number; end: number; text: string }[] = [];
  let match: RegExpExecArray | null;

  while ((match = vowelRegex.exec(word)) !== null) {
    nuclei.push({
      start: match.index,
      end: match.index + match[0].length,
      text: match[0],
    });
  }

  // Bei höchstens 1 Vokalkern ist das Wort einsilbig
  if (nuclei.length <= 1) {
    return [word];
  }

  // 4. Silbentrennung zwischen aufeinanderfolgenden Vokalkernen
  const cutPoints: number[] = [];

  for (let i = 0; i < nuclei.length - 1; i++) {
    const currentNucleus = nuclei[i];
    const nextNucleus = nuclei[i + 1];

    const betweenStart = currentNucleus.end;
    const betweenEnd = nextNucleus.start;
    const consonantCluster = word.slice(betweenStart, betweenEnd);

    if (consonantCluster.length === 0) {
      // Hiatus (z. B. "Mu-se-um", "Fa-mi-li-e")
      cutPoints.push(betweenStart);
    } else if (consonantCluster.length === 1) {
      // Genau ein Konsonant: wandert zur Folgesilbe (z. B. "La-ma", "So-fa", "Ha-se")
      cutPoints.push(betweenStart);
    } else {
      // Mehrere Konsonanten:
      // Unzertrennliche Grapheme: sch, ch, ph, th, qu, ck
      const lowerCluster = consonantCluster.toLowerCase();

      if (lowerCluster === 'sch' || lowerCluster === 'ch' || lowerCluster === 'ph' || lowerCluster === 'th' || lowerCluster === 'qu' || lowerCluster === 'ck') {
        // Das Graphem bleibt zusammen und geht zur Folgesilbe (z. B. "Ta-sche", "Dra-che", "Bä-cker")
        cutPoints.push(betweenStart);
      } else if (lowerCluster.endsWith('sch')) {
        // Z.B. "Flasche" -> "Fla-sche" oder "menschlich" -> "mensch-lich"
        const splitOffset = consonantCluster.length - 3;
        cutPoints.push(betweenStart + splitOffset);
      } else if (lowerCluster.endsWith('ch') || lowerCluster.endsWith('ck') || lowerCluster.endsWith('ph') || lowerCluster.endsWith('th') || lowerCluster.endsWith('qu')) {
        const splitOffset = consonantCluster.length - 2;
        cutPoints.push(betweenStart + splitOffset);
      } else {
        // Standardregel der deutschen Silbentrennung:
        // Alle Konsonanten bis auf den letzten bleiben bei der vorderen Silbe,
        // der letzte Konsonant wandert zur Folgesilbe (z. B. "Gar-ten", "Kat-ze", "Win-ter", "Fens-ter", "Was-ser")
        const splitOffset = consonantCluster.length - 1;
        cutPoints.push(betweenStart + splitOffset);
      }
    }
  }

  // Silben anhand der Trennstellen zuschneiden
  const syllables: string[] = [];
  let prev = 0;
  for (const pt of cutPoints) {
    syllables.push(word.slice(prev, pt));
    prev = pt;
  }
  syllables.push(word.slice(prev));

  return syllables.filter((s) => s.length > 0);
}

/**
 * Überträgt die ursprüngliche Groß-/Kleinschreibung des Eingabeworts auf das Silben-Array.
 */
function restoreCapitalization(originalWord: string, syllables: string[]): string[] {
  let charIndex = 0;
  return syllables.map((syl) => {
    let result = '';
    for (let i = 0; i < syl.length; i++) {
      const origChar = originalWord[charIndex];
      result += origChar !== undefined ? origChar : syl[i];
      charIndex++;
    }
    return result;
  });
}

export interface TextToken {
  text: string;
  isWord: boolean;
  isWhitespace?: boolean;
  syllables?: string[];
}

/**
 * Zerlegt einen Satz oder Freitext deterministisch in Wort-, Leerzeichen- und Trennzeichen-Tokens.
 * Trennt Leerzeichen strikt von Satzzeichen, damit im DOM zwischen allen Wörtern
 * echte, breite Leerzeichen garantiert erhalten bleiben.
 */
export function tokenizeSentence(input: string): TextToken[] {
  if (!input) return [];

  // Erkennt:
  // 1. Wörter (Buchstaben inkl. deutscher Umlaute/ß, optional mit internen Silbentrennern ·•-/)
  // 2. Whitespace (Leerzeichen, Tabs, Umbrüche)
  // 3. Satzzeichen und sonstige Trennzeichen einzeln oder in Gruppen
  const tokenRegex = /([a-zA-ZäöüÄÖÜß]+(?:[·•\-/][a-zA-ZäöüÄÖÜß]+)*)|(\s+)|([^a-zA-ZäöüÄÖÜß\s]+)/g;
  const tokens: TextToken[] = [];
  let match: RegExpExecArray | null;

  while ((match = tokenRegex.exec(input)) !== null) {
    const raw = match[0];
    const isWordMatch = Boolean(match[1]);
    const isWsMatch = Boolean(match[2]);

    if (isWordMatch) {
      tokens.push({
        text: raw,
        isWord: true,
        isWhitespace: false,
        syllables: syllabifyWord(raw),
      });
    } else if (isWsMatch) {
      tokens.push({
        text: raw,
        isWord: false,
        isWhitespace: true,
      });
    } else {
      tokens.push({
        text: raw,
        isWord: false,
        isWhitespace: false,
      });
    }
  }

  return tokens;
}

const SIZE_CLASSES: Record<'sm' | 'base' | 'lg' | 'xl' | '2xl', string> = {
  sm: 'text-sm leading-normal',
  base: 'text-base leading-relaxed',
  lg: 'text-lg leading-relaxed',
  xl: 'text-xl leading-relaxed',
  '2xl': 'text-2xl leading-loose',
};

const SPACE_WIDTH_CLASSES: Record<'sm' | 'base' | 'lg' | 'xl' | '2xl', string> = {
  sm: 'w-1.5',
  base: 'w-2',
  lg: 'w-2.5',
  xl: 'w-2.5',
  '2xl': 'w-3',
};

/**
 * Rendert eine einzelne Silbe nach didaktischer Silbenmethode (blau/rot bzw. S/W-Kontrast).
 */
function renderSyllable(
  syl: string,
  idx: number,
  silbenschriftAktiv: boolean,
  isBwMode: boolean
): React.ReactNode {
  if (!silbenschriftAktiv) {
    return (
      <span key={idx} className="text-gray-900 font-medium">
        {syl}
      </span>
    );
  }

  const isOddSyllable = idx % 2 === 0; // 0, 2, 4... entspricht 1., 3., 5. Silbe

  if (isBwMode) {
    return isOddSyllable ? (
      <span
        key={idx}
        className="text-black font-bold"
        style={{ color: '#000000', fontWeight: 700 }}
      >
        {syl}
      </span>
    ) : (
      <span
        key={idx}
        className="text-gray-700 font-medium underline decoration-gray-400 decoration-1 underline-offset-4"
        style={{
          color: '#374151',
          fontWeight: 500,
          textDecoration: 'underline',
          textDecorationColor: '#9ca3af',
          textUnderlineOffset: '4px',
        }}
      >
        {syl}
      </span>
    );
  }

  // Farb-Modus
  return isOddSyllable ? (
    <span
      key={idx}
      className="text-blue-700 font-semibold"
      style={{ color: '#1d4ed8', fontWeight: 600 }}
    >
      {syl}
    </span>
  ) : (
    <span
      key={idx}
      className="text-red-600 font-semibold"
      style={{ color: '#dc2626', fontWeight: 600 }}
    >
      {syl}
    </span>
  );
}

/**
 * Prüft, ob ein Silben-Array mehrere Wörter (z. B. einen ganzen Satz) repräsentiert.
 */
function isMultiWordSyllables(silben: string[]): boolean {
  if (silben.length <= 1) return false;
  if (silben.some((s) => /\s/.test(s))) return true;
  if (silben.some((s) => /[.?!,;:]/.test(s))) return true;
  const uppercaseStarts = silben.filter((s) => /^[A-ZÄÖÜ]/.test(s)).length;
  if (uppercaseStarts > 1) return true;
  return false;
}

/**
 * Gruppiert ein mehrwörtiges Silben-Array deterministisch in Wörter und Trennzeichen.
 */
function groupSyllablesIntoWords(silben: string[]): Array<{ isSpace: boolean; syllables?: string[]; punctuation?: string }> {
  const result: Array<{ isSpace: boolean; syllables?: string[]; punctuation?: string }> = [];
  let currentWordSyllables: string[] = [];

  const flushWord = () => {
    if (currentWordSyllables.length > 0) {
      if (result.length > 0 && !result[result.length - 1].isSpace) {
        result.push({ isSpace: true });
      }
      result.push({ isSpace: false, syllables: [...currentWordSyllables] });
      currentWordSyllables = [];
    }
  };

  const standaloneWords = new Set([
    'und', 'ist', 'da', 'am', 'an', 'im', 'in', 'auf', 'mit', 'von', 'vor',
    'nach', 'zu', 'vom', 'zum', 'der', 'die', 'das', 'den', 'dem', 'des',
    'ein', 'eine', 'einen', 'einem', 'einer', 'er', 'sie', 'es', 'wir', 'ihr',
  ]);

  for (let i = 0; i < silben.length; i++) {
    const rawItem = silben[i];
    if (!rawItem || rawItem.trim().length === 0) {
      flushWord();
      if (result.length > 0 && !result[result.length - 1].isSpace) {
        result.push({ isSpace: true });
      }
      continue;
    }

    // Trennung von Silbe und anhängendem Satzzeichen (z. B. "da." oder "gelb!")
    const match = /^([^.?!,;:]*)([.?!,;:]*)$/.exec(rawItem);
    const cleanSyllable = match ? match[1] : rawItem;
    const punctuation = match ? match[2] : '';

    const isCapitalized = /^[A-ZÄÖÜ]/.test(cleanSyllable);
    const isStandalone = standaloneWords.has(cleanSyllable.toLowerCase());

    // Wortgrenze erkennen: Wenn nicht erstes Element und Großbuchstabe oder bekanntes kurzes Einzelwort
    if (currentWordSyllables.length > 0 && (isCapitalized || isStandalone)) {
      flushWord();
    }

    if (cleanSyllable.length > 0) {
      currentWordSyllables.push(cleanSyllable);
    }

    if (punctuation.length > 0) {
      flushWord();
      result.push({ isSpace: false, punctuation });
      if (i < silben.length - 1) {
        result.push({ isSpace: true });
      }
    }
  }

  flushWord();
  return result;
}

/**
 * SilbenText: Zweifarbige Silbenschrift für den Schriftspracherwerb (Silbenmethode).
 *
 * Farb-Modus:
 * - Silbe 1, 3, 5,... in Dunkelblau (#1d4ed8 / text-blue-700 font-semibold)
 * - Silbe 2, 4, 6,... in Dunkelrot (#dc2626 / text-red-600 font-semibold)
 *
 * Schwarz-Weiß-Modus (Kopiervorlagen-optimiert):
 * - Silbe 1, 3, 5,... in sattem Schwarz (text-black font-bold)
 * - Silbe 2, 4, 6,... in Dunkelgrau mit Unterstreichung
 *   (text-gray-700 font-medium underline decoration-gray-400 decoration-1 underline-offset-4)
 */
export const SilbenText: React.FC<SilbenTextProps> = ({
  text,
  silben,
  silbenschriftAktiv = true,
  isBwMode = false,
  className = '',
  size = 'base',
}) => {
  const sizeClass = SIZE_CLASSES[size] ?? SIZE_CLASSES.base;
  const spaceWidthClass = SPACE_WIDTH_CLASSES[size] ?? SPACE_WIDTH_CLASSES.base;

  // Priorisiere stets 'text', wenn übergeben, um Satzstrukturen und Wortabstände 100 % präzise zu erhalten
  const hasText = typeof text === 'string' && text.trim().length > 0;

  if (hasText) {
    const tokens = tokenizeSentence(text);

    return (
      <span
        className={`inline items-baseline tracking-wide ${sizeClass} ${className}`.trim()}
      >
        {tokens.map((token, tokenIdx) => {
          // Fall A: Leerzeichen / Whitespace -> breiter, nicht kollabierender Spacer
          if (token.isWhitespace || (!token.isWord && /^\s+$/.test(token.text))) {
            return (
              <span
                key={tokenIdx}
                className={`inline-block ${spaceWidthClass} select-text`}
                aria-hidden="true"
              >
                &nbsp;
              </span>
            );
          }

          // Fall B: Satzzeichen / Symbole
          if (!token.isWord) {
            return (
              <span
                key={tokenIdx}
                className="text-gray-800 font-normal select-text whitespace-pre"
              >
                {token.text}
              </span>
            );
          }

          // Fall C: Wort mit zweifarbigen Silben
          const wordSyllables =
            token.syllables && token.syllables.length > 0
              ? token.syllables
              : [token.text];

          return (
            <span key={tokenIdx} className="inline-flex items-baseline">
              {wordSyllables.map((syl, sylIdx) =>
                renderSyllable(syl, sylIdx, silbenschriftAktiv, isBwMode)
              )}
            </span>
          );
        })}
      </span>
    );
  }

  // Fall 2: Wenn kein 'text' übergeben wurde, aber ein 'silben'-Array existiert
  if (silben && silben.length > 0) {
    // 2a. Einzelnes Wort (z. B. ['Au', 'to']): Silben stehen direkt zusammen
    if (!isMultiWordSyllables(silben)) {
      return (
        <span
          className={`inline-flex items-baseline tracking-wide ${sizeClass} ${className}`.trim()}
        >
          {silben.map((syl, idx) =>
            renderSyllable(syl, idx, silbenschriftAktiv, isBwMode)
          )}
        </span>
      );
    }

    // 2b. Mehrere Wörter in 'silben' (z. B. Silben eines ganzen Satzes):
    // Gruppiere Silben zu Wörtern und setze zwischen jedes Wort ein echtes, breites Leerzeichen
    const groups = groupSyllablesIntoWords(silben);

    return (
      <span
        className={`inline items-baseline tracking-wide ${sizeClass} ${className}`.trim()}
      >
        {groups.map((group, gIdx) => {
          if (group.isSpace) {
            return (
              <span
                key={gIdx}
                className={`inline-block ${spaceWidthClass} select-text`}
                aria-hidden="true"
              >
                &nbsp;
              </span>
            );
          }

          if (group.punctuation) {
            return (
              <span
                key={gIdx}
                className="text-gray-800 font-normal select-text whitespace-pre"
              >
                {group.punctuation}
              </span>
            );
          }

          const wordSyls = group.syllables || [];
          return (
            <span key={gIdx} className="inline-flex items-baseline">
              {wordSyls.map((syl, sylIdx) =>
                renderSyllable(syl, sylIdx, silbenschriftAktiv, isBwMode)
              )}
            </span>
          );
        })}
      </span>
    );
  }

  // Fall 3: Weder text noch silben vorhanden
  return null;
};

export default SilbenText;
