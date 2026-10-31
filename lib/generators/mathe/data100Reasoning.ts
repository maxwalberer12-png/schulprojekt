import type { GeneratedTask } from '@/types/tools'
import type { MathDemandMode } from '@/lib/curriculum/mathe/mathDemand'
import type { ReasoningItem } from './doubleHalfReasoning'

export const DATA_100_REASONING = 'daten_entdecken_k2'
export interface Data100Data { counts: number[]; total: number; pairs: string[]; bags: number[] }

export function generateData100Reasoning(count: number, mode: MathDemandMode): GeneratedTask {
  const levels = ['AB_I', 'AB_II', 'AB_III'] as const, counters = { AB_I: 0, AB_II: 0, AB_III: 0 }
  const items: ReasoningItem<Data100Data>[] = []
  for (let i = 0; i < Math.max(1, Math.min(24, Math.floor(count) || 1)); i++) {
    const level = mode === 'mixed' ? levels[i % 3] : mode, slot = counters[level]++
    const counts = [0, 1, 2].map(() => Math.floor(Math.random() * 7) * 2), total = counts.reduce((a, b) => a + b, 0)
    const bags = [4, 2], pairs = ['Stern-Kreis', 'Stern-Dreieck', 'Stern-Quadrat', 'Herz-Kreis', 'Herz-Dreieck', 'Herz-Quadrat']
    const item: ReasoningItem<Data100Data> = { prefix: `${String.fromCharCode(97 + i)})`, level, variant: '', prompt: '', lines: [], solution: '', space: 208, data: { counts, total, bags, pairs } }
    const table = `Erfundene Spielwahl: Fangen ${counts[0]}, Verstecken ${counts[1]}, Ballspiel ${counts[2]} Stimmen. Jedes Kind gab genau eine Stimme ab.`
    if (level === 'AB_I') {
      item.variant = 'drawChart'; item.space = 272
      item.prompt = `${table} Zeichne dazu ein Säulendiagramm. Beschrifte die Spiele und die Achse „Stimmen“. Beginne bei 0; jeder Schritt steht für 2 Stimmen. Wie viele Kinder haben abgestimmt?`
      item.lines = [['Kinder insgesamt:', { answer: String(total), width: 56, height: 40 }]]
      item.solution = `Säulenhöhen: ${counts.join(', ')} Stimmen, also ${counts.map(n => n / 2).join(', ')} Schritte. Gesamt: ${counts.join(' + ')} = ${total}. Gleiche Schrittweite, Nullpunkt und eindeutige Beschriftung nötig. Bei 0 keine Säule; andere passende Größen der Zeichnung gelten.`
    } else if (level === 'AB_II' && slot % 3 === 0) {
      item.variant = 'ownDataQuestions'
      item.prompt = `${table} Formuliere zwei verschiedene Rechenfragen zu diesen Angaben und beantworte sie. Tausche deine Fragen mit einem Partnerkind aus: Habt ihr dieselben oder unterschiedliche Fragen? Prüft gemeinsam, ob die Rechnungen zu den Angaben passen.`
      item.solution = `Beispiele: Wie viele Stimmen insgesamt? ${counts.join(' + ')} = ${total}. Wie viele Stimmen haben Fangen und Verstecken zusammen? ${counts[0]} + ${counts[1]} = ${counts[0] + counts[1]}. Austauschauftrag: Fragen und Antworten mit einem Partnerkind vergleichen und gegenseitig auf Rechenrichtigkeit prüfen. Andere zwei verschiedene sinnvolle Rechenfragen mit passenden Angaben, Rechnungen und Antworten gelten, auch bei gleichen oder leeren Gruppen.`
    } else if (level === 'AB_II' && slot % 3 === 1) {
      item.variant = 'scaleError'
      item.prompt = `${table} Ein Kind zeichnet für Fangen ${counts[0] / 2} Kästchen und schreibt: „Ein Kästchen steht für 1 Stimme.“ Passt das zu den Angaben? Verbessere die Darstellung und begründe. Prüfe auch den Fall mit 0 Stimmen.`
      item.solution = `Bei ${counts[0]} Stimmen und ${counts[0] / 2} Kästchen muss ein Kästchen 2 Stimmen bedeuten. Alternativ ${counts[0]} Kästchen bei 1 Stimme je Kästchen. Bei 0 sind beide Darstellungen leer; dann erkennt man den Maßstab nicht an dieser Säule allein. Maßstab für alle Gruppen einheitlich angeben.`
    } else if (level === 'AB_II') {
      item.variant = 'compareBags'
      item.prompt = 'Beutel A enthält 4 runde und 2 eckige Plättchen. Beutel B enthält 2 runde und 4 eckige. Du ziehst ohne hinzusehen einmal. Wo ist rund wahrscheinlicher? Beschreibe bei A das Ziehen für: rund, irgendein Plättchen, eine Murmel. Nutze und begründe mit den Begriffen sicher, wahrscheinlich, unwahrscheinlich oder unmöglich.'
      item.solution = 'Rund ist in A wahrscheinlicher: beide Beutel enthalten 6 Plättchen, A hat mehr runde. Rund in A: möglich und wahrscheinlich (4 von 6), aber nicht sicher. Rund in B ist unwahrscheinlich (nur 2 von 6). Irgendein Plättchen: sicher. Murmel: unmöglich. Passende Begründungen mit den enthaltenen Formen gelten; keine Bruchrechnung nötig.'
    } else if (slot % 3 === 0) {
      item.variant = 'surveyChart'; item.space = 304
      item.prompt = 'Frage fünf Personen, ob sie lieber Fangen oder Verstecken spielen. Jede Person wählt genau eines. Notiere nur Striche, keine Namen. Stelle das Ergebnis als Tabelle und Säulendiagramm dar. Erfinde und beantworte eine Rechenfrage dazu. Wie prüfst du, dass keine Stimme fehlt oder doppelt gezählt wurde?'
      item.solution = 'Erwartet: zwei beschriftete Strichlisten mit zusammen 5 Stimmen; Tabelle und Diagramm mit denselben Anzahlen, Nullpunkt und einheitlicher Skala. Rechenfrage muss aus den Daten beantwortbar sein. Kontrolle: jede Person genau einmal befragen, jeden Strich genau einer Gruppe zuordnen und Summe 5 prüfen. Jede tatsächliche Verteilung einschließlich 0 und 5 ist gültig; keine feste Musterverteilung verlangen.'
    } else if (slot % 3 === 1) {
      item.variant = 'allCombinations'; item.space = 256
      item.prompt = 'Ein Anhänger bekommt oben entweder einen Stern oder ein Herz. Unten bekommt er entweder einen Kreis, ein Dreieck oder ein Quadrat. Liste oder zeichne alle Möglichkeiten geordnet. Begründe, warum keine fehlt und keine doppelt ist.'
      item.solution = `Alle sechs: ${pairs.join('; ')}. Zu jeder der beiden oberen Formen gehören genau die drei unteren. Geordnetes Probieren, Tabelle oder Zeichnung gilt, wenn alle sechs unterschiedlichen Paare genau einmal vorkommen. Nur die Zahl 6 genügt nicht als Vollständigkeitsbegründung.`
    } else {
      item.variant = 'compareExperiments'; item.space = 288
      item.prompt = 'Nutze die beiden Beutel: A mit 4 runden und 2 eckigen Plättchen; B mit 2 runden und 4 eckigen. Vermute, wo rund öfter gezogen wird. Ziehe aus jedem Beutel zehnmal ohne hinzusehen. Lege jedes Plättchen zurück und mische. Führe zwei Strichlisten und vergleiche mit einem Partnerkind: Habt ihr dieselben Häufigkeiten gezogen? Erklärt gemeinsam, warum bei Zufallsversuchen unterschiedliche Ergebnisse bei verschiedenen Kindern normal sind. Muss deine Vermutung bei zehn Zügen eintreffen? Begründe.'
      item.solution = 'Rund hat in A die größere Chance, weil bei gleicher Gesamtzahl mehr runde Plättchen enthalten sind. Erwartet: getrennte beschriftete Strichlisten mit je 10 Zügen, Zurücklegen und Mischen, Vergleich mit der Vermutung sowie Austausch mit dem Partnerkind über abweichende Häufigkeiten. Das Ergebnis ist nicht sicher: auch B kann in zehn Zügen öfter rund ergeben. Andere tatsächliche Ergebnisse gelten; Häufigkeit in einer kleinen Stichprobe ist keine Garantie. Erklärung mit Material oder mündlich zulässig.'
    }
    items.push(item)
  }
  return { id: 1, type: DATA_100_REASONING, title: `Daten und Zufall untersuchen · ${mode === 'mixed' ? 'AB I–III gemischt' : mode.replace('_', ' ')}`, instruction: 'Zeichne, vergleiche und begründe. Für die Versuche brauchst du undurchsichtige Beutel sowie runde und eckige Plättchen. Du darfst deine Erklärung erzählen.', items, solutionItems: items.map(item => item.solution) }
}
