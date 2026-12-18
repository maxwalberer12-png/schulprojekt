import {ENGLISH_TOPICS,ENGLISH_WORDS,ENGLISH_MATCHING_LABEL} from '../../curriculum/englisch/englisch'
import {generateVocabularyMatching} from './vocabularyMatching'
import {generateEnglishSentences,generateEnglishReading} from './sentencesReading'
import {generateEnglishDialogue,generateEnglishListening} from './dialogueListening'
import {generateSuchsel} from '../raetsel/suchsel'
import {generateKreuzwort} from '../raetsel/kreuzwort'
import {localCount} from '../localRandom'
import type {GeneratedWorksheet} from '../../../types/tools'
import type {PuzzleLanguage} from '../raetsel/puzzleContract'
export const LOCAL_TYPE_LABELS={english_matching:ENGLISH_MATCHING_LABEL,english_sentences:'Sätze vervollständigen (en-GB)',english_reading:'Leseverständnis (True/False)',english_dialogue:'Mini-Dialoge (en-GB)',english_listening:'Hörverstehen (Teacher Listening)',raetsel_suchsel:'Suchsel lösen',raetsel_kreuzwort:'Kreuzworträtsel lösen'}
export type LocalLanguageType=keyof typeof LOCAL_TYPE_LABELS
export interface LocalLanguageTopic{id:string;label:string;language:PuzzleLanguage;types:LocalLanguageType[];defaultTypes:LocalLanguageType[];competence:string;source:string}
const germanVocabulary={
 'de-natur':[{word:'Haus',clue:'Gebäude zum Wohnen'},{word:'Maus',clue:'Kleines Nagetier mit langem Schwanz'},{word:'Baum',clue:'Pflanze mit Stamm und Krone'},{word:'Blume',clue:'Pflanze mit einer Blüte'},{word:'Vogel',clue:'Tier mit Federn'},{word:'Fuchs',clue:'Wildtier mit buschigem Schwanz (5 Buchstaben)'}],
 'de-umlaute':[{word:'Äpfel',clue:'Früchte vom Apfelbaum (Mehrzahl)'},{word:'Käse',clue:'Lebensmittel aus Milch'},{word:'Öl',clue:'Flüssiges Fett zum Braten'},{word:'Züge',clue:'Mehrzahl von Zug'},{word:'Fuß',clue:'Körperteil am Ende des Beins'}],
}
export function resolveLocalLanguageSelection(selected:string[],counts:Record<string,number>){
 const taskCounts:Record<string,number>={}
 for(const label of selected){const key=(Object.keys(LOCAL_TYPE_LABELS) as LocalLanguageType[]).find(k=>k===label||LOCAL_TYPE_LABELS[k]===label);if(key)taskCounts[key]=localCount(counts[key]??counts[label]??(key==='english_matching'?3:key==='english_sentences'||key==='english_reading'||key==='english_dialogue'||key==='english_listening'?4:1))}
 return {taskCounts}
}
export function getLocalLanguageTopics(subject:string,grade:number):LocalLanguageTopic[]{
 if(subject==='Englisch'&&(grade===3||grade===4))return ENGLISH_TOPICS.map(t=>({...t,language:'en-GB',types:['english_matching','english_sentences','english_reading','english_dialogue','english_listening','raetsel_suchsel','raetsel_kreuzwort'],defaultTypes:['english_matching']}))
 if(subject==='Deutsch'&&grade>=2&&grade<=4)return [{id:'de-natur',label:'Rätsel – Wörter aus Natur und Alltag',language:'de',types:['raetsel_suchsel','raetsel_kreuzwort'],defaultTypes:['raetsel_suchsel'],competence:'Kuratierte Übung zu Wortschatz und Schreibweisen; keine vollständige Kompetenzabdeckung.',source:''},...(grade>=3?[{id:'de-umlaute',label:'Rätsel – Umlaute und ß',language:'de' as const,types:['raetsel_suchsel','raetsel_kreuzwort'] as LocalLanguageType[],defaultTypes:['raetsel_suchsel'] as LocalLanguageType[],competence:'Umlaute bleiben ein Feld; ß wird im Rätsel zu SS. Produktübung, keine vollständige Lehrplanabdeckung.',source:''}]:[])]
 return []
}
export function resolveLocalLanguageTopic(subject:string,grade:number,thema?:string){const topics=getLocalLanguageTopics(subject,grade),topic=thema?topics.find(t=>t.label===thema||t.id===thema):topics[0];if(!topic)throw new Error('Dieses lokale Sprach-/Rätselthema ist für Fach und Klasse nicht verfügbar.');return topic}
export function generateLocalLanguageArbeitsblatt({subject,grade,thema,selectedTaskTypes,taskCounts={},seed=0}:{subject:string;grade:number;thema?:string;selectedTaskTypes?:string[];taskCounts?:Record<string,number>;seed?:number}):GeneratedWorksheet{
 const topic=resolveLocalLanguageTopic(subject,grade,thema),selected=selectedTaskTypes??topic.defaultTypes
 if(!selected.length)throw new Error('Bitte mindestens eine lokale Aufgabenart wählen.')
 const keys=Array.from(new Set(selected.map(label=>{const key=topic.types.find(t=>t===label||LOCAL_TYPE_LABELS[t]===label);if(!key)throw new Error('Diese Aufgabenart passt nicht zum lokalen Thema.');return key})))
 const vocabulary=topic.language==='de'?germanVocabulary[topic.id as keyof typeof germanVocabulary]:ENGLISH_WORDS.filter(w=>w.topic===topic.id).map(w=>({word:w.en,clue:w.de}))
 return {titel:`${subject} ${grade}. Klasse: ${topic.label}`,tasks:keys.map((key,i)=>{
  const count=localCount(taskCounts[key]??taskCounts[LOCAL_TYPE_LABELS[key]]??(key==='english_matching'?3:key==='english_sentences'||key==='english_reading'||key==='english_dialogue'||key==='english_listening'?4:1))
  if(key==='english_matching')return {...generateVocabularyMatching({grade,topic:topic.id,count,seed}),id:i+1}
  if(key==='english_sentences')return {...generateEnglishSentences({grade,topic:topic.id,count,seed}),id:i+1}
  if(key==='english_reading')return {...generateEnglishReading({grade,topic:topic.id,count,seed}),id:i+1}
  if(key==='english_dialogue')return {...generateEnglishDialogue({grade,topic:topic.id,count,seed}),id:i+1}
   if(key==='english_listening')return {...generateEnglishListening({grade,topic:topic.id,count,seed}),id:i+1}
   const note=topic.language==='de'?' Ä, Ö und Ü belegen je ein Feld; ß wird als SS geschrieben.':''
  if(key==='raetsel_suchsel'){
   const results=Array.from({length:count},(_,n)=>generateSuchsel({words:vocabulary.map(w=>w.word),language:topic.language,size:grade<4?10:12,directions:grade<4?['E','S']:['E','S','SE'],seed:seed+n*7919}))
   return {id:i+1,type:key,title:LOCAL_TYPE_LABELS[key],instruction:'Finde die angegebenen Wörter in den erlaubten Richtungen.'+note,items:results.map(({solution,...item})=>item),solutionItems:results.map(r=>r.solution)}
  }
  const results=Array.from({length:count},(_,n)=>generateKreuzwort({words:vocabulary,language:topic.language,size:14,seed:seed+n*7919}))
  return {id:i+1,type:key,title:LOCAL_TYPE_LABELS[key],instruction:'Löse die Hinweise. Schreibe die Wörter in die nummerierten Felder.'+(topic.language==='en-GB'?' Die Hinweise stehen auf Deutsch.':'')+note,items:results.map(({solution,...item})=>item),solutionItems:results.map(r=>r.solution)}
 })}
}
