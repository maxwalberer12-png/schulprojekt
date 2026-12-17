// Official competence framework: paired grades, not yearly mandatory content.
export type HsuGrade = 1 | 2 | 3 | 4
export type HsuBand = '1/2' | '3/4'
export const HSU_SOURCES = {
 '1/2': 'https://www.lehrplanplus.bayern.de/fachlehrplan/grundschule/1/hsu',
 '3/4': 'https://www.lehrplanplus.bayern.de/fachlehrplan/grundschule/3/hsu',
} as const
export const HSU_BEREICHE = [
 { id: 1, label: 'Demokratie und Gesellschaft' }, { id: 2, label: 'Körper und Gesundheit' },
 { id: 3, label: 'Natur und Umwelt' }, { id: 4, label: 'Zeit und Wandel' },
 { id: 5, label: 'Raum und Mobilität' }, { id: 6, label: 'Technik und Kultur' },
].map(b => ({ ...b, references: HSU_SOURCES }))
export const HSU_TYPES = ['hsu_zuordnung','hsu_beschriftung','hsu_quiz','hsu_zeitstrahl'] as const
export type HsuType = typeof HSU_TYPES[number]
export const HSU_LABELS: Record<HsuType,string> = {
 hsu_zuordnung: 'Tiere und Pflanzen zuordnen', hsu_beschriftung: 'Schaubilder beschriften',
 hsu_quiz: 'Sachwissen prüfen', hsu_zeitstrahl: 'Zeitstrahl lesen und beschriften',
}
export interface HsuTopic { id: string; label: string; area: number; grades: HsuGrade[]; types: HsuType[]; competence: string; source: string }
export const HSU_TOPICS: HsuTopic[] = [
 { id:'natur12',label:'Natur: Tiere und Pflanzen ordnen',area:3,grades:[1,2],types:['hsu_zuordnung'],competence:'HSU1/2 3.1: Tiere und Pflanzen der Umgebung beobachten und unterscheiden',source:HSU_SOURCES['1/2'] },
 { id:'jahreszeiten12',label:'Natur & Zeit: Jahreszeiten und Wetter',area:3,grades:[1,2],types:['hsu_zuordnung'],competence:'HSU1/2 3.2: Erscheinungen der Jahreszeiten und des Wetters beobachten und zuordnen',source:HSU_SOURCES['1/2'] },
 { id:'ernaehrung12',label:'Gesundheit: Obst, Gemüse & gesunde Ernährung',area:2,grades:[1,2],types:['hsu_zuordnung'],competence:'HSU1/2 2.2: Gesunde Lebensmittel unterscheiden und bewusst auswählen',source:HSU_SOURCES['1/2'] },
 { id:'sinne12',label:'Körper: Unsere fünf Sinne',area:2,grades:[1,2],types:['hsu_quiz'],competence:'HSU1/2 2.1: Sinnesorgane und ihre Aufgaben im Alltag benennen',source:HSU_SOURCES['1/2'] },
 { id:'koerper',label:'Körper: äußere Körperteile',area:2,grades:[1,2,3,4],types:['hsu_beschriftung'],competence:'HSU1/2 2.1: den eigenen Körper beschreiben; in 3/4 produktseitige Wiederholung',source:HSU_SOURCES['1/2'] },
 { id:'pflanze',label:'Natur: Teile einer Blütenpflanze',area:3,grades:[1,2,3,4],types:['hsu_beschriftung'],competence:'HSU1/2 und HSU3/4 3.1: Pflanzen untersuchen; einfache Pflanzenorgane',source:HSU_SOURCES['1/2'] },
 { id:'wissen34',label:'Natur: Pflanzen und Tiere – Sachwissen',area:3,grades:[3,4],types:['hsu_quiz'],competence:'HSU3/4 3.1: Merkmale und Lebensbedingungen von Tieren und Pflanzen',source:HSU_SOURCES['3/4'] },
 { id:'wasser34',label:'Natur: Wasserkreislauf & Aggregatzustände',area:3,grades:[3,4],types:['hsu_quiz'],competence:'HSU3/4 3.2: Kreislauf des Wassers und Zustandsformen erklären',source:HSU_SOURCES['3/4'] },
 { id:'verkehr34',label:'Mobilität: Verkehrserziehung & Fahrrad',area:5,grades:[3,4],types:['hsu_quiz'],competence:'HSU3/4 5.2: Verkehrsregeln, Schilder und sicheres Verhalten im Straßenverkehr anwenden',source:HSU_SOURCES['3/4'] },
 { id:'bayern34',label:'Raum: Bayern, Deutschland & Himmelsrichtungen',area:5,grades:[3,4],types:['hsu_quiz'],competence:'HSU3/4 5.1: Sich im Raum mit Himmelsrichtungen und Karten zu Bayern und Deutschland orientieren',source:HSU_SOURCES['3/4'] },
 { id:'zeit34',label:'Zeit: eine erfundene Ortsgeschichte darstellen',area:4,grades:[3,4],types:['hsu_zeitstrahl'],competence:'HSU3/4 4.1: Ereignisse auf einer Zeitleiste; erfundene Ortsgeschichte als Modell, kein Ersatz für reale Regionalgeschichte',source:HSU_SOURCES['3/4'] },
]
export function getHsuTopics(grade: number): HsuTopic[] { return HSU_TOPICS.filter(t => t.grades.includes(grade as HsuGrade)) }
export function normalizeHsuGrade(value: string | number): HsuGrade {
 const match = String(value).match(/^([1-4])(?:\. Klasse)?$/)
 if (!match) throw new Error('HSU unterstützt die Klassen 1–4.')
 return Number(match[1]) as HsuGrade
}
export function normalizeHsuCount(value: number = 3): number { return Number.isFinite(value) ? Math.max(1,Math.min(6,Math.floor(value))) : 3 }
export interface HsuOptions { grade: HsuGrade; count?: number; seed?: number; topic?: string }
export interface HsuSource { url: string; note: string }
export interface ZuordnungItem { id: string; categories: { id: string; label: string }[]; entries: { id: string; text: string }[] }
export interface ZuordnungSolution { id: string; answers: { entryId: string; categoryId: string }[] }
export interface DiagramTarget { id: string; x: number; y: number; lineX: number; lineY: number; label: string }
export interface BeschriftungItem { id: string; diagram: 'koerper' | 'pflanze'; alt: string; wordBank: string[]; targets: DiagramTarget[] }
export interface BeschriftungSolution { id: string; answers: { targetId: string; label: string }[] }
export interface QuizItem { id: string; question: string; options: { id: string; text: string }[] }
export interface QuizSolution { id: string; correctId: string; explanation: string }
export interface ZeitstrahlItem { id: string; title: string; start: number; end: number; step: number; unit: 'Minute' | 'Jahr'; events: { id: string; label: string; value: number }[] }
export interface ZeitstrahlSolution { id: string; orderedIds: string[]; positions: { eventId: string; fraction: number }[] }
export interface HsuTask<T extends HsuType,I,S> { id: string; type: T; title: string; instruction: string; items: I[]; solutionItems: S[]; criteria: string[]; sources: HsuSource[] }
export type ZuordnungTask = HsuTask<'hsu_zuordnung',ZuordnungItem,ZuordnungSolution>
export type BeschriftungTask = HsuTask<'hsu_beschriftung',BeschriftungItem,BeschriftungSolution>
export type QuizTask = HsuTask<'hsu_quiz',QuizItem,QuizSolution>
export type ZeitstrahlTask = HsuTask<'hsu_zeitstrahl',ZeitstrahlItem,ZeitstrahlSolution>
export type StructuredHsuTask = ZuordnungTask | BeschriftungTask | QuizTask | ZeitstrahlTask
// All tasks use closed factual answers or explicit scale/label criteria; no learner data.
