import type { SVGProps } from 'react'

type Family = 'triangle' | 'wall' | 'points' | 'shake'
type Props = SVGProps<SVGSVGElement> & { family: Family; illustrated: boolean; colorMode?: 'color' | 'bw' }

/** Constructed instructional illustrations: original mathematical marks remain
 * in one translated core. Decorations contain no additional countable dots. */
export function IllustratedObjectSVG({ family, illustrated, colorMode = 'color', children, ...props }: Props) {
  if (!illustrated) return <svg {...props}>{children}</svg>
  const [, , w, h] = String(props.viewBox).split(/\s+/).map(Number)
  const bw = colorMode === 'bw'
  const ink = bw ? '#444444' : '#735d49'
  const sand = bw ? '#eeeeee' : '#f2d6a6'
  const ochre = bw ? '#dddddd' : '#d9ab68'
  const clay = bw ? '#dddddd' : '#cf9278'
  const green = bw ? '#dddddd' : '#88b1a0'
  const deep = bw ? '#777777' : '#4e7c70'
  const light = bw ? '#f8f8f8' : '#fff7e7'
  const x = family === 'triangle' ? 36 : family === 'wall' ? 24 : family === 'shake' ? 26 : 16
  const y = family === 'triangle' ? 32 : family === 'wall' ? 30 : family === 'shake' ? 32 : 25
  const width = w + x * 2
  const height = h + y + (family === 'triangle' ? 29 : family === 'wall' ? 24 : family === 'shake' ? 25 : 40)
  const label = { triangle: 'Illustriertes Rechenzelt', wall: 'Illustrierte Zahlenburg', points: 'Illustrierter Zählgarten', shake: 'Illustrierte Schüttelbox' }[family]
  const leaf = (a: number, b: number, flip = false) => <g transform={`translate(${a} ${b}) scale(${flip ? -1 : 1} 1)`} fill={green} stroke={deep} strokeWidth="1.1" strokeLinejoin="round">
    <path d="M0 0Q-13-3-12-15Q0-15 0 0Z"/><path d="M0 0Q0-15 13-19Q17-6 0 0Z"/><path d="M0 3V-10" fill="none"/>
  </g>
  return <svg {...props} data-illustrated-object={family} role="img" aria-label={label}
    width={family === 'shake' ? 160 : width} height={family === 'shake' ? height * 160 / width : height}
    viewBox={`0 0 ${width} ${height}`} style={{ ...props.style, maxWidth: '100%', height: 'auto' }}>
    <g strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" data-illustration-shell>
      {family === 'triangle' && <>
        <g data-illustration-detail="tent-rope" fill="none" stroke={ink} strokeWidth="1.5">
          <path d={`M${width / 2} 19L12 ${height - 11}M${width / 2} 19L${width - 12} ${height - 11}`}/>
          <path d={`M9 ${height - 14}l6 6M${width - 15} ${height - 14}l6 6`} strokeWidth="3"/>
        </g>
        <g data-illustration-detail="canvas">
          <path d={`M${width / 2} 20L28 ${height - 18}H${width - 28}Z`} fill={sand} stroke={ink} strokeWidth="2.4"/>
          <path d={`M${width / 2} 20L28 ${height - 18}H43L${width / 2} 40L${width - 43} ${height - 18}H${width - 28}Z`} fill={clay}/>
          <path d={`M${width / 2} 45L49 ${height - 30}H${width - 49}Z`} fill={light}/>
          <path d={`M36 ${height - 21}H${width - 36}`} fill="none" stroke={ink} strokeDasharray="4 5"/>
        </g>
        <g data-illustration-detail="flag" stroke={ink} strokeWidth="1.5">
          <path d={`M${width / 2} 20V4`} fill="none"/>
          <path d={`M${width / 2} 4l23 7-23 7Z`} fill={green}/>
        </g>
        <g data-illustration-detail="door-and-grass" fill="none" stroke={ink} strokeWidth="1.4">
          <path d={`M${width / 2} ${height - 40}v20m-8 0l8-20 8 20`} />
          <path d={`M24 ${height - 9}l-5-8m5 8 2-11m-2 11 8-6M${width - 24} ${height - 9}l5-8m-5 8-2-11m2 11-8-6`} stroke={deep}/>
        </g>
      </>}
      {family === 'wall' && <>
        <g data-illustration-detail="stone-foundation">
          <path d={`M12 ${height - 16}H${width - 12}l6 7H6Z`} fill={ochre} stroke={ink} strokeWidth="1.4"/>
          <path d={`M24 ${height - 16}v7m${width / 2 - 24}-7v7m${width / 2 - 24}-7v7`} fill="none" stroke={ink} strokeWidth=".8"/>
        </g>
        {[false, true].map(right => <g key={String(right)} transform={`translate(${right ? width - 22 : 2} 0)`}>
          <g data-illustration-detail="castle-tower">
            <path d={`M0 28V17h6v5h7v-5h7v11l-2 4v${height - 49}H2V32Z`} fill={sand} stroke={ink} strokeWidth="1.4"/>
            <path d={`M3 33h14M3 ${height - 27}h14M9 33v10M3 43h14M10 ${height - 27}v11`} fill="none" stroke={ochre} strokeWidth="1.2"/>
            <path d="M7 53v-7a3 3 0 0 1 6 0v7Z" fill={deep} stroke={ink} strokeWidth=".8"/>
          </g>
          <g data-illustration-detail="castle-banner">
            <path d="M10 17V3" fill="none" stroke={ink} strokeWidth="1.2"/>
            <path d={`M10 3l13 4-13 4Z`} fill={clay} stroke={ink} strokeWidth=".9" transform={right ? 'translate(20 0) scale(-1 1)' : undefined}/>
          </g>
        </g>)}
        <g data-illustration-detail="corner-plants">{leaf(13, height - 15)}{leaf(width - 13, height - 15, true)}</g>
      </>}
      {family === 'points' && <>
        <g data-illustration-detail="garden-tray">
          <rect x="7" y="16" width={width - 14} height={h + 23} rx="11" fill={sand} stroke={ink} strokeWidth="1.8"/>
          <path d={`M9 ${height - 35}Q${width / 2} ${height - 29} ${width - 9} ${height - 35}v19Q${width / 2} ${height - 10} 9 ${height - 16}Z`} fill={ochre} stroke={ink} strokeWidth="1.1"/>
          <path d={`M${width / 3} ${height - 31}v17M${width * 2 / 3} ${height - 31}v17`} fill="none" stroke={ink} strokeWidth=".8"/>
        </g>
        <g data-illustration-detail="wood-grain" fill="none" stroke={ink} strokeWidth=".8" opacity=".6">
          <path d={`M30 20q11-3 25 0m${width - 113} 0q14 2 27-1M31 ${height - 19}q15 2 28 0m${width - 115} 1q13-2 27 0`}/>
        </g>
        <g data-illustration-detail="left-seedling">{leaf(18, 20)}</g>
        <g data-illustration-detail="right-seedling">{leaf(width - 18, 20, true)}</g>
        <g data-illustration-detail="garden-bed-leaves">{leaf(12, height - 5)}{leaf(width - 12, height - 5, true)}</g>
        <g data-illustration-detail="butterfly" transform={`translate(${width / 2} 8)`} stroke={ink} strokeWidth=".8">
          <path d="M0 2Q-12-12-12-3Q-11 5 0 2Q12-12 12-3Q11 5 0 2ZM0 2Q-8-1-6 5Q-3 9 0 2Q8-1 6 5Q3 9 0 2Z" fill={clay}/>
          <path d="M0-1V5m0-6-3-3m3 3 3-3" fill="none"/>
        </g>
      </>}
      {family === 'shake' && <>
        <g data-illustration-detail="side-handles" fill={ochre} stroke={ink} strokeWidth="1.5">
          <path d={`M26 51H13Q6 51 6 59v12q0 8 7 8h13v-6H15V57h11Z`}/>
          <path d={`M${width - 26} 51h13q7 0 7 8v12q0 8-7 8h-13v-6h11V57h-11Z`}/>
        </g>
        <g data-illustration-detail="glass-box">
          <rect x="19" y="24" width={width - 38} height={h + 18} rx="13" fill={bw ? '#f7f7f7' : '#eef6f2'} stroke={ink} strokeWidth="2"/>
          <path d={`M24 40v${h - 11}M${width - 24} 40v${h - 11}`} fill="none" stroke={green} strokeWidth="2"/>
        </g>
        <g data-illustration-detail="wooden-lid">
          <path d={`M21 14H${width - 21}l5 7v7H16v-7Z`} fill={sand} stroke={ink} strokeWidth="1.8"/>
          <path d={`M23 20H${width - 23}M38 14v6m18-6v6m18-6v6m18-6v6m18-6v6m18-6v6`} fill="none" stroke={ochre} strokeWidth="1.2"/>
          <rect x={width / 2 - 15} y="5" width="30" height="9" rx="4" fill={green} stroke={ink} strokeWidth="1.3"/>
        </g>
        <g data-illustration-detail="wooden-base">
          <path d={`M18 ${height - 20}H${width - 18}l5 9H13Z`} fill={sand} stroke={ink} strokeWidth="1.6"/>
          <path d={`M30 ${height - 15}q11-2 25 0m${width - 117} 0q11 2 24 0`} fill="none" stroke={ink} strokeWidth=".8"/>
        </g>
      </>}
    </g>
    <g data-instructional-core="true" transform={`translate(${x} ${y})`}>{children}</g>
  </svg>
}
