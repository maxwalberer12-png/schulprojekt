export const ENGLISH_SOURCE='https://www.lehrplanplus.bayern.de/fachlehrplan/grundschule/3/englisch/zweistuendig'
export const ENGLISH_VARIANT='en-GB'
export const ENGLISH_TASK_TYPE='english_matching'
export const ENGLISH_MATCHING_LABEL='Englische Wörter zuordnen'
export type EnglishTopicId='school'|'animals'|'colours_numbers'|'family_body'|'food_drinks'|'clothes_weather'|'hobbies'
export interface EnglishWord {id:string;en:string;de:string;topic:EnglishTopicId}
// Independently reviewed en-GB product vocabulary, not the complete official service-area word list.
export const ENGLISH_WORDS:EnglishWord[]=[
 ...[['pencil','Bleistift'],['pen','Kugelschreiber'],['ruler','Lineal'],['rubber','Radiergummi'],['book','Buch'],['schoolbag','Schultasche'],['chair','Stuhl'],['table','Tisch']].map(([en,de])=>({id:`school-${en}`,en,de,topic:'school' as const})),
 ...[['cat','Katze'],['dog','Hund'],['horse','Pferd'],['bird','Vogel'],['fish','Fisch'],['duck','Ente'],['rabbit','Kaninchen'],['mouse','Maus']].map(([en,de])=>({id:`animals-${en}`,en,de,topic:'animals' as const})),
 ...[['red','rot'],['blue','blau'],['green','grün'],['yellow','gelb'],['orange','orange'],['purple','lila'],['black','schwarz'],['white','weiß']].map(([en,de])=>({id:`colours_numbers-${en}`,en,de,topic:'colours_numbers' as const})),
 ...[['mother','Mutter'],['father','Vater'],['sister','Schwester'],['brother','Bruder'],['head','Kopf'],['hand','Hand'],['foot','Fuß'],['nose','Nase']].map(([en,de])=>({id:`family_body-${en}`,en,de,topic:'family_body' as const})),
 ...[['apple','Apfel'],['bread','Brot'],['cheese','Käse'],['milk','Milch'],['water','Wasser'],['cake','Kuchen'],['banana','Banane'],['egg','Ei']].map(([en,de])=>({id:`food_drinks-${en}`,en,de,topic:'food_drinks' as const})),
 ...[['jacket','Jacke'],['trousers','Hose'],['jumper','Pullover'],['hat','Hut'],['sunny','sonnig'],['rainy','regnerisch'],['windy','windig'],['snowy','verschneit']].map(([en,de])=>({id:`clothes_weather-${en}`,en,de,topic:'clothes_weather' as const})),
 ...[['football','Fußball'],['tennis','Tennis'],['music','Musik'],['dance','tanzen'],['swim','schwimmen'],['read','lesen'],['paint','malen'],['bike','Fahrrad']].map(([en,de])=>({id:`hobbies-${en}`,en,de,topic:'hobbies' as const})),
]
export const ENGLISH_TOPICS=[
 {id:'school' as const,label:'School – Dinge im Klassenzimmer',competence:'E3/4 1.1 Leseverstehen/Schreiben, 1.2 sprachliche Mittel, 4.2 Schule',source:ENGLISH_SOURCE},
 {id:'animals' as const,label:'Animals – Tiere',competence:'E3/4 1.1 Leseverstehen/Schreiben, 1.2 sprachliche Mittel, 4.1 Familie und Freunde (Tiere)',source:ENGLISH_SOURCE},
 {id:'colours_numbers' as const,label:'Colours – Farben im Alltag',competence:'E3/4 1.1 Leseverstehen/Schreiben, 1.2 sprachliche Mittel, 4.3 Farben und Formen',source:ENGLISH_SOURCE},
 {id:'family_body' as const,label:'Family & Body – Familie und Körper',competence:'E3/4 1.1 Leseverstehen/Schreiben, 1.2 sprachliche Mittel, 4.1 Ich, Familie und Körper',source:ENGLISH_SOURCE},
 {id:'food_drinks' as const,label:'Food & Drinks – Essen und Trinken',competence:'E3/4 1.1 Leseverstehen/Schreiben, 1.2 sprachliche Mittel, 4.4 Essen und Trinken',source:ENGLISH_SOURCE},
 {id:'clothes_weather' as const,label:'Clothes & Weather – Kleidung und Wetter',competence:'E3/4 1.1 Leseverstehen/Schreiben, 1.2 sprachliche Mittel, 4.5 Kleidung, Jahreszeiten und Wetter',source:ENGLISH_SOURCE},
 {id:'hobbies' as const,label:'Hobbies & Free Time – Hobbys und Freizeit',competence:'E3/4 1.1 Leseverstehen/Schreiben, 1.2 sprachliche Mittel, 4.6 Freizeit und Hobbys',source:ENGLISH_SOURCE},
]
export function getEnglishTopics(grade:number){return grade===3||grade===4?ENGLISH_TOPICS:[]}
export interface MatchingItem {id:string;left:{id:string;word:string}[];right:{id:string;meaning:string}[]}
export interface MatchingSolution {id:string;answers:{wordId:string;meaningId:string}[]}
export interface MatchingTask {id:string;type:'english_matching';title:string;instruction:string;items:MatchingItem[];solutionItems:MatchingSolution[];criteria:string[];source:string;language:'en-GB'}
