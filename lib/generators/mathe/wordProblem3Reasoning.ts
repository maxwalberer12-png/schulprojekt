import type { GeneratedTask } from '@/types/tools'
import type { MathDemandMode } from '@/lib/curriculum/mathe/mathDemand'
import type { ReasoningItem } from './doubleHalfReasoning'

export const WORD_PROBLEM_3_REASONING = 'sachaufgaben_entdecken_k3'
export interface WordProblem3Data { a: number; b: number; groups: number; per: number; rest: number; target: number }
const field = (answer: number) => ({ answer: String(answer), width: 100, height: 36 })

export function generateWordProblem3Reasoning(count: number, mode: MathDemandMode): GeneratedTask {
  const levels = ['AB_I', 'AB_II', 'AB_III'] as const, counters = { AB_I: 0, AB_II: 0, AB_III: 0 }
  const items: ReasoningItem<WordProblem3Data>[] = []
  for (let i = 0; i < Math.max(1, Math.min(24, Math.floor(count) || 1)); i++) {
    const level = mode === 'mixed' ? levels[i % 3] : mode, slot = counters[level]++
    const a = (10 + Math.floor(Math.random() * 31)) * 10, b = (1 + Math.floor(Math.random() * 9)) * 10
    const groups = 2 + Math.floor(Math.random() * 7), per = (2 + Math.floor(Math.random() * 5)) * 10
    const rest = Math.floor(Math.random() * per), target = (10 + Math.floor(Math.random() * 21)) * 10
    const item: ReasoningItem<WordProblem3Data> = { prefix: `${String.fromCharCode(97 + i)})`, level, variant: '', prompt: '', lines: [], solution: '', space: 176, data: { a, b, groups, per, rest, target } }
    if (level === 'AB_I' && slot % 2 === 0) {
      item.variant = 'selectData'; item.prompt = `Die Bücherei hat ${a} Bücher. Sie erhält ${b} neue Bücher. ${b / 10} Stühle werden geliefert. Wie viele Bücher hat sie jetzt? Markiere die nötigen Angaben. Notiere Rechnung und Antwort.`
      item.lines = [['Bücher:', field(a + b)]]
      item.solution = `${a} + ${b} = ${a + b}. Jetzt gibt es ${a + b} Bücher. Benötigt werden die beiden Buchzahlen; die ${b / 10} Stühle nicht.`
    } else if (level === 'AB_I') {
      item.variant = 'modelGroups'; item.prompt = `In ${groups} Kisten liegen jeweils ${per} Hefte. Wie viele Hefte sind es insgesamt? Zeige die Gruppen mit einer Skizze oder Tabelle. Beurteile die Eignung beider Darstellungen: Wann hilft eine Skizze besser, wann eine Tabelle? Notiere Rechnung und Antwort.`
      item.lines = [['Hefte:', field(groups * per)]]
      item.solution = `${groups} · ${per} = ${groups * per}. Insgesamt ${groups * per} Hefte. Darstellung und Eignungsbewertung: ${groups} Gruppen mit je ${per} Heften. Eine Skizze veranschaulicht die Kisten räumlich direkt; eine Tabelle strukturiert Anzahlen und Zwischensummen besonders übersichtlich. Eine passende Tauschaufgabe mit richtiger Zuordnung gilt.`
    } else if (level === 'AB_II' && slot % 2 === 0) {
      const total = groups * per + rest, buses = groups + (rest > 0 ? 1 : 0)
      item.variant = 'busRemainder'; item.prompt = `${total} Kinder fahren zu einem Fest. In jeden Bus passen ${per} Kinder. Weitere Fahrgäste gibt es in dieser Aufgabe nicht. Ein Kind sagt: ${total} : ${per} = ${groups} Rest ${rest}, also reichen ${groups} Busse. Prüfe die Aussage, verbessere falls nötig und begründe. Tauscht euch zu zweit über die Mehrschrittigkeit und die Bedeutung des Restes aus. Wie viele Plätze bleiben in den benötigten Bussen frei?`
      item.lines = [['Busse:', field(buses)], ['Freie Plätze:', field(buses * per - total)]]
      item.solution = rest > 0 ? `Es sind ${buses} Busse nötig. ${groups} Busse bieten nur ${groups * per} Plätze; ${rest} Kinder hätten keinen Platz. Im zusätzlichen Bus bleiben ${per - rest} Plätze frei. Probe: ${buses} · ${per} − ${total} = ${per - rest}. Der Rest verlangt hier einen weiteren Bus. Partneraustausch: Gemeinsam erklären, warum der Divisionsrest in diesem Sachkontext das Aufrunden auf die nächste ganze Buszahl erzwingt.` : `Die Aussage stimmt: ${groups} Busse reichen genau, weil ${groups} · ${per} = ${total}. Es bleiben 0 Plätze frei. Bei Rest 0 braucht man keinen zusätzlichen Bus.`
    } else if (level === 'AB_II') {
      item.variant = 'missingInformation'; item.prompt = `Die Schule kauft ${groups} Kartons Hefte. Wie viele Hefte sind das insgesamt? Die Schule benötigt insgesamt ${a} Hefte als Vorrat. Reicht der Einkauf? Prüfe, welche Angabe fehlt. Verändere die Situation durch gezieltes Erweitern: Wie lässt sich die Aufgabe durch eine begründete Annahme ergänzen und lösen? Ergänze eine mögliche Angabe ausdrücklich als Annahme. Rechne damit und beantworte die Vorratsfrage. Bleibe bis 1.000 Hefte.`
      item.solution = `Es fehlt die Anzahl Hefte je Karton; ohne sie ist die Gesamtzahl nicht eindeutig. Annahme: je ${per} Hefte. Dann ${groups} · ${per} = ${groups * per} Hefte. ${groups * per >= a ? `Der Kauf liefert mindestens den benötigten Vorrat von ${a} Heften; ${groups * per - a} Hefte sind zusätzlich da.` : `Zum benötigten Vorrat von ${a} Heften fehlen noch ${a - groups * per} Hefte.`} Andere plausible ausdrückliche Annahmen mit richtiger Rechnung bis 1.000 und passendem Vergleich gelten.`
    } else if (slot % 2 === 0) {
      item.variant = 'allPackets'; item.space = 224
      const pairs: string[] = []
      for (let twenties = 0; twenties * 20 <= target; twenties++) if ((target - twenties * 20) % 30 === 0) pairs.push(`${twenties} · 20 + ${(target - twenties * 20) / 30} · 30`)
      item.prompt = `Für ein Fest werden genau ${target} Aufkleber benötigt. Es gibt nur ganze Packungen mit 20 oder 30 Aufklebern, von jeder Sorte genug. Eine Sorte darf fehlen. Wende systematisches Vorwärts- oder Rückwärtsarbeiten als Problemlösestrategie an: Finde alle Einkäufe ohne übrige Aufkleber. Die Reihenfolge zählt nicht. Ordne deine Ergebnisse und begründe, warum keiner fehlt.`
      item.solution = `${pairs.join('; ')} Aufkleber. Es gibt ${pairs.length} Möglichkeiten. Prüfe die Anzahl der 20er-Packungen von 0 bis ${Math.floor(target / 20)}. Der Rest muss durch 30 teilbar sein und bestimmt die Anzahl der 30er-Packungen eindeutig. So fehlt kein Einkauf. Andere vollständige Suchordnungen mit Begründung gelten.`
    } else {
      item.variant = 'ownQuestions'; item.space = 224
      item.prompt = `Am Montag leiht die Bücherei ${a} Bücher aus, am Dienstag ${a + b}. Entnimm die Angaben aus dem Text oder einer Skizze. Formuliere zwei verschiedene Rechenfragen zu diesen Größeninformationen und beantworte sie mit Rechnung und Antwort. Zeige einen Zusammenhang zusätzlich als beschriftete Skizze oder Tabelle und bewerte deren Eignung. Erkläre, ob man daraus berechnen kann, wie viele Bücher am Dienstagabend noch in der Bücherei stehen.`
      item.solution = `Beispiel-Fragen: Insgesamt an beiden Tagen? ${a} + ${a + b} = ${2 * a + b} Bücher. Wie viele am Dienstag mehr? ${a + b} − ${a} = ${b} Bücher. Eine beschriftete Darstellung ordnet die Zahlen den Tagen und dem gesuchten Zusammenhang zu; Skizzen veranschaulichen den Zuwachs, Tabellen strukturieren die Tageswerte. Andere zwei verschiedene beantwortbare Rechenfragen mit korrekten Antworten und passender Darstellung gelten. Der Restbestand ist nicht bestimmbar: Anfangsbestand und mögliche Rückgaben fehlen. Andere schlüssige Begründungen gelten.`
    }
    items.push(item)
  }
  return { id: 1, type: WORD_PROBLEM_3_REASONING, title: `Sachaufgaben untersuchen · ${mode === 'mixed' ? 'AB I–III gemischt' : mode.replace('_', ' ')}`, instruction: 'Wähle Angaben, notiere Rechnungen und Antworten. Nutze Skizzen oder Tabellen und begründe deine Entscheidungen.', items, solutionItems: items.map(item => item.solution) }
}
