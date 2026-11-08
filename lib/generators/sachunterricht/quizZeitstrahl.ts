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
export function generateHsuQuiz(o:HsuOptions):QuizTask {
 const {count,seed}=params(o,'wissen34')
 const selected=Array.from({length:count},(_,i)=>bank[(seed+i)%bank.length])
 const items=selected.map((q,i)=>{const id=`hsu-q-${q.id}-${i+1}`,shift=(seed+i)%3,answers=[...q.answers.slice(shift),...q.answers.slice(0,shift)];return {id,question:q.q,options:answers.map((text,j)=>({id:`${id}-o${j+1}`,text}))}})
 return {id:'hsu-quiz',type:'hsu_quiz',title:'Sachwissen über Tiere, Pflanzen und Lebensräume',instruction:'Kreuze bei jeder Frage genau eine richtige Antwort an.',items,solutionItems:items.map((x,i)=>({id:x.id,correctId:x.options.find(p=>p.text===selected[i].answers[0])!.id,explanation:selected[i].explanation})),criteria:['Genau eine richtige Antwort pro Frage.','Die Erklärung erläutert die geschlossene Musterlösung.'],sources:[{url:HSU_SOURCES['3/4'],note:'HSU3/4 3.1: Tierentwicklung (Kaulquappe/Frosch; Larve/Marienkäfer), Laubwechsel, Nahrungsbeziehungen und Schutz von Lebensräumen.'},{url:HSU_SOURCES['1/2'],note:'HSU1/2 3.1: explizites Modell Pflanze – Schnecke – Amsel, hier als Wiederholung.'}]}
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
