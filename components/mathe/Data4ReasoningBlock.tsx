import type { GeneratedTask } from '@/types/tools'
import type { Data4Data } from '@/lib/generators/mathe/data4Reasoning'
import { MathReasoningBlock } from './MathReasoningBlock'

export function Data4ReasoningBlock(props: { task: GeneratedTask; isSolution?: boolean; colorMode?: 'color' | 'bw' }) {
  return <MathReasoningBlock {...props} measureItems renderMaterial={item => {
    const data = item.data as Data4Data
    if (data.kind === 'table') return <table className="border-collapse text-base"><caption className="text-left">Ausgeliehene Bücher</caption><tbody><tr>{data.values?.map((_, j) => <th key={j} className="border border-black p-2">Tag {j + 1}</th>)}</tr><tr>{data.values?.map((v, j) => <td key={j} className="border border-black p-2 text-center">{v === null ? '?' : v}</td>)}</tr></tbody></table>
    if (data.kind === 'circle' || data.kind === 'search') return <svg role="img" aria-label="Vier gleich große Viertelsektoren, im Uhrzeigersinn ab oben rechts" width="230" height="170" viewBox="0 0 230 170">
      <circle cx="90" cy="85" r="70" fill="white" stroke="black" strokeWidth="2" /><path d="M20 85H160M90 15V155" stroke="black" strokeWidth="2" />
      {[0, 1, 2, 3].map(j => <text key={j} data-wheel-sector={j + 1} x={[123, 123, 57, 57][j]} y={[56, 122, 122, 56][j]} textAnchor="middle" fontSize="20" fill="black">{data.sectors?.[j] ?? j + 1}</text>)}
    </svg>
    return <div className="flex flex-wrap gap-3">{data.steps?.map((step, j) => <svg key={j} role="img" aria-label={`Klasse ${j ? 'B' : 'A'}, ein Achsenschritt ${step} Bücher`} width="210" height="200" viewBox="0 0 210 200">
      <text x="105" y="16" textAnchor="middle" fontSize="15" fill="black">Klasse {j ? 'B' : 'A'} · Bücher</text>
      {[0, 1, 2, 3, 4, 5].map(n => <g key={n}><line x1="38" x2="180" y1={175 - n * 28} y2={175 - n * 28} stroke="#777" /><text x="32" y={180 - n * 28} textAnchor="end" fontSize="13" fill="black">{n * step}</text></g>)}
      <rect data-chart-step={step} data-chart-value={(data.heights?.[j] || 0) * step} x="83" y={175 - (data.heights?.[j] || 0) * 28} width="50" height={(data.heights?.[j] || 0) * 28} fill="white" stroke="black" strokeWidth="2" />
    </svg>)}</div>
  }} />
}
