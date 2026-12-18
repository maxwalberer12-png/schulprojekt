import { normalizeHsuCount, normalizeHsuGrade, HSU_SOURCES, type HsuOptions, type ZuordnungTask } from '../../curriculum/sachunterricht/hsu'
const ZUORDNUNG_SETS: Record<string, {
  minGrade: 1 | 3
  maxGrade: 2 | 4
  sourceBand: '1/2' | '3/4'
  title: string
  instruction: string
  catA: { id: string; label: string; words: string[] }
  catB: { id: string; label: string; words: string[] }
  note: string
}> = {
  natur12: {
    minGrade: 1, maxGrade: 2, sourceBand: '1/2',
    title: 'Tiere und Pflanzen unterscheiden',
    instruction: 'Ordne jedes Wort zu. Schreibe Tier oder Pflanze in das Antwortfeld.',
    catA: { id: 'tier', label: 'Tier', words: ['Amsel', 'Igel', 'Frosch', 'Biene', 'Regenwurm', 'Schnecke', 'Fuchs', 'Eichhörnchen'] },
    catB: { id: 'pflanze', label: 'Pflanze', words: ['Eiche', 'Buche', 'Löwenzahn', 'Gänseblümchen', 'Brennnessel', 'Hasel', 'Klee', 'Sonnenblume'] },
    note: 'HSU1/2 3.1; kuratierte eindeutige Tier-/Pflanzenbeispiele, keine Pilze oder mehrdeutigen Alltagskategorien.',
  },
  jahreszeiten12: {
    minGrade: 1, maxGrade: 2, sourceBand: '1/2',
    title: 'Warmes Halbjahr oder kaltes Halbjahr?',
    instruction: 'Ordne jedes Wort zu. Schreibe Frühling/Sommer oder Herbst/Winter in das Antwortfeld.',
    catA: { id: 'warm', label: 'Frühling/Sommer', words: ['Schneeglöckchen', 'Erdbeeren', 'Freibad', 'Sonnenhut', 'Kirschblüte', 'Badehose', 'Mohnblume', 'Eisdiele'] },
    catB: { id: 'kalt', label: 'Herbst/Winter', words: ['Schneemann', 'Schlitten', 'Kastanien', 'Wintermantel', 'Drachen steigen', 'Eiszapfen', 'Kürbis', 'Wollmütze'] },
    note: 'HSU1/2 3.2; eindeutige typische Erscheinungen der warmen und kalten Jahreszeiten.',
  },
  ernaehrung12: {
    minGrade: 1, maxGrade: 2, sourceBand: '1/2',
    title: 'Obst und Gemüse unterscheiden',
    instruction: 'Ordne jedes Lebensmittel zu. Schreibe Obst oder Gemüse in das Antwortfeld.',
    catA: { id: 'obst', label: 'Obst', words: ['Apfel', 'Birne', 'Banane', 'Erdbeere', 'Kirsche', 'Pflaume', 'Traube', 'Himbeere'] },
    catB: { id: 'gemuese', label: 'Gemüse', words: ['Karotte', 'Kartoffel', 'Brokkoli', 'Spinat', 'Lauch', 'Blumenkohl', 'Sellerie', 'Kohlrabi'] },
    note: 'HSU1/2 2.2; eindeutige klassische Obst- und Gemüsearten für die Grundschule.',
  },
  regeln12: {
    minGrade: 1, maxGrade: 2, sourceBand: '1/2',
    title: 'Gutes Miteinander in der Klasse',
    instruction: 'Ordne jedes Verhalten zu. Schreibe Hilft der Klasse oder Stört die Klasse in das Antwortfeld.',
    catA: { id: 'hilft', label: 'Hilft der Klasse', words: ['Aufzeigen', 'Zuhören', 'Aufräumen', 'Helfen', 'Teilen', 'Höflich grüßen', 'Leise arbeiten', 'Entschuldigen'] },
    catB: { id: 'stoert', label: 'Stört die Klasse', words: ['Dazwischenrufen', 'Schubsen', 'Auslachen', 'Drängeln', 'Schreien', 'Wegnehmen', 'Unterbrechen', 'Müll liegen lassen'] },
    note: 'HSU1/2 1.1; eindeutige Alltagsbeispiele für respektvolles Zusammenleben in der Schule.',
  },
  umwelt34: {
    minGrade: 3, maxGrade: 4, sourceBand: '3/4',
    title: 'Mülltrennung: Altpapier oder Biomüll?',
    instruction: 'Ordne jeden Abfall richtig zu. Schreibe Altpapier oder Biomüll in das Antwortfeld.',
    catA: { id: 'papier', label: 'Altpapier', words: ['Zeitung', 'Karton', 'Schulheft', 'Papiertüte', 'Briefumschlag', 'Prospekt', 'Schuhkarton', 'Zeitschrift'] },
    catB: { id: 'bio', label: 'Biomüll', words: ['Apfelrest', 'Bananenschale', 'Kaffeesatz', 'Eierschale', 'Gemüsereste', 'Laubblätter', 'Teebeutel', 'Kartoffelschale'] },
    note: 'HSU3/4 3.3; eindeutige Wertstoff- und Bioabfall-Zuordnung im Alltag.',
  },
}

export function generateHsuZuordnung(options:HsuOptions):ZuordnungTask {
 const grade=normalizeHsuGrade(options.grade)
 const topicKey = options.topic || 'natur12'
 const spec = ZUORDNUNG_SETS[topicKey]
 if(!spec)throw new Error('Unbekanntes Zuordnungsthema.')
 if(grade<spec.minGrade||grade>spec.maxGrade)throw new Error(`Diese Zuordnung ist für Klasse ${spec.minGrade}/${spec.maxGrade} vorgesehen.`)
 const count=normalizeHsuCount(options.count),seed=Number.isFinite(options.seed)?options.seed!>>>0:0
 const pairs=grade===1?2:3
 const items=Array.from({length:count},(_,i)=>{
  const id=`hsu-z-${seed}-${i+1}`,a=(seed+i*3)%8,b=(seed+i*5+2)%8
  const words=Array.from({length:pairs},(_,j)=>[spec.catA.words[(a+j)%8],spec.catB.words[(b+j)%8]]).flat()
  // Rotate independent of category; neither position nor entry ID encodes an answer.
  const shift=(seed+i)%words.length,ordered=[...words.slice(shift),...words.slice(0,shift)]
  return {id,categories:[{id:spec.catA.id,label:spec.catA.label},{id:spec.catB.id,label:spec.catB.label}],entries:ordered.map((text,j)=>({id:`${id}-e${j+1}`,text}))}
 })
 return {id:'hsu-zuordnung',type:'hsu_zuordnung',title:spec.title,instruction:spec.instruction,items,solutionItems:items.map(i=>({id:i.id,answers:i.entries.map(e=>({entryId:e.id,categoryId:spec.catA.words.includes(e.text)?spec.catA.id:spec.catB.id}))})),criteria:['Jedes Wort genau einmal zuordnen.','Bewertet wird die Zuordnung, nicht die Handschrift.'],sources:[{url:HSU_SOURCES[spec.sourceBand],note:spec.note}]}
}
