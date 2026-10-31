import type { GeneratedTask } from '@/types/tools'
import type { Geometry3Data } from '@/lib/generators/mathe/geometry3Reasoning'
import { MathReasoningBlock } from './MathReasoningBlock'

export function Geometry3ReasoningBlock(props: { task: GeneratedTask; isSolution?: boolean; colorMode?: 'color' | 'bw' }) {
  return <MathReasoningBlock {...props} measureItems renderMaterial={item => {
    const data = item.data as Geometry3Data
    if (data.kind === 'models') return null
    if (data.kind === 'tiling') {
      const columns=data.columns!, rows=data.rows!, unit=24, panelWidth=columns*unit+35
      return <svg role="img" aria-label="Zwei Gitter für eigene Parkettierungen" width={panelWidth*2} height={rows*unit+30} viewBox={`0 0 ${panelWidth*2} ${rows*unit+30}`}>
        {[0,1].map(panel=><g key={panel} transform={`translate(${panel*panelWidth+5},25)`}>
          <text x="0" y="-8" fontSize="14" fill="black">{'AB'[panel]}</text>
          {Array.from({length:columns*rows},(_,i)=><rect key={i} x={i%columns*unit} y={Math.floor(i/columns)*unit} width={unit} height={unit} fill="white" stroke="black" strokeWidth="0.5"/>)}
          {props.isSolution && Array.from({length:columns*rows/2},(_,i)=>{
            const x=panel ? i%columns : i%(columns/2)*2, y=panel ? Math.floor(i/columns)*2 : Math.floor(i/(columns/2))
            return <rect key={i} data-tiling-solution="true" x={x*unit} y={y*unit} width={(panel?1:2)*unit} height={(panel?2:1)*unit} fill="none" stroke="black" strokeWidth="2"/>
          })}
        </g>)}
      </svg>
    }
    if (data.kind === 'band') return <svg role="img" aria-label="Bandornament mit vier vorgegebenen und vier leeren Feldern" width="410" height="65" viewBox="0 0 410 65">
      {Array.from({length:8},(_,i)=><g key={i} transform={`translate(${5+i*50},5)`}>
        <rect width="50" height="50" fill="white" stroke="black" strokeWidth="0.5"/>
        {(i<4 || props.isSolution) && <polygon data-band-part={i<4?'source':'solution'} points={(i+data.firstDirection!)%2 ? '40,8 10,25 40,42' : '10,8 40,25 10,42'} fill="none" stroke="black" strokeWidth="2"/>}
        {props.isSolution && i%2===0 && <line x1="50" y1="0" x2="50" y2="50" stroke="black" strokeDasharray="4 3"/>}
      </g>)}
    </svg>
    if (data.kind === 'scale') return <svg role="img" aria-label="Vorlage links und Zeichengitter rechts, jeweils Koordinaten 0 bis 8" width="430" height="210" viewBox="0 0 430 210">
      {[0,1].map(panel=><g key={panel} transform={`translate(${panel*215},0)`}>
        <text x="25" y="14" fontSize="13" fill="black">{panel ? 'Deine Zeichnung' : 'Vorlage'}</text>
        {Array.from({length:9},(_,i)=><g key={i} stroke="black" strokeWidth="0.5"><line x1={25+i*20} y1="25" x2={25+i*20} y2="185"/><line x1="25" y1={25+i*20} x2="185" y2={25+i*20}/><text x={25+i*20} y="201" stroke="none" fill="black" fontSize="10" textAnchor="middle">{i}</text><text x="12" y={189-i*20} stroke="none" fill="black" fontSize="10">{i}</text></g>)}
        {(!panel || props.isSolution) && <polygon data-scale-figure={panel ? 'image' : 'source'} points={(panel ? data.imageVertices! : data.vertices!).map(([x,y])=>`${25+x*20},${185-y*20}`).join(' ')} fill="none" stroke="black" strokeWidth="2"/>}
      </g>)}
    </svg>
    if (data.kind === 'cuboid') {
      const [a,b,c] = data.dimensions!
      const unit = 15, height = (c+2*b+1)*unit+28
      return <svg role="img" aria-label="Quadernetz mit vier Seitenflächen und zwei Deckeln; Kantenlängen in Kästchenseiten" width={(2*a+2*b)*unit+30} height={height} viewBox={`0 0 ${(2*a+2*b)*unit+30} ${height}`}>
        {data.rectangles?.map(([x,y,w,h],i) => <g key={i} data-cuboid-face={i}>
          <rect x={15+x*unit} y={22+y*unit} width={w*unit} height={h*unit} fill="white" stroke="black" strokeWidth="1.5" />
          <text x={15+(x+w/2)*unit} y={22+(y+h/2)*unit} transform={w < 3 && h > w ? `rotate(-90 ${15+(x+w/2)*unit} ${22+(y+h/2)*unit})` : undefined} dominantBaseline="middle" textAnchor="middle" fontSize="11" fill="black">{w} × {h}</text>
        </g>)}
      </svg>
    }
    if (data.kind === 'plan' || data.kind === 'towers') return <svg role="img" aria-label={data.kind === 'plan' ? 'Bauplan mit vier beschrifteten Höhen' : 'Zwei Bodenfelder A und B'} width="220" height={data.kind === 'plan' ? 126 : 72} viewBox={`0 0 220 ${data.kind === 'plan' ? 126 : 72}`}>
      {(data.heights || ['A', 'B']).map((value,i) => <g key={i}><rect x={4+i%2*60} y={4+Math.floor(i/2)*60} width="60" height="60" fill="white" stroke="black" /><text x={34+i%2*60} y={41+Math.floor(i/2)*60} fontSize="20" textAnchor="middle" fill="black">{value}</text></g>)}
    </svg>
    if (data.kind === 'nets') return <svg role="img" aria-label="Zwei Flächennetze A und B mit jeweils sechs Quadraten" width="420" height="130" viewBox="0 0 420 130">
      {data.nets?.map((net,i) => <g key={i} transform={`translate(${i*210},20)`}><text x="5" y="-4" fontSize="16" fill="black">{i === 0 ? 'A' : 'B'}</text>{net.map(([x,y],j) => <rect key={j} x={5+x*30} y={5+y*30} width="30" height="30" fill="white" stroke="black" strokeWidth="1.5" />)}</g>)}
    </svg>
    if (data.kind === 'lines') return <svg role="img" aria-label="Drei gedrehte Linienpaare A, B und C" width="510" height="145" viewBox="0 0 510 145">
      {[0,1,2].map((kind,i) => <g key={i} transform={`translate(${i*170},0)`}><text x="8" y="20" fontSize="16" fill="black">{'ABC'[i]}</text><g transform={`rotate(${data.turn} 85 85)`} stroke="black" strokeWidth="2">
        {kind === 0 ? <><line x1="30" y1="50" x2="130" y2="90" /><line x1="30" y1="75" x2="130" y2="115" /></> : <><line x1="30" y1="65" x2="130" y2="105" /><line x1={kind === 1 ? 100 : 55} y1="35" x2={kind === 1 ? 60 : 105} y2="135" /></>}
      </g></g>)}
    </svg>
    const pos = (p: number[]) => [30+p[0]*30, 210-p[1]*30]
    const dot = (p: number[], label: string, solution = false) => { const [x,y] = pos(p); return <g key={label} data-geometry-solution={solution || undefined}><circle cx={x} cy={y} r="4" fill="black" /><text x={x+7} y={y-7} fontSize="14" fill="black">{label}</text></g> }
    return <svg role="img" aria-label="Gitter von 0 bis 6, waagerecht nach rechts und senkrecht nach oben; schräge Spiegelachse von (0;0) nach (6;6)" width="248" height="240" viewBox="0 0 248 240">
      {Array.from({length:7},(_,i) => <g key={i} stroke="black"><line x1={30+i*30} y1="30" x2={30+i*30} y2="210" strokeWidth="0.6" /><line x1="30" y1={30+i*30} x2="210" y2={30+i*30} strokeWidth="0.6" /><text x={30+i*30} y="230" fontSize="13" textAnchor="middle" stroke="none" fill="black">{i}</text><text x="15" y={215-i*30} fontSize="13" stroke="none" fill="black">{i}</text></g>)}
      <line x1="30" y1="210" x2="210" y2="30" stroke="black" strokeWidth="2" strokeDasharray="6 4" />
      {data.point && dot(data.point,'P')}{data.wrong && dot(data.wrong,'Q')}
      {props.isSolution && (data.point ? dot([data.point[1],data.point[0]],'P′',true) : Array.from({length:7},(_,i) => dot([i,i],String(i),true)))}
    </svg>
  }} />
}
