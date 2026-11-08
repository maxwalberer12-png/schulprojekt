import { normalizeHsuCount, normalizeHsuGrade, HSU_SOURCES, type HsuOptions, type ZuordnungTask } from '../../curriculum/sachunterricht/hsu'
const animals=['Amsel','Igel','Frosch','Biene','Regenwurm','Schnecke','Fuchs','Eichhörnchen']
const plants=['Eiche','Buche','Löwenzahn','Gänseblümchen','Brennnessel','Hasel','Klee','Sonnenblume']
export function generateHsuZuordnung(options:HsuOptions):ZuordnungTask {
 const grade=normalizeHsuGrade(options.grade)
 if(grade>2)throw new Error('Diese Zuordnung ist für Klasse 1/2 vorgesehen.')
 if(options.topic && options.topic!=='natur12')throw new Error('Unbekanntes Zuordnungsthema.')
 const count=normalizeHsuCount(options.count),seed=Number.isFinite(options.seed)?options.seed!>>>0:0
 const pairs=grade===1?2:3
 const items=Array.from({length:count},(_,i)=>{
  const id=`hsu-z-${seed}-${i+1}`,a=(seed+i*3)%8,b=(seed+i*5+2)%8
  const words=Array.from({length:pairs},(_,j)=>[animals[(a+j)%8],plants[(b+j)%8]]).flat()
  // Rotate independent of category; neither position nor entry ID encodes an answer.
  const shift=(seed+i)%words.length,ordered=[...words.slice(shift),...words.slice(0,shift)]
  return {id,categories:[{id:'tier',label:'Tier'},{id:'pflanze',label:'Pflanze'}],entries:ordered.map((text,j)=>({id:`${id}-e${j+1}`,text}))}
 })
 return {id:'hsu-zuordnung',type:'hsu_zuordnung',title:'Tiere und Pflanzen unterscheiden',instruction:'Ordne jedes Wort zu. Schreibe Tier oder Pflanze in das Antwortfeld.',items,solutionItems:items.map(i=>({id:i.id,answers:i.entries.map(e=>({entryId:e.id,categoryId:animals.includes(e.text)?'tier':'pflanze'}))})),criteria:['Jedes Wort genau einmal zuordnen.','Bewertet wird die Zuordnung, nicht die Handschrift.'],sources:[{url:HSU_SOURCES['1/2'],note:'HSU1/2 3.1; kuratierte eindeutige Tier-/Pflanzenbeispiele, keine Pilze oder mehrdeutigen Alltagskategorien.'}]}
}
