'use client'
import { sanitizeRechendreieckMissing } from '@/lib/rechendreiecke'
import { ArithmeticRect, ArithmeticRoof, type TaskGraphicStyle } from '../ArithmeticStyleShapes'
import { IllustratedHouseSVG } from '../IllustratedHouseSVG'
import { IllustratedObjectSVG } from '../IllustratedObjectSVG'
import { PartitionedTriangleSVG } from '../PartitionedTriangleSVG'


// ── Rechendreiecke: Visuelle SVG-Komponente für Grundschul-Arbeitsblätter ──
export interface RechendreieckData {
  inner: [number, number, number]
  outer: [number, number, number]
  missing: string[] // z. B. ["outer_0", "inner_2"]
  prefix?: string   // z. B. "a)"
  solutions?: {
    inner: [number, number, number]
    outer: [number, number, number]
  }
}


export function parseRechendreieckData(item: unknown, index = 0): RechendreieckData | null {
  const letters = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h', 'i', 'j']
  const defaultPrefix = `${letters[index] || index + 1})`

  if (!item) return null

  // 1. Direktes Objekt
  if (typeof item === 'object' && item !== null) {
    const obj = item as Record<string, unknown>
    if (Array.isArray(obj.inner) && obj.inner.length >= 3) {
      const a = Number(obj.inner[0]) || 0
      const b = Number(obj.inner[1]) || 0
      const c = Number(obj.inner[2]) || 0

      // Die Außenwerte MÜSSEN ZWINGEND die exakte Summe der anliegenden Ecken sein:
      // outer_0: links (oben + links unten = a + b)
      // outer_1: unten (links unten + rechts unten = b + c)
      // outer_2: rechts (rechts unten + oben = c + a)
      const outer: [number, number, number] = [a + b, b + c, c + a]

      // Fehlende Werte validieren (didaktisch lösbare Lücken)
      const rawMissing = Array.isArray(obj.missing) ? obj.missing.map(String) : []
      const missing = sanitizeRechendreieckMissing(rawMissing)

      const prefix = typeof obj.prefix === 'string' && obj.prefix.trim()
        ? obj.prefix.trim()
        : defaultPrefix

      // Musterlösung: MUSS 100% konsistent zu den Ecken und Kanten sein!
      const solutions = {
        inner: [a, b, c] as [number, number, number],
        outer: [a + b, b + c, c + a] as [number, number, number],
      }

      return {
        inner: [a, b, c],
        outer,
        missing,
        prefix,
        solutions,
      }
    }
  }

  // 2. String (JSON oder Text)
  if (typeof item === 'string') {
    const trimmed = item.trim()
    const prefixMatch = trimmed.match(/^([a-z0-9]+[).])\s*/i)
    const prefix = prefixMatch ? prefixMatch[1] : defaultPrefix
    const cleanStr = prefixMatch ? trimmed.slice(prefixMatch[0].length).trim() : trimmed

    if (cleanStr.startsWith('{') || cleanStr.includes('"inner"')) {
      try {
        const jsonMatch = cleanStr.match(/\{[\s\S]*\}/)
        if (jsonMatch) {
          const parsed = JSON.parse(jsonMatch[0])
          const res = parseRechendreieckData(parsed, index)
          if (res) return { ...res, prefix }
        }
      } catch {}
    }

    // Fallback: Zahlen aus Text extrahieren
    const nums = (cleanStr.match(/\d+/g) || []).map(Number)
    if (nums.length >= 3) {
      const a = nums[0]
      let b = nums[1]
      let c = nums[2]
      if (a === b && b === c) {
        b = a + 1
        c = Math.max(1, a - 1)
      } else if (a === b) {
        b = a + 1
      }
      const outer: [number, number, number] = [a + b, b + c, c + a]
      return {
        inner: [a, b, c],
        outer,
        missing: ['outer_0', 'outer_1', 'outer_2'],
        prefix,
        solutions: {
          inner: [a, b, c],
          outer,
        },
      }
    }
  }

  return null
}


export interface RechendreieckItemProps {
  data: RechendreieckData
  isSolution?: boolean
  graphicStyle?: TaskGraphicStyle
  colorMode?: 'color' | 'bw'
}


export function RechendreieckItem({ data, isSolution = false, graphicStyle = 'classic', colorMode = 'color' }: RechendreieckItemProps) {
  const { inner, outer, missing, prefix, solutions } = data

  if (graphicStyle === 'partitioned') return <div className="flex flex-col items-center select-none py-0.5 px-0.5 break-inside-avoid">
    {prefix && <span className="font-bold text-gray-600 text-xs mb-0.5 self-start font-mono">{prefix}</span>}
    <PartitionedTriangleSVG data={data} isSolution={isSolution} colorMode={colorMode} />
  </div>

  // 3 Eckzahlen (Innen / Summanden): Feste Kreise an den 3 Spitzen
  // [0] oben: inner_0
  // [1] links unten: inner_1
  // [2] rechts unten: inner_2
  const corners = [
    { key: 'inner_0', x: 100, y: 24, val: inner[0], sol: solutions?.inner[0] ?? inner[0] },
    { key: 'inner_1', x: 34, y: 126, val: inner[1], sol: solutions?.inner[1] ?? inner[1] },
    { key: 'inner_2', x: 166, y: 126, val: inner[2], sol: solutions?.inner[2] ?? inner[2] },
  ]

  // 3 Außenzahlen (Summen): Abgerundete Rechtecke rx="4" mittig auf den 3 Kanten
  // [0] Kante links (zwischen oben und links unten): outer_0 (inner_0 + inner_1)
  // [1] Kante unten (zwischen links unten und rechts unten): outer_1 (inner_1 + inner_2)
  // [2] Kante rechts (zwischen rechts unten und oben): outer_2 (inner_2 + inner_0)
  const sides = [
    { key: 'outer_0', x: 67, y: 75, val: outer[0], sol: solutions?.outer[0] ?? outer[0] },
    { key: 'outer_1', x: 100, y: 126, val: outer[1], sol: solutions?.outer[1] ?? outer[1] },
    { key: 'outer_2', x: 133, y: 75, val: outer[2], sol: solutions?.outer[2] ?? outer[2] },
  ]

  return (
    <div className="flex flex-col items-center select-none py-0.5 px-0.5 break-inside-avoid">
      {prefix && (
        <span className="font-bold text-gray-600 text-xs mb-0.5 self-start font-mono">
          {prefix}
        </span>
      )}
      <IllustratedObjectSVG family="triangle" illustrated={graphicStyle === 'storybook'} colorMode={colorMode}
        width="200"
        height="160"
        viewBox="0 0 200 160"
        className="overflow-visible"
      >
        {/* Dreieckslinien, die die Eck-Kreise verbinden */}
        <line x1="100" y1="24" x2="34" y2="126" stroke="#9ca3af" strokeWidth="2" />
        <line x1="34" y1="126" x2="166" y2="126" stroke="#9ca3af" strokeWidth="2" />
        <line x1="166" y1="126" x2="100" y2="24" stroke="#9ca3af" strokeWidth="2" />

        {/* 1. Eckzahlen (Innen): Feste Kreise an den 3 Spitzen */}
        {corners.map((c) => {
          const isMissing = missing.includes(c.key)
          const showAnswer = isSolution && isMissing
          const showEmpty = !isSolution && isMissing

          return (
            <g key={c.key}>
              {/* Opake weiße Deckfläche, damit graue Verbindungslinien niemals durchscheinen */}
              <circle cx={c.x} cy={c.y} r={16} fill="white" />
              <circle
                cx={c.x}
                cy={c.y}
                r={16}
                fill={showAnswer ? '#eff6ff' : 'white'}
                stroke={
                  showAnswer
                    ? '#2563eb'
                    : showEmpty
                    ? '#6b7280'
                    : '#111827'
                }
                strokeWidth={showEmpty ? 1.5 : 2}
                strokeDasharray={showEmpty ? '3 3' : undefined}
              />
              {!showEmpty && (
                <text
                  x={c.x}
                  y={c.y}
                  textAnchor="middle"
                  dominantBaseline="central"
                  fontSize={14}
                  fontWeight="bold"
                  fill={showAnswer ? '#1d4ed8' : '#111827'}
                  fontStyle={showAnswer ? 'italic' : 'normal'}
                  className="font-mono"
                >
                  {showAnswer ? c.sol : c.val}
                </text>
              )}
            </g>
          )
        })}

        {/* 2. Außenzahlen (Summen): Abgerundete Rechtecke rx="4" mittig auf den 3 Kanten */}
        {sides.map((s) => {
          const isMissing = missing.includes(s.key)
          const showAnswer = isSolution && isMissing
          const showEmpty = !isSolution && isMissing

          const width = 36
          const height = 25

          return (
            <g key={s.key}>
              {/* Opake weiße Deckfläche, damit die graue Linie hinter gestrichelten Boxen sauber verdeckt wird */}
              <ArithmeticRect colorMode={colorMode} graphicStyle={graphicStyle}
                x={s.x - width / 2}
                y={s.y - height / 2}
                width={width}
                height={height}
                rx={4}
                fill="white"
              />
              <ArithmeticRect colorMode={colorMode} graphicStyle={graphicStyle}
                x={s.x - width / 2}
                y={s.y - height / 2}
                width={width}
                height={height}
                rx={4}
                fill={showAnswer ? '#eff6ff' : 'white'}
                stroke={
                  showAnswer
                    ? '#2563eb'
                    : showEmpty
                    ? '#6b7280'
                    : '#111827'
                }
                strokeWidth={showEmpty ? 1.5 : 2}
                strokeDasharray={showEmpty ? '3 3' : undefined}
              />
              {!showEmpty && (
                <text
                  x={s.x}
                  y={s.y}
                  textAnchor="middle"
                  dominantBaseline="central"
                  fontSize={13}
                  fontWeight="bold"
                  fill={showAnswer ? '#1d4ed8' : '#111827'}
                  fontStyle={showAnswer ? 'italic' : 'normal'}
                  className="font-mono"
                >
                  {showAnswer ? s.sol : s.val}
                </text>
              )}
            </g>
          )
        })}
      </IllustratedObjectSVG>
    </div>
  )
}


export const RechendreieckSVG = RechendreieckItem


// ── Rechenhäuser: Visuelle SVG-Komponente für Zahlzerlegungen ──
export interface RechenhausData {
  roof: number
  floors: Array<{
    left: number
    right: number
    missing: 'left' | 'right' | 'both' | 'none'
  }>
  prefix?: string
  systematic?: boolean
}


export function parseRechenhausData(item: unknown, index = 0): RechenhausData | null {
  const letters = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h', 'i', 'j']
  const defaultPrefix = `${letters[index] || index + 1})`

  if (!item) return null

  // 1. Direktes Objekt
  if (typeof item === 'object' && item !== null) {
    const obj = item as Record<string, unknown>
    const roof = Number(obj.roof ?? obj.dach ?? obj.hausnummer)
    const rawFloors = Array.isArray(obj.floors)
      ? obj.floors
      : Array.isArray(obj.stockwerke)
      ? obj.stockwerke
      : Array.isArray(obj.zeilen)
      ? obj.zeilen
      : []

    if (roof > 0) {
      const floors: Array<{ left: number; right: number; missing: 'left' | 'right' }> = []
      for (let f = 0; f < rawFloors.length; f++) {
        const fl = rawFloors[f]
        if (typeof fl === 'object' && fl !== null) {
          const flRec = fl as Record<string, unknown>
          let left = Number(flRec.left ?? flRec.links ?? 0)
          if (obj.systematic !== true && roof >= 2 && (left <= 0 || left >= roof)) {
            left = Math.max(1, Math.min(roof - 1, left <= 0 ? 1 : roof - 1))
          }
          const right = Number(flRec.right ?? flRec.rechts ?? (roof - left))
          const cleanRight = roof - left
          const missing: 'left' | 'right' =
            flRec.missing === 'left' || flRec.gesucht === 'links' ? 'left' : 'right'
          floors.push({ left, right: cleanRight, missing })
        }
      }

      if (floors.length === 0) {
        const countF = roof <= 5 ? 3 : 4
        const maxL = Math.max(1, roof - 1)
        for (let i = 0; i < countF; i++) {
          const left = (i % maxL) + 1
          floors.push({
            left,
            right: roof - left,
            missing: i % 2 === 0 ? 'right' : 'left',
          })
        }
      }

      const prefix = typeof obj.prefix === 'string' && obj.prefix.trim()
        ? obj.prefix.trim()
        : defaultPrefix

      return { roof, floors, prefix, systematic: obj.systematic === true }
    }
  }

  // 2. String
  if (typeof item === 'string') {
    const trimmed = item.trim()
    const prefixMatch = trimmed.match(/^([a-z0-9]+[).])\s*/i)
    const prefix = prefixMatch ? prefixMatch[1] : defaultPrefix
    const cleanStr = prefixMatch ? trimmed.slice(prefixMatch[0].length).trim() : trimmed

    if (cleanStr.startsWith('{') || cleanStr.includes('"roof"')) {
      try {
        const jsonMatch = cleanStr.match(/\{[\s\S]*\}/)
        if (jsonMatch) {
          const parsed = JSON.parse(jsonMatch[0])
          const res = parseRechenhausData(parsed, index)
          if (res) return { ...res, prefix }
        }
      } catch {}
    }

    const roofMatch = cleanStr.match(/dach\s*(\d+)/i) || cleanStr.match(/(\d+)/)
    if (roofMatch) {
      const roof = parseInt(roofMatch[1], 10)
      const countF = roof <= 5 ? 3 : 4
      const floors: Array<{ left: number; right: number; missing: 'left' | 'right' }> = []
      for (let i = 0; i < countF; i++) {
        const left = (i + 1) % (roof + 1)
        floors.push({
          left,
          right: roof - left,
          missing: i % 2 === 0 ? 'right' : 'left',
        })
      }
      return { roof, floors, prefix }
    }
  }

  return null
}


export interface RechenhausItemProps {
  data: RechenhausData
  isSolution?: boolean
  graphicStyle?: TaskGraphicStyle
  colorMode?: 'color' | 'bw'
}


export function RechenhausItem({ data, isSolution = false, graphicStyle = 'classic', colorMode = 'color' }: RechenhausItemProps) {
  const { roof, floors, prefix } = data
  const floorHeight = 29
  const houseWidth = 100
  const houseX = 10
  const roofHeight = 24
  const houseHeight = floors.length * floorHeight
  const totalSvgHeight = 8 + roofHeight + houseHeight + 6
  const middleX = houseX + houseWidth / 2 // 50

  return (
    <div className="flex flex-col items-center select-none py-0.5 px-0.5 break-inside-avoid">
      {prefix && (
        <span className="font-bold text-gray-600 text-xs mb-0.5 self-start font-mono">
          {prefix}
        </span>
      )}
      {graphicStyle === 'illustrated' ? <IllustratedHouseSVG data={data} isSolution={isSolution} colorMode={colorMode} /> : <svg
        width="120"
        height={totalSvgHeight}
        viewBox={`0 0 120 ${totalSvgHeight}`}
        className="overflow-visible"
      >
        {/* Dach (Giebel): Kompaktes Dreieck oben mit Dachzahl */}
        <ArithmeticRoof graphicStyle={graphicStyle} middleX={middleX} houseX={houseX} width={houseWidth} height={roofHeight}
          fill="#f8fafc"
          stroke="#111827"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        <text
          x={middleX}
          y={5 + roofHeight * 0.62}
          textAnchor="middle"
          dominantBaseline="central"
          fontSize={14}
          fontWeight="bold"
          fill="#111827"
          className="font-mono"
        >
          {roof}
        </text>

        {/* Stockwerke: Hauskörper */}
        <ArithmeticRect colorMode={colorMode} graphicStyle={graphicStyle}
          x={houseX}
          y={5 + roofHeight}
          width={houseWidth}
          height={houseHeight}
          fill="#ffffff"
          stroke="#111827"
          strokeWidth="2"
        />

        {/* Vertikale Mittelwand zwischen linkem und rechtem Zimmer */}
        <line
          x1={middleX}
          y1={5 + roofHeight}
          x2={middleX}
          y2={5 + roofHeight + houseHeight}
          stroke="#111827"
          strokeWidth="1.5"
        />

        {/* Die einzelnen Stockwerke */}
        {floors.map((floor, fIdx) => {
          const y = 5 + roofHeight + fIdx * floorHeight
          const isLeftMissing = floor.missing === 'left' || floor.missing === 'both'
          const isRightMissing = floor.missing === 'right' || floor.missing === 'both'

          const showLeftAnswer = isSolution && isLeftMissing
          const showLeftEmpty = !isSolution && isLeftMissing

          const showRightAnswer = isSolution && isRightMissing
          const showRightEmpty = !isSolution && isRightMissing

          return (
            <g key={fIdx}>
              {/* Horizontale Deckenlinie */}
              {fIdx > 0 && (
                <line
                  x1={houseX}
                  y1={y}
                  x2={houseX + houseWidth}
                  y2={y}
                  stroke="#334155"
                  strokeWidth="1.2"
                />
              )}

              {/* Linkes Zimmer */}
              {showLeftAnswer || showLeftEmpty ? (
                <rect
                  x={houseX + 2.5}
                  y={y + 2.5}
                  width={houseWidth / 2 - 5}
                  height={floorHeight - 5}
                  rx={2}
                  fill={showLeftAnswer ? '#eff6ff' : '#ffffff'}
                  stroke={showLeftAnswer ? '#2563eb' : '#6b7280'}
                  strokeWidth={1.2}
                  strokeDasharray={showLeftEmpty ? '2.5 2.5' : undefined}
                />
              ) : null}
              {!showLeftEmpty && (
                <text
                  x={houseX + houseWidth / 4}
                  y={y + floorHeight / 2}
                  textAnchor="middle"
                  dominantBaseline="central"
                  fontSize={12}
                  fontWeight="bold"
                  fill={showLeftAnswer ? '#1d4ed8' : '#111827'}
                  fontStyle={showLeftAnswer ? 'italic' : 'normal'}
                  className="font-mono"
                >
                  {floor.left}
                </text>
              )}

              {/* Rechtes Zimmer */}
              {showRightAnswer || showRightEmpty ? (
                <rect
                  x={middleX + 2.5}
                  y={y + 2.5}
                  width={houseWidth / 2 - 5}
                  height={floorHeight - 5}
                  rx={2}
                  fill={showRightAnswer ? '#eff6ff' : '#ffffff'}
                  stroke={showRightAnswer ? '#2563eb' : '#6b7280'}
                  strokeWidth={1.2}
                  strokeDasharray={showRightEmpty ? '2.5 2.5' : undefined}
                />
              ) : null}
              {!showRightEmpty && (
                <text
                  x={middleX + houseWidth / 4}
                  y={y + floorHeight / 2}
                  textAnchor="middle"
                  dominantBaseline="central"
                  fontSize={12}
                  fontWeight="bold"
                  fill={showRightAnswer ? '#1d4ed8' : '#111827'}
                  fontStyle={showRightAnswer ? 'italic' : 'normal'}
                  className="font-mono"
                >
                  {floor.right}
                </text>
              )}
            </g>
          )
        })}
      </svg>}
      {data.systematic && <div className="mt-2 max-w-[210px] text-sm leading-snug text-slate-800">
        <p>Links wird es immer 1 mehr. Was passiert rechts? Zeige es mit Plättchen und erzähle.</p>
        {isSolution && <p className="mt-1 text-emerald-700">Rechts wird es immer 1 weniger. Zusammen bleibt es {roof}.</p>}
      </div>}
    </div>
  )
}


// ── Zahlenmauern: Visuelle SVG-Pyramiden-Komponente ──
export interface ZahlenmauerData {
  rows: number
  layers: number[][] // layers[0] = Basis (3 Steine), layers[1] = Mitte (2), layers[2] = Spitze (1)
  missing: Array<{ row: number; col: number }>
  solutions?: number[][]
  prefix?: string
}


export function parseZahlenmauerData(item: unknown, index = 0): ZahlenmauerData | null {
  const letters = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h', 'i', 'j']
  const defaultPrefix = `${letters[index] || index + 1})`

  if (!item) return null

  // 1. Direktes Objekt
  if (typeof item === 'object' && item !== null) {
    const obj = item as Record<string, unknown>
    if (Array.isArray(obj.layers) && obj.layers.length >= 2) {
      const rows = Number(obj.rows) || obj.layers.length
      const layers = (obj.layers as unknown[][]).map((l) => (Array.isArray(l) ? l.map(Number) : []))
      const missing = Array.isArray(obj.missing)
        ? (obj.missing as Array<{ row: number; col: number }>)
        : []
      const solutions = Array.isArray(obj.solutions)
        ? (obj.solutions as unknown[][]).map((l) => (Array.isArray(l) ? l.map(Number) : []))
        : layers
      const prefix = typeof obj.prefix === 'string' && obj.prefix.trim()
        ? obj.prefix.trim()
        : defaultPrefix

      return {
        rows,
        layers,
        missing,
        solutions,
        prefix,
      }
    }
  }

  // 2. String (JSON)
  if (typeof item === 'string') {
    const trimmed = item.trim()
    const prefixMatch = trimmed.match(/^([a-z0-9]+[).])\s*/i)
    const prefix = prefixMatch ? prefixMatch[1] : defaultPrefix
    const cleanStr = prefixMatch ? trimmed.slice(prefixMatch[0].length).trim() : trimmed

    if (cleanStr.startsWith('{') || cleanStr.includes('"layers"')) {
      try {
        const jsonMatch = cleanStr.match(/\{[\s\S]*\}/)
        if (jsonMatch) {
          const parsed = JSON.parse(jsonMatch[0])
          const res = parseZahlenmauerData(parsed, index)
          if (res) return { ...res, prefix }
        }
      } catch {}
    }
  }

  return null
}


export interface ZahlenmauerSVGProps {
  data: ZahlenmauerData
  isSolution?: boolean
  colorMode?: 'color' | 'bw'
  graphicStyle?: TaskGraphicStyle
}


export function ZahlenmauerSVG({ data, isSolution = false, colorMode = 'color', graphicStyle = 'classic' }: ZahlenmauerSVGProps) {
  const { rows = 3, layers, missing, solutions, prefix } = data
  const brickWidth = 42
  const brickHeight = 26
  const paddingX = 4
  const paddingY = 4
  const totalSvgWidth = paddingX * 2 + rows * brickWidth
  const totalSvgHeight = paddingY * 2 + rows * brickHeight

  return (
    <div className="flex flex-col items-center select-none py-0.5 px-0.5 break-inside-avoid">
      {prefix && (
        <span className="font-bold text-gray-600 text-xs mb-0.5 self-start font-mono">
          {prefix}
        </span>
      )}
      <IllustratedObjectSVG family="wall" illustrated={graphicStyle === 'storybook'} colorMode={colorMode}
        width={totalSvgWidth}
        height={totalSvgHeight}
        viewBox={`0 0 ${totalSvgWidth} ${totalSvgHeight}`}
        className="overflow-visible"
      >
        {layers.map((layer, r) => {
          // r=0 ist Basis (unten), r=rows-1 ist Spitze (oben)
          const rowFromTop = rows - 1 - r
          const y = paddingY + rowFromTop * brickHeight
          const offsetX = paddingX + (rows - layer.length) * (brickWidth / 2)

          return (
            <g key={r}>
              {layer.map((val, c) => {
                const x = offsetX + c * brickWidth
                const isMissing = missing.some((m) => m.row === r && m.col === c)
                const showAnswer = isSolution && isMissing
                const showEmpty = !isSolution && isMissing
                const solutionVal = solutions?.[r]?.[c] ?? val

                return (
                  <g key={`${r}-${c}`}>
                    <ArithmeticRect colorMode={colorMode} graphicStyle={graphicStyle}
                      x={x + 1}
                      y={y + 1}
                      width={brickWidth - 2}
                      height={brickHeight - 2}
                      rx={2}
                      fill={showAnswer && colorMode !== 'bw' ? '#eff6ff' : '#ffffff'}
                      stroke={
                        showAnswer
                          ? (colorMode === 'bw' ? '#111111' : '#2563eb')
                          : showEmpty
                          ? '#6b7280'
                          : '#374151'
                      }
                      strokeWidth={showEmpty ? 1.5 : 2}
                      strokeDasharray={showEmpty ? '3 3' : undefined}
                    />
                    {!showEmpty && (
                      <text
                        x={x + brickWidth / 2}
                        y={y + brickHeight / 2}
                        textAnchor="middle"
                        dominantBaseline="central"
                        fontSize={13}
                        fontWeight="bold"
                        fill={showAnswer && colorMode !== 'bw' ? '#1d4ed8' : '#111827'}
                        fontStyle={showAnswer ? 'italic' : 'normal'}
                        className="font-mono"
                      >
                        {showAnswer ? solutionVal : val}
                      </text>
                    )}
                  </g>
                )
              })}
            </g>
          )
        })}
      </IllustratedObjectSVG>
    </div>
  )
}


export const ZahlenmauerItem = ZahlenmauerSVG
