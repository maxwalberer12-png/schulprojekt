export const ENGLISH_SOURCE='https://www.lehrplanplus.bayern.de/fachlehrplan/grundschule/3/englisch/zweistuendig'
export const ENGLISH_VARIANT='en-GB'
export const ENGLISH_TASK_TYPE='english_matching'
export const ENGLISH_MATCHING_LABEL='Englische Wörter zuordnen'
export type EnglishTopicId='school'|'animals'|'colours_numbers'|'family_body'|'food_drinks'|'clothes_weather'|'hobbies'|'numbers_time'|'days_seasons'|'at_home'|'in_town'|'festivals'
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
 ...[['three','drei'],['seven','sieben'],['eight','acht'],['twelve','zwölf'],['twenty','zwanzig'],['clock','Uhr'],['morning','Morgen'],['evening','Abend']].map(([en,de])=>({id:`numbers_time-${en}`,en,de,topic:'numbers_time' as const})),
 ...[['monday','Montag'],['tuesday','Dienstag'],['friday','Freitag'],['sunday','Sonntag'],['spring','Frühling'],['summer','Sommer'],['autumn','Herbst'],['winter','Winter']].map(([en,de])=>({id:`days_seasons-${en}`,en,de,topic:'days_seasons' as const})),
 ...[['house','Haus'],['room','Zimmer'],['kitchen','Küche'],['garden','Garten'],['window','Fenster'],['door','Tür'],['bed','Bett'],['sofa','Sofa']].map(([en,de])=>({id:`at_home-${en}`,en,de,topic:'at_home' as const})),
 ...[['school','Schule'],['park','Park'],['shop','Geschäft'],['bakery','Bäckerei'],['street','Straße'],['bridge','Brücke'],['station','Bahnhof'],['cinema','Kino']].map(([en,de])=>({id:`in_town-${en}`,en,de,topic:'in_town' as const})),
 ...[['birthday','Geburtstag'],['party','Feier'],['present','Geschenk'],['candle','Kerze'],['christmas','Weihnachten'],['easter','Ostern'],['star','Stern'],['tree','Baum']].map(([en,de])=>({id:`festivals-${en}`,en,de,topic:'festivals' as const})),
]
export const ENGLISH_TOPICS=[
 {id:'school' as const,label:'School – Dinge im Klassenzimmer',competence:'E3/4 1.1 Leseverstehen/Schreiben, 1.2 sprachliche Mittel, 4.2 Schule',source:ENGLISH_SOURCE},
 {id:'animals' as const,label:'Animals – Tiere',competence:'E3/4 1.1 Leseverstehen/Schreiben, 1.2 sprachliche Mittel, 4.1 Familie und Freunde (Tiere)',source:ENGLISH_SOURCE},
 {id:'colours_numbers' as const,label:'Colours – Farben im Alltag',competence:'E3/4 1.1 Leseverstehen/Schreiben, 1.2 sprachliche Mittel, 4.3 Farben und Formen',source:ENGLISH_SOURCE},
 {id:'family_body' as const,label:'Family & Body – Familie und Körper',competence:'E3/4 1.1 Leseverstehen/Schreiben, 1.2 sprachliche Mittel, 4.1 Ich, Familie und Körper',source:ENGLISH_SOURCE},
 {id:'food_drinks' as const,label:'Food & Drinks – Essen und Trinken',competence:'E3/4 1.1 Leseverstehen/Schreiben, 1.2 sprachliche Mittel, 4.4 Essen und Trinken',source:ENGLISH_SOURCE},
 {id:'clothes_weather' as const,label:'Clothes & Weather – Kleidung und Wetter',competence:'E3/4 1.1 Leseverstehen/Schreiben, 1.2 sprachliche Mittel, 4.5 Kleidung, Jahreszeiten und Wetter',source:ENGLISH_SOURCE},
 {id:'hobbies' as const,label:'Hobbies & Free Time – Hobbys und Freizeit',competence:'E3/4 1.1 Leseverstehen/Schreiben, 1.2 sprachliche Mittel, 4.6 Freizeit und Hobbys',source:ENGLISH_SOURCE},
 {id:'numbers_time' as const,label:'Numbers & Time – Zahlen und Tageszeiten',competence:'E3/4 1.1 Leseverstehen/Schreiben, 1.2 sprachliche Mittel, 4.3 Zahlen und Uhrzeit',source:ENGLISH_SOURCE},
 {id:'days_seasons' as const,label:'Days & Seasons – Wochentage und Jahreszeiten',competence:'E3/4 1.1 Leseverstehen/Schreiben, 1.2 sprachliche Mittel, 4.5 Kalender und Jahreszeiten',source:ENGLISH_SOURCE},
 {id:'at_home' as const,label:'At Home – Zu Hause und mein Zimmer',competence:'E3/4 1.1 Leseverstehen/Schreiben, 1.2 sprachliche Mittel, 4.1 Wohnen und Zuhause',source:ENGLISH_SOURCE},
 {id:'in_town' as const,label:'In Town – In der Stadt und unterwegs',competence:'E3/4 1.1 Leseverstehen/Schreiben, 1.2 sprachliche Mittel, 4.2 Umgebung und Stadt',source:ENGLISH_SOURCE},
 {id:'festivals' as const,label:'Festivals – Feste und Feiertage',competence:'E3/4 1.1 Leseverstehen/Schreiben, 2 Interkulturelle Kompetenzen, 4.7 Feste im Jahreskreis',source:ENGLISH_SOURCE},
]
export function getEnglishTopics(grade:number){return grade===3||grade===4?ENGLISH_TOPICS:[]}
export interface MatchingItem {id:string;left:{id:string;word:string}[];right:{id:string;meaning:string}[]}
export interface MatchingSolution {id:string;answers:{wordId:string;meaningId:string}[]}
export interface MatchingTask {id:string;type:'english_matching';title:string;instruction:string;items:MatchingItem[];solutionItems:MatchingSolution[];criteria:string[];source:string;language:'en-GB'}
export interface EnglishSentenceItem {id:string;before:string;after:string;hintDe:string;wordBank?:string[]}
export interface EnglishSentenceSolution {id:string;answer:string}
export interface EnglishSentenceTask {id:string;type:'english_sentences';title:string;instruction:string;items:EnglishSentenceItem[];solutionItems:EnglishSentenceSolution[];criteria:string[];source:string;language:'en-GB'}
export interface EnglishReadingItem {id:string;passageTitle?:string;passage?:string;statement:string}
export interface EnglishReadingSolution {id:string;isTrue:boolean}
export interface EnglishReadingTask {id:string;type:'english_reading';title:string;instruction:string;items:EnglishReadingItem[];solutionItems:EnglishReadingSolution[];criteria:string[];source:string;language:'en-GB'}

export interface EnglishDialogueLine {speaker:string;text:string}
export interface EnglishDialogueItem {id:string;situation:string;lines:EnglishDialogueLine[];wordBank?:string[]}
export interface EnglishDialogueSolution {id:string;answer:string}
export interface EnglishDialogueTask {id:string;type:'english_dialogue';title:string;instruction:string;items:EnglishDialogueItem[];solutionItems:EnglishDialogueSolution[];criteria:string[];source:string;language:'en-GB'}
export interface EnglishListeningItem {id:string;question:string;options:string[]}
export interface EnglishListeningSolution {id:string;correctIndex:number;script:string}
export interface EnglishListeningTask {id:string;type:'english_listening';title:string;instruction:string;items:EnglishListeningItem[];solutionItems:EnglishListeningSolution[];criteria:string[];source:string;language:'en-GB'}
