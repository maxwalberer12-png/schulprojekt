import type { RechenhausData } from './items/RechenformateItems'

/** A genuine vector house. Only the shell changes; each original floor owns two windows. */
export function IllustratedHouseSVG({ data, isSolution, colorMode }: { data: RechenhausData; isSolution: boolean; colorMode: 'color' | 'bw' }) {
  const bottom = 151 + data.floors.length * 74 + 12
  const bw = colorMode === 'bw'
  const ink = bw ? '#333333' : '#715943'
  const roof = bw ? '#eeeeee' : '#cf7e61'
  const wood = bw ? '#eeeeee' : '#e8c99b'
  const green = bw ? '#eeeeee' : '#88aaa0'
  const accent = bw ? '#333333' : '#456d65'
  const number = bw ? '#111111' : '#3c3932'
  const answer = bw ? '#111111' : '#1d4ed8'
  const flower = (x: number) => <g transform={`translate(${x} ${bottom - 8})`}>
    <path d="M0 0v-15m0 9q-9-9-10-3m10 0q9-9 10-3" fill="none" stroke={accent} strokeWidth="2" />
    <g fill={bw ? '#eeeeee' : '#dda450'} stroke={ink} strokeWidth=".6"><circle cy="-20" r="4"/><circle cx="-5" cy="-16" r="4"/><circle cx="5" cy="-16" r="4"/></g>
    <circle cy="-16" r="2" fill={ink}/><path d="M-13 0h26l-3 9h-20Z" fill={roof} stroke={ink} strokeWidth="1.5"/>
  </g>
  return <svg data-illustrated-house="true" width="360" height={bottom + 45} viewBox={`0 0 360 ${bottom + 45}`} role="img" aria-label="Rechenhaus mit zwei Zahlenfenstern pro Stockwerk" className="overflow-visible" style={{ maxWidth: '100%', height: 'auto' }}>
    <g strokeLinecap="round" strokeLinejoin="round">
      <g data-house-detail="chimney"><path d="M247 68V24h26v65" fill={wood} stroke={ink} strokeWidth="2.5"/><path d="M244 24h32v9h-32Z" fill={roof} stroke={ink} strokeWidth="2"/><path d="M253 44h18m-23 12h12m0-12v12" fill="none" stroke={ink} strokeWidth="1"/></g>
      <path d={`M55 115H305V${bottom - 6}Q305 ${bottom} 299 ${bottom}H61Q55 ${bottom} 55 ${bottom - 6}Z`} fill={bw ? '#ffffff' : '#fff3d9'} stroke={ink} strokeWidth="2.8"/>
      <path d="M58 122h244v12H58Z" fill={wood}/>
      <g data-house-detail="roof">
        <path d="M42 115L175 24Q180 20 185 24L318 115Q321 121 314 123H46Q39 121 42 115Z" fill={roof} stroke={ink} strokeWidth="3"/>
        <path d="M126 58h108 M100 76h160 M73 95h214 M120 76v19m120-19v19m-143 0v20m167-20v20m-115-20v20m63-20v20" stroke={bw ? '#999999' : '#a84f3b'} strokeWidth="1.3" fill="none"/>
        <path d="M38 116L177 20Q180 18 183 20L322 116" fill="none" stroke={ink} strokeWidth="5"/>
        <path d="M48 123H312" stroke={wood} strokeWidth="4"/>
        <rect x="147" y="56" width="66" height="49" rx="23" fill={bw ? '#ffffff' : '#fff9ea'} stroke={ink} strokeWidth="2.5"/>
        <text x="180" y="89" textAnchor="middle" fontSize={String(data.roof).length > 3 ? 22 : 29} fontWeight="bold" fill={number} className="font-mono">{data.roof}</text>
      </g>
      {data.floors.map((floor, index) => <g key={index} data-house-floor={index}>
        {(['left', 'right'] as const).map((side, column) => {
          const x = column ? 212 : 78
          const y = 151 + index * 74
          const missing = floor.missing === side || floor.missing === 'both'
          const blank = missing && !isSolution
          return <g key={side} transform={`translate(${x} ${y})`} data-house-window={side} data-house-answer={blank ? 'blank' : missing ? 'solution' : 'given'}>
            <g data-house-detail="shutters">{[-20, 73].map(offset => <g key={offset} transform={`translate(${offset} -2)`}>
              <rect width="16" height="50" rx="3" fill={green} stroke={accent} strokeWidth="1.5"/>
              <path d="M4 10h8 M4 17h8 M4 24h8 M4 31h8 M4 38h8" stroke={accent} strokeWidth="1.2"/>
            </g>)}</g>
            <rect x="-4" y="-5" width="77" height="57" rx="10" fill={wood} stroke={ink} strokeWidth="2"/>
            <rect data-house-writing-area="true" width="69" height="47" rx="7" fill={missing && isSolution && !bw ? '#eff6ff' : '#ffffff'} stroke={missing && isSolution ? answer : ink} strokeWidth="1.5"/>
            <path d="M-7 55H77" stroke={ink} strokeWidth="4"/>
            {!blank && <text x="34.5" y="33" textAnchor="middle" fontSize={String(floor[side]).length > 3 ? 23 : 27} fontWeight="bold" fontStyle={missing ? 'italic' : 'normal'} fill={missing ? answer : number} className="font-mono">{floor[side]}</text>}
          </g>
        })}
      </g>)}
      <g data-house-detail="door" transform={`translate(0 ${bottom - 385})`}><path d="M162 385V369Q162 352 180 352Q198 352 198 369V385" fill={green} stroke={ink} strokeWidth="2"/><path d="M180 359v25" stroke={accent} strokeWidth="1.3"/><circle cx="190" cy="374" r="2.2" fill={ink}/><path d="M155 386h50l5 6h-60Z" fill={wood} stroke={ink} strokeWidth="1.5"/></g>
      {flower(90)}{flower(270)}
      <path d={`M50 ${bottom + 8}h260`} stroke={ink} strokeWidth="2"/>
    </g>
  </svg>
}
