import type { GeneratedTask } from '@/types/tools'
import type { MathDemandMode } from '@/lib/curriculum/mathe/mathDemand'
import type { ReasoningItem } from './doubleHalfReasoning'

export const WEIGHT_3_REASONING = 'gewichte_entdecken_k3'
export interface Weight3Data { grams: number; target: number }
const field = (answer: number | string) => ({ answer: String(answer), width: typeof answer==='string' ? 150 : 88, height: 36 })

export function generateWeight3Reasoning(count: number, mode: MathDemandMode): GeneratedTask {
  const levels = ['AB_I', 'AB_II', 'AB_III'] as const, counters = { AB_I: 0, AB_II: 0, AB_III: 0 }
  const items: ReasoningItem<Weight3Data>[] = []
  for (let i = 0; i < Math.max(1, Math.min(24, Math.floor(count) || 1)); i++) {
    const level = mode === 'mixed' ? levels[i % 3] : mode, slot = counters[level]++
    const grams = Math.floor(Math.random() * 10) * 100, target = (2 + Math.floor(Math.random() * 7)) * 100
    const item: ReasoningItem<Weight3Data> = { prefix: `${String.fromCharCode(97 + i)})`, level, variant: '', prompt: '', lines: [], solution: '', space: level === 'AB_I' ? 0 : 176, data: { grams, target } }
    if (level === 'AB_I' && slot % 2 === 0) {
      item.variant = 'completeKilogram'; item.prompt = `Auf einer Waagschale liegen ${grams} g. Wie viel fehlt bis 1 kg?`
      item.lines = [['Es fehlen:', field(1000 - grams), 'g']]
      item.solution = `1 kg = 1.000 g; 1.000 g − ${grams} g = ${1000 - grams} g.`
    } else if (level === 'AB_I') {
      item.variant = 'tonnes'; const tonnes = target / 100
      item.prompt = `Ein beladener Anhänger wiegt ${tonnes} t. Schreibe die Masse in kg.`
      item.lines = [[field(tonnes * 1000), 'kg']]
      item.solution = `${tonnes} t = ${tonnes * 1000} kg, denn 1 t = 1.000 kg.`
    } else if (level === 'AB_II' && slot % 4 === 3) {
      item.variant='measureAndEstimateMass'; item.space=224
      item.prompt='Wähle drei Gegenstände aus dem Klassenraum und bezeichne sie mit A, B und C. Stelle mit einer Waage zunächst bekannte Bezugsmassen von 100 g und 1 kg her. Vergleiche die Gegenstände damit und schätze ihre Massen, bevor du sie wiegst. Notiere deine Schätzungen mit Einheit. Wiege danach jeden Gegenstand mit einer geeigneten Waage; beachte Nullstellung und bei einer Schale das Leergewicht. Notiere g und, falls passend, kg und g. Ordne die Gegenstände von leicht nach schwer, Gleichstände sind erlaubt. Vergleiche Schätzung und Messung. Besprich mit einem anderen Kind, ob Reihenfolge und Werte plausibel sind, und prüft einen auffälligen Wert erneut.'
      item.lines=['A','B','C'].flatMap(label=>[[`${label} geschätzt:`,field('individuell')],[`${label} gemessen:`,field('individuell')]])
      item.solution='Individuelle Gegenstände, Schätzungen und Messwerte mit Einheit. Bezugsmassen vor dem Schätzen tatsächlich mit geeigneter Waage herstellen; keine bloßen Verpackungsannahmen. Schätzung vor Messung notieren und Abweichungen zulassen. Waage passend zum Gegenstand wählen, nullen/tarieren, Einheit und Skalenauflösung beachten. Bei gemischter Angabe: g-Anteil von 0 bis 999; 1 kg = 1.000 g. Ordnung anhand gleicher Einheiten prüfen; gleiche Messwerte dürfen gleichrangig sein. Auffällige Werte erneut messen, mögliche Ursachen wie Schale/Nullpunkt/Einheit oder Ablesen besprechen. Keine festen Buch-/Heftmassen als Musterlösung verlangen; tatsächliche Gegenstände können abweichen.'
    } else if (level === 'AB_II' && slot % 2 === 0) {
      item.variant = 'balanceError'; item.prompt = `Eine Balkenwaage ist im Gleichgewicht. Links liegen ein Beutel und 200 g. Rechts liegen ${target + 200} g. Ein Kind sagt: Der Beutel wiegt ${target + 200} g. Prüfe, verbessere und erkläre. Ohne Waage kannst du die Situation zeichnen.`
      item.lines = [['Beutel:', field(target), 'g']]
      item.solution = `Der Beutel wiegt ${target} g. Links gehören die zusätzlichen 200 g zur Gesamtmasse. ${target + 200} g − 200 g = ${target} g. Probe: ${target} g + 200 g = ${target + 200} g. Nimmt man auf beiden Seiten 200 g weg, bleibt das Gleichgewicht erhalten. Eine passende Zeichnung mit Erklärung gilt.`
    } else if (level === 'AB_II') {
      item.variant = 'compareMass'; item.prompt = `Paket A wiegt 1 kg ${grams} g. Paket B wiegt ${grams + 900} g. Welches ist schwerer und um wie viel? Erkläre deinen Vergleich mit gleichen Einheiten.`
      item.lines = [['Unterschied:', field(100), 'g']]
      item.solution = `A: ${1000 + grams} g; B: ${grams + 900} g. A ist um 100 g schwerer. Die gleiche zusätzliche Masse ${grams} g ändert den Unterschied zwischen 1.000 g und 900 g nicht. Andere richtige Rechenwege mit Erklärung gelten.`
    } else if (slot % 2 === 0) {
      item.variant = 'allWeights'; item.space = 224
      item.prompt = `Stelle ${target} g mit 100-g- und 200-g-Gewichtsstücken zusammen. Von jeder Sorte sind genug vorhanden; eine Sorte darf fehlen. Finde alle Möglichkeiten. Die Reihenfolge zählt nicht. Ordne deine Ergebnisse und begründe, warum keine Möglichkeit fehlt.`
      const pairs = Array.from({ length: Math.floor(target / 200) + 1 }, (_, twos) => `${(target - twos * 200) / 100} · 100 g + ${twos} · 200 g`)
      item.solution = `${pairs.join('; ')}. Die Anzahl der 200-g-Stücke reicht von 0 bis ${Math.floor(target / 200)}; zu jeder Anzahl ist die restliche Anzahl der 100-g-Stücke eindeutig. Mehr 200-g-Stücke wären zu schwer. Alle ${pairs.length} Möglichkeiten sind erfasst. Andere vollständige Ordnungen mit schlüssiger Begründung gelten.`
    } else {
      item.variant = 'balanceRule'; item.space = 224
      item.prompt = 'Eine Balkenwaage ist im Gleichgewicht. Behauptung: Wenn man auf beiden Seiten dieselbe Masse dazulegt, bleibt sie im Gleichgewicht. Prüfe mit zwei eigenen Zahlenbeispielen in g. Begründe allgemein. Reicht es auch, auf beiden Seiten gleich viele Gegenstände dazuzulegen? Begründe mit einem Gegenbeispiel.'
      item.solution = 'Beispiele: 300 g = 300 g wird mit je 100 g zu 400 g = 400 g; 500 g = 500 g wird mit je 200 g zu 700 g = 700 g. Gleiche Ausgangsmassen plus gleiche Zusatzmassen ergeben gleiche Gesamtmassen. Gleiche Stückzahl reicht nicht: links ein 100-g-Stück, rechts ein 200-g-Stück verändert das Gleichgewicht. Andere zwei richtige Beispiele, allgemeine Begründungen und passende Gegenbeispiele gelten. Beispiele allein reichen als allgemeine Begründung nicht.'
    }
    items.push(item)
  }
  return { id: 1, type: WEIGHT_3_REASONING, title: `Gewichte untersuchen · ${mode === 'mixed' ? 'AB I–III gemischt' : mode.replace('_', ' ')}`, instruction: 'Rechne in passenden Einheiten, prüfe die Waagen und begründe deine Entdeckungen.', items, solutionItems: items.map(item => item.solution) }
}
