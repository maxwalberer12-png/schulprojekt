import React from 'react'
import type { BeschriftungTask, HsuDiagramId } from '../../lib/curriculum/sachunterricht/hsu'

const DIAGRAM_CAPTIONS: Record<HsuDiagramId, string> = {
  koerper: 'Körperteile',
  pflanze: 'Blütenpflanze',
  wasserkreislauf: 'Wasserkreislauf',
  fahrrad: 'Verkehrssicheres Fahrrad',
  wald: 'Stockwerke des Waldes',
  stromkreis: 'Einfacher Stromkreis',
  bayernkarte: 'Bayernkarte',
  ernaehrungspyramide: 'Ernährungspyramide',
}

const DIAGRAM_MOSS_SRC: Record<HsuDiagramId, string> = {
  koerper: '/illustrations/moss/hsu-koerper.png',
  pflanze: '/illustrations/moss/hsu-pflanze.png',
  wasserkreislauf: '/illustrations/moss/hsu-wasserkreislauf.png',
  fahrrad: '/illustrations/moss/hsu-fahrrad.png',
  wald: '/illustrations/moss/hsu-wald.png',
  stromkreis: '/illustrations/moss/hsu-stromkreis.png',
  bayernkarte: '/illustrations/moss/hsu-bayernkarte.png',
  ernaehrungspyramide: '/illustrations/moss/hsu-ernaehrungspyramide.png',
}

function DiagramGraphic({ diagram, colorMode }: { diagram: HsuDiagramId; colorMode: 'color' | 'bw' }) {
  const bw = colorMode === 'bw'
  const src = DIAGRAM_MOSS_SRC[diagram]
  return (
    <g>
      <image
        href={src}
        x="218"
        y="20"
        width="264"
        height="320"
        preserveAspectRatio="xMidYMid meet"
        style={bw ? { filter: 'grayscale(100%) contrast(1.12)' } : undefined}
      />
      {diagram === 'wasserkreislauf' && (
        <g stroke={bw ? '#222' : '#0369a1'} strokeWidth="2" fill="none" strokeDasharray="4 3">
          <path d="M294 202 Q288 182 296 162 Q302 146 296 130 M296 130 L290 139 M296 130 L303 139" />
          <path d="M318 202 Q312 182 320 162 Q326 146 320 130 M320 130 L314 139 M320 130 L327 139" />
        </g>
      )}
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
