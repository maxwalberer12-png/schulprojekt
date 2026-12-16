import type { LehrplanEintrag } from './lehrplanplus_mathe'
import { mathDomain, MATH_COMPETENCIES } from './mathCompetencies'
import { MATH_TASK_REGISTRY } from './mathTaskRegistry'

export const MATH_UI_TOPICS: LehrplanEintrag[] = MATH_TASK_REGISTRY.map(topic => {
  const refs = Array.from(new Set(topic.cards.filter(card => !card.legacyOnly).flatMap(card => card.competencies)))
  const bereich = mathDomain(refs[0])
  return {
    id: topic.id,
    klasse: topic.grade,
    bereich,
    titel: topic.title,
    kompetenzText: refs.map(ref => MATH_COMPETENCIES[ref]).join(' · '),
    keywords: [topic.id, topic.title.toLowerCase()],
    zahlenraum: topic.maxNumber,
    erlaubteOperationen: topic.grade === 1 ? ['+', '-'] : ['+', '-', '*', '/'],
    verboteneOperationen: topic.grade === 1 ? ['*', '/'] : [],
    didaktischeRegeln: [],
    erlaubteAufgabentypen: topic.cards.map(card => card.type),
  }
})
