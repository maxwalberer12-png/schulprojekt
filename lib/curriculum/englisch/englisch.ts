export const ENGLISH_SOURCE='https://www.lehrplanplus.bayern.de/fachlehrplan/grundschule/3/englisch/zweistuendig'
export const ENGLISH_VARIANT='en-GB'
export const ENGLISH_TASK_TYPE='english_matching'
export const ENGLISH_MATCHING_LABEL='Englische Wörter zuordnen'
export interface EnglishWord {id:string;en:string;de:string;topic:'school'|'animals'}
// Independently reviewed product vocabulary, not the complete official service-area word list.
export const ENGLISH_WORDS:EnglishWord[]=[
 ...[['pencil','Bleistift'],['pen','Kugelschreiber'],['ruler','Lineal'],['rubber','Radiergummi'],['book','Buch'],['schoolbag','Schultasche'],['chair','Stuhl'],['table','Tisch']].map(([en,de])=>({id:`school-${en}`,en,de,topic:'school' as const})),
 ...[['cat','Katze'],['dog','Hund'],['horse','Pferd'],['bird','Vogel'],['fish','Fisch'],['duck','Ente'],['rabbit','Kaninchen'],['mouse','Maus']].map(([en,de])=>({id:`animals-${en}`,en,de,topic:'animals' as const})),
]
export const ENGLISH_TOPICS=[{id:'school',label:'School – Dinge im Klassenzimmer',competence:'E3/4 1.1 Leseverstehen/Schreiben, 1.2 sprachliche Mittel, 4.2 Schule',source:ENGLISH_SOURCE},{id:'animals',label:'Animals – Tiere',competence:'E3/4 1.1 Leseverstehen/Schreiben, 1.2 sprachliche Mittel, 4.1 Familie und Freunde (Tiere)',source:ENGLISH_SOURCE}]
export function getEnglishTopics(grade:number){return grade===3||grade===4?ENGLISH_TOPICS:[]}
export interface MatchingItem {id:string;left:{id:string;word:string}[];right:{id:string;meaning:string}[]}
export interface MatchingSolution {id:string;answers:{wordId:string;meaningId:string}[]}
export interface MatchingTask {id:string;type:'english_matching';title:string;instruction:string;items:MatchingItem[];solutionItems:MatchingSolution[];criteria:string[];source:string;language:'en-GB'}
