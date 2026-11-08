import React from 'react'
import type { BeschriftungTask } from '../../lib/curriculum/sachunterricht/hsu'
export function BeschriftungSection({task,showSolutions=false,colorMode='bw'}:{task:BeschriftungTask;showSolutions?:boolean;colorMode?:'color'|'bw'}) {
 if(!task.items.length)return null
 return <section aria-label={task.title} style={{font:'16px Arial, sans-serif',color:'#111'}}><p>{task.instruction}</p>
  {task.items.map((item,index)=><figure key={item.id} data-hsu-exercise={item.id} style={{margin:'0 0 20px',breakInside:'avoid'}}>
   <figcaption style={{fontWeight:'bold',marginBottom:8}}>Aufgabe {index+1} · {item.diagram==='koerper'?'Körperteile':'Blütenpflanze'}</figcaption>
   <p style={{lineHeight:1.5,margin:'6px 0'}}>Wortspeicher: {item.wordBank.join(' · ')}</p>
   <svg viewBox="0 0 700 360" width="700" height="360" style={{display:'block',width:'100%',height:'auto'}} role="img" aria-labelledby={`title-${item.id}`}>
    <title id={`title-${item.id}`}>{item.alt}</title>
    {item.diagram==='koerper'?<g stroke="#222" strokeWidth="3" fill="none">
     <circle cx="350" cy="55" r="30"/><path d="M340 85 L340 110 M360 85 L360 110 M315 120 Q350 105 385 120 L380 220 L320 220 Z M315 125 L300 165 L283 208 M385 125 L400 165 L417 208 M330 220 L320 310 L305 320 M370 220 L375 310 L385 320"/>
    </g>:<g stroke="#222" strokeWidth="3" fill="none">
     <path d="M350 95 L350 290 M350 190 L315 175 M350 245 L385 230 M350 290 L335 310 L310 330 M350 290 L370 315 L390 330 M350 290 L350 335"/>
     <ellipse cx="315" cy="175" rx="30" ry="13" transform="rotate(25 315 175)" fill={colorMode==='bw'?'#eee':'#d1fae5'}/><ellipse cx="385" cy="230" rx="30" ry="13" transform="rotate(-25 385 230)" fill={colorMode==='bw'?'#eee':'#d1fae5'}/>
     <circle cx="350" cy="70" r="27" fill={colorMode==='bw'?'#eee':'#fef3c7'}/><circle cx="350" cy="70" r="10"/>
     <path d="M265 288 H435" strokeDasharray="5 5"/>
    </g>}
    {item.targets.map((p,n)=>{const answer=task.solutionItems.find(s=>s.id===item.id)?.answers.find(a=>a.targetId===p.id)?.label
     const x=p.lineX===210?8:498
     return <g key={p.id} data-hsu-target={`${item.id}-${n+1}`}>
      <line x1={p.lineX} y1={p.lineY} x2={p.x} y2={p.y} stroke="#111" strokeWidth="1.5"/><circle cx={p.x} cy={p.y} r="3.5" fill="#111"/>
      <rect x={x} y={p.lineY-18} width="194" height="36" fill="#fff" stroke="#333" strokeDasharray="3 3"/>
      <text x={x+7} y={p.lineY+6} fontSize="16" fill="#111">{n+1}.</text>
      {showSolutions?<text data-hsu-answer={`${item.id}-${n+1}`} x={x+33} y={p.lineY+6} fontSize="17" fontWeight="bold" fill={colorMode==='bw'?'#111':'#166534'}>{answer||'Lösung fehlt'}</text>:null}
     </g>
    })}
   </svg>
   <p style={{fontSize:14}}>Die Zeichnung ist ein vereinfachtes Modell.</p>
  </figure>)}
 </section>
}
