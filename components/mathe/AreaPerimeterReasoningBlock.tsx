import type { GeneratedTask } from '@/types/tools'
import type { TileData } from '@/lib/generators/mathe/areaPerimeterReasoning'
import { MathReasoningBlock } from './MathReasoningBlock'

export function AreaPerimeterReasoningBlock(props: { task: GeneratedTask; isSolution?: boolean; colorMode?: 'color' | 'bw' }) {
  return <MathReasoningBlock {...props} measureItems renderMaterial={item => {
    const data = item.data as TileData
    return <div className="space-y-2">
      <div className="flex flex-wrap gap-6">{data.figures.map(figure => {
        const width = Math.max(...figure.cells.map(cell => cell[0])) + 1, height = Math.max(...figure.cells.map(cell => cell[1])) + 1
        return <div key={figure.label}><p className="font-semibold">{figure.label}</p><svg role="img" aria-label={`${figure.label}: Figur aus gleich großen Plättchen`} width={width * 28 + 4} height={height * 28 + 4} viewBox={`-2 -2 ${width * 28 + 4} ${height * 28 + 4}`}>
          {figure.cells.map(([x, y]) => <rect key={`${x},${y}`} data-unit-tile="true" x={x * 28} y={y * 28} width="28" height="28" fill="white" stroke="black" strokeWidth="1.5" />)}
        </svg></div>
      })}</div>
      {data.blankGrid && !props.isSolution && <svg role="img" aria-label="Leeres Gitter zum Zeichnen eigener Plättchenfiguren" width="284" height="228" viewBox="-2 -2 284 228">
        {Array.from({ length: 11 }, (_, x) => <line key={`x${x}`} x1={x * 28} y1="0" x2={x * 28} y2="224" stroke="#64748b" strokeWidth="0.7" />)}
        {Array.from({ length: 9 }, (_, y) => <line key={`y${y}`} x1="0" y1={y * 28} x2="280" y2={y * 28} stroke="#64748b" strokeWidth="0.7" />)}
      </svg>}
    </div>
  }} />
}
