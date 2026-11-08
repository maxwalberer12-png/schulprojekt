import { normalizeHsuGrade,normalizeHsuCount,HSU_SOURCES,type HsuOptions,type BeschriftungTask,type DiagramTarget } from '../../curriculum/sachunterricht/hsu'
const body:DiagramTarget[]=[
 {id:'kopf',label:'Kopf',x:350,y:55,lineX:210,lineY:55},
 {id:'arm',label:'Arm',x:300,y:165,lineX:210,lineY:165},
 {id:'hand',label:'Hand',x:283,y:208,lineX:210,lineY:255},
 {id:'rumpf',label:'Rumpf',x:350,y:170,lineX:490,lineY:100},
 {id:'bein',label:'Bein',x:370,y:270,lineX:490,lineY:210},
 {id:'fuss',label:'Fuß',x:385,y:320,lineX:490,lineY:310},
]
const plant:DiagramTarget[]=[
 {id:'bluete',label:'Blüte',x:350,y:70,lineX:210,lineY:55},
 {id:'blatt',label:'Blatt',x:315,y:175,lineX:210,lineY:175},
 {id:'staengel',label:'Stängel',x:350,y:230,lineX:490,lineY:200},
 {id:'wurzel',label:'Wurzel',x:335,y:310,lineX:210,lineY:300},
]
export function generateHsuBeschriftung(options:HsuOptions):BeschriftungTask {
 const grade=normalizeHsuGrade(options.grade),topic=options.topic||'koerper'
 if(topic!=='koerper'&&topic!=='pflanze')throw new Error('Unbekanntes Beschriftungsthema.')
 const seed=Number.isFinite(options.seed)?options.seed!>>>0:0
 const items:BeschriftungTask['items']=Array.from({length:normalizeHsuCount(options.count)},(_,i)=>{
  const source=topic==='koerper'?body:plant
  // Younger pupils label four selected familiar parts; higher grades label all six body parts.
  const selected=topic==='koerper'&&grade<3?source.filter((_,j)=>j!==(seed+i)%6&&j!==(seed+i+3)%6):source
  const targets=selected.map(t=>({...t})),labels=targets.map(t=>t.label),shift=(seed+i+1)%labels.length
  return {id:`hsu-b-${topic}-${seed}-${i+1}`,diagram:topic,alt:topic==='koerper'?'Schematische menschliche Gestalt von vorn mit markierten äußeren Körperteilen.':'Schematische Blütenpflanze mit oberirdischen Teilen und Wurzeln unter der Bodenlinie.',wordBank:[...labels.slice(shift),...labels.slice(0,shift)],targets}
 })
 return {id:'hsu-beschriftung',type:'hsu_beschriftung',title:topic==='koerper'?'Äußere Körperteile benennen':'Teile einer Blütenpflanze',instruction:'Beschrifte die markierten Stellen. Nutze jedes Wort aus dem Wortspeicher genau einmal.',items,solutionItems:items.map(i=>({id:i.id,answers:i.targets.map(t=>({targetId:t.id,label:t.label}))})),criteria:['Jeden markierten Teil mit dem passenden Wort beschriften.','Sinngleiche Fachwörter sind zulässig (z. B. Sprossachse für Stängel); Rechtschreibung getrennt vom Sachwissen bewerten.'],sources:[{url:HSU_SOURCES['1/2'],note:topic==='pflanze'?'HSU1/2 3.1: Bau und Aufgaben der Pflanzenorgane. Vereinfachte Blütenpflanze, nicht alle Pflanzenformen.':'HSU1/2 2.1: mein Körper; in Klasse 3/4 bewusste Wiederholung, keine Anatomie-Vollabdeckung.'}]}
}
