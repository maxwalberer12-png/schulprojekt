import type { GeneratedTask } from '@/types/tools'
import type { MathDemandMode } from './zerlegungAnforderungsbereiche'
import type { ReasoningItem, ReasoningSegment } from './doubleHalfReasoning'

export const DATA_REASONING = 'daten_entdecken'
export interface DataReasoningData { counts: number[]; total: number; change: number }
const blank = (answer: number): ReasoningSegment => ({ answer: String(answer) })

/** Explicit data tasks: read, relate, construct and justify. No personal survey data. */
export function generateDataReasoning(count: number, mode: MathDemandMode): GeneratedTask {
  const levels = ['AB_I', 'AB_II', 'AB_III'] as const
  const counters = { AB_I: 0, AB_II: 0, AB_III: 0 }
  const items: ReasoningItem<DataReasoningData>[] = []
  for (let i = 0; i < Math.max(1, Math.min(24, Math.floor(count) || 1)); i++) {
    const level = mode === 'mixed' ? levels[i % 3] : mode
    const slot = counters[level]++
    const counts = [1, 2, 3].map(() => 1 + Math.floor(Math.random() * 5))
    const total = counts.reduce((a, b) => a + b, 0), change = 1 + Math.floor(Math.random() * Math.min(2, counts[0]))
    const item: ReasoningItem<DataReasoningData> = {
      prefix: `${String.fromCharCode(97 + i)})`, level, variant: 'read', prompt: '',
      lines: [], solution: '', space: level === 'AB_I' ? 0 : 112, data: { counts, total, change },
    }
    const table: ReasoningSegment[][] = [['In einer Spielzeugkiste liegen:'], [`Autos: ${counts[0]} | Bälle: ${counts[1]} | Puppen: ${counts[2]}`]]
    if (level === 'AB_I') {
      item.prompt = 'Lies die Angaben. Wie viele Bälle sind in der Kiste? Wie viele Spielsachen sind es insgesamt?'
      item.lines = [...table, ['Bälle:', blank(counts[1])], ['Insgesamt:', blank(total)]]
      item.solution = `${counts[1]} Bälle. Insgesamt ${counts.join(' + ')} = ${total} Spielsachen.`
    } else if (level === 'AB_II' && slot % 3 === 0) {
      item.variant = 'transfer'
      item.prompt = `${change} ${change === 1 ? 'Auto wird' : 'Autos werden'} herausgenommen. Dafür kommen ${change} ${change === 1 ? 'Ball' : 'Bälle'} dazu. Ergänze die neuen Anzahlen. Was passiert mit der Gesamtzahl? Begründe.`
      item.lines = [...table, ['Autos danach:', blank(counts[0] - change)], ['Bälle danach:', blank(counts[1] + change)], ['Spielsachen insgesamt danach:', blank(total)]]
      item.solution = `Autos: ${counts[0] - change}; Bälle: ${counts[1] + change}; Puppen bleiben ${counts[2]}. Insgesamt weiterhin ${total}. Genauso viele Spielsachen kommen hinzu, wie herausgenommen werden. Zeichnung oder mündliche Erklärung gilt.`
    } else if (level === 'AB_II' && slot % 3 === 1) {
      item.variant = 'error'
      item.prompt = `Jemand zählt nur Autos und Bälle und sagt: Insgesamt sind es ${counts[0] + counts[1]} Spielsachen. Was wurde vergessen? Verbessere und erkläre.`
      item.lines = [...table, ['Richtige Gesamtzahl:', blank(total)]]
      item.solution = `Die ${counts[2]} Puppen fehlen. Richtig: ${counts.join(' + ')} = ${total}. Für die Gesamtzahl müssen alle drei Gruppen genau einmal gezählt werden.`
    } else if (level === 'AB_II') {
      item.variant = 'certainty'
      item.prompt = `In einem undurchsichtigen Beutel sind ${counts[0]} runde und ${counts[1]} eckige Plättchen. Sonst ist nichts darin. Du ziehst ohne hinzusehen ein Plättchen. Ordne zu: sicher, möglich oder unmöglich. Begründe jede Antwort.`
      item.lines = [['Ein rundes Plättchen:', { answer: 'möglich', width: 220, height: 40 }], ['Ein Plättchen aus dem Beutel:', { answer: 'sicher', width: 220, height: 40 }], ['Eine Murmel:', { answer: 'unmöglich', width: 220, height: 40 }]]
      item.solution = 'Rundes Plättchen: möglich, weil runde Plättchen im Beutel sind; nicht sicher, weil auch eckige darin sind. Ein Plättchen: sicher, weil der Beutel nicht leer ist und nur Plättchen enthält. Murmel: unmöglich, weil keine Murmel enthalten ist. Andere passende Formulierungen oder mündliche Begründungen gelten.'
    } else if (slot % 3 === 0) {
      item.variant = 'construct'; item.space = 144
      item.prompt = 'Verteile 10 Spielsachen auf Autos, Bälle und Puppen. In jeder Gruppe soll mindestens eines sein. Finde zwei verschiedene Verteilungen. Kannst du allein an der Gesamtzahl erkennen, wie viele Bälle es sind? Begründe.'
      item.lines = [1, 2].map(n => [`Verteilung ${n}: Autos`, blank(n), 'Bälle', blank(3), 'Puppen', blank(7 - n)])
      item.solution = 'Beispiele: 1 Auto, 3 Bälle, 6 Puppen; 2 Autos, 3 Bälle, 5 Puppen. Andere richtige Verteilungen gelten: drei positive ganze Anzahlen, jeweils Summe 10, zwei verschiedene Verteilungen. Nein: Aus der Gesamtzahl allein folgt die Zahl der Bälle nicht, zum Beispiel sind auch 1 Auto, 4 Bälle, 5 Puppen möglich. Zeichnungen und mündliche Begründungen sind zulässig.'
    } else if (slot % 3 === 1) {
      item.variant = 'survey'; item.space = 192
      item.prompt = 'Erfinde eine Frage zu Lieblingsspielen mit drei Antwortmöglichkeiten. Jedes Kind darf genau eine Antwort wählen. Zeichne eine leere Strichliste für die drei Antworten. Wie verhinderst du, dass eine Antwort vergessen oder doppelt gezählt wird? Erkläre.'
      item.lines = []
      item.solution = 'Mögliche Frage: Was spielst du am liebsten: Fangen, Verstecken oder Ball? Erwartet: verständliche Frage mit drei unterscheidbaren Antwortmöglichkeiten und Platz für je eine Strichliste. Jedes Kind antwortet genau einmal; pro Antwort wird genau ein Strich in der passenden Gruppe eingetragen. Antworten der Reihe nach aufnehmen und zum Schluss die Zahl der Striche mit der Zahl der befragten Kinder vergleichen. Andere geeignete Fragen und nachvollziehbare Kontrollideen gelten. Zeichnung oder mündliche Erklärung ist zulässig.'
    } else {
      item.variant = 'experiment'; item.space = 208
      item.prompt = 'Du brauchst einen undurchsichtigen Beutel und runde und eckige Plättchen. Fülle drei runde und ein eckiges Plättchen hinein. Was kann beim Ziehen passieren? Zeichne eine Strichliste für beide Formen. Ziehe zehnmal ohne hinzusehen, lege das Plättchen jedes Mal zurück und mische. Vergleiche Ergebnis und Vermutung: Muss das häufigere Plättchen bei jedem Versuch öfter gezogen werden? Begründe.'
      item.lines = []
      item.solution = 'Erwartet: Vermutung, zwei beschriftete Strichlisten und insgesamt zehn Einträge. Beide Formen sind möglich; die runde Form hat bei jedem Zug mehr Möglichkeiten, aber ein bestimmtes Ergebnis ist nicht sicher. Auch zehn runde, zehn eckige oder jede andere Folge ist möglich, weil jedes Mal zurückgelegt wird. Nein: In zehn zufälligen Zügen muss die runde Form nicht öfter erscheinen. Ergebnisse nicht als falsch bewerten, nur weil sie von einer Vermutung abweichen. Erklärung, Zeichnung oder mündliche Begründung gilt. Keine feste Häufigkeit als Musterlösung verlangen.'
    }
    items.push(item)
  }
  return { id: 1, type: DATA_REASONING, title: `Daten untersuchen · ${mode === 'mixed' ? 'AB I–III gemischt' : mode.replace('_', ' ')}`, instruction: 'Lies, vergleiche und begründe. Du darfst zeichnen, Plättchen nutzen oder deine Erklärung erzählen.', items, solutionItems: items.map(item => item.solution) }
}
