import type { GeneratedTask } from '@/types/tools'
import type { Space4Data } from '@/lib/generators/mathe/space4Reasoning'
import { MathReasoningBlock } from './MathReasoningBlock'

export function Space4ReasoningBlock(props: { task: GeneratedTask; isSolution?: boolean; colorMode?: 'color' | 'bw' }) {
  return <MathReasoningBlock {...props} measureItems renderMaterial={item => {
    const data = item.data as Space4Data
    const plan = data.kind === 'views' || data.kind === 'compare' || Boolean(data.front)
    const grids: Array<{ label: string; cells?: number[] }> = plan
      ? [{ label: data.kind === 'compare' ? 'A' : 'Bauplan', cells: data.heights }, ...(data.second ? [{ label: 'B', cells: data.second }] : [])]
      : data.kind === 'turn' ? [{ label: 'Vorher', cells: data.pattern }, { label: 'Nachher', cells: props.isSolution && data.pattern ? [data.pattern[2], data.pattern[0], data.pattern[3], data.pattern[1]] : undefined }]
      : [{ label: 'Muster', cells: data.pattern }]
    return <div className="flex flex-wrap gap-6">{grids.map(({ label, cells }) => <svg key={label} role="img" aria-label={label + (plan ? ': hinten oben, vorn unten, links und rechts fest' : ': Drehzentrum M in der Mitte')} width="190" height="160" viewBox="0 0 190 160">
      <text x="75" y="16" textAnchor="middle" fontSize="15" fill="black">{label}</text>
      {[0, 1, 2, 3].map(j => <g key={j}><rect x={25 + j % 2 * 50} y={32 + Math.floor(j / 2) * 50} width="50" height="50" fill="white" stroke="black" />{plan ? <text x={50 + j % 2 * 50} y={65 + Math.floor(j / 2) * 50} textAnchor="middle" fontSize="20" fill="black">{cells?.[j] ?? ''}</text> : cells?.[j] === 1 ? <circle data-turn-mark={j} cx={50 + j % 2 * 50} cy={57 + Math.floor(j / 2) * 50} r="10" fill="black" /> : null}</g>)}
      {plan ? <><text x="75" y="29" textAnchor="middle" fontSize="11" fill="black">hinten</text><text x="75" y="148" textAnchor="middle" fontSize="13" fill="black">vorn ↑</text><text x="137" y="89" fontSize="11" fill="black">rechts</text></> : <><circle cx="75" cy="82" r="3" fill="black" /><text x="82" y="79" fontSize="13" fill="black">M</text></>}
    </svg>)}</div>
  }} />
}
