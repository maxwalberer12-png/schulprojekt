import type { LehrplanEintrag } from './lehrplanplus_mathe'
import { MATH_TOPIC_ROUTES } from './mathTopicRoutes'

/** UI and generator share the same existing topic identities. Not a coverage certificate. */
export const MATH_UI_TOPICS: LehrplanEintrag[] = MATH_TOPIC_ROUTES.map(topic => {
  const bereich: LehrplanEintrag['bereich'] = /daten|zufall/.test(topic.id) ? 'Daten und Zufall'
    : /geometrie|flaeche|koerper/.test(topic.id) ? 'Raum und Form'
    : /groessen|geld|laengen|uhrzeit/.test(topic.id) ? 'Größen und Messen'
    : 'Zahlen und Operationen'
  return {
    id: topic.id,
    klasse: topic.grade as 1 | 2 | 3 | 4,
    bereich,
    titel: topic.title,
    kompetenzText: `Übungen zum Schwerpunkt „${topic.title}“.`,
    keywords: [topic.id, topic.title.toLowerCase()],
    zahlenraum: topic.id.startsWith('k1_zr10_') ? 10 : [0, 20, 100, 1000, 1000000][topic.grade],
    erlaubteOperationen: topic.grade === 1 ? ['+', '-'] : ['+', '-', '*', '/'],
    verboteneOperationen: topic.grade === 1 ? ['*', '/'] : [],
    didaktischeRegeln: [],
    erlaubteAufgabentypen: [...topic.types],
  }
})
