import React from 'react'
import type {MatchingViewTask} from '../../lib/generators/englisch/localTaskContract'
export function VocabularyMatchingSection({task,showSolutions=false,colorMode='bw'}:{task:MatchingViewTask;showSolutions?:boolean;colorMode?:'color'|'bw'}){
 if(!task.items.length)return null
 return <section lang="de" data-color-mode={colorMode} style={{fontSize:16,color:'#111'}}><p style={{margin:'0 0 12px'}}>{task.instruction}</p>{task.items.map((item,i)=><div key={item.id} data-local-exercise={item.id} style={{breakInside:'avoid',marginBottom:18}}><h4 style={{fontSize:16,margin:'0 0 8px'}}>Aufgabe {i+1}</h4><div style={{display:'grid',gridTemplateColumns:'28% 37% 35%',fontWeight:700,marginBottom:6}}><span lang="en-GB">English</span><span>Antwort</span><span>Bedeutungen</span></div>{item.left.map((word,j)=>{
 const answer=showSolutions?task.solutionItems.find(s=>s.id===item.id)?.answers.find(a=>a.wordId===word.id):undefined
 const index=answer?item.right.findIndex(r=>r.id===answer.meaningId):-1
 if(showSolutions&&index<0)throw new Error('Incomplete matching solution')
 return <div key={word.id} style={{display:'grid',gridTemplateColumns:'28% 37% 35%',alignItems:'center',minHeight:40,gap:0}}><span lang="en-GB">{word.word}</span><span style={{display:'block',border:'1px solid #111',minHeight:34,marginRight:16,padding:'4px 7px'}}>{showSolutions?<strong data-matching-answer={word.id}>{String.fromCharCode(65+index)}: {item.right[index].meaning}</strong>:'\u00a0'}</span><span lang="de">{String.fromCharCode(65+j)}. {item.right[j].meaning}</span></div>
 })}</div>)}</section>
}
