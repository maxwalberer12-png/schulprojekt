import type { GeneratedTask } from '@/types/tools'
import type { MathDemandMode } from '@/lib/curriculum/mathe/mathDemand'
import type { ReasoningItem } from './doubleHalfReasoning'

export const VOLUME_3_REASONING = 'hohlmasse_entdecken_k3'
export interface Volume3Data { ml: number; litres: number; step: number; intervals: number; target: number }
const field = (answer: number | string) => ({ answer: String(answer), width: typeof answer==='string' ? 150 : 88, height: 36 })

export function generateVolume3Reasoning(count: number, mode: MathDemandMode): GeneratedTask {
  const levels = ['AB_I', 'AB_II', 'AB_III'] as const, counters = { AB_I: 0, AB_II: 0, AB_III: 0 }
  const items: ReasoningItem<Volume3Data>[] = []
  for (let i = 0; i < Math.max(1, Math.min(24, Math.floor(count) || 1)); i++) {
    const level = mode === 'mixed' ? levels[i % 3] : mode, slot = counters[level]++
    const ml = Math.floor(Math.random() * 11) * 100, litres = 1 + Math.floor(Math.random() * 3)
    const step = [50, 100, 200][Math.floor(Math.random() * 3)], intervals = 2 + Math.floor(Math.random() * 4)
    const target = (2 + Math.floor(Math.random() * 7)) * 100
    const item: ReasoningItem<Volume3Data> = { prefix: `${String.fromCharCode(97 + i)})`, level, variant: '', prompt: '', lines: [], solution: '', space: level === 'AB_I' ? 0 : 176, data: { ml, litres, step, intervals, target } }
    if (level === 'AB_I' && slot % 2 === 0) {
      item.variant = 'litresToMl'; item.prompt = `Im Krug sind ${litres} l und ${ml} ml. Wie viele ml sind das zusammen?`
      item.lines = [[field(litres * 1000 + ml), 'ml']]
      item.solution = `${litres} l = ${litres * 1000} ml; zusammen ${litres * 1000 + ml} ml. 1 l = 1.000 ml.`
    } else if (level === 'AB_I') {
      item.variant = 'completeLitre'; item.prompt = `Ein Messbecher enthält ${ml} ml. Wie viel fehlt bis 1 l?`
      item.lines = [['Es fehlen:', field(1000 - ml), 'ml']]
      item.solution = `1 l = 1.000 ml; 1.000 ml − ${ml} ml = ${1000 - ml} ml.`
    } else if (level === 'AB_II' && slot % 4 === 3) {
      item.variant='measureAndEstimateCapacity'; item.space=208
      item.prompt='Wähle drei verschieden geformte Gefäße und bezeichne sie mit A, B und C. Stelle mit einem Messbecher zunächst 500 ml und 1 l Wasser als bekannte Bezugsgrößen bereit. Schätze damit das Fassungsvermögen jedes Gefäßes und notiere die Schätzungen vor dem Messen. Fülle die Gefäße danach jeweils mit Wasser und bestimme die Menge durch Umfüllen in einen geeigneten Messbecher. Bei mehreren Füllungen addiere Teilmengen und Rest. Lies die Skala auf Augenhöhe. Notiere ml und, falls passend, l und ml. Ordne die Gefäße nach ihrem Fassungsvermögen. Vergleiche mit deiner Schätzung und besprich mit einem anderen Kind, ob Höhe oder Form allein die Reihenfolge verraten. Prüft einen überraschenden Wert erneut.'
      item.lines=['A','B','C'].flatMap(label=>[[`${label} geschätzt:`,field('individuell')],[`${label} gemessen:`,field('individuell')]])
      item.solution='Individuelle Gefäße, Schätzungen und Füllmengen mit Einheit. Bezugsgrößen 500 ml und 1 l tatsächlich abmessen, vor der vollständigen Messung schätzen und Abweichungen zulassen. Fassungsvermögen durch eingefülltes Wasser bestimmen, gleichbleibende Füllgrenze beachten. Messbecher passend wählen, waagerecht aufstellen, Skalenabstände und Ablesen auf Augenhöhe beachten; Teilmengen ohne Verlust und Rest addieren. 1 l = 1.000 ml; bei gemischter Schreibweise ml-Anteil von 0 bis 999. Zum Ordnen dieselbe Einheit verwenden, Gleichstände zulassen. Höhe/Form allein genügt nicht: Ein niedriger breiter Behälter kann mehr fassen als ein hoher schmaler. Überprüfte tatsächliche Ergebnisse und nachvollziehbare alternative Messwege gelten; keine erfundenen Gefäßgrößen vorgeben.'
    } else if (level === 'AB_II' && slot % 2 === 0) {
      item.variant = 'scaleError'; item.prompt = `Auf einer Messbecherskala liegen zwischen 0 ml und ${step * intervals} ml genau ${intervals} gleich große Abstände. Ein Kind zählt beide Randstriche mit und teilt durch ${intervals + 1}. Prüfe den Fehler. Wie viel ml entspricht ein Abstand? Wie viel ml zeigt der zweite Strich über 0? Erkläre oder zeichne die Skala.`
      item.lines = [['Ein Abstand:', field(step), 'ml'], ['Zweiter Strich über 0:', field(2 * step), 'ml']]
      item.solution = `Es gibt ${intervals + 1} Striche, aber ${intervals} Abstände. ${step * intervals} ml : ${intervals} = ${step} ml je Abstand. Der zweite Strich über 0 zeigt ${2 * step} ml. Entscheidend sind die Abstände, nicht die Anzahl der Striche. Eine richtig beschriftete Skizze mit Erklärung gilt.`
    } else if (level === 'AB_II') {
      item.variant = 'compareVolumes'; item.prompt = `Krug A enthält ${litres} l ${ml} ml. Krug B enthält ${litres * 1000 + ml - 100} ml. Vergleiche in gleichen Einheiten. Welcher Krug enthält mehr, und um wie viel? Begründe.`
      item.lines = [['Unterschied:', field(100), 'ml']]
      item.solution = `A: ${litres * 1000 + ml} ml; B: ${litres * 1000 + ml - 100} ml. A enthält 100 ml mehr. Erst nach dem Umrechnen in dieselbe Einheit sind die Zahlen direkt vergleichbar. Andere richtige Rechenwege mit Erklärung gelten.`
    } else if (slot % 2 === 0) {
      item.variant = 'allFillings'; item.space = 224
      item.prompt = `Fülle genau ${target} ml mit einem 100-ml- und einem 200-ml-Becher ab. Beide Becher werden immer ganz gefüllt; du darfst sie beliebig oft benutzen oder eine Sorte weglassen. Finde alle Möglichkeiten. Die Reihenfolge zählt nicht. Ordne die Ergebnisse und begründe, warum keine Möglichkeit fehlt.`
      const pairs = Array.from({ length: Math.floor(target / 200) + 1 }, (_, twos) => `${(target - twos * 200) / 100} · 100 ml + ${twos} · 200 ml`)
      item.solution = `${pairs.join('; ')}. Die Zahl der 200-ml-Füllungen reicht von 0 bis ${Math.floor(target / 200)}. Zu jeder ist die restliche Zahl der 100-ml-Füllungen eindeutig. Mehr 200-ml-Füllungen wären zu viel. Damit sind alle ${pairs.length} Möglichkeiten erfasst. Andere vollständige Suchordnungen mit schlüssiger Begründung gelten.`
    } else {
      item.variant = 'ownScale'; item.space = 224
      item.prompt = `Entwirf zwei verschiedene gleichmäßige Skalen von 0 ml bis 1 l. Auf beiden muss ${ml} ml genau auf einem Strich liegen. Schreibe alle Strichwerte auf und kennzeichne den Füllstand. Erkläre, warum deine Skalen passen. Kann ein einzelner Abstand 300 ml groß sein, wenn 0 ml und 1 l beide auf Strichen liegen? Begründe.`
      item.solution = `Zum Beispiel 100-ml-Schritte: ${Array.from({ length: 11 }, (_, n) => n * 100).join(', ')} ml; 50-ml-Schritte: ${Array.from({ length: 21 }, (_, n) => n * 50).join(', ')} ml. ${ml} ml liegt auf beiden Skalen auf einem Strich. Alle Abstände sind jeweils gleich groß; 1.000 und ${ml} sind Vielfache der Schrittweite. 300 ml passt nicht: Nach 900 ml kämen 1.200 ml, 1.000 ml ist kein Vielfaches von 300 ml. Andere zwei verschiedene gleichmäßige Skalen mit passenden Endpunkten, markiertem Füllstand und Begründung gelten.`
    }
    items.push(item)
  }
  return { id: 1, type: VOLUME_3_REASONING, title: `Hohlmaße untersuchen · ${mode === 'mixed' ? 'AB I–III gemischt' : mode.replace('_', ' ')}`, instruction: 'Rechne mit Liter und Milliliter, prüfe Skalen und begründe deine Entdeckungen.', items, solutionItems: items.map(item => item.solution) }
}
