import type { GeneratedTask } from '@/types/tools'
import type { MathDemandMode } from './zerlegungAnforderungsbereiche'
import type { ReasoningItem } from './doubleHalfReasoning'

export const WORD_PROBLEM_REASONING = 'sachaufgaben_entdecken'
export interface WordProblemData { a: number; b: number; total: number }
const blank = (answer: string | number, width = 48) => ({ answer: String(answer), width, height: 40 })

export function generateWordProblemReasoning(count: number, mode: MathDemandMode): GeneratedTask {
  const levels = ['AB_I', 'AB_II', 'AB_III'] as const, counters = { AB_I: 0, AB_II: 0, AB_III: 0 }
  const items: ReasoningItem<WordProblemData>[] = []
  for (let i = 0; i < Math.max(1, Math.min(24, Math.floor(count) || 1)); i++) {
    const level = mode === 'mixed' ? levels[i % 3] : mode, slot = counters[level]++
    const a = 3 + Math.floor(Math.random() * 7), b = 2 + Math.floor(Math.random() * (a - 2)), total = a + b
    const item: ReasoningItem<WordProblemData> = { prefix: `${String.fromCharCode(97 + i)})`, level, variant: '', prompt: '', lines: [], solution: '', space: level === 'AB_I' ? 0 : 128, data: { a, b, total } }
    if (level === 'AB_I') {
      const addition = slot % 2 === 0
      item.variant = addition ? 'join' : 'remove'
      item.prompt = addition ? `In einer Kiste liegen ${a} Bälle. Es kommen ${b} Bälle dazu. Wie viele Bälle sind es dann?` : `In einer Kiste liegen ${total} Bälle. ${a} Bälle werden herausgenommen. Wie viele Bälle bleiben übrig?`
      item.lines = [['Ergebnis:', blank(addition ? total : b), !addition && b === 1 ? 'Ball.' : 'Bälle.']]
      item.solution = addition ? `${a} + ${b} = ${total}. Es sind dann ${total} Bälle.` : `${total} − ${a} = ${b}. Es bleiben ${b} ${b === 1 ? 'Ball' : 'Bälle'} übrig.`
    } else if (level === 'AB_II' && slot % 2 === 0) {
      item.variant = 'compareStories'
      item.prompt = `Geschichte 1: ${a} Bälle liegen in einer Kiste, ${b} kommen dazu. Geschichte 2: ${a} Bälle liegen in einer Kiste, ${b} werden herausgenommen. Notiere für jede Geschichte eine passende Rechnung. Tausche dich mit einem Partnerkind aus: Warum braucht ihr trotz gleicher Zahlen verschiedene Rechenzeichen?`
      item.lines = [['Geschichte 1:', blank(`${a} + ${b} = ${total}`, 320)], ['Geschichte 2:', blank(`${a} − ${b} = ${a - b}`, 320)]]
      item.solution = `Geschichte 1: ${a} + ${b} = ${total}. Geschichte 2: ${a} − ${b} = ${a - b}. Dazulegen vergrößert die Anzahl (+), Herausnehmen verkleinert sie (−). Partneraustausch: Gemeinsam erklären, dass die Handlung (Dazutun vs. Wegnehmen) das Rechenzeichen bestimmt, nicht die Zahlen allein. Passende Zeichnungen oder mündliche Erklärungen gelten.`
    } else if (level === 'AB_II') {
      item.variant = 'storyError'
      item.prompt = `In einer Kiste liegen ${total} Bälle. ${a} Bälle werden herausgenommen. Jemand rechnet ${total} + ${a}. Erkläre den Fehler und notiere eine passende Rechnung. Prüfe deine Antwort mit Plättchen oder einer Zeichnung.`
      item.lines = [['Richtige Rechnung:', blank(`${total} − ${a} = ${b}`, 320)]]
      item.solution = `Richtig: ${total} − ${a} = ${b}. Die Anzahl wird kleiner, weil Bälle herausgenommen werden. Die falsche Plusaufgabe legt weitere Bälle dazu und passt deshalb nicht. Probe durch Wegnehmen oder ${b} + ${a} = ${total}. Andere passende Darstellungen gelten.`
    } else if (slot % 2 === 0) {
      item.variant = 'ownQuestions'; item.space = 208
      item.prompt = `In einer Kiste liegen ${a} rote und ${b} blaue Bälle. Erfinde zwei verschiedene Fragen, die du mit diesen Angaben beantworten kannst. Schreibe oder zeichne die Antworten und passende Rechnungen. Erkläre, welche Angaben du für jede Frage brauchst.`
      item.lines = []
      item.solution = `Mögliche Fragen: Wie viele Bälle sind es insgesamt? ${a} + ${b} = ${total}. Wie viele rote Bälle sind es mehr als blaue? ${a} − ${b} = ${a - b}. Beide Anzahlen werden benötigt. Andere zwei verschiedene, mit den Angaben beantwortbare Fragen mit passenden Antworten, Rechnungen oder Zeichnungen gelten. Nicht auf diese Beispiele festlegen; Erklärung darf mündlich erfolgen.`
    } else {
      item.variant = 'missingInformation'; item.space = 160
      item.prompt = `In einer Kiste liegen ${a} rote und ${b} blaue Bälle. Frage: Wie viel kosten alle Bälle zusammen? Kannst du das sicher berechnen? Erkläre. Ergänze selbst eine fehlende Angabe so, dass du rechnen kannst. Bleibe mit dem Ergebnis bis 20.`
      item.lines = []
      item.solution = `Die Anzahlen verraten keine Preise. Daher ist der Gesamtpreis nicht eindeutig berechenbar. Ein möglicher Zusatz: Jeder Ball kostet 1 €. Dann ${a} + ${b} = ${total}, also ${total} €. Andere vollständige, plausible Preisangaben mit passender Rechnung und Ergebnis bis 20 gelten. Fehlende Preise nicht stillschweigend erfinden; den eigenen Zusatz ausdrücklich nennen. Zeichnung oder mündliche Erklärung ist zulässig.`
    }
    items.push(item)
  }
  return { id: 1, type: WORD_PROBLEM_REASONING, title: `Sachaufgaben untersuchen · ${mode === 'mixed' ? 'AB I–III gemischt' : mode.replace('_', ' ')}`, instruction: 'Lies oder lass dir vorlesen. Nutze Plättchen oder Zeichnungen. Du darfst deine Erklärung erzählen.', items, solutionItems: items.map(item => item.solution) }
}
