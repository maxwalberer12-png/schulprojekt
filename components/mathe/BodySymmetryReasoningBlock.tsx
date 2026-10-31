import type { GeneratedTask } from '@/types/tools'
import { STUDY_BODY_NAMES, type BodyStudyData, type StudyBody } from '@/lib/generators/mathe/bodySymmetryReasoning'
import { MathReasoningBlock } from './MathReasoningBlock'
import { KoerperSVG } from './items/GeometrieItems'

export function StudyBodySVG({ body, colorMode }: { body: StudyBody; colorMode: 'color' | 'bw' }) {
  if (body !== 'Prisma' && body !== 'Kegel') return <KoerperSVG shape={body} colorMode={colorMode} size={72} />
  return <svg width="84" height="80" viewBox="0 0 84 80" className="inline-block" aria-hidden="true">
    {body === 'Prisma' ? <g stroke="#1e293b" strokeWidth="1.6" strokeLinejoin="round">
      <polygon points="32,22 52,10 70,44 50,56" fill={colorMode === 'bw' ? '#e2e8f0' : '#bae6fd'} />
      <polygon points="14,56 32,22 50,56" fill="white" />
      <line x1="14" y1="56" x2="34" y2="44" strokeDasharray="3 2" />
      <line x1="34" y1="44" x2="52" y2="10" strokeDasharray="3 2" />
      <line x1="34" y1="44" x2="70" y2="44" strokeDasharray="3 2" />
      <line x1="50" y1="56" x2="70" y2="44" />
    </g> : <g stroke="#1e293b" strokeWidth="1.6">
      <path d="M16 60 L42 12 L68 60 A26 8 0 0 1 16 60" fill={colorMode === 'bw' ? '#e2e8f0' : '#fde68a'} />
      <path d="M16 60 A26 8 0 0 1 68 60" fill="none" strokeDasharray="3 2" />
    </g>}
  </svg>
}

export function BodySymmetryReasoningBlock(props: { task: GeneratedTask; isSolution?: boolean; colorMode?: 'color' | 'bw' }) {
  return <MathReasoningBlock {...props} measureItems renderMaterial={item => {
    const data = item.data as BodyStudyData
    if (!data.bodies.length) return null
    return <div className="flex flex-wrap gap-3">{data.bodies.map(body => <div key={body} data-study-body="true" className="flex flex-col items-center justify-start w-28" role="img" aria-label={data.showNames ? STUDY_BODY_NAMES[body] : 'Räumlicher Körper zur Bestimmung am Modell'}>
      {data.showNames && <p className="font-semibold text-base">{STUDY_BODY_NAMES[body]}</p>}
      <StudyBodySVG body={body} colorMode={props.colorMode || 'color'} />
    </div>)}</div>
  }} />
}
