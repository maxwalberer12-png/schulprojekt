import type { GeneratedTask } from '@/types/tools'
import type { MathDemandMode } from '@/lib/curriculum/mathe/mathDemand'
import type { ReasoningItem } from './doubleHalfReasoning'

export const LENGTH_REASONING = 'laengen_entdecken_k2'
export interface LengthData { object: string; metres?: number; centimetres?: number; start?: number; end?: number; spans?: number[] }
const field = (answer: string | number, width = 144) => ({ answer: String(answer), width, height: 40 })
const objects = ['deines Bleistifts', 'deines Radiergummis', 'der kurzen Seite deines Heftes']

/** Complements existing ruler/conversion/comparison tasks with actual measuring and reasoning. */
export function generateLengthReasoning(count: number, mode: MathDemandMode): GeneratedTask {
  const levels = ['AB_I', 'AB_II', 'AB_III'] as const, counters = { AB_I: 0, AB_II: 0, AB_III: 0 }
  const items: ReasoningItem<LengthData>[] = []
  for (let i = 0; i < Math.max(1, Math.min(24, Math.floor(count) || 1)); i++) {
    const level = mode === 'mixed' ? levels[i % 3] : mode, slot = counters[level]++, object = objects[Math.floor(slot / 2) % objects.length]
    const item: ReasoningItem<LengthData> = { prefix: `${String.fromCharCode(97 + i)})`, level, variant: '', prompt: '', lines: [], solution: '', space: 0, data: { object } }
    if (level === 'AB_I' && slot % 2 === 0) {
      item.variant = 'measureObject'
      item.prompt = `Miss die Länge ${object} mit einem Lineal. Lege den Anfang an die 0. Notiere ungefähr auf ganze Zentimeter. Schreibe die Einheit dazu.`
      item.lines = [['Meine Messung:', field('individuell'), 'cm']]
      item.solution = 'Individueller Messwert am tatsächlich verwendeten Gegenstand. Prüfen: Nullmarke am Anfang, Lineal gerade angelegt, Endpunkt abgelesen, ganze Zentimeter sinnvoll angenähert und Einheit cm genannt. Keine einheitliche Stift-, Radiergummi- oder Heftgröße vorgeben. Abweichende Gegenstände dürfen verschiedene richtige Messwerte liefern.'
    } else if (level === 'AB_I') {
      const metres = 1 + Math.floor(Math.random() * 4), centimetres = 1 + Math.floor(Math.random() * 99)
      item.variant = 'mixedNotation'; item.data.metres = metres; item.data.centimetres = centimetres
      item.prompt = `Ein Band ist ${metres} Meter und ${centimetres} Zentimeter lang. Schreibe die Länge mit den Abkürzungen m und cm. Du brauchst nicht alles in Zentimeter umzurechnen.`
      item.lines = [['Länge:', field(metres, 48), 'm', field(centimetres, 48), 'cm']]
      item.solution = `${metres} m ${centimetres} cm. Beide Maßzahlen gehören zu ihrer Einheit; die Zentimeter werden nicht als weitere Meter gelesen.`
    } else if (level === 'AB_II' && slot % 3 === 0) {
      const first = 5 + Math.floor(Math.random() * 5), second = first + 2 + Math.floor(Math.random() * 3)
      item.variant = 'compareUnits'; item.space = 144; item.data.spans = [first, second]
      item.prompt = `Zwei Kinder messen dieselbe Tischkante. Ein Kind zählt ${first} eigene Handspannen, das andere ${second}. Beide haben ohne Lücken gemessen. Wie kann das sein? Vergleiche die Messung mit Körpermaßen (Handspannen) und einer standardisierten Messung (Maßband in cm): Welche Vor- und Nachteile haben beide Methoden? Wie könnt ihr die Ergebnisse mit einer gemeinsamen Einheit vergleichen und euch einigen?`
      item.solution = 'Die Handspannen können verschieden lang sein. Größere Handspannen brauchen für dieselbe Kante weniger Wiederholungen. Die Tischkante wird dadurch nicht länger oder kürzer. Vergleich: Körpermaße sind stets griffbereit, aber ungenau und nicht vergleichbar; standardisierte Einheiten (cm) sind überall einheitlich und verlässlich. Mit derselben Handspanne oder einem Maßband in cm erneut messen und Maßzahl plus Einheit vergleichen. Andere passende Erklärungen, Materialhandlungen oder Zeichnungen gelten.'
    } else if (level === 'AB_II' && slot % 3 === 1) {
      const start = 2 + Math.floor(Math.random() * 4), end = start + 4 + Math.floor(Math.random() * 7)
      item.variant = 'measurementError'; item.space = 112; item.data.start = start; item.data.end = end
      item.prompt = `Ein Stift liegt auf dem Lineal von der Marke ${start} cm bis zur Marke ${end} cm. Behauptung: Der Stift ist ${end} cm lang. Prüfe, verbessere und erkläre. Du kannst die Situation mit einem eigenen Lineal nachlegen.`
      item.lines = [['Richtige Länge:', field(end - start, 48), 'cm']]
      item.solution = `${end} cm − ${start} cm = ${end - start} cm. Die Länge ist der Abstand zwischen Anfang und Ende. Die Endmarke allein wäre nur bei Start an der 0 zugleich die Länge. Nachlegen, Zeichnung oder mündliche Erklärung gilt.`
    } else if (level === 'AB_II') {
      item.variant = 'estimateCheck'; item.space = 144
      item.prompt = `Schätze zuerst die Länge ${object} in cm. Vergleiche dazu mit einer Zentimeterstrecke, die du kennst. Miss erst danach mit dem Lineal. Vergleiche Schätzung und Messung: Was hat dir beim Schätzen geholfen?`
      item.lines = [['Zuerst geschätzt:', field('individuell'), 'cm'], ['Danach gemessen:', field('individuell'), 'cm']]
      item.solution = 'Individuelle Schätzung und Messung getrennt dokumentieren. Erwartet: vor dem Messen schätzen, eine bekannte Bezugsgröße nutzen, sachgerecht nachmessen und das Ergebnis mit der Schätzung vergleichen. Die Schätzung muss nicht genau treffen. Qualität der Bezugsgröße und des Vergleichs beurteilen; keine erfundene Einheitslösung für den Gegenstand verlangen. Mündliche Erklärung oder Zeichnung ist zulässig.'
    } else if (slot % 2 === 0) {
      item.variant = 'planMeasurement'; item.space = 208
      item.prompt = 'Miss eine Tischkante, die länger als dein Lineal ist. Du hast nur ein Lineal und einen Bleistift. Plane zuerst, wie du ohne Lücken und ohne doppelt gezählte Stücke misst. Führe deinen Plan aus. Notiere die Länge in m und cm. Prüfe durch eine zweite Messung. Erkläre, wie du Abweichungen beurteilst. Markiere auf einem Papierstreifen neben der Kante, nicht auf dem Tisch.'
      item.lines = [['Ergebnis:', field('individuell', 120), 'm', field('individuell', 120), 'cm']]
      item.solution = 'Individuelle Länge. Erwartet: längere Kante auswählen, Lineallänge abschnittsweise abtragen, Endstellen auf einem Papierstreifen markieren, ohne Lücken/Überlappung ansetzen, volle Abschnitte und Rest zusammenführen und als m/cm notieren (cm-Anteil kleiner als 100). Zweite Messung vergleichen; Abweichungen z. B. durch schiefes Anlegen oder ungenaue Ansatzstellen erklären. Unterschiedliche richtige Messpläne gelten; keine feste Tischlänge vorgeben.'
    } else {
      item.variant = 'unitClaim'; item.space = 224
      item.prompt = 'Behauptung: Wenn ich für dieselbe Kante doppelt so viele Papierstreifen brauche, ist die Kante doppelt so lang. Prüfe mit zwei verschieden langen Streifen als Maßeinheiten. Miss dieselbe Kante jeweils ohne Lücken. Notiere volle Streifen, ihre Länge und nötige Reststücke. Begründe, ob die Behauptung stimmt.'
      item.solution = 'Die Behauptung stimmt nicht allgemein: Die Maßeinheit kann kleiner geworden sein. Beispiel: Dieselbe 1 m lange Kante braucht zehn Streifen zu 10 cm oder fünf Streifen zu 20 cm. Die Maßzahl verdoppelt sich, die Länge der Kante bleibt gleich. Erwartet: zwei verschiedene Einheiten, sauber gemessene Anzahlen mit Einheitenbezeichnung und eine nachvollziehbare Begründung. Bei Reststücken diese zusätzlich notieren. Andere passende Messbeispiele und Zeichnungen gelten.'
    }
    items.push(item)
  }
  return { id: 1, type: LENGTH_REASONING, title: `Längen messen und untersuchen · ${mode === 'mixed' ? 'AB I–III gemischt' : mode.replace('_', ' ')}`, instruction: 'Du brauchst ein Lineal; für einzelne Aufträge Papierstreifen und einen Bleistift. Eigene Messwerte dürfen unterschiedlich sein. Erkläre schriftlich, mit einer Zeichnung oder mündlich.', items, solutionItems: items.map(item => item.solution) }
}
