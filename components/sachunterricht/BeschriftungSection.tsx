import React from 'react'
import type { BeschriftungTask, HsuDiagramId } from '../../lib/curriculum/sachunterricht/hsu'

const DIAGRAM_CAPTIONS: Record<HsuDiagramId, string> = {
  koerper: 'Körperteile',
  pflanze: 'Blütenpflanze',
  wasserkreislauf: 'Wasserkreislauf',
  fahrrad: 'Verkehrssicheres Fahrrad',
  wald: 'Stockwerke des Waldes',
  stromkreis: 'Einfacher Stromkreis',
}

function DiagramGraphic({ diagram, colorMode }: { diagram: HsuDiagramId; colorMode: 'color' | 'bw' }) {
  const bw = colorMode === 'bw'
  if (diagram === 'koerper') {
    return (
      <g stroke="#222" strokeWidth="3" fill="none">
        <circle cx="350" cy="55" r="30" />
        <path d="M340 85 L340 110 M360 85 L360 110 M315 120 Q350 105 385 120 L380 220 L320 220 Z M315 125 L300 165 L283 208 M385 125 L400 165 L417 208 M330 220 L320 310 L305 320 M370 220 L375 310 L385 320" />
      </g>
    )
  }
  if (diagram === 'pflanze') {
    return (
      <g stroke="#222" strokeWidth="3" fill="none">
        <path d="M350 95 L350 290 M350 190 L315 175 M350 245 L385 230 M350 290 L335 310 L310 330 M350 290 L370 315 L390 330 M350 290 L350 335" />
        <ellipse cx="315" cy="175" rx="30" ry="13" transform="rotate(25 315 175)" fill={bw ? '#eee' : '#d1fae5'} />
        <ellipse cx="385" cy="230" rx="30" ry="13" transform="rotate(-25 385 230)" fill={bw ? '#eee' : '#d1fae5'} />
        <circle cx="350" cy="70" r="27" fill={bw ? '#eee' : '#fef3c7'} />
        <circle cx="350" cy="70" r="10" />
        <path d="M265 288 H435" strokeDasharray="5 5" />
      </g>
    )
  }
  if (diagram === 'wasserkreislauf') {
    return (
      <g stroke="#222" strokeWidth="2.5" fill="none">
        {/* Sonne */}
        <circle cx="280" cy="65" r="20" fill={bw ? '#eee' : '#fef08a'} />
        <path d="M280 35 V41 M280 89 V95 M250 65 H256 M304 65 H310" />
        {/* Wolke */}
        <path d="M365 88 Q355 88 355 76 Q355 64 370 64 Q378 50 398 54 Q416 52 422 68 Q434 70 432 82 Q430 88 418 88 Z" fill={bw ? '#e5e7eb' : '#dbeafe'} />
        {/* Verdunstungspfeile links nach oben */}
        <path d="M288 245 Q282 215 292 185 Q298 160 292 135 M292 135 L286 144 M292 135 L299 144" />
        <path d="M312 245 Q306 215 316 185 Q322 160 316 135" strokeDasharray="4 4" />
        {/* Niederschlag rechts nach unten */}
        <path d="M405 110 V175 M420 110 V195 M432 110 V165" strokeDasharray="6 5" />
        {/* See / Meer & Boden & Grundwasser */}
        <path d="M250 265 Q305 255 360 270 L450 270 L450 335 L250 335 Z" fill={bw ? '#f3f4f6' : '#fef3c7'} />
        <path d="M250 265 Q305 255 360 270 L360 302 L250 302 Z" fill={bw ? '#d4d4d8' : '#bfdbfe'} />
        <path d="M360 310 Q405 304 448 312 L448 332 L360 332 Z" fill={bw ? '#e4e4e7' : '#93c5fd'} strokeDasharray="4 3" />
      </g>
    )
  }
  if (diagram === 'fahrrad') {
    return (
      <g stroke="#222" strokeWidth="3" fill="none">
        {/* Hinterrad & Vorderrad */}
        <circle cx="275" cy="240" r="46" fill={bw ? '#fafafa' : '#f8fafc'} />
        <circle cx="275" cy="240" r="6" fill="#222" />
        <circle cx="425" cy="240" r="46" fill={bw ? '#fafafa' : '#f8fafc'} />
        <circle cx="425" cy="240" r="6" fill="#222" />
        {/* Rahmen */}
        <path d="M275 240 L335 240 L395 160 L320 160 Z M320 160 L335 240 M395 160 L425 240 M395 160 L405 115" />
        {/* Sattel & Lenker */}
        <path d="M320 160 L315 125 M298 120 H334" strokeWidth="4" />
        <path d="M405 115 L425 115 M395 115 L408 115" strokeWidth="4" />
        {/* Scheinwerfer */}
        <rect x="424" y="148" width="14" height="12" rx="3" fill={bw ? '#e5e7eb' : '#fde047'} />
        {/* Kette & Pedal */}
        <ellipse cx="305" cy="248" rx="32" ry="10" strokeWidth="2" strokeDasharray="4 3" />
        <circle cx="335" cy="240" r="10" fill={bw ? '#e5e7eb' : '#cbd5e1'} />
      </g>
    )
  }
  if (diagram === 'wald') {
    return (
      <g stroke="#222" strokeWidth="2.5" fill="none">
        {/* 5 horizontale Stockwerk-Zonen */}
        <rect x="260" y="30" width="180" height="80" fill={bw ? '#f3f4f6' : '#dcfce7'} stroke="#bbb" strokeWidth="1" />
        <rect x="260" y="110" width="180" height="70" fill={bw ? '#fafafa' : '#ecfdf5'} stroke="#bbb" strokeWidth="1" />
        <rect x="260" y="180" width="180" height="60" fill={bw ? '#f3f4f6' : '#f0fdf4'} stroke="#bbb" strokeWidth="1" />
        <rect x="260" y="240" width="180" height="45" fill={bw ? '#e5e7eb' : '#fef9c3'} stroke="#bbb" strokeWidth="1" />
        <rect x="260" y="285" width="180" height="55" fill={bw ? '#d4d4d8' : '#fde68a'} stroke="#bbb" strokeWidth="1" />
        {/* Baum (Krone + Stamm + Wurzeln) */}
        <path d="M342 285 V110 M358 285 V110" />
        <ellipse cx="350" cy="70" rx="58" ry="34" fill={bw ? '#e5e7eb' : '#86efac'} />
        {/* Strauch rechts */}
        <ellipse cx="395" cy="145" rx="26" ry="20" fill={bw ? '#e5e7eb' : '#bbf7d0'} />
        {/* Kraut / Farn links */}
        <path d="M300 240 L292 205 M315 240 L315 198 M328 240 L335 208" />
        {/* Moos-Hügel */}
        <path d="M365 285 Q380 260 395 285 Q410 262 425 285" fill={bw ? '#d4d4d8' : '#a7f3d0'} />
        {/* Wurzeln */}
        <path d="M345 285 L315 322 M350 285 L350 330 M356 285 L385 322" />
      </g>
    )
  }
  // stromkreis
  return (
    <g stroke="#222" strokeWidth="3" fill="none">
      {/* Rechteckiger geschlossener Stromkreis */}
      <rect x="290" y="115" width="120" height="145" rx="6" />
      {/* Batterie links */}
      <rect x="272" y="155" width="36" height="44" rx="4" fill={bw ? '#e5e7eb' : '#dbeafe'} />
      <text x="290" y="182" textAnchor="middle" fontSize="14" fontWeight="bold" fill="#111" stroke="none">+/−</text>
      {/* Glühlampe oben rechts */}
      <circle cx="410" cy="115" r="20" fill={bw ? '#f3f4f6' : '#fef08a'} />
      <path d="M398 103 L422 127 M422 103 L398 127" strokeWidth="2" />
      {/* Schalter unten rechts */}
      <rect x="386" y="246" width="48" height="28" rx="4" fill="#fff" />
      <circle cx="396" cy="260" r="4" fill="#111" />
      <circle cx="424" cy="260" r="4" fill="#111" />
      <path d="M396 260 L424 252" strokeWidth="3" />
    </g>
  )
}

export function BeschriftungSection({ task, showSolutions = false, colorMode = 'bw' }: { task: BeschriftungTask; showSolutions?: boolean; colorMode?: 'color' | 'bw' }) {
  if (!task.items.length) return null
  return (
    <section aria-label={task.title} style={{ font: '16px Arial, sans-serif', color: '#111' }}>
      <p>{task.instruction}</p>
      {task.items.map((item, index) => (
        <figure key={item.id} data-hsu-exercise={item.id} style={{ margin: '0 0 20px', breakInside: 'avoid' }}>
          <figcaption style={{ fontWeight: 'bold', marginBottom: 8 }}>
            Aufgabe {index + 1} · {DIAGRAM_CAPTIONS[item.diagram] || 'Schaubild'}
          </figcaption>
          <p style={{ lineHeight: 1.5, margin: '6px 0' }}>Wortspeicher: {item.wordBank.join(' · ')}</p>
          <svg viewBox="0 0 700 360" width="700" height="360" style={{ display: 'block', width: '100%', height: 'auto' }} role="img" aria-labelledby={`title-${item.id}`}>
            <title id={`title-${item.id}`}>{item.alt}</title>
            <DiagramGraphic diagram={item.diagram} colorMode={colorMode} />
            {item.targets.map((p, n) => {
              const answer = task.solutionItems.find(s => s.id === item.id)?.answers.find(a => a.targetId === p.id)?.label
              const x = p.lineX === 210 ? 8 : 498
              return (
                <g key={p.id} data-hsu-target={`${item.id}-${n + 1}`}>
                  <line x1={p.lineX} y1={p.lineY} x2={p.x} y2={p.y} stroke="#111" strokeWidth="1.5" />
                  <circle cx={p.x} cy={p.y} r="3.5" fill="#111" />
                  <rect x={x} y={p.lineY - 18} width="194" height="36" fill="#fff" stroke="#333" strokeDasharray="3 3" />
                  <text x={x + 7} y={p.lineY + 6} fontSize="16" fill="#111">{n + 1}.</text>
                  {showSolutions ? (
                    <text data-hsu-answer={`${item.id}-${n + 1}`} x={x + 33} y={p.lineY + 6} fontSize="17" fontWeight="bold" fill={colorMode === 'bw' ? '#111' : '#166534'}>
                      {answer || 'Lösung fehlt'}
                    </text>
                  ) : null}
                </g>
              )
            })}
          </svg>
          <p style={{ fontSize: 14 }}>Die Zeichnung ist ein vereinfachtes Modell.</p>
        </figure>
      ))}
    </section>
  )
}
