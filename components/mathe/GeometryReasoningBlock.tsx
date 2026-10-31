import type { GeneratedTask } from '@/types/tools'
import type { GeometryMaterial } from '@/lib/generators/mathe/geometryReasoning'
import { MathReasoningBlock } from './MathReasoningBlock'

export function GeometryReasoningBlock(props: { task: GeneratedTask; isSolution?: boolean; colorMode?: 'color' | 'bw' }) {
  return <MathReasoningBlock {...props} measureItems renderMaterial={item => {
    const data = item.data as GeometryMaterial
    if (data.kind === 'action') return null
    if (data.kind === 'shapes') return <svg role="img" aria-label="Formen für die Aufgabe" viewBox={`0 0 ${(data.shapes?.length || 1) * 64} 64`} width={(data.shapes?.length || 1) * 64} height={64}>
      {data.shapes?.map((shape, i) => <g key={i} transform={`translate(${i * 64},0)`} fill="none" stroke="black" strokeWidth="2">
        {shape === 'Kreis' ? <circle cx="32" cy="32" r="21" /> : shape === 'Dreieck' ? <polygon points="32,10 10,53 54,53" /> : <rect x="11" y="11" width="42" height="42" />}
      </g>)}
    </svg>
    return <svg role="img" aria-label={`Gitter mit neun Feldern, zeilenweise von 1 bis 9; Startfeld ${data.start}`} width="180" height="180" viewBox="0 0 180 180">
      {Array.from({ length: 9 }, (_, i) => <g key={i}>
        <rect x={i % 3 * 60} y={Math.floor(i / 3) * 60} width="60" height="60" fill="white" stroke="black" />
        <text x={i % 3 * 60 + 30} y={Math.floor(i / 3) * 60 + 36} textAnchor="middle" fontSize="20" fill="black">{i + 1}</text>
        {data.start === i + 1 && <circle cx={i % 3 * 60 + 30} cy={Math.floor(i / 3) * 60 + 30} r="23" fill="none" stroke="black" strokeWidth="2" strokeDasharray="4 3" />}
      </g>)}
    </svg>
  }} />
}
