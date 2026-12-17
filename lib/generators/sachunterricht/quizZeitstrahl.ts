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
