import type { RechendreieckData } from './items/RechenformateItems'

/** The three regions meet at the centroid; each outer field belongs to the
 * two adjacent interior regions. Indices match the existing arithmetic model. */
export const PARTITIONED_TRIANGLE = {
  outline: [[136, 16], [32, 196], [240, 196]],
  midpoints: [[84, 106], [188, 106], [136, 196]],
  junction: [136, 136],
  regions: [
    [[136, 16], [84, 106], [136, 136], [188, 106]],
    [[84, 106], [32, 196], [136, 196], [136, 136]],
    [[188, 106], [136, 136], [136, 196], [240, 196]],
  ],
  innerCenters: [[136, 76], [96, 168], [176, 168]],
  outerBoxes: [[12, 84], [114, 210], [216, 84]],
} as const

export function PartitionedTriangleSVG({ data, isSolution = false, colorMode = 'color' }: {
  data: RechendreieckData; isSolution?: boolean; colorMode?: 'color' | 'bw'
}) {
  const ink = colorMode === 'bw' ? '#333333' : '#444444'
  const answerInk = colorMode === 'bw' ? '#111111' : '#1d4ed8'
  const points = (vertices: readonly (readonly [number, number])[]) => vertices.map(p => p.join(',')).join(' ')
  const inner = data.inner.map((value, index) => ({
    key: `inner_${index}`, value, solution: data.solutions?.inner[index] ?? value,
    x: PARTITIONED_TRIANGLE.innerCenters[index][0], y: PARTITIONED_TRIANGLE.innerCenters[index][1],
    boxX: PARTITIONED_TRIANGLE.innerCenters[index][0] - 22, boxY: PARTITIONED_TRIANGLE.innerCenters[index][1] - 15,
    outer: false, index,
  }))
  const outer = data.outer.map((value, index) => ({
    key: `outer_${index}`, value, solution: data.solutions?.outer[index] ?? value,
    x: PARTITIONED_TRIANGLE.outerBoxes[index][0] + 22, y: PARTITIONED_TRIANGLE.outerBoxes[index][1] + 22,
    boxX: PARTITIONED_TRIANGLE.outerBoxes[index][0], boxY: PARTITIONED_TRIANGLE.outerBoxes[index][1],
    outer: true, index,
  }))
  return <svg data-partitioned-triangle="true" width="272" height="262" viewBox="0 0 272 262"
    role="img" aria-label="Dreigeteiltes Rechendreieck mit drei Innenfeldern und drei Außenkästchen"
    className="overflow-visible" style={{ maxWidth: '100%', height: 'auto' }}>
    <title>Dreigeteiltes Rechendreieck</title>
    {PARTITIONED_TRIANGLE.regions.map((vertices, index) => <polygon key={index} data-triangle-region={`inner_${index}`} points={points(vertices)} fill="#ffffff" />)}
    <polygon data-triangle-outline="true" points={points(PARTITIONED_TRIANGLE.outline)} fill="none" stroke={ink} strokeWidth="1.2" strokeLinejoin="miter" />
    <path data-triangle-dividers="true" d="M84 106L136 136L188 106M136 136V196" fill="none" stroke={ink} strokeWidth="1.2" />
    {[...inner, ...outer].map(field => {
      const missing = data.missing.includes(field.key)
      const blank = missing && !isSolution
      const value = missing && isSolution ? field.solution : field.value
      const fontSize = String(value).length <= 2 ? 20 : String(value).length === 3 ? 17 : 14
      return <g data-triangle-field={field.key} data-answer-state={blank ? 'blank' : missing ? 'solution' : 'given'} key={field.key}>
        {field.outer ? <rect data-triangle-exterior={['left', 'bottom', 'right'][field.index]} x={field.boxX} y={field.boxY} width="44" height="44" fill="#ffffff" stroke={ink} strokeWidth="1.2" />
          : blank ? <rect data-triangle-writing-field="true" x={field.boxX} y={field.boxY} width="44" height="30" fill="#ffffff" stroke={colorMode === 'bw' ? '#666666' : '#6b7280'} strokeWidth="1.2" strokeDasharray="3 3" /> : null}
        {!blank && <text x={field.x} y={field.y} textAnchor="middle" dominantBaseline="central" fontSize={fontSize} fontWeight="600" fontStyle={missing ? 'italic' : 'normal'} fill={missing ? answerInk : colorMode === 'bw' ? '#111111' : '#27272a'} className="font-mono">{value}</text>}
      </g>
    })}
  </svg>
}
