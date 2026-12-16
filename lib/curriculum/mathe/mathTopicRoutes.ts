/** Explicit topic identities for the existing mathematics audit scope.
 * This routing table is not a claim of complete LehrplanPLUS coverage.
 */
import { LEHRPLANPLUS_MATHE_DATENBANK } from './lehrplanplus_mathe'
import { LEHRPLAN_MATHE } from './mathe'
import { MATHE_KEY_TO_LABEL } from './mathTaskLabels'
import { MATH_TASK_REGISTRY } from './mathTaskRegistry'
import { expandSeparatedMathTypes } from '@/lib/separatedMathTasks'

export interface MathTaskTypeEntry { id: string; label: string }
export interface MathTopicRoute { id: string; grade: number; title: string; types: string[]; defaultSelectedTypes?: string[] }
export const MATH_TOPIC_ROUTES: MathTopicRoute[] = MATH_TASK_REGISTRY.map(topic => ({
  id: topic.id, grade: topic.grade, title: topic.title,
  types: topic.cards.map(card => card.type),
  ...(topic.defaultSelectedTypes ? { defaultSelectedTypes: [...topic.defaultSelectedTypes] } : {}),
}))

export const TASK_TYPES_KLASSE_1_2: MathTaskTypeEntry[] = Array.from(
  new Set(MATH_TOPIC_ROUTES.filter(r => r.grade <= 2).flatMap(r => r.types))
).map(id => ({ id, label: MATHE_KEY_TO_LABEL[id] || id }))

export const TASK_TYPES_KLASSE_3_4: MathTaskTypeEntry[] = Array.from(
  new Set(MATH_TOPIC_ROUTES.filter(r => r.grade >= 3).flatMap(r => r.types))
).map(id => ({ id, label: MATHE_KEY_TO_LABEL[id] || id }))

const normalize = (value: string) => value.normalize('NFC').toLowerCase().replace(/\s+/g, ' ').trim()

// Historical UI IDs differ from audit IDs; resolve them explicitly, never by a substring.
const aliases: Record<string, string> = {
  k1_raum_lage: 'k1_geometrie_lage', k1_raum_formen: 'k1_geometrie_formen', k1_groessen_geld: 'k1_geld',
  k2_einmaleins_alle: 'k2_division_umkehr', k2_raum_koerper: 'k2_geometrie_koerper',
  k2_groessen_laengen: 'k2_laengen_messen', k2_groessen_geld: 'k2_geld_komma',
  k2_groessen_zeit: 'k2_uhrzeit_kalender', k2_daten_diagramme: 'k2_daten_kombinatorik',
  k3_zr1000_stellenwerte: 'k3_zr1000_orientierung', k3_schriftlich_plusminus: 'k3_zr1000_schriftlich',
  k3_zehner_einmaleins: 'k3_mult_div', k3_raum_geometrie: 'k3_geometrie',
  k4_raum_flaechen_umfang: 'k4_flaeche_umfang',
  k4_groessen_laengen_komma: 'k4_groessen_laengen',
  k4_groessen_gewichte_bruchteile: 'k4_groessen_gewichte',
}

export function resolveMathTopicRoute(grade: number, query: string): MathTopicRoute | undefined {
  const key = normalize(query || '')
  if (!key) return undefined
  const direct = MATH_TOPIC_ROUTES.find(t => t.grade === grade && (normalize(t.id) === key || normalize(t.title) === key))
  if (direct) return direct
  const ui = LEHRPLANPLUS_MATHE_DATENBANK.find(t => t.klasse === grade && (normalize(t.id) === key || normalize(t.titel) === key))
  const catalog = (LEHRPLAN_MATHE[grade] || []).find(t => normalize(t.id) === key || normalize(t.label) === key)
  const id = (ui?.id || catalog?.id || key).replace(/^by_/, '')
  // Keep the content of combined legacy lessons instead of silently dropping a domain.
  const combinedTypes: Record<string, string[]> = {
    k3_groessen_gewichte: ['gewichte_umrechnen_k3', 'waagen_ablesen', 'messbecher_ablesen'],
    k3_groessen_zeit_geld: ['zeitpunkt_zeitdauer', 'zeiteinheiten_k3', 'geld_schriftlich'],
    k3_groessen_einheiten: ['gewichte_umrechnen_k3', 'laengen_umrechnen_k3', 'geld_schriftlich'],
    k4_sachaufgaben_hohlmasse: ['gewichte_hohlmasse', 'sachaufgaben_k4'],
  }
  if ((ui || catalog) && combinedTypes[id]) {
    return { id, grade, title: ui?.titel || catalog!.label, types: expandSeparatedMathTypes(combinedTypes[id]) }
  }
  return MATH_TOPIC_ROUTES.find(t => t.grade === grade && t.id === (aliases[id] || id))
}
