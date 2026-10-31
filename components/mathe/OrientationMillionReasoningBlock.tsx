import type { GeneratedTask } from '@/types/tools'
import type { OrientationMillionData } from '@/lib/generators/mathe/orientationMillionReasoning'
import { MathReasoningBlock } from './MathReasoningBlock'

export function OrientationMillionReasoningBlock(props: { task: GeneratedTask; isSolution?: boolean; colorMode?: 'color' | 'bw' }) {
  return <MathReasoningBlock {...props} measureItems renderMaterial={item=>{
    if(item.variant!=='numberLineMillion')return null
    const {lineStart:start,lineStep:step,lineIndex:index}=item.data as OrientationMillionData
    const x=45+index!*44
    return <svg role="img" aria-label="Zahlenstrahl mit zehn gleichen Abschnitten und einem Ablesepfeil; Zahlenraum bis Million" width="550" height="100" viewBox="0 0 550 100">
      <line x1="45" x2="485" y1="50" y2="50" stroke="black" strokeWidth="2"/>
      {Array.from({length:11},(_,i)=><line key={i} data-million-tick={i} x1={45+i*44} x2={45+i*44} y1="42" y2="58" stroke="black" strokeWidth="1.5"/>)}
      <text x="45" y="83" textAnchor="middle" fontSize="14" fill="black">{start!.toLocaleString('de-DE')}</text>
      <text x="485" y="83" textAnchor="middle" fontSize="14" fill="black">{(start!+10*step!).toLocaleString('de-DE')}</text>
      <path data-million-arrow={index} d={`M${x} 10V34m-5-5l5 5 5-5`} fill="none" stroke="black" strokeWidth="2"/>
    </svg>
  }}/>
}
