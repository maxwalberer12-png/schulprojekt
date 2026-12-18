import {normalizeHsuGrade,normalizeHsuCount,HSU_SOURCES,type HsuOptions,type QuizTask,type ZeitstrahlTask} from '../../curriculum/sachunterricht/hsu'
// Fixed reviewed facts. No interpolated species, speculative explanations or current political facts.
const bank=[
 {id:'frosch',q:'Welches Jungtier entwickelt sich zu einem Frosch?',answers:['Kaulquappe','Raupe','Küken'],explanation:'Die Kaulquappe ist das Larvenstadium eines Frosches.'},
 {id:'marienkaefer',q:'Welches Jungtier entwickelt sich zu einem Marienkäfer?',answers:['Marienkäferlarve','Kaulquappe','Küken'],explanation:'Aus der Marienkäferlarve wird nach der Verpuppung ein Marienkäfer.'},
 {id:'kette',q:'Betrachte diese Nahrungskette: Pflanze → Schnecke → Amsel. Welches Tier wird in diesem Beispiel von der Amsel gefressen?',answers:['Schnecke','Fuchs','Biene'],explanation:'Der Pfeil führt hier von der Nahrung zu dem Tier, das sie frisst. Die Amsel frisst in diesem Beispiel die Schnecke.'},
 {id:'laub',q:'Welche Veränderung ist bei vielen Laubbäumen im Herbst zu beobachten?',answers:['Viele Laubbäume verlieren ihre Blätter.','Laubbäume bekommen im Herbst Federn.','Die Wurzeln werden zu Fischen.'],explanation:'Viele heimische Laubbäume werfen im Herbst ihre Blätter ab. Die Aussage gilt nicht für alle Bäume der Welt.'},
 {id:'nahrung',q:'Was beschreibt eine Nahrungskette?',answers:['Eine Nahrungskette zeigt, wer wen frisst.','Eine Nahrungskette zeigt die Reihenfolge der Wochentage.','Eine Nahrungskette zeigt die Hausnummern einer Straße.'],explanation:'Nahrungsketten stellen ausgewählte Nahrungsbeziehungen zwischen Lebewesen dar.'},
 {id:'schutz',q:'Welche Handlung schützt einen Teich als Lebensraum?',answers:['Abfälle richtig entsorgen und vom Gewässer fernhalten.','Abfälle im Teich versenken.','Abfälle am Ufer liegen lassen.'],explanation:'Abfälle gehören nicht in den Lebensraum. Ihr richtiges Entsorgen hilft, das Gewässer zu schützen.'},
]
function params(o:HsuOptions,topic:string){const grade=normalizeHsuGrade(o.grade);if(grade<3)throw new Error('Diese Aufgaben sind für Klasse 3/4 vorgesehen.');if(o.topic&&o.topic!==topic)throw new Error('Unbekanntes HSU-Thema.');return {grade,count:normalizeHsuCount(o.count),seed:Number.isFinite(o.seed)?o.seed!>>>0:0}}
interface QuizBankSpec {
  minGrade: 1 | 3
  maxGrade: 2 | 4
  title: string
  sourceBand: '1/2' | '3/4'
  note: string
  questions: { id: string; q: string; answers: [string, string, string]; explanation: string }[]
}

const QUIZ_BANKS: Record<string, QuizBankSpec> = {
  wissen34: {
    minGrade: 3, maxGrade: 4,
    title: 'Sachwissen über Tiere, Pflanzen und Lebensräume',
    sourceBand: '3/4',
    note: 'HSU3/4 3.1: Tierentwicklung (Kaulquappe/Frosch; Larve/Marienkäfer), Laubwechsel, Nahrungsbeziehungen und Schutz von Lebensräumen.',
    questions: bank.map(q => ({ ...q, answers: q.answers as [string, string, string] })),
  },
  sinne12: {
    minGrade: 1, maxGrade: 2,
    title: 'Sachwissen: Unsere fünf Sinne',
    sourceBand: '1/2',
    note: 'HSU1/2 2.1: Sinnesorgane (Auge, Ohr, Nase, Zunge, Haut) und ihre Funktionen im Alltag.',
    questions: [
      { id: 'sehen', q: 'Mit welchem Sinnesorgan können wir Farben und Formen sehen?', answers: ['Mit den Augen', 'Mit den Ohren', 'Mit der Nase'], explanation: 'Die Augen sind unsere Sehorgane.' },
      { id: 'hoeren', q: 'Mit welchem Sinnesorgan hören wir Musik und Stimmen?', answers: ['Mit den Ohren', 'Mit der Zunge', 'Mit der Haut'], explanation: 'Die Ohren nehmen Schall und Geräusche auf.' },
      { id: 'riechen', q: 'Womit riechen wir den Duft einer Blume?', answers: ['Mit der Nase', 'Mit den Augen', 'Mit den Ohren'], explanation: 'Die Nase ist unser Riechorgan.' },
      { id: 'schmecken', q: 'Welches Sinnesorgan hilft uns zu schmecken, ob ein Apfel süß oder sauer ist?', answers: ['Die Zunge', 'Das Ohr', 'Das Auge'], explanation: 'Auf der Zunge liegen unsere Geschmacksknospen.' },
      { id: 'fuehlen', q: 'Womit spüren wir, ob Wasser warm oder kalt ist?', answers: ['Mit der Haut', 'Mit den Ohren', 'Mit der Nase'], explanation: 'Die Haut ist unser größtes Sinnesorgan zum Tasten und Fühlen.' },
      { id: 'schutz_auge', q: 'Was schützt unsere Augen vor sehr hellem Sonnenlicht?', answers: ['Eine Sonnenbrille und nicht direkt in die Sonne schauen', 'Laut Musik hören', 'Die Schuhe zubinden'], explanation: 'Direktes Sonnenlicht kann die Augen schädigen.' },
    ],
  },
  wasser34: {
    minGrade: 3, maxGrade: 4,
    title: 'Sachwissen: Wasserkreislauf & Aggregatzustände',
    sourceBand: '3/4',
    note: 'HSU3/4 3.2: Verdunstung, Kondensation, Niederschlag sowie Gefrier- und Siedepunkt von Wasser.',
    questions: [
      { id: 'verdunsten', q: 'Was passiert mit Wasser in einer Pfütze, wenn die Sonne lange darauf scheint?', answers: ['Es verdunstet und steigt als unsichtbarer Wasserdampf auf.', 'Es verwandelt sich sofort in Eis.', 'Es verschwindet für immer aus der Natur.'], explanation: 'Durch Wärme geht flüssiges Wasser in gasförmigen Wasserdampf über (Verdunstung).' },
      { id: 'wolken', q: 'Wie entstehen Wolken hoch oben am Himmel?', answers: ['Abgekühlter Wasserdampf kondensiert zu winzigen Wassertröpfchen.', 'Der Wind trägt Sand vom Boden hoch.', 'Regen fällt von unten nach oben.'], explanation: 'In der kalten Höhenluft wird Wasserdampf wieder zu feinen Tröpfchen (Kondensation).' },
      { id: 'gefrier', q: 'Bei welcher Temperatur gefriert reines Wasser zu Eis?', answers: ['Bei 0 °C', 'Bei 50 °C', 'Bei 100 °C'], explanation: '0 °C ist der Gefrierpunkt von Wasser.' },
      { id: 'siede', q: 'Bei welcher Temperatur beginnt Wasser in einem Topf zu kochen (Siedepunkt)?', answers: ['Bei 100 °C', 'Bei 10 °C', 'Bei 37 °C'], explanation: 'Bei normalem Luftdruck siedet Wasser bei 100 °C.' },
      { id: 'niederschlag', q: 'Was zählt alles zum Niederschlag im Wasserkreislauf?', answers: ['Regen, Schnee und Hagel', 'Sonnenschein und Windstille', 'Erdbeben und Vulkane'], explanation: 'Wenn Wolkentröpfchen schwer genug sind, fallen sie als Regen, Schnee oder Hagel.' },
      { id: 'grundwasser', q: 'Wohin gelangt ein Teil des Regenwassers, das im Boden versickert?', answers: ['Es sammelt sich als Grundwasser in tiefen Bodenschichten.', 'Es fliegt direkt ins Weltall.', 'Es wird zu Holz.'], explanation: 'Versickertes Regenwasser bildet das Grundwasser, aus dem oft Trinkwasser gewonnen wird.' },
    ],
  },
  verkehr34: {
    minGrade: 3, maxGrade: 4,
    title: 'Sachwissen: Verkehrserziehung & Radfahrausbildung',
    sourceBand: '3/4',
    note: 'HSU3/4 5.2: Rechts vor Links, Stoppschild, Fahrradbeleuchtung, Helm und toter Winkel.',
    questions: [
      { id: 'rvl', q: 'An einer Kreuzung ohne Ampel und ohne Verkehrsschilder gilt welche Grundregel?', answers: ['Rechts vor Links', 'Links vor Rechts', 'Das größere Fahrzeug fährt zuerst'], explanation: 'Ohne Schilder oder Ampel hat Vorfahrt, wer von rechts kommt.' },
      { id: 'stopp', q: 'Was schreibt das achteckige rote Stoppschild vor?', answers: ['An der Haltlinie vollständig anhalten und Vorfahrt gewähren.', 'Nur kurz langsamer rollen und weiterfahren.', 'Hupen und zuerst fahren.'], explanation: 'Am Stoppschild muss man immer ganz anhalten.' },
      { id: 'helm', q: 'Warum sollte man beim Fahrradfahren immer einen passenden Fahrradhelm tragen?', answers: ['Er schützt den Kopf bei einem Sturz vor schweren Verletzungen.', 'Damit man schneller fahren darf.', 'Damit das Fahrrad leichter wird.'], explanation: 'Ein richtig eingestellter Helm dämpft Stöße am Kopf.' },
      { id: 'licht', q: 'Welche Beleuchtung braucht ein verkehrssicheres Fahrrad vorne und hinten?', answers: ['Vorne ein weißes Licht, hinten ein rotes Rücklicht und Reflektoren.', 'Vorne ein rotes Licht, hinten ein blaues Licht.', 'Nur eine Klingel ohne Licht.'], explanation: 'Weiß vorne und Rot hinten machen Radfahrer im Dunkeln eindeutig erkennbar.' },
      { id: 'toter_winkel', q: 'Wo ist es neben einem rechts abbiegenden LKW besonders gefährlich?', answers: ['Im toten Winkel direkt neben und vor dem LKW.', 'Weit hinter dem LKW auf dem Gehweg.', 'Auf der anderen Straßenseite im Park.'], explanation: 'Im toten Winkel kann die LKW-Fahrerin oder der Fahrer Kinder trotz Spiegeln nicht sehen.' },
      { id: 'handzeichen', q: 'Was gehört zum sicheren Linksabbiegen mit dem Fahrrad?', answers: ['Umschauen, Handzeichen links geben, einordnen und Gegenverkehr beachten.', 'Ohne Umschauen sofort nach links lenken.', 'Auf dem Gehweg bleiben und klingeln.'], explanation: 'Der Schulterblick und ein deutliches Handzeichen warnen alle anderen Verkehrsteilnehmer.' },
    ],
  },
  bayern34: {
    minGrade: 3, maxGrade: 4,
    title: 'Sachwissen: Bayern, Deutschland & Himmelsrichtungen',
    sourceBand: '3/4',
    note: 'HSU3/4 5.1: Himmelsrichtungen, Landeshauptstadt München, Hauptstadt Berlin, Bundesländer und Landschaften.',
    questions: [
      { id: 'himmel', q: 'Wie heißen die vier Haupthimmelsrichtungen?', answers: ['Norden, Osten, Süden, Westen', 'Oben, Unten, Links, Rechts', 'Frühling, Sommer, Herbst, Winter'], explanation: 'Merkspruch im Uhrzeigersinn: Nie Ohne Seife Waschen (N, O, S, W).' },
      { id: 'muenchen', q: 'Wie heißt die Landeshauptstadt von Bayern?', answers: ['München', 'Hamburg', 'Stuttgart'], explanation: 'München ist die Landeshauptstadt des Freistaats Bayern.' },
      { id: 'berlin', q: 'Wie heißt die Hauptstadt von Deutschland?', answers: ['Berlin', 'München', 'Frankfurt'], explanation: 'Berlin ist die Bundeshauptstadt Deutschlands.' },
      { id: 'laender', q: 'Aus wie vielen Bundesländern besteht Deutschland?', answers: ['Aus 16 Bundesländern', 'Aus 7 Bundesländern', 'Aus 30 Bundesländern'], explanation: 'Die Bundesrepublik Deutschland hat 16 Bundesländer.' },
      { id: 'zugspitze', q: 'Wie heißt der höchste Berg Deutschlands, der in den bayerischen Alpen liegt?', answers: ['Die Zugspitze', 'Der Feldberg', 'Der Brocken'], explanation: 'Die Zugspitze ist mit 2.962 m der höchste Berg Deutschlands.' },
      { id: 'kompass', q: 'In welche Himmelsrichtung zeigt die farbige Nadelspitze eines Kompasses?', answers: ['Nach Norden', 'Nach Süden', 'Nach Westen'], explanation: 'Die Magnetnadel richtet sich immer nach Norden aus.' },
    ],
  },
  zaehne12: {
    minGrade: 1, maxGrade: 2, title: 'Sachwissen: Zähne & Körperpflege', sourceBand: '1/2',
    note: 'HSU1/2 2.2: Gesunde Zähne, Zahnpflege und Hygiene im Alltag.',
    questions: [
      { id: 'milch', q: 'Wie nennt man die ersten Zähne eines Kindes?', answers: ['Milchzähne', 'Weisheitszähne', 'Backenzähne allein'], explanation: 'Kinder bekommen zuerst 20 Milchzähne, die später durch bleibende Zähne ersetzt werden.' },
      { id: 'putzen', q: 'Wie oft am Tag sollte man mindestens die Zähne putzen?', answers: ['Zweimal täglich (morgens und abends)', 'Einmal in der Woche', 'Nur am Geburtstag'], explanation: 'Morgens nach dem Frühstück und abends vor dem Schlafen schützt die Zähne vor Karies.' },
      { id: 'zucker', q: 'Was schadet den Zähnen besonders stark?', answers: ['Viel Zucker und süße Getränke', 'Leitungswasser trinken', 'Frische Karotten kauen'], explanation: 'Bakterien wandeln Zucker in Säure um, die den Zahnschmelz angreift.' },
      { id: 'schneide', q: 'Wofür nutzen wir die vorderen Schneidezähne?', answers: ['Zum Abbeißen von Nahrung', 'Nur zum Atmen', 'Zum Hören'], explanation: 'Die scharfen Schneidezähne beißen Stücke z. B. von einem Apfel ab.' },
      { id: 'haende', q: 'Womit wäschst du deine Hände vor dem Essen gründlich?', answers: ['Mit warmem Wasser und Seife', 'Nur mit einem trockenen Tuch', 'Mit Sand'], explanation: 'Wasser und Seife entfernen Schmutz und Krankheitserreger zuverlässig.' },
      { id: 'arzt', q: 'Wer kontrolliert regelmäßig, ob deine Zähne gesund sind?', answers: ['Die Zahnärztin oder der Zahnarzt', 'Der Bäcker', 'Der Busfahrer'], explanation: 'Zweimal im Jahr schaut die Zahnärztin nach, ob alles gesund ist.' },
    ],
  },
  kalender12: {
    minGrade: 1, maxGrade: 2, title: 'Sachwissen: Wochentage, Monate & Kalender', sourceBand: '1/2',
    note: 'HSU1/2 4.1: Wochentage, Monate und Jahreszeiten.',
    questions: [
      { id: 'woche', q: 'Wie viele Tage hat eine Woche?', answers: ['7 Tage', '5 Tage', '12 Tage'], explanation: 'Montag bis Sonntag ergeben genau 7 Wochentage.' },
      { id: 'monate', q: 'Wie viele Monate hat ein ganzes Jahr?', answers: ['12 Monate', '4 Monate', '24 Monate'], explanation: 'Ein Jahr besteht aus 12 Monaten von Januar bis Dezember.' },
      { id: 'nach_di', q: 'Welcher Wochentag kommt direkt nach dem Dienstag?', answers: ['Mittwoch', 'Montag', 'Freitag'], explanation: 'Die Reihenfolge lautet Montag, Dienstag, Mittwoch.' },
      { id: 'erster_m', q: 'Welcher Monat ist der erste Monat im Jahr?', answers: ['Januar', 'März', 'Dezember'], explanation: 'Am 1. Januar beginnt jedes neue Kalenderjahr.' },
      { id: 'jahresz', q: 'Wie viele Jahreszeiten gibt es bei uns?', answers: ['4 Jahreszeiten', '2 Jahreszeiten', '7 Jahreszeiten'], explanation: 'Frühling, Sommer, Herbst und Winter sind die vier Jahreszeiten.' },
      { id: 'we', q: 'Welche beiden Tage gehören zum Wochenende?', answers: ['Samstag und Sonntag', 'Montag und Dienstag', 'Mittwoch und Donnerstag'], explanation: 'Am Samstag und Sonntag ist schulfreies Wochenende.' },
    ],
  },
  schulweg12: {
    minGrade: 1, maxGrade: 2, title: 'Sachwissen: Sicherer Schulweg', sourceBand: '1/2',
    note: 'HSU1/2 5.2: Sicher als Fußgänger im Straßenverkehr.',
    questions: [
      { id: 'gehweg', q: 'Wo gehst du als Fußgänger sicher entlang der Straße?', answers: ['Auf dem Gehweg (möglichst weit weg vom Bordstein)', 'Mitten auf der Fahrbahn', 'Auf dem Fahrradstreifen'], explanation: 'Der Gehweg schützt Fußgänger vor dem Autoverkehr.' },
      { id: 'ampel', q: 'Was bedeutet das rote Männchen an der Fußgängerampel?', answers: ['Stehen bleiben und warten', 'Schnell losrennen', 'Rückwärts gehen'], explanation: 'Bei Rot darf man die Straße niemals betreten.' },
      { id: 'schauen', q: 'Wohin schaust du, bevor du eine Straße überquerst?', answers: ['Links – rechts – links', 'Nur nach oben', 'Gar nicht'], explanation: 'Durch Links-Rechts-Links-Schauen erkennt man herannahende Fahrzeuge rechtzeitig.' },
      { id: 'zebra', q: 'Wo können Fußgänger eine Straße besonders sicher überqueren?', answers: ['An einer Ampel oder am Zebrastreifen', 'In einer unübersichtlichen Kurve', 'Zwischen zwei parkenden LKWs'], explanation: 'Ampeln und Zebrastreifen sind gut sichtbare Querungshilfen.' },
      { id: 'dunkel', q: 'Wie bist du im Herbst und Winter im Dunkeln am besten sichtbar?', answers: ['Mit heller Kleidung und Reflektoren', 'Mit komplett schwarzer Kleidung', 'Ohne Licht im Schatten'], explanation: 'Reflektoren werfen das Scheinwerferlicht der Autos sofort zurück.' },
      { id: 'bordstein', q: 'Was machst du am Bordstein, bevor du losgehst?', answers: ['Kurz anhalten, schauen und hören', 'Sofort hinüberspringen', 'Die Augen schließen'], explanation: 'An der Bordsteinkante immer kurz stoppen und den Verkehr prüfen.' },
    ],
  },
  kinderrechte34: {
    minGrade: 3, maxGrade: 4, title: 'Sachwissen: Kinderrechte & Demokratie', sourceBand: '3/4',
    note: 'HSU3/4 1.1: UN-Kinderrechte und demokratische Mitbestimmung.',
    questions: [
      { id: 'bildung', q: 'Welches Recht gehört zu den wichtigsten Kinderrechten weltweit?', answers: ['Das Recht auf Bildung und Schule', 'Das Recht, niemals Regeln einzuhalten', 'Das Recht auf ein eigenes Auto'], explanation: 'Alle Kinder haben das Recht zu lernen und eine Schule zu besuchen.' },
      { id: 'wahl', q: 'Wie wird der Klassensprecher demokratisch bestimmt?', answers: ['Durch eine freie und geheime Wahl der Klasse', 'Durch das lauteste Kind', 'Durch reines Raten ohne Abstimmung'], explanation: 'In einer Demokratie wählen alle Mitglieder frei und gleichberechtigt.' },
      { id: 'meinung', q: 'Was bedeutet Meinungsfreiheit im Klassenrat?', answers: ['Jedes Kind darf seine Meinung respektvoll sagen', 'Man darf andere beleidigen', 'Nur eine einzige Person darf sprechen'], explanation: 'Eigene Meinungen dürfen frei geäußert werden, solange niemand verletzt wird.' },
      { id: 'mehrheit', q: 'Wie wird bei einer demokratischen Abstimmung meist entschieden?', answers: ['Nach der Mehrheit der Stimmen', 'Immer nach dem Wunsch des Ältesten', 'Gar nicht'], explanation: 'Die Mehrheit entscheidet, gleichzeitig werden die Rechte der Minderheit geachtet.' },
      { id: 'schutz', q: 'Wovor schützen die Kinderrechte jedes Kind besonders?', answers: ['Vor Gewalt, Ausbeutung und Vernachlässigung', 'Vor Hausaufgaben', 'Vor Regenwetter'], explanation: 'Kinder haben das Recht auf ein sicheres, gewaltfreies Aufwachsen.' },
      { id: 'mitbest', q: 'Wo können Kinder in der Grundschule gemeinsam Regeln und Ideen besprechen?', answers: ['Im Klassenrat', 'Auf der Autobahn', 'Im Keller'], explanation: 'Der Klassenrat ist das demokratische Gesprächsforum der Klasse.' },
    ],
  },
  wald_wiese34: {
    minGrade: 3, maxGrade: 4, title: 'Sachwissen: Wald, Wiese & Hecke', sourceBand: '3/4',
    note: 'HSU3/4 3.1: Stockwerke des Waldes, Baumarten und Lebensraum Wiese.',
    questions: [
      { id: 'stock', q: 'Wie heißt die höchste Schicht im Wald?', answers: ['Die Baumschicht', 'Die Moosschicht', 'Die Wurzelschicht'], explanation: 'Von unten nach oben: Wurzel-, Moos-, Kraut-, Strauch- und Baumschicht.' },
      { id: 'nadel', q: 'Welcher Baum ist ein typischer Nadelbaum?', answers: ['Die Fichte', 'Die Eiche', 'Die Buche'], explanation: 'Fichten tragen grüne Nadeln und behalten sie auch im Winter.' },
      { id: 'laub', q: 'Was machen heimische Laubbäume wie Eiche und Buche im Herbst?', answers: ['Sie verfärben und werfen ihre Blätter ab', 'Sie bilden neue Blüten', 'Sie wachsen im Winter am schnellsten'], explanation: 'Durch den Laubabwurf schützen sich Laubbäume vor Frost und Wasserverlust.' },
      { id: 'sauerst', q: 'Welches lebenswichtige Gas geben grüne Bäume an die Luft ab?', answers: ['Sauerstoff', 'Benzin', 'Salzwasser'], explanation: 'Pflanzen produzieren mithilfe von Sonnenlicht Sauerstoff.' },
      { id: 'biene', q: 'Warum sind Bienen auf einer Blumenwiese so wichtig?', answers: ['Sie bestäuben Blüten, damit Früchte und Samen entstehen', 'Sie fressen die Baumrinde', 'Sie graben Tunnel wie Maulwürfe'], explanation: 'Ohne Bestäubung durch Insekten würden viele Obst- und Wildpflanzen keine Früchte bilden.' },
      { id: 'hecke', q: 'Welche Bedeutung hat eine Hecke für Tiere in der Feldflur?', answers: ['Sie bietet Schutz, Nahrung und Nistplätze', 'Sie verhindert jeden Regen', 'Dort leben gar keine Tiere'], explanation: 'Vögel, Igel und Insekten finden in Hecken Deckung und Beeren.' },
    ],
  },
  karte_kompass34: {
    minGrade: 3, maxGrade: 4, title: 'Sachwissen: Karte, Legende & Maßstab', sourceBand: '3/4',
    note: 'HSU3/4 5.1: Kartenlesen, Legende, Höhenfarben und Maßstab.',
    questions: [
      { id: 'leg', q: 'Wozu dient die Legende auf einer Landkarte?', answers: ['Sie erklärt alle Zeichen, Symbole und Farben der Karte', 'Sie erzählt ein Märchen', 'Sie misst die Temperatur'], explanation: 'In der Legende stehen alle Kartenzeichen (z. B. Straße, Fluss, Stadt).' },
      { id: 'nord', q: 'Welche Himmelsrichtung liegt auf fast allen Landkarten oben?', answers: ['Norden', 'Süden', 'Osten'], explanation: 'Karten sind standardmäßig nach Norden ausgerichtet.' },
      { id: 'blau', q: 'Was bedeutet die Farbe Blau auf einer physischen Landkarte?', answers: ['Gewässer wie Flüsse, Seen und Meere', 'Hohe Berge', 'Wälder'], explanation: 'Flüsse, Seen und Meere werden auf Karten blau dargestellt.' },
      { id: 'mass', q: 'Was gibt der Maßstab 1 : 100 000 an?', answers: ['1 cm auf der Karte entspricht 1 km in der Wirklichkeit', 'Die Karte ist 100 km groß', 'Es gibt 100 Städte auf der Karte'], explanation: '100 000 cm sind 1 000 m, also genau 1 Kilometer.' },
      { id: 'braun', q: 'Woran erkennt man hohe Gebirge auf einer physischen Karte?', answers: ['An dunkelbraunen Flächen', 'An hellblauen Linien', 'An grünen Tiefländern'], explanation: 'Tiefländer sind grün, höhere Gebirge gelb bis dunkelbraun.' },
      { id: 'neben', q: 'Welche Nebenhimmelsrichtung liegt genau zwischen Norden und Osten?', answers: ['Nordosten', 'Südwesten', 'Nordwesten'], explanation: 'Zwischen Nord und Ost liegt Nordosten (NO).' },
    ],
  },
  strom_magnet34: {
    minGrade: 3, maxGrade: 4, title: 'Sachwissen: Strom, Magnetismus & Schwimmen', sourceBand: '3/4',
    note: 'HSU3/4 6.1: Einfache Stromkreise, elektrische Leiter, Magnete und Auftrieb.',
    questions: [
      { id: 'kreis', q: 'Wann leuchtet eine Glühlampe in einem einfachen Stromkreis?', answers: ['Nur wenn der Stromkreis vollständig geschlossen ist', 'Wenn ein Kabel unterbrochen ist', 'Ganz ohne Batterie oder Stromquelle'], explanation: 'Elektrischer Strom kann nur in einem geschlossenen Kreislauf fließen.' },
      { id: 'leiter', q: 'Welches Material leitet elektrischen Strom besonders gut?', answers: ['Kupfer (Metall)', 'Trockenes Holz', 'Kunststoff'], explanation: 'Metalle wie Kupfer oder Eisen sind elektrische Leiter.' },
      { id: 'isol', q: 'Warum sind Stromkabel außen mit Kunststoff ummantelt?', answers: ['Kunststoff ist ein Isolator und schützt vor Stromschlägen', 'Damit das Kabel schwerer wird', 'Damit Strom nach außen fließt'], explanation: 'Isolatoren wie Kunststoff leiten keinen Strom und schützen Menschen.' },
      { id: 'mag_stoff', q: 'Welchen Stoff zieht ein Magnet zuverlässig an?', answers: ['Eisen', 'Holz', 'Papier'], explanation: 'Magnete ziehen ferromagnetische Metalle wie Eisen, Nickel und Kobalt an.' },
      { id: 'pole', q: 'Was passiert, wenn zwei Nordpole von Magneten aufeinander treffen?', answers: ['Sie stoßen sich ab', 'Sie ziehen sich an', 'Sie schmelzen sofort'], explanation: 'Gleiche Magnetpole stoßen sich ab, ungleiche Pole (Nord und Süd) ziehen sich an.' },
      { id: 'schwimm', q: 'Warum kann ein großes Schiff aus Stahl auf dem Wasser schwimmen?', answers: ['Durch seine hohle Form verdrängt es viel Wasser (Auftrieb)', 'Weil Stahl leichter als Luft ist', 'Weil Schiffe keinen Boden haben'], explanation: 'Die hohle Bauform schließt viel Luft ein und sorgt für genügend Auftrieb.' },
    ],
  },
  feuer34: {
    minGrade: 3, maxGrade: 4, title: 'Sachwissen: Feuer & Feuerwehr', sourceBand: '3/4',
    note: 'HSU3/4 6.2: Verbrennungsdreieck, Brandschutz und Notruf 112.',
    questions: [
      { id: 'drei', q: 'Welche drei Bedingungen braucht ein Feuer zum Brennen?', answers: ['Brennstoff, Sauerstoff und Entzündungstemperatur (Wärme)', 'Wasser, Eis und Wind', 'Nur Papier und Dunkelheit'], explanation: 'Das Verbrennungsdreieck besteht aus Brennstoff, Sauerstoff und Wärme.' },
      { id: 'notruf', q: 'Welche Notrufnummer ruft die Feuerwehr und den Rettungsdienst?', answers: ['112', '110', '118'], explanation: 'Die 112 gilt europaweit für Feuerwehr und Rettungsdienst (110 ist Polizei).' },
      { id: 'fett', q: 'Wie löscht man brennendes Fett in einer Pfanne richtig?', answers: ['Mit einem passenden Deckel ersticken – niemals mit Wasser', 'Einen Eimer Wasser hineinschütten', 'Kräftig hineinpusten'], explanation: 'Wasser in brennendem Fett führt zu einer gefährlichen Fettexplosion!' },
      { id: 'kerze', q: 'Warum erlischt eine Kerze, wenn man ein Glas darüber stülpt?', answers: ['Der Sauerstoff im Glas wird verbraucht', 'Das Glas macht die Kerze nass', 'Der Docht verschwindet'], explanation: 'Ohne Sauerstoff kann keine Flamme weiterbrennen.' },
      { id: 'rauch', q: 'Wie verhälst du dich, wenn in einem Raum Rauch entsteht?', answers: ['Gebückt am Boden bleiben und das Gebäude schnell verlassen', 'Im Schrank verstecken', 'Erst alle Spielsachen einpacken'], explanation: 'Rauch steigt nach oben; am Boden ist die Luft klarer, und man verlässt sofort den Raum.' },
      { id: 'wfragen', q: 'Was gehört bei einem Notruf unbedingt an den Anfang?', answers: ['WO ist es passiert? (und auf Rückfragen warten)', 'Sofort nach zwei Sekunden auflegen', 'Keine Adresse nennen'], explanation: 'Die Leitstelle braucht zuerst den genauen Ort und beendet das Gespräch.' },
    ],
  },
}

export function generateHsuQuiz(o:HsuOptions):QuizTask {
 const grade=normalizeHsuGrade(o.grade)
 const topicKey=o.topic||'wissen34'
 const spec=QUIZ_BANKS[topicKey]
 if(!spec)throw new Error('Unbekanntes HSU-Thema.')
 if(grade<spec.minGrade || grade>spec.maxGrade)throw new Error(`Diese Aufgaben sind für Klasse ${spec.minGrade}/${spec.maxGrade} vorgesehen.`)
 const count=normalizeHsuCount(o.count),seed=Number.isFinite(o.seed)?o.seed!>>>0:0
 const selected=Array.from({length:count},(_,i)=>spec.questions[(seed+i)%spec.questions.length])
 const items=selected.map((q,i)=>{const id=`hsu-q-${q.id}-${i+1}`,shift=(seed+i)%3,answers=[...q.answers.slice(shift),...q.answers.slice(0,shift)];return {id,question:q.q,options:answers.map((text,j)=>({id:`${id}-o${j+1}`,text}))}})
 return {id:'hsu-quiz',type:'hsu_quiz',title:spec.title,instruction:'Kreuze bei jeder Frage genau eine richtige Antwort an.',items,solutionItems:items.map((x,i)=>({id:x.id,correctId:x.options.find(p=>p.text===selected[i].answers[0])!.id,explanation:selected[i].explanation})),criteria:['Genau eine richtige Antwort pro Frage.','Die Erklärung erläutert die geschlossene Musterlösung.'],sources:[{url:HSU_SOURCES[spec.sourceBand],note:spec.note}]}
}
export function generateHsuZeitstrahl(o:HsuOptions):ZeitstrahlTask {
 const {grade,count,seed}=params(o,'zeit34'),span=grade===3?100:200
 const items:ZeitstrahlTask['items']=Array.from({length:count},(_,i)=>{
  const id=`hsu-t-${seed}-${i+1}`,start=1800+((seed+i)%5)*10,offsets=grade===3?[10,30,50,90]:[10,50,125,180]
  const events=['Schule eröffnet','Brücke gebaut','Bücherei eröffnet','Sportplatz angelegt'].map((label,j)=>({id:`${id}-e${j+1}`,label,value:start+offsets[j]}))
  const shift=(seed+i+1)%4
  return {id,title:'Erfundene Ortsgeschichte – keine wirklichen historischen Daten',start,end:start+span,step:grade===3?10:25,unit:'Jahr',events:[...events.slice(shift),...events.slice(0,shift)]}
 })
 return {id:'hsu-zeitstrahl',type:'hsu_zeitstrahl',title:'Ereignisse auf einem Zeitstrahl',instruction:'Die Geschichte ist erfunden. Trage die Buchstaben der Ereignisse an der passenden Jahreszahl ein. Gleiche Abstände bedeuten gleich viele Jahre.',items,solutionItems:items.map(x=>({id:x.id,orderedIds:[...x.events].sort((a,b)=>a.value-b.value).map(e=>e.id),positions:x.events.map(e=>({eventId:e.id,fraction:(e.value-x.start)/(x.end-x.start)}))})),criteria:['Zeitliche Reihenfolge und proportionaler Abstand müssen stimmen.','Zwischen zwei Skalenstrichen entsprechend genau eintragen; normale Zeichentoleranz zulassen.','Modellgeschichte ist keine Quelle zur realen Geschichte des Wohnortes.'],sources:[{url:HSU_SOURCES['3/4'],note:'HSU3/4 4.1: Ereignisse auf einer Zeitleiste; vorbereitendes fiktives Modell, kein Nachweis realer Regionalgeschichte.'}]}
}
