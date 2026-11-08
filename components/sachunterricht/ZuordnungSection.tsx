import React from 'react'
import type { ZuordnungTask } from '../../lib/curriculum/sachunterricht/hsu'
export function ZuordnungSection({task,showSolutions=false,colorMode='bw'}:{task:ZuordnungTask;showSolutions?:boolean;colorMode?:'color'|'bw'}) {
 if(!task.items.length)return null
 const ink=colorMode==='bw'?'#111':'#166534'
 return <section aria-label={task.title} style={{fontFamily:'Arial, sans-serif',fontSize:16,color:'#111'}}>
  <p>{task.instruction}</p>
  {task.items.map((item,index)=><div key={item.id} data-hsu-exercise={item.id} style={{breakInside:'avoid',marginBottom:20}}>
   <h3 style={{fontSize:16,margin:'8px 0'}}>Aufgabe {index+1} · {item.categories.map(c=>c.label).join(' oder ')}</h3>
   <table style={{borderCollapse:'collapse',width:'100%',tableLayout:'fixed'}}><thead><tr><th style={{textAlign:'left',width:'45%'}}>Wort</th><th style={{textAlign:'left'}}>Antwort</th></tr></thead><tbody>
    {item.entries.map(entry=>{const answer=task.solutionItems.find(s=>s.id===item.id)?.answers.find(a=>a.entryId===entry.id);const label=item.categories.find(c=>c.id===answer?.categoryId)?.label
     return <tr key={entry.id} data-hsu-entry={entry.id}><td style={{padding:'5px 8px 5px 0'}}>{entry.text}</td><td style={{padding:'5px 0'}}><div style={{border:'1px dashed #333',minHeight:34,padding:'5px 10px',boxSizing:'border-box',color:ink}}>{showSolutions?<strong data-hsu-answer={entry.id}>{label||'Lösung fehlt'}</strong>:<span aria-label="Freies Antwortfeld">{'\u00a0'}</span>}</div></td></tr>
    })}
   </tbody></table>
  </div>)}
 </section>
}
