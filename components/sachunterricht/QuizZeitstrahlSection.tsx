import React from 'react'
import type {QuizTask,ZeitstrahlTask} from '../../lib/curriculum/sachunterricht/hsu'
export function QuizZeitstrahlSection({task,showSolutions=false,colorMode='bw'}:{task:QuizTask|ZeitstrahlTask;showSolutions?:boolean;colorMode?:'color'|'bw'}) {
 if(!task.items.length)return null
 const ink=colorMode==='bw'?'#111':'#166534'
 return <section aria-label={task.title} style={{font:'16px Arial, sans-serif',color:'#111'}}><p>{task.instruction}</p>
 {task.type==='hsu_quiz'?task.items.map((item,n)=>{const answer=task.solutionItems.find(s=>s.id===item.id)
  return <div key={item.id} data-hsu-exercise={item.id} style={{breakInside:'avoid',marginBottom:20}}>
   <h3 style={{fontSize:16,marginBottom:10}}>Aufgabe {n+1}: {item.question}</h3>
   <ul style={{padding:0,margin:0,listStyle:'none'}}>{item.options.map(o=>{const checked=showSolutions&&answer?.correctId===o.id;return <li key={o.id} data-hsu-option={o.id} style={{display:'flex',alignItems:'flex-start',gap:10,marginBottom:10,lineHeight:1.5}}>
    <span aria-hidden="true" style={{display:'inline-block',width:24,height:24,border:'1.5px solid #111',flexShrink:0,textAlign:'center',fontWeight:'bold'}}>{checked?'X':''}</span>
    <span data-hsu-answer={checked?o.id:undefined} style={{color:checked?ink:'#111',fontWeight:checked?'bold':'normal'}}>{o.text}</span>
   </li>})}</ul>
   {showSolutions?<p style={{color:ink}}>Begründung: {answer?.explanation||'Lösung fehlt'}</p>:null}
  </div>
 }):task.items.map((item,n)=>{const answer=task.solutionItems.find(s=>s.id===item.id),ticks=Math.round((item.end-item.start)/item.step)
  return <div key={item.id} data-hsu-exercise={item.id} style={{breakInside:'avoid',marginBottom:20}}>
   <h3 style={{fontSize:16}}>Aufgabe {n+1}: {item.title}</h3>
   <ul style={{paddingLeft:22,lineHeight:1.7}}>{item.events.map((e,j)=><li key={e.id}>{String.fromCharCode(65+j)}: {e.label} · {e.value}</li>)}</ul>
   <svg viewBox="0 0 700 150" width="700" height="150" style={{width:'100%',height:'auto',display:'block'}} role="img" aria-labelledby={`axis-${item.id}`}>
    <title id={`axis-${item.id}`}>{`Zeitstrahl von ${item.start} bis ${item.end}. Ein Skalenabstand entspricht ${item.step} Jahren.`}</title>
    <rect x="50" y="12" width="600" height="42" fill="none" stroke="#666" strokeDasharray="3 3"/>
    <line x1="50" y1="70" x2="650" y2="70" stroke="#111" strokeWidth="2"/>
    {Array.from({length:ticks+1},(_,j)=>{const x=50+600*j/ticks;return <g key={j}><line x1={x} x2={x} y1="63" y2="77" stroke="#111"/><text x={x} y="102" textAnchor="middle" fontSize="16" fill="#111">{item.start+j*item.step}</text></g>})}
    <text x="350" y="134" textAnchor="middle" fontSize="16" fill="#111">Jahr · ein Skalenabstand = {item.step} Jahre</text>
    {showSolutions?item.events.map((e,j)=>{const f=answer?.positions.find(p=>p.eventId===e.id)?.fraction;if(f===undefined)return null;const x=50+600*f;return <g key={e.id}><circle data-hsu-event={e.id} cx={x} cy="70" r="4" fill={ink}/><line x1={x} x2={x} y1="42" y2="65" stroke={ink}/><text data-hsu-answer={e.id} x={x} y="37" textAnchor="middle" fontSize="18" fontWeight="bold" fill={ink}>{String.fromCharCode(65+j)}</text></g>}):null}
   </svg>
   {showSolutions&&!answer?<p>Lösung fehlt</p>:null}
  </div>
 })}
 </section>
}
