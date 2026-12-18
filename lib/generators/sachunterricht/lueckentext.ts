import { normalizeHsuCount, normalizeHsuGrade, HSU_SOURCES, type HsuOptions, type LueckentextTask } from '../../curriculum/sachunterricht/hsu'

interface ClozeSentenceSpec {
  id: string
  before: string
  answer: string
  after: string
}

interface LueckentextBankSpec {
  minGrade: 1 | 3
  maxGrade: 2 | 4
  sourceBand: '1/2' | '3/4'
  title: string
  note: string
  sentences: ClozeSentenceSpec[]
}

const LUECKENTEXT_BANKS: Record<string, LueckentextBankSpec> = {
  regeln12: {
    minGrade: 1, maxGrade: 2, sourceBand: '1/2',
    title: 'Sachtext-Lückentext: Klassenregeln & Miteinander',
    note: 'HSU1/2 1.1: Zusammenleben und Regeln in der Klassengemeinschaft.',
    sentences: [
      { id: 'reg1', before: 'Wenn ich im Unterricht etwas sagen möchte, melde ich mich durch ', answer: 'Aufzeigen', after: '.' },
      { id: 'reg2', before: 'Wenn ein anderes Kind spricht, höre ich aufmerksam ', answer: 'zu', after: '.' },
      { id: 'reg3', before: 'Nach dem Basteln räumen alle Kinder ihren Arbeitsplatz ordentlich ', answer: 'auf', after: '.' },
      { id: 'reg4', before: 'Bei einem Streit suchen wir gemeinsam eine faire ', answer: 'Lösung', after: '.' },
      { id: 'reg5', before: 'Im Schulhaus gehen wir langsam, damit niemand ', answer: 'hinfällt', after: '.' },
      { id: 'reg6', before: 'Wir gehen freundlich und ', answer: 'höflich', after: ' miteinander um.' },
    ],
  },
  sinne12: {
    minGrade: 1, maxGrade: 2, sourceBand: '1/2',
    title: 'Sachtext-Lückentext: Unsere fünf Sinne',
    note: 'HSU1/2 2.1: Sinnesorgane und Wahrnehmung.',
    sentences: [
      { id: 'sin1', before: 'Mit unseren ', answer: 'Augen', after: ' können wir Farben, Formen und Licht sehen.' },
      { id: 'sin2', before: 'Musik, Stimmen und Geräusche nehmen wir mit den ', answer: 'Ohren', after: ' wahr.' },
      { id: 'sin3', before: 'Mit der ', answer: 'Nase', after: ' riechen wir den Duft von Blumen und frischem Brot.' },
      { id: 'sin4', before: 'Ob ein Apfel süß oder sauer ist, schmecken wir mit der ', answer: 'Zunge', after: '.' },
      { id: 'sin5', before: 'Mit der ', answer: 'Haut', after: ' fühlen wir, ob etwas warm, kalt, weich oder rau ist.' },
      { id: 'sin6', before: 'Unsere fünf Sinne warnen uns im Alltag vor ', answer: 'Gefahren', after: '.' },
    ],
  },
  zaehne12: {
    minGrade: 1, maxGrade: 2, sourceBand: '1/2',
    title: 'Sachtext-Lückentext: Zähne & Körperpflege',
    note: 'HSU1/2 2.2: Gesunde Zähne und tägliche Hygiene.',
    sentences: [
      { id: 'zah1', before: 'Die ersten Zähne eines Kindes nennt man ', answer: 'Milchzähne', after: '.' },
      { id: 'zah2', before: 'Nach dem Frühstück und vor dem Schlafen putzen wir unsere Zähne mit ', answer: 'Zahnpasta', after: '.' },
      { id: 'zah3', before: 'Zu viel ', answer: 'Zucker', after: ' in Süßigkeiten schadet dem Zahnschmelz.' },
      { id: 'zah4', before: 'Der ', answer: 'Zahnarzt', after: ' kontrolliert zweimal im Jahr, ob alle Zähne gesund sind.' },
      { id: 'zah5', before: 'Vor dem Essen waschen wir unsere Hände gründlich mit ', answer: 'Seife', after: '.' },
      { id: 'zah6', before: 'Die vorderen ', answer: 'Schneidezähne', after: ' beißen Stücke vom Apfel ab.' },
    ],
  },
  kalender12: {
    minGrade: 1, maxGrade: 2, sourceBand: '1/2',
    title: 'Sachtext-Lückentext: Wochentage, Monate & Kalender',
    note: 'HSU1/2 4.1: Zeitabschnitte und Jahreslauf.',
    sentences: [
      { id: 'kal1', before: 'Eine Woche hat genau ', answer: 'sieben', after: ' Tage.' },
      { id: 'kal2', before: 'Auf den Dienstag folgt immer der ', answer: 'Mittwoch', after: '.' },
      { id: 'kal3', before: 'Ein ganzes Jahr besteht aus ', answer: 'zwölf', after: ' Monaten.' },
      { id: 'kal4', before: 'Der erste Monat im neuen Jahr heißt ', answer: 'Januar', after: '.' },
      { id: 'kal5', before: 'Nach dem Sommer kommt die Jahreszeit ', answer: 'Herbst', after: '.' },
      { id: 'kal6', before: 'Samstag und Sonntag bilden zusammen das ', answer: 'Wochenende', after: '.' },
    ],
  },
  schulweg12: {
    minGrade: 1, maxGrade: 2, sourceBand: '1/2',
    title: 'Sachtext-Lückentext: Sicherer Schulweg',
    note: 'HSU1/2 5.2: Sicher zu Fuß unterwegs.',
    sentences: [
      { id: 'sch1', before: 'Als Fußgänger gehe ich immer sicher auf dem ', answer: 'Gehweg', after: '.' },
      { id: 'sch2', before: 'Bei einer roten Ampel bleibe ich sofort ', answer: 'stehen', after: '.' },
      { id: 'sch3', before: 'Vor dem Überqueren der Straße schaue ich nach links, nach rechts und wieder nach ', answer: 'links', after: '.' },
      { id: 'sch4', before: 'Am ', answer: 'Zebrastreifen', after: ' müssen Autos anhalten, damit Fußgänger sicher queren können.' },
      { id: 'sch5', before: 'In der dunklen Jahreszeit helfen helle Kleidung und ', answer: 'Reflektoren', after: ' am Ranzen.' },
      { id: 'sch6', before: 'Zwischen parkenden Autos trete ich nie plötzlich auf die ', answer: 'Fahrbahn', after: '.' },
    ],
  },
  kinderrechte34: {
    minGrade: 3, maxGrade: 4, sourceBand: '3/4',
    title: 'Sachtext-Lückentext: Kinderrechte & Demokratie',
    note: 'HSU3/4 1.1: Kinderrechte und demokratische Mitbestimmung.',
    sentences: [
      { id: 'kin1', before: 'Alle Kinder auf der Welt haben das Recht auf ', answer: 'Bildung', after: ' und den Besuch einer Schule.' },
      { id: 'kin2', before: 'Jedes Kind hat das Recht, seine eigene ', answer: 'Meinung', after: ' frei zu sagen.' },
      { id: 'kin3', before: 'In einer geheimen ', answer: 'Wahl', after: ' bestimmt die Klasse ihre Klassensprecher.' },
      { id: 'kin4', before: 'Im ', answer: 'Klassenrat', after: ' besprechen Kinder gemeinsam Wünsche und Probleme.' },
      { id: 'kin5', before: 'Kinder haben ein Recht auf Schutz vor ', answer: 'Gewalt', after: ' und Ausbeutung.' },
      { id: 'kin6', before: 'Bei Abstimmungen in einer Demokratie entscheidet in der Regel die ', answer: 'Mehrheit', after: '.' },
    ],
  },
  wald_wiese34: {
    minGrade: 3, maxGrade: 4, sourceBand: '3/4',
    title: 'Sachtext-Lückentext: Lebensraum Wald & Wiese',
    note: 'HSU3/4 3.1: Stockwerke des Waldes und heimische Tiere/Pflanzen.',
    sentences: [
      { id: 'wal1', before: 'Ganz unten am Waldboden wachsen Pilze und weiches ', answer: 'Moos', after: '.' },
      { id: 'wal2', before: 'Die höchste Schicht des Waldes bildet die ', answer: 'Baumschicht', after: '.' },
      { id: 'wal3', before: 'Bäume wie Fichte und Kiefer gehören zu den ', answer: 'Nadelbäumen', after: '.' },
      { id: 'wal4', before: 'Bäume produzieren für Menschen und Tiere lebenswichtigen ', answer: 'Sauerstoff', after: '.' },
      { id: 'wal5', before: 'Auf einer bunten Blumenwiese sammeln ', answer: 'Bienen', after: ' Nektar und bestäuben Blüten.' },
      { id: 'wal6', before: 'Im Herbst werfen ', answer: 'Laubbäume', after: ' wie Eiche und Buche ihre Blätter ab.' },
    ],
  },
  wasser34: {
    minGrade: 3, maxGrade: 4, sourceBand: '3/4',
    title: 'Sachtext-Lückentext: Wasserkreislauf',
    note: 'HSU3/4 3.2: Kreislauf des Wassers und Aggregatzustände.',
    sentences: [
      { id: 'was1', before: 'Wenn die Sonne auf Seen scheint, ', answer: 'verdunstet', after: ' Wasser und steigt als Wasserdampf auf.' },
      { id: 'was2', before: 'In der kalten Höhe ', answer: 'kondensiert', after: ' der Wasserdampf zu winzigen Wolkentröpfchen.' },
      { id: 'was3', before: 'Werden die Tropfen zu schwer, fallen sie als ', answer: 'Niederschlag', after: ' zur Erde.' },
      { id: 'was4', before: 'Regenwasser versickert im Boden und sammelt sich als ', answer: 'Grundwasser', after: '.' },
      { id: 'was5', before: 'Bei 0 °C gefriert flüssiges Wasser zu festem ', answer: 'Eis', after: '.' },
      { id: 'was6', before: 'Die drei Zustandsformen des Wassers sind fest, flüssig und ', answer: 'gasförmig', after: '.' },
    ],
  },
  umwelt34: {
    minGrade: 3, maxGrade: 4, sourceBand: '3/4',
    title: 'Sachtext-Lückentext: Mülltrennung & Umweltschutz',
    note: 'HSU3/4 3.3: Ressourcenschonung und Abfalltrennung.',
    sentences: [
      { id: 'umw1', before: 'Alte Zeitungen und Kartons gehören in die ', answer: 'Papiertonne', after: '.' },
      { id: 'umw2', before: 'Aus Obst- und Gemüseresten im Biomüll entsteht wertvoller ', answer: 'Kompost', after: '.' },
      { id: 'umw3', before: 'Verpackungen aus Kunststoff oder Metall kommen in den ', answer: 'Gelben Sack', after: '.' },
      { id: 'umw4', before: 'Wenn alte Materialien wiederverwertet werden, nennt man das ', answer: 'Recycling', after: '.' },
      { id: 'umw5', before: 'Der beste Umweltschutz ist es, unnötigen Müll von Anfang an zu ', answer: 'vermeiden', after: '.' },
      { id: 'umw6', before: 'Leere Batterien sind Sondermüll und gehören in die ', answer: 'Sammelbox', after: '.' },
    ],
  },
  verkehr34: {
    minGrade: 3, maxGrade: 4, sourceBand: '3/4',
    title: 'Sachtext-Lückentext: Fahrrad & Straßenverkehr',
    note: 'HSU3/4 5.2: Verkehrsregeln und verkehrssicheres Fahrrad.',
    sentences: [
      { id: 'ver1', before: 'An einer Kreuzung ohne Schilder gilt die Grundregel ', answer: 'Rechts vor Links', after: '.' },
      { id: 'ver2', before: 'Vor dem Abbiegen schaue ich zurück und gebe ein deutliches ', answer: 'Handzeichen', after: '.' },
      { id: 'ver3', before: 'Ein verkehrssicheres Fahrrad braucht zwei unabhängig funktionierende ', answer: 'Bremsen', after: '.' },
      { id: 'ver4', before: 'Am achteckigen roten ', answer: 'Stoppschild', after: ' muss man an der Haltlinie vollständig anhalten.' },
      { id: 'ver5', before: 'Beim Radfahren schützt ein passender ', answer: 'Fahrradhelm', after: ' den Kopf.' },
      { id: 'ver6', before: 'Der Bereich, den ein LKW-Fahrer im Spiegel nicht sieht, heißt ', answer: 'Toter Winkel', after: '.' },
    ],
  },
  bayern34: {
    minGrade: 3, maxGrade: 4, sourceBand: '3/4',
    title: 'Sachtext-Lückentext: Bayern & Deutschland',
    note: 'HSU3/4 5.1: Orientierung in Bayern und Deutschland.',
    sentences: [
      { id: 'bay1', before: 'Die Landeshauptstadt des Freistaats Bayern heißt ', answer: 'München', after: '.' },
      { id: 'bay2', before: 'Der höchste Berg in Bayern und Deutschland ist die ', answer: 'Zugspitze', after: '.' },
      { id: 'bay3', before: 'Bayern besteht aus genau sieben ', answer: 'Regierungsbezirken', after: '.' },
      { id: 'bay4', before: 'Der große Fluss ', answer: 'Donau', after: ' fließt durch Städte wie Regensburg und Passau.' },
      { id: 'bay5', before: 'Die Hauptstadt der Bundesrepublik Deutschland ist ', answer: 'Berlin', after: '.' },
      { id: 'bay6', before: 'Die vier Haupthimmelsrichtungen sind Norden, Osten, Süden und ', answer: 'Westen', after: '.' },
    ],
  },
  karte_kompass34: {
    minGrade: 3, maxGrade: 4, sourceBand: '3/4',
    title: 'Sachtext-Lückentext: Karte, Legende & Maßstab',
    note: 'HSU3/4 5.1: Kartenlesen, Legende und Kompass.',
    sentences: [
      { id: 'kar1', before: 'Die ', answer: 'Legende', after: ' erklärt alle Farben und Zeichen auf einer Landkarte.' },
      { id: 'kar2', before: 'Auf fast allen Landkarten liegt die Himmelsrichtung ', answer: 'Norden', after: ' oben.' },
      { id: 'kar3', before: 'Mit einem ', answer: 'Kompass', after: ' kann man im Freien die Himmelsrichtungen bestimmen.' },
      { id: 'kar4', before: 'Der ', answer: 'Maßstab', after: ' zeigt an, wie stark die Wirklichkeit auf der Karte verkleinert wurde.' },
      { id: 'kar5', before: 'Flüsse und Seen sind auf physischen Landkarten meist ', answer: 'blau', after: ' eingezeichnet.' },
      { id: 'kar6', before: 'Hohe Gebirge erkennt man auf einer Karte an der ', answer: 'braunen', after: ' Färbung.' },
    ],
  },
  strom_magnet34: {
    minGrade: 3, maxGrade: 4, sourceBand: '3/4',
    title: 'Sachtext-Lückentext: Strom & Magnetismus',
    note: 'HSU3/4 6.1: Elektrischer Stromkreis, Leiter und Magnete.',
    sentences: [
      { id: 'str1', before: 'Damit eine Glühlampe leuchtet, muss der ', answer: 'Stromkreis', after: ' vollständig geschlossen sein.' },
      { id: 'str2', before: 'Metalle wie Kupfer sind gute ', answer: 'Leiter', after: ' für elektrischen Strom.' },
      { id: 'str3', before: 'Kunststoff und Gummi leiten keinen Strom – man nennt sie ', answer: 'Isolatoren', after: '.' },
      { id: 'str4', before: 'Jeder Magnet besitzt einen Nordpol und einen ', answer: 'Südpol', after: '.' },
      { id: 'str5', before: 'Gleiche Magnetpole stoßen sich ab, ungleiche Pole ziehen sich ', answer: 'an', after: '.' },
      { id: 'str6', before: 'Ein Magnet zieht vor allem Gegenstände aus ', answer: 'Eisen', after: ' an.' },
    ],
  },
  feuer34: {
    minGrade: 3, maxGrade: 4, sourceBand: '3/4',
    title: 'Sachtext-Lückentext: Feuer & Feuerwehr',
    note: 'HSU3/4 6.2: Verbrennungsdreieck und Notruf.',
    sentences: [
      { id: 'feu1', before: 'Damit ein Feuer brennen kann, braucht es Brennstoff, Wärme und ', answer: 'Sauerstoff', after: '.' },
      { id: 'feu2', before: 'Die Notrufnummer der Feuerwehr und des Rettungsdienstes lautet ', answer: '112', after: '.' },
      { id: 'feu3', before: 'Nimmt man dem Feuer eine der drei Bedingungen weg, wird es ', answer: 'gelöscht', after: '.' },
      { id: 'feu4', before: 'Brennendes Fett in einer Pfanne darf niemals mit ', answer: 'Wasser', after: ' gelöscht werden.' },
      { id: 'feu5', before: 'Bei einem Notruf nennt man zuerst klar und deutlich, ', answer: 'wo', after: ' etwas passiert ist.' },
      { id: 'feu6', before: 'Im Brandfall verlässt man das Gebäude zügig über den ', answer: 'Fluchtweg', after: '.' },
    ],
  },
}

export function generateHsuLueckentext(options: HsuOptions): LueckentextTask {
  const grade = normalizeHsuGrade(options.grade)
  const topicKey = options.topic || 'wasser34'
  const spec = LUECKENTEXT_BANKS[topicKey]
  if (!spec) throw new Error('Unbekanntes HSU-Lückentext-Thema.')
  if (grade < spec.minGrade || grade > spec.maxGrade) {
    throw new Error(`Dieser Lückentext ist für Klasse ${spec.minGrade}/${spec.maxGrade} vorgesehen.`)
  }
  const count = normalizeHsuCount(options.count)
  const seed = Number.isFinite(options.seed) ? options.seed! >>> 0 : 0
  const start = seed % spec.sentences.length
  const selected = Array.from({ length: count }, (_, i) => spec.sentences[(start + i) % spec.sentences.length])
  // Deterministic shuffled word bank so answers are never in sentence order
  const shift = selected.length > 1 ? ((seed % (selected.length - 1)) + 1) : 0
  const wordBank = [...selected.slice(shift), ...selected.slice(0, shift)].map(s => s.answer)

  const items = selected.map((s, i) => ({
    id: `hsu-lt-${s.id}-${i + 1}`,
    before: s.before,
    after: s.after,
    wordBank: i === 0 ? wordBank : [],
  }))

  return {
    id: 'hsu-lueckentext',
    type: 'hsu_lueckentext',
    title: spec.title,
    instruction: 'Lies jeden Satz genau. Setze das passende Wort aus dem Wortspeicher in die Lücke ein.',
    items,
    solutionItems: items.map((item, i) => ({
      id: item.id,
      answer: selected[i].answer,
    })),
    criteria: [
      'Jedes Wort aus dem Wortspeicher passt genau einmal in eine Lücke.',
      'Inhaltliche Richtigkeit wird vor kleinen Rechtschreibfehlern bewertet.',
    ],
    sources: [{ url: HSU_SOURCES[spec.sourceBand], note: spec.note }],
  }
}
