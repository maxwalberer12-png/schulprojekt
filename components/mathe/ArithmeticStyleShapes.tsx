import type { SVGProps } from 'react'
export type TaskGraphicStyle = 'classic' | 'handdrawn' | 'friendly' | 'illustrated' | 'wooden' | 'blocks' | 'cards' | 'storybook' | 'partitioned'

/** Only arithmetic containers, never measurement geometry or text, are restyled.
 * Fixed Bézier deviations are deterministic and stay inside the original bounds. */
export function ArithmeticRect({ graphicStyle = 'classic', colorMode = 'color', ...props }: SVGProps<SVGRectElement> & { graphicStyle?: TaskGraphicStyle; colorMode?: 'color' | 'bw' }) {
  if (graphicStyle === 'storybook' && props.stroke && props.stroke !== 'none') {
    const x = Number(props.x || 0), y = Number(props.y || 0), w = Number(props.width || 0), h = Number(props.height || 0)
    return <g>
      <rect {...props} rx={Math.min(3, h / 5)} fill={colorMode === 'bw' ? '#eeeeee' : '#efd8b3'} />
      <rect x={x + 3} y={y + 3} width={w - 6} height={h - 6} rx="2" fill={props.fill === '#eff6ff' && colorMode !== 'bw' ? '#eff6ff' : '#ffffff'} />
    </g>
  }
  if (graphicStyle === 'classic' || graphicStyle === 'illustrated' || graphicStyle === 'storybook') return <rect {...props} />
  if (graphicStyle === 'wooden' || graphicStyle === 'blocks' || graphicStyle === 'cards') {
    if (!props.stroke || props.stroke === 'none') return <rect {...props} rx={Math.min(4, Number(props.height) / 5)} />
    const x = Number(props.x || 0), y = Number(props.y || 0), w = Number(props.width || 0), h = Number(props.height || 0)
    const stroke = props.stroke || '#334155', corner = Math.min(4, h / 5)
    return <g>
      <rect {...props} rx={corner} />
      {graphicStyle === 'wooden' ? <g fill="none" stroke={stroke} strokeWidth={0.65} opacity={0.65}>
        <rect x={x + 3} y={y + 3} width={w - 6} height={h - 6} rx={Math.max(1, corner - 1)} />
        <path d={`M ${x + 8} ${y + 1.5} q 5 1 10 0 M ${x + w - 24} ${y + h - 1.5} q 7 -1 14 0`} />
      </g> : graphicStyle === 'blocks' ? <g fill="none" stroke={stroke} strokeWidth={0.8} strokeLinejoin="round" opacity={0.55}>
        <path d={`M ${x + 3} ${y + h - 3} V ${y + 3} H ${x + w - 3} M ${x + w - 3} ${y + 3} V ${y + h - 3} H ${x + 3}`} />
        <path d={`M ${x + 1} ${y + 1} l 2 2 M ${x + w - 1} ${y + h - 1} l -2 -2`} />
      </g> : <g fill="none" stroke={stroke} strokeWidth={0.8} strokeLinejoin="round" opacity={0.65}>
        <path d={`M ${x + w - 7} ${y + 1} V ${y + 6} H ${x + w - 1} M ${x + 3} ${y + h - 3} H ${x + 9}`} />
      </g>}
    </g>
  }
  if (graphicStyle === 'friendly') return <rect {...props} rx={Math.min(6, Number(props.height) / 4)} strokeLinejoin="round" />
  const { x = 0, y = 0, width = 0, height = 0, rx: _rx, ...paint } = props
  const a = Number(x), b = Number(y), w = Number(width), h = Number(height)
  return <path {...paint as SVGProps<SVGPathElement>} strokeLinejoin="round" d={`M ${a + 1} ${b + .5} Q ${a + w * .45} ${b + 1.3} ${a + w - 1} ${b} Q ${a + w - .4} ${b + h * .5} ${a + w} ${b + h - 1} Q ${a + w * .55} ${b + h - 1.2} ${a + .5} ${b + h} Q ${a + 1.2} ${b + h * .5} ${a + 1} ${b + .5} Z`} />
}

export function ArithmeticRoof({ graphicStyle = 'classic', middleX, houseX, width, height, ...paint }: SVGProps<SVGPolygonElement> & { graphicStyle?: TaskGraphicStyle; middleX: number; houseX: number; width: number; height: number }) {
  if (graphicStyle === 'classic' || graphicStyle === 'illustrated' || graphicStyle === 'storybook') return <polygon points={`${middleX},5 ${houseX},${5 + height} ${houseX + width},${5 + height}`} {...paint} />
  const y = 5 + height, right = houseX + width
  const d = graphicStyle === 'friendly'
    ? `M ${middleX - 3} 7 Q ${middleX} 4 ${middleX + 3} 7 L ${right - 3} ${y - 3} Q ${right + 1} ${y} ${right - 4} ${y} L ${houseX + 4} ${y} Q ${houseX - 1} ${y} ${houseX + 3} ${y - 3} Z`
    : `M ${middleX} 5 Q ${houseX + width * .23} ${height * .6} ${houseX} ${y} Q ${middleX} ${y - 1} ${right} ${y} Q ${houseX + width * .76} ${height * .65} ${middleX} 5 Z`
  return <path {...paint as SVGProps<SVGPathElement>} d={d} />
}
