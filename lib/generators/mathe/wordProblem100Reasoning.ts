import type { GeneratedTask } from '@/types/tools'
import type { MathDemandMode } from '@/lib/curriculum/mathe/mathDemand'
import type { ReasoningItem } from './doubleHalfReasoning'

export const WORD_PROBLEM_100_REASONING = 'sachaufgaben_entdecken_k2'
export interface WordProblem100Data { a: number; b: number; groups: number; price: number; budget: number }

export function generateWordProblem100Reasoning(count: number, mode: MathDemandMode): GeneratedTask {
  const levels = ['AB_I', 'AB_II', 'AB_III'] as const, counters = { AB_I: 0, AB_II: 0, AB_III: 0 }
  const items: ReasoningItem<WordProblem100Data>[] = []
  for (let i = 0; i < Math.max(1, Math.min(24, Math.floor(count) || 1)); i++) {
    const level = mode === 'mixed' ? levels[i % 3] : mode, slot = counters[level]++
    const a = 20 + Math.floor(Math.random() * 21), b = 2 + Math.floor(Math.random() * 9), groups = 3 + Math.floor(Math.random() * 7)
    const price = 2 + Math.floor(Math.random() * 4), budget = 10 + Math.floor(Math.random() * 11)
    const item: ReasoningItem<WordProblem100Data> = { prefix: `${String.fromCharCode(97 + i)})`, level, variant: '', prompt: '', lines: [], solution: '', space: 176, data: { a, b, groups, price, budget } }
    if (level === 'AB_I') {
      const multiply = slot % 2 === 1
      item.variant = multiply ? 'modelGroups' : 'selectInformation'
      item.prompt = multiply ? `Auf ${groups} Tischen stehen jeweils ${b} Becher. Wie viele Becher sind es insgesamt? Zeichne oder lege die Gruppen. Notiere Rechnung und Antwort. Erkläre einem Partnerkind, woran man die Malaufgabe erkennt.` : `Im Regal stehen ${a} Bücher. ${b} Bücher werden ausgeliehen. Im Raum stehen außerdem 4 Stühle. Wie viele Bücher bleiben? Markiere die nötigen Angaben. Schreibe Rechnung und Antwort.`
      item.solution = multiply ? `${groups} · ${b} = ${groups * b}. Insgesamt ${groups * b} Becher. Darstellung: ${groups} gleich große Gruppen mit je ${b} Bechern. Partneraustausch: Erklären, dass gleich große Gruppen das Merkmal der Multiplikation sind. Eine passende Tauschaufgabe gilt mit richtiger Zuordnung.` : `${a} − ${b} = ${a - b}. Es bleiben ${a - b} Bücher. Die Buchzahlen ${a} und ${b} werden gebraucht, die 4 Stühle nicht.`
    } else if (level === 'AB_II' && slot % 3 === 0) {
      item.variant = 'compareStoryWays'; item.space = 208
      item.prompt = `In der Bücherei stehen ${a} Bilderbücher und ${b} Sachbücher. ${b} Bilderbücher werden ausgeliehen. Weg A rechnet (${a} + ${b}) − ${b}. Weg B rechnet (${a} − ${b}) + ${b}. Passen beide Wege? Erkläre die Schritte mit einer Skizze oder Material. Schreibe die Antwort. Tausche dich mit einem Partnerkind aus: Welcher Weg leuchtet euch schneller ein? Begründet wertschätzend, warum beide Rechenwege ihre Berechtigung haben.`
      item.solution = `Beide Wege passen. A zählt erst alle ${a + b} Bücher, dann nimmt man ${b} ausgeliehene weg. B zählt erst die ${a - b} übrigen Bilderbücher und dann die ${b} Sachbücher dazu. Beide ergeben ${a} Bücher. Die gleichen Zahlen stehen hier für verschiedene Buchgruppen; Schritte sachlich zuordnen. Partneraustausch: Wertschätzende Diskussion über Vor- und Nachteile der beiden Wege (Weg A bildet die Gesamtsituation ab, Weg B trennt direkt die Bucharten). Beide Wege sind mathematisch gleichwertig. Andere nachvollziehbare Darstellungen gelten.`
    } else if (level === 'AB_II' && slot % 3 === 1) {
      item.variant = 'divisionStoryError'; item.space = 208
      item.prompt = `${groups * b} Becher werden gleichmäßig auf ${groups} Tische verteilt. Ein Kind rechnet ${groups * b} − ${groups} = ${groups * b - groups} und nennt das die Becherzahl je Tisch. Prüfe und verbessere. Begründe mit einer Verteilung oder Zeichnung und einer Probe. Besprecht zu zweit, woran man Aufteilen und Verteilen unterscheidet.`
      item.solution = `${groups * b} : ${groups} = ${b}. Auf jedem Tisch stehen ${b} Becher. Probe: ${groups} · ${b} = ${groups * b}. Einmaliges Abziehen von ${groups} entfernt nur je einen Becher pro Tisch und bestimmt nicht die Anzahl je Tisch. Passende gleichmäßige Verteilung, wiederholtes Abziehen mit richtiger Deutung oder Zeichnung gilt. Partneraustausch: Gemeinsames Unterscheiden von Verteilen (gegebene Anzahl von Tischen/Gruppen) und Aufteilen (gegebene Becherzahl je Tisch).`
    } else if (level === 'AB_II') {
      item.variant = 'missingPrice'; item.space = 208
      item.prompt = `Für ein Fest werden ${groups} Hefte gekauft. Wie viel kosten sie zusammen? Reichen ${budget} €? Ist das mit diesen Angaben entscheidbar? Begründe. Ergänze eine mögliche Preisangabe und rechne damit. Bleibe insgesamt bis 100 € und nenne deine Annahme ausdrücklich.`
      item.solution = `Ohne Preis ist es nicht eindeutig entscheidbar. Beispielannahme: jedes Heft kostet ${price} €. Dann ${groups} · ${price} = ${groups * price} €. ${groups * price <= budget ? `Das Budget reicht; ${budget - groups * price} € bleiben.` : `Das Budget reicht nicht; ${groups * price - budget} € fehlen.`} Andere ausdrückliche plausible Preisannahmen mit korrektem Gesamtpreis bis 100 € und dazu passendem Budgetvergleich gelten.`
    } else if (slot % 3 === 0) {
      item.variant = 'ownStoryQuestions'; item.space = 272
      item.prompt = `Am Montag werden ${a} Bücher ausgeliehen, am Dienstag ${a + b}. Formuliere zwei verschiedene Rechenfragen, die damit beantwortbar sind. Löse sie mit Rechnung und Antwort. Stelle eine Lösung zusätzlich als Skizze oder Tabelle dar und erkläre die Zuordnung.`
      item.solution = `Beispiele: An beiden Tagen insgesamt? ${a} + ${a + b} = ${2 * a + b} Bücher. Wie viele am Dienstag mehr? ${a + b} − ${a} = ${b} Bücher. Andere zwei verschiedene beantwortbare Rechenfragen gelten. Darstellung muss die verwendeten Tageszahlen und den gesuchten Zusammenhang zeigen; bloße unbeschriftete Zahlen genügen nicht. Passende Zeichnung oder mündliche Zuordnung zulässig.`
    } else if (slot % 3 === 1) {
      item.variant = 'allPurchases'; item.space = 272
      const pairs: string[] = []
      for (let notebooks = 0; notebooks * 2 <= budget; notebooks++) if ((budget - notebooks * 2) % 3 === 0) pairs.push(`${notebooks} ${notebooks === 1 ? 'Heft' : 'Hefte'} und ${(budget - notebooks * 2) / 3} ${(budget - notebooks * 2) / 3 === 1 ? 'Stift' : 'Stifte'}`)
      item.prompt = `Ein Heft kostet 2 €, ein Stift 3 €. Gib genau ${budget} € aus. Du darfst von einer Sorte auch 0 kaufen. Finde alle Möglichkeiten. Ordne sie als Tabelle oder Zeichnung und begründe, warum keine fehlt.`
      item.solution = `Alle Möglichkeiten: ${pairs.join('; ')}. Die Heftzahl von 0 bis ${Math.floor(budget / 2)} durchprobieren. Der Rest muss ohne Rest durch 3 teilbar sein und bestimmt die Stiftzahl eindeutig. Jede vollständige Liste ohne doppelte Paare mit Ausgaben genau ${budget} € gilt. Nur eine Lösung oder nur die Anzahl genügt nicht.`
    } else {
      item.variant = 'estimateStory'; item.space = 256
      item.prompt = 'Für ein Klassenfest kommen 20 Kinder. Eine Saftflasche reicht für 5 Becher. Schätze und berechne, wie viele Flaschen nötig sind. Nenne deine Annahme dazu, wie viel jedes Kind trinkt. Ein Kind sagt: „4 Flaschen reichen immer.“ Prüfe die Aussage mit zwei möglichen Situationen. Ein anderes Kind meint: „Vielleicht trinkt jedes Kind 20 Liter Saft.“ Beurteile die sachliche Plausibilität dieses Vorschlags. Tauscht euch zu zweit über eure Größenannahmen und Rechnungen wertschätzend aus. Bleibe bis 100 Becher.'
      item.solution = 'Bei genau einem Becher je Kind: 20 : 5 = 4 Flaschen. Bei zwei Bechern je Kind: 20 · 2 = 40 Becher, 40 : 5 = 8 Flaschen. Die Aussage „immer“ ist falsch: die Trinkmenge fehlt. Plausibilitätsprüfung: 20 Liter je Kind sind völlig unrealistisch und als Trinkmenge unmöglich (Realitätscheck). Partneraustausch: Gemeinsam die Annahmen vergleichen und begründen, welche Mengen im Schulalltag sinnvoll sind. Andere zwei plausible Situationen mit ausdrücklicher Annahme, richtiger Rechnung und gegebenenfalls Aufrunden auf ganze Flaschen gelten. Schätzung am Sachzusammenhang prüfen; keine einzige feste Trinkmenge verlangen.'
    }
    items.push(item)
  }
  return { id: 1, type: WORD_PROBLEM_100_REASONING, title: `Sachaufgaben bis 100 untersuchen · ${mode === 'mixed' ? 'AB I–III gemischt' : mode.replace('_', ' ')}`, instruction: 'Wähle wichtige Angaben. Nutze bei Bedarf Plättchen, Skizzen oder Tabellen. Notiere Rechnungen und passende Antworten; du darfst deine Begründung erzählen.', items, solutionItems: items.map(item => item.solution) }
}
