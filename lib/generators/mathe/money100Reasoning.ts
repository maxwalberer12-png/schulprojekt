import type { GeneratedTask } from '@/types/tools'
import type { MathDemandMode } from '@/lib/curriculum/mathe/mathDemand'
import type { ReasoningItem } from './doubleHalfReasoning'

export const MONEY_100_REASONING = 'geld_entdecken_k2'
export interface Money100Data { cents: number; paid: number; change: number; budget?: number; combinations?: number[][] }
export const formatMoney100 = (cents: number) => `${Math.floor(cents / 100)},${String(cents % 100).padStart(2, '0')}`
const blank = (answer: string) => ({ answer, width: 144, height: 40 })

export function generateMoney100Reasoning(count: number, mode: MathDemandMode): GeneratedTask {
  const levels = ['AB_I', 'AB_II', 'AB_III'] as const, counters = { AB_I: 0, AB_II: 0, AB_III: 0 }
  const items: ReasoningItem<Money100Data>[] = []
  for (let i = 0; i < Math.max(1, Math.min(24, Math.floor(count) || 1)); i++) {
    const level = mode === 'mixed' ? levels[i % 3] : mode, slot = counters[level]++
    const cents = 100 + Math.floor(Math.random() * 890) * 10, paid = cents <= 2000 ? 2000 : cents <= 5000 ? 5000 : 10000
    const item: ReasoningItem<Money100Data> = { prefix: `${String.fromCharCode(97 + i)})`, level, variant: '', prompt: '', lines: [], solution: '', space: level === 'AB_I' ? 0 : 144, data: { cents, paid, change: paid - cents } }
    if (level === 'AB_I' && slot % 2 === 0) {
      const amount = slot % 4 === 0 ? 100 * (1 + Math.floor(Math.random() * 99)) + (1 + Math.floor(Math.random() * 9)) : cents
      item.data.cents = amount; item.data.paid = 10000; item.data.change = 10000 - amount
      item.variant = 'notation'
      item.prompt = `Schreibe ${Math.floor(amount / 100)} € und ${amount % 100} ct als Eurobetrag mit Komma.`
      item.lines = [['Eurobetrag:', blank(formatMoney100(amount)), '€']]
      item.solution = `${Math.floor(amount / 100)} € ${amount % 100} ct = ${formatMoney100(amount)} €. Nach dem Komma stehen zwei Centstellen; fehlende Zehnercent werden mit 0 geschrieben.`
    } else if (level === 'AB_I') {
      const a1 = 100 * (1 + Math.floor(Math.random() * 20)) + 10 * Math.floor(Math.random() * 10)
      const a2 = a1 + (1 + Math.floor(Math.random() * 15)) * 10
      const a3 = a2 + (1 + Math.floor(Math.random() * 15)) * 10
      const sorted = [a1, a2, a3]
      const shuffled = [a2, a1, a3].sort(() => Math.random() - 0.5)
      item.variant = 'orderAmounts'
      item.data.cents = a3; item.data.paid = 10000; item.data.change = 10000 - a3
      item.prompt = `Ordne die Geldbeträge der Größe nach vom kleinsten zum größten: ${shuffled.map(formatMoney100).map(s => s + ' €').join(', ')}. Verwende das Zeichen < und begründe anhand von Euro und Cent.`
      item.lines = [['Geordnet:', blank(formatMoney100(sorted[0])), '<', blank(formatMoney100(sorted[1])), '<', blank(formatMoney100(sorted[2])), '€']]
      item.solution = `${formatMoney100(sorted[0])} € < ${formatMoney100(sorted[1])} € < ${formatMoney100(sorted[2])} €. Zuerst vergleicht man die vollen Eurobeträge; bei gleichen Eurobeträgen entscheiden die Centstellen. Andere nachvollziehbare Begründungen gelten.`
    } else if (level === 'AB_II' && slot % 3 === 0) {
      item.variant = 'change'
      item.prompt = `Ein Einkauf kostet ${formatMoney100(cents)} €. Bezahlt wird mit ${formatMoney100(paid)} €. Berechne das Rückgeld und zeige zur Kontrolle, wie du vom Preis bis zum bezahlten Betrag ergänzt.`
      item.lines = [['Rückgeld:', blank(formatMoney100(paid - cents)), '€']]
      item.solution = `${formatMoney100(paid)} € − ${formatMoney100(cents)} € = ${formatMoney100(paid - cents)} €. Probe: ${formatMoney100(cents)} € + ${formatMoney100(paid - cents)} € = ${formatMoney100(paid)} €. Andere korrekte Ergänzungswege und Erklärungen mit Material gelten.`
    } else if (level === 'AB_II' && slot % 3 === 1) {
      const euros = 1 + Math.floor(Math.random() * 90), small = 1 + Math.floor(Math.random() * 9), amount = 100 * euros + small
      item.variant = 'centError'; item.data.cents = amount; item.data.paid = 10000; item.data.change = 10000 - amount
      item.prompt = `Behauptung: ${euros} € und ${small} ct sind ${formatMoney100(100 * euros + 10 * small)} €. Prüfe, verbessere und erkläre den Stellenfehler.`
      item.lines = [['Richtig:', blank(formatMoney100(amount)), '€']]
      item.solution = `Richtig: ${formatMoney100(amount)} €. ${small} ct stehen an der Einercentstelle; ${10 * small} ct wären zehnmal so viel. Die 0 an der Zehnercentstelle darf nicht fehlen. Andere passende Erklärungen oder Materialdarstellungen gelten.`
    } else if (level === 'AB_II') {
      item.variant = 'compareUnits'
      item.prompt = `Angebot A kostet ${formatMoney100(cents)} €, Angebot B kostet ${cents} ct. Welches ist günstiger, oder sind beide gleich teuer? Begründe mit derselben Einheit.`
      item.lines = []
      item.solution = `Beide sind gleich teuer: ${formatMoney100(cents)} € = ${cents} ct, denn 1 € = 100 ct. Die größere geschriebene Zahl in Cent bedeutet nicht automatisch einen höheren Preis. Andere richtige Umrechnungen oder Erklärungen gelten.`
    } else if (slot % 2 === 0) {
      const budget = [400, 600, 800][Math.floor(Math.random() * 3)], combinations: number[][] = []
      for (let pens = 0; pens * 120 <= budget; pens++) for (let books = 0; pens * 120 + books * 80 <= budget; books++) if (pens * 120 + books * 80 === budget) combinations.push([pens, books])
      item.variant = 'allBaskets'; item.data.budget = budget; item.data.combinations = combinations; item.space = 224
      item.prompt = `Ein Stift kostet 1,20 €, ein Heft 0,80 €. Gib genau ${formatMoney100(budget)} € aus. Welche Stückzahlen kannst du kaufen? Finde alle Möglichkeiten und ordne sie in einer Tabelle mit den Spalten „Stifte“ und „Hefte“. Von einer Sorte darfst du auch 0 kaufen. Begründe, warum keine Möglichkeit fehlt.`
      item.solution = `Alle Möglichkeiten (Stifte | Hefte): ${combinations.map(pair => pair.join(' | ')).join('; ')}. In Cent prüfen: 120 · Stifte + 80 · Hefte = ${budget}. Für jede mögliche Stiftanzahl von 0 bis ${Math.floor(budget / 120)} muss der Restbetrag durch 80 teilbar sein. Andere vollständige Ordnungen und passende Begründungen gelten.`
    } else {
      item.variant = 'changeClaim'; item.space = 208
      item.prompt = 'Behauptung: Wenn Preis und bezahlter Betrag beide um 0,10 € steigen, bleibt das Rückgeld gleich. Prüfe mit zwei verschiedenen eigenen Beispielen. Alle Beträge sollen bis 100 € bleiben, und der bezahlte Betrag muss mindestens so groß wie der Preis sein. Begründe, ob die Regel immer gilt.'
      item.solution = 'Die Regel gilt. Beispiele: Preis 2,40 €, bezahlt 5,00 €, Rückgeld 2,60 €; danach 2,50 €, bezahlt 5,10 €, Rückgeld 2,60 €. Preis 3,20 €, bezahlt 10,00 €, Rückgeld 6,80 €; danach 3,30 €, bezahlt 10,10 €, Rückgeld 6,80 €. Beide Beträge verschieben sich gleich weit, ihr Abstand bleibt gleich. Andere zwei zulässige Beispiele gelten. Beispiele allein ersetzen die allgemeine Begründung nicht; Material oder Zeichnung mit Erklärung ist zulässig.'
    }
    items.push(item)
  }
  return { id: 1, type: MONEY_100_REASONING, title: `Geld bis 100 Euro untersuchen · ${mode === 'mixed' ? 'AB I–III gemischt' : mode.replace('_', ' ')}`, instruction: 'Achte auf Euro und Cent. Rechne bei Bedarf alles in Cent um. Erkläre mit Material, einer Zeichnung oder mündlich.', items, solutionItems: items.map(item => item.solution) }
}
