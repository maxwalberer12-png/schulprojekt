import type { GeneratedTask } from '@/types/tools'
import type { PlaceValueData } from '@/lib/generators/mathe/placeValueReasoning'
import { MathReasoningBlock } from './MathReasoningBlock'

export function PlaceValueReasoningBlock(props: { task: GeneratedTask; isSolution?: boolean; colorMode?: 'color' | 'bw' }) {
  return <MathReasoningBlock {...props} measureItems renderMaterial={item => {
    if (item.variant !== 'estimateQuantity100') return null
    const { n } = item.data as PlaceValueData
    return <svg role="img" aria-label="Links verteilte schwarze Punkte, rechts gleich viele im Hunderterfeld; leere Kreise zählen nicht" width="460" height="225" viewBox="0 0 460 225">
      <text x="5" y="16" fontSize="14" fill="black">Links: zuerst schätzen</text><text x="230" y="16" fontSize="14" fill="black">Rechts: 5er und 10er nutzen</text>
      {Array.from({length:n},(_,i)=>{const cell=i*37%100;return <circle key={i} data-quantity100-dot="scattered" cx={15+cell%10*18+(i%2)*2} cy={40+Math.floor(cell/10)*18} r="4" fill="black"/>})}
      {Array.from({length:100},(_,i)=><circle key={i} data-quantity100-dot={i<n?'structured':undefined} cx={240+i%10*18} cy={40+Math.floor(i/10)*18} r="4" fill={i<n?'black':'white'} stroke="black" strokeWidth="0.7"/>)}
      <line x1="321" x2="321" y1="30" y2="211" stroke="black" strokeWidth="1.5"/>
      <line x1="230" x2="411" y1="121" y2="121" stroke="black" strokeWidth="1.5"/>
    </svg>
  }} />
}
