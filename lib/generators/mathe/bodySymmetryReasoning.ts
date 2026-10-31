import type { GeneratedTask } from '@/types/tools'
import type { MathDemandMode } from '@/lib/curriculum/mathe/mathDemand'
import type { ReasoningItem } from './doubleHalfReasoning'

export const BODY_SYMMETRY_REASONING = 'koerper_symmetrie_entdecken_k2'
export type StudyBody = 'Wuerfel' | 'Quader' | 'Kugel' | 'Zylinder' | 'Prisma' | 'Pyramide' | 'Kegel'
export const STUDY_BODIES: StudyBody[] = ['Wuerfel', 'Quader', 'Kugel', 'Zylinder', 'Prisma', 'Pyramide', 'Kegel']
export const STUDY_BODY_NAMES: Record<StudyBody, string> = { Wuerfel: 'Würfel', Quader: 'Quader', Kugel: 'Kugel', Zylinder: 'Zylinder', Prisma: 'Prisma', Pyramide: 'Pyramide', Kegel: 'Kegel' }
export interface BodyStudyData { bodies: StudyBody[]; showNames?: boolean }

export function generateBodySymmetryReasoning(count: number, mode: MathDemandMode): GeneratedTask {
  const levels = ['AB_I', 'AB_II', 'AB_III'] as const, counters = { AB_I: 0, AB_II: 0, AB_III: 0 }, offset = Math.floor(Math.random() * STUDY_BODIES.length)
  const items: ReasoningItem<BodyStudyData>[] = []
  for (let i = 0; i < Math.max(1, Math.min(24, Math.floor(count) || 1)); i++) {
    const level = mode === 'mixed' ? levels[i % 3] : mode, slot = counters[level]++
    const item: ReasoningItem<BodyStudyData> = { prefix: `${String.fromCharCode(97 + i)})`, level, variant: '', prompt: '', lines: [], solution: '', space: 0, data: { bodies: [] } }
    if (level === 'AB_I') {
      const body = STUDY_BODIES[(slot + offset) % STUDY_BODIES.length]
      item.variant = 'nameBody'; item.data.bodies = [body]
      item.prompt = 'Wie heißt der abgebildete Körper? Nutze bei Bedarf ein passendes Körpermodell zum Anschauen und Anfassen.'
      item.lines = [['Name:', { answer: STUDY_BODY_NAMES[body], width: 240, height: 40 }]]
      item.solution = `${STUDY_BODY_NAMES[body]}.${body === 'Prisma' ? ' Dargestellt ist ein Dreiecksprisma; die Bezeichnung Prisma oder Dreiecksprisma gilt.' : body === 'Pyramide' ? ' Dargestellt ist eine Pyramide mit quadratischer Grundfläche.' : ''} Die Zeichnung zeigt einen räumlichen Körper; passende Modelle dürfen genutzt werden.`
    } else if (level === 'AB_II' && slot % 3 === 0) {
      item.variant = 'cubeFamily'; item.space = 144; item.data = { bodies: ['Wuerfel', 'Quader'], showNames: true }
      item.prompt = 'Vergleiche Würfel und Quader an Modellen oder den Zeichnungen. Warum ist jeder Würfel auch ein Quader, aber nicht jeder Quader ein Würfel? Erkläre mit den Seitenflächen und Kantenlängen.'
      item.solution = 'Ein Quader wird von sechs rechteckigen Flächen begrenzt. Ein Würfel hat sechs quadratische Flächen und gleich lange Kanten. Quadrate sind besondere Rechtecke: Deshalb erfüllt ein Würfel die Quader-Eigenschaften. Ein länglicher Quader hat nicht nur gleich lange Kanten und ist kein Würfel. Andere passende Erklärungen und Modellvergleiche gelten.'
    } else if (level === 'AB_II' && slot % 3 === 1) {
      item.variant = 'curvedSurfaces'; item.space = 176; item.data = { bodies: [...STUDY_BODIES], showNames: true }
      item.prompt = 'Welche Körper haben eine gekrümmte Oberfläche? Prüfe mit Modellen, welche auf einer solchen Fläche rollen können. Erkläre den Unterschied zum Kippen über eine Kante. Du musst keine Ecken- oder Kantenzahlen auswendig aufsagen.'
      item.solution = 'Kugel, Zylinder und Kegel besitzen gekrümmte Oberflächen und können darauf rollen; ein Kegel kann dabei eine gekrümmte Bahn beschreiben. Die hier gezeigten Würfel, Quader, Dreiecksprisma und Pyramide haben nur ebene Flächen. Bewegung durch Umkippen über eine Kante ist kein Rollen auf einer gekrümmten Fläche. Modellversuche und passende Beschreibungen gelten.'
    } else if (level === 'AB_II') {
      item.variant = 'foldCheck'; item.space = 192
      item.prompt = 'Nimm ein rechteckiges Blatt, das kein Quadrat ist. Falte so, dass die beiden kurzen Seiten genau aufeinanderliegen. Öffne es und markiere die Faltlinie. Prüfe mit einem Spiegel auf dieser Linie. Warum ist die Linie eine Symmetrieachse? Finde und prüfe eine weitere Symmetrieachse.'
      item.solution = 'Die erste Faltlinie verbindet die Mittelpunkte der langen Seiten; beim Falten decken sich beide Hälften. Die zweite Achse verbindet die Mittelpunkte der kurzen Seiten. Ein Spiegel auf der jeweiligen Achse ergänzt die andere Hälfte passend. Eine bloße Farbgleichheit reicht nicht; Form und Lage müssen übereinstimmen. Andere nachvollziehbare Falt-/Spiegelbeschreibungen gelten.'
    } else if (slot % 3 === 0) {
      item.variant = 'ownSorting'; item.space = 288; item.data = { bodies: [...STUDY_BODIES], showNames: true }
      item.prompt = 'Finde zwei verschiedene eigene Regeln, mit denen du die sieben Körper jeweils in zwei Gruppen einteilst. Notiere zu jeder Regel die Gruppen und die passenden Körper. Jeder Körper soll pro Regel genau einer Gruppe angehören. Begründe deine Regeln und prüfe mit Modellen.'
      item.solution = 'Mögliche Regel 1: mit gekrümmter Oberfläche (Kugel, Zylinder, Kegel) / nur ebene Flächen (Würfel, Quader, Dreiecksprisma, Pyramide). Mögliche Regel 2: ohne Ecke (Kugel, Zylinder) / mit mindestens einer Ecke (Würfel, Quader, Dreiecksprisma, Pyramide, Kegel). Andere zwei eindeutige und fachlich passende Regeln gelten. Jeweils alle sieben Körper genau einmal zuordnen; Kriterien nachvollziehbar erklären und am Modell prüfen.'
    } else if (slot % 3 === 1) {
      item.variant = 'modelCounterexample'; item.space = 256
      item.prompt = 'Behauptung: Ein Körper mit 8 Ecken, 12 Kanten und 6 Seitenflächen muss ein Würfel sein. Stelle zwei passende Körpermodelle aus Knete oder Steckmaterial her, mit denen du die Behauptung prüfen kannst. Beschreibe, welche zusätzliche Eigenschaft einen Würfel kennzeichnet. Du darfst deine Modelle auch skizzieren.'
      item.solution = 'Ein Würfel und ein länglicher Quader haben beide 8 Ecken, 12 Kanten und 6 Seitenflächen. Die Behauptung ist deshalb falsch. Beim Würfel sind alle Kanten gleich lang und alle Seitenflächen Quadrate; beim gewählten länglichen Quader nicht. Zwei passende Modelle oder nachvollziehbare Skizzen und eine Erklärung der zusätzlichen Eigenschaft gelten. Nicht nur Zahlen erneut aufsagen.'
    } else {
      item.variant = 'diagonalClaim'; item.space = 256
      item.prompt = 'Behauptung: Bei jedem Rechteck ist eine Diagonale eine Symmetrieachse. Prüfe mit einem quadratischen Blatt und einem rechteckigen Blatt, das kein Quadrat ist. Falte jeweils entlang einer Diagonalen oder nutze einen Spiegel. Beschreibe und begründe, wann die Hälften genau passen und wann nicht.'
      item.solution = 'Die Behauptung ist falsch. Beim Quadrat sind beide Diagonalen Symmetrieachsen; die Hälften decken sich. Beim nichtquadratischen Rechteck treffen beim diagonalen Falten verschieden lange Seiten aufeinander, die Hälften decken sich nicht. Seine Symmetrieachsen gehen durch gegenüberliegende Seitenmittelpunkte. Andere nachvollziehbare Falt-/Spiegelversuche, Zeichnungen oder mündliche Begründungen gelten.'
    }
    items.push(item)
  }
  return { id: 1, type: BODY_SYMMETRY_REASONING, title: `Körper und Symmetrie untersuchen · ${mode === 'mixed' ? 'AB I–III gemischt' : mode.replace('_', ' ')}`, instruction: 'Für Handlungsaufträge brauchst du Körpermodelle oder Knete/Steckmaterial, Papier und einen Spiegel. Nutze die Modelle, zeichne oder erkläre mündlich.', items, solutionItems: items.map(item => item.solution) }
}
