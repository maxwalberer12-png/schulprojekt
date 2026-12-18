import {ENGLISH_WORDS,ENGLISH_SOURCE,MatchingTask} from '../../curriculum/englisch/englisch'
import {localRandom,shuffleLocal,localCount} from '../localRandom'
export interface MatchingOptions{grade:number;topic?:string;count?:number;seed?:number}
export function generateVocabularyMatching({grade,topic='school',count=3,seed=0}:MatchingOptions):MatchingTask{
 if(grade!==3&&grade!==4)throw new Error('English matching supports grades 3/4')
 const pool=ENGLISH_WORDS.filter(w=>w.topic===topic);if(pool.length<6)throw new Error('Unknown English topic')
 const random=localRandom(seed),solutionItems:MatchingTask['solutionItems']=[]
 const items=Array.from({length:localCount(count)},(_,i)=>{
  const id=`matching-${topic}-${seed}-${i}`,words=shuffleLocal(pool,random).slice(0,grade===3?4:6)
  let meanings=shuffleLocal(words,random)
  for(let n=0;n<32&&meanings.some((w,j)=>w.id===words[j].id);n++)meanings=shuffleLocal(words,random)
  if(meanings.some((w,j)=>w.id===words[j].id))meanings=[...words.slice(1),words[0]]
  const left=words.map((w,j)=>({id:`${id}-w${j}`,word:w.en})),right=meanings.map((w,j)=>({id:`${id}-m${j}`,meaning:w.de}))
  solutionItems.push({id,answers:words.map((w,j)=>({wordId:left[j].id,meaningId:right[meanings.findIndex(r=>r.id===w.id)].id}))})
  return {id,left,right}
 })
 const titles:Record<string,string>={school:'School words',animals:'Animals',colours_numbers:'Colours',family_body:'Family & Body',food_drinks:'Food & Drinks',clothes_weather:'Clothes & Weather',hobbies:'Hobbies & Free Time',numbers_time:'Numbers & Time',days_seasons:'Days & Seasons',at_home:'At Home',in_town:'In Town',festivals:'Festivals'}
 return {id:`matching-${topic}-${seed}`,type:'english_matching',title:titles[topic]??'Vocabulary matching',instruction:'Ordne jedem englischen Wort die passende deutsche Bedeutung zu. Schreibe den Buchstaben auf.',items,solutionItems,criteria:['Jedes Wort genau einer Bedeutung zuordnen.'],source:ENGLISH_SOURCE,language:'en-GB'}
}
