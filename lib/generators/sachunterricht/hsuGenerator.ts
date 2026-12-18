import {getHsuTopics,normalizeHsuGrade,normalizeHsuCount,HSU_LABELS,type HsuType} from '../../curriculum/sachunterricht/hsu'
import type {GeneratedWorksheet} from '../../../types/tools'
import {generateHsuZuordnung} from './zuordnung'
import {generateHsuBeschriftung} from './beschriftung'
import {generateHsuQuiz,generateHsuZeitstrahl} from './quizZeitstrahl'
import {generateHsuLueckentext} from './lueckentext'
export function resolveHsuTopic(grade:number,thema?:string){
 const topics=getHsuTopics(normalizeHsuGrade(grade))
 const topic=thema?topics.find(t=>t.id===thema||t.label===thema):topics[0]
 if(!topic)throw new Error('Dieses HSU-Thema ist für die gewählte Klasse nicht verfügbar.')
 return topic
}
export function generateHsuArbeitsblatt({grade,thema,selectedTaskTypes,taskCounts={},seed=0}:{grade:number;thema?:string;selectedTaskTypes?:string[];taskCounts?:Record<string,number>;seed?:number}):GeneratedWorksheet {
 const g=normalizeHsuGrade(grade),topic=resolveHsuTopic(g,thema)
 const selected=selectedTaskTypes??topic.types
 if(!selected.length)throw new Error('Bitte mindestens eine HSU-Aufgabenart wählen.')
 const keys=Array.from(new Set(selected.map(label=>{
  const key=topic.types.find(k=>k===label||HSU_LABELS[k]===label)
  if(!key)throw new Error('Die gewählte HSU-Aufgabenart gehört nicht zum Thema.')
  return key
 })))
 const generators={hsu_zuordnung:generateHsuZuordnung,hsu_beschriftung:generateHsuBeschriftung,hsu_quiz:generateHsuQuiz,hsu_zeitstrahl:generateHsuZeitstrahl,hsu_lueckentext:generateHsuLueckentext}
 return {titel:`HSU ${g}. Klasse: ${topic.label}`,tasks:keys.map((key:HsuType,i)=>{
  const options={grade:g,topic:topic.id,count:normalizeHsuCount(taskCounts[key]??taskCounts[HSU_LABELS[key]]??3),seed}
  const task=generators[key](options)
  return {...task,id:i+1}
 })}
}
