import { normalizeHsuCount, normalizeHsuGrade, HSU_SOURCES, type HsuOptions, type ZuordnungTask } from '../../curriculum/sachunterricht/hsu'
const ZUORDNUNG_SETS: Record<string, {
  title: string
  instruction: string
  catA: { id: string; label: string; words: string[] }
  catB: { id: string; label: string; words: string[] }
  note: string
}> = {
  natur12: {
    title: 'Tiere und Pflanzen unterscheiden',
    instruction: 'Ordne jedes Wort zu. Schreibe Tier oder Pflanze in das Antwortfeld.',
    catA: { id: 'tier', label: 'Tier', words: ['Amsel', 'Igel', 'Frosch', 'Biene', 'Regenwurm', 'Schnecke', 'Fuchs', 'Eichhörnchen'] },
    catB: { id: 'pflanze', label: 'Pflanze', words: ['Eiche', 'Buche', 'Löwenzahn', 'Gänseblümchen', 'Brennnessel', 'Hasel', 'Klee', 'Sonnenblume'] },
    note: 'HSU1/2 3.1; kuratierte eindeutige Tier-/Pflanzenbeispiele, keine Pilze oder mehrdeutigen Alltagskategorien.',
  },
  jahreszeiten12: {
    title: 'Warmes Halbjahr oder kaltes Halbjahr?',
    instruction: 'Ordne jedes Wort zu. Schreibe Frühling/Sommer oder Herbst/Winter in das Antwortfeld.',
    catA: { id: 'warm', label: 'Frühling/Sommer', words: ['Schneeglöckchen', 'Erdbeeren', 'Freibad', 'Sonnenhut', 'Kirschblüte', 'Badehose', 'Mohnblume', 'Eisdiele'] },
    catB: { id: 'kalt', label: 'Herbst/Winter', words: ['Schneemann', 'Schlitten', 'Kastanien', 'Wintermantel', 'Drachen steigen', 'Eiszapfen', 'Kürbis', 'Wollmütze'] },
    note: 'HSU1/2 3.2; eindeutige typische Erscheinungen der warmen und kalten Jahreszeiten.',
  },
  ernaehrung12: {
    title: 'Obst und Gemüse unterscheiden',
    instruction: 'Ordne jedes Lebensmittel zu. Schreibe Obst oder Gemüse in das Antwortfeld.',
    catA: { id: 'obst', label: 'Obst', words: ['Apfel', 'Birne', 'Banane', 'Erdbeere', 'Kirsche', 'Pflaume', 'Traube', 'Himbeere'] },
    catB: { id: 'gemuese', label: 'Gemüse', words: ['Karotte', 'Kartoffel', 'Brokkoli', 'Spinat', 'Lauch', 'Blumenkohl', 'Sellerie', 'Kohlrabi'] },
    note: 'HSU1/2 2.2; eindeutige klassische Obst- und Gemüsearten für die Grundschule.',
  },
}

export function generateHsuZuordnung(options:HsuOptions):ZuordnungTask {
 const grade=normalizeHsuGrade(options.grade)
 if(grade>2)throw new Error('Diese Zuordnung ist für Klasse 1/2 vorgesehen.')
 const topicKey = options.topic || 'natur12'
 const spec = ZUORDNUNG_SETS[topicKey]
 if(!spec)throw new Error('Unbekanntes Zuordnungsthema.')
 const count=normalizeHsuCount(options.count),seed=Number.isFinite(options.seed)?options.seed!>>>0:0
 const pairs=grade===1?2:3
 const items=Array.from({length:count},(_,i)=>{
  const id=`hsu-z-${seed}-${i+1}`,a=(seed+i*3)%8,b=(seed+i*5+2)%8
  const words=Array.from({length:pairs},(_,j)=>[spec.catA.words[(a+j)%8],spec.catB.words[(b+j)%8]]).flat()
  // Rotate independent of category; neither position nor entry ID encodes an answer.
  const shift=(seed+i)%words.length,ordered=[...words.slice(shift),...words.slice(0,shift)]
  return {id,categories:[{id:spec.catA.id,label:spec.catA.label},{id:spec.catB.id,label:spec.catB.label}],entries:ordered.map((text,j)=>({id:`${id}-e${j+1}`,text}))}
 })
 return {id:'hsu-zuordnung',type:'hsu_zuordnung',title:spec.title,instruction:spec.instruction,items,solutionItems:items.map(i=>({id:i.id,answers:i.entries.map(e=>({entryId:e.id,categoryId:spec.catA.words.includes(e.text)?spec.catA.id:spec.catB.id}))})),criteria:['Jedes Wort genau einmal zuordnen.','Bewertet wird die Zuordnung, nicht die Handschrift.'],sources:[{url:HSU_SOURCES['1/2'],note:spec.note}]}
}
