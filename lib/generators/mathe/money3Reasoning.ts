import type { GeneratedTask } from '@/types/tools'
import type { MathDemandMode } from '@/lib/curriculum/mathe/mathDemand'
import type { ReasoningItem } from './doubleHalfReasoning'

export const MONEY_3_REASONING = 'geld_entdecken_k3'
export interface Money3Data { price: number; paid: number; euros: number; cents: number; target: number }
const euro = (cents: number) => (cents / 100).toFixed(2).replace('.', ',')
const field = (answer: string | number) => ({ answer: String(answer), width: 100, height: 36 })

export function generateMoney3Reasoning(count: number, mode: MathDemandMode): GeneratedTask {
  const levels = ['AB_I', 'AB_II', 'AB_III'] as const, counters = { AB_I: 0, AB_II: 0, AB_III: 0 }
  const items: ReasoningItem<Money3Data>[] = []
  for (let i = 0; i < Math.max(1, Math.min(24, Math.floor(count) || 1)); i++) {
    const level = mode === 'mixed' ? levels[i % 3] : mode, slot = counters[level]++
    const euros = 1 + Math.floor(Math.random() * 8), cents = Math.floor(Math.random() * 10)
    const price = 100 + Math.floor(Math.random() * 800), paid = 1000, target = (2 + Math.floor(Math.random() * 7)) * 50
    const item: ReasoningItem<Money3Data> = { prefix: `${String.fromCharCode(97 + i)})`, level, variant: '', prompt: '', lines: [], solution: '', space: level === 'AB_I' ? 0 : 176, data: { price, paid, euros, cents, target } }
    if (level === 'AB_I' && slot % 2 === 0) {
      item.variant = 'mixedMoney'; item.prompt = `Schreibe ${euros} Euro und ${cents} Cent in Kommaschreibweise und in Cent.`
      item.lines = [[field(euro(euros * 100 + cents)), '€'], [field(euros * 100 + cents), 'ct']]
      item.solution = `${euro(euros * 100 + cents)} € = ${euros * 100 + cents} ct. Die beiden Stellen nach dem Komma geben die Cent an.`
    } else if (level === 'AB_I') {
      item.variant = 'change'; item.prompt = `Ein Buch kostet ${euro(price)} €. Du bezahlst mit ${euro(paid)} €. Berechne das Rückgeld.`
      item.lines = [[field(euro(paid - price)), '€']]
      item.solution = `${euro(paid)} € − ${euro(price)} € = ${euro(paid - price)} €. In Cent: ${paid} − ${price} = ${paid - price}.`
    } else if (level === 'AB_II' && slot % 2 === 0) {
      item.variant = 'decimalMoneyError'; item.prompt = `Ein Kind schreibt ${euros} Euro und ${cents} Cent als ${euros},${cents} €. Prüfe, verbessere falls nötig und erkläre. Beachte auch den Fall 0 Cent.`
      item.lines = [['Mit zwei Nachkommastellen:', field(euro(euros * 100 + cents)), '€']]
      item.solution = cents === 0 ? `${euros},0 € ist wertgleich mit ${euro(euros * 100)} €. Mit zwei Nachkommastellen schreibt man ${euro(euros * 100)} €. Es liegt kein Wertfehler vor: 0 Zehntel-Euro und 0 Cent sind gleich.` : `Richtig ist ${euro(euros * 100 + cents)} €. ${euros},${cents} € bedeutet ${euros} Euro und ${cents * 10} Cent, denn die erste Nachkommastelle sind Zehntel-Euro. Für ${cents} Cent braucht man eine 0 vor der Centziffer. Bei 0 Cent sind ${euros},0 € und ${euro(euros * 100)} € wertgleich. Andere schlüssige Erklärungen gelten.`
    } else if (level === 'AB_II') {
      item.variant = 'compareChange'; item.prompt = `Ein Buch kostet ${euro(price)} €. Ein Kind rechnet das Rückgeld bei Zahlung mit ${euro(paid)} € durch Subtraktion aus. Ein anderes ergänzt vom Preis bis zum bezahlten Betrag. Zeige beide Wege und prüfe das Ergebnis mit einer Addition. Warum müssen beide Wege dasselbe Rückgeld ergeben?`
      item.lines = [['Rückgeld:', field(euro(paid - price)), '€']]
      const nextEuro = Math.ceil(price / 100) * 100
      item.solution = `Subtraktion: ${euro(paid)} € − ${euro(price)} € = ${euro(paid - price)} €. Ergänzen: ${euro(price)} € + ${euro(nextEuro - price)} € = ${euro(nextEuro)} €, dann + ${euro(paid - nextEuro)} € = ${euro(paid)} €. Zusammen ${euro(paid - price)} €. Probe: ${euro(price)} € + ${euro(paid - price)} € = ${euro(paid)} €. Beide Wege bestimmen denselben fehlenden Betrag zwischen Preis und Zahlung. Andere richtige Ergänzungsschritte gelten.`
    } else if (slot % 2 === 0) {
      item.variant = 'allCoins'; item.space = 224
      item.prompt = `Lege genau ${euro(target)} € nur mit 50-Cent- und 1-Euro-Münzen. Von beiden Sorten gibt es genug; eine Sorte darf fehlen. Finde alle Möglichkeiten. Die Reihenfolge zählt nicht. Ordne deine Ergebnisse und begründe, warum keine Möglichkeit fehlt.`
      const pairs = Array.from({ length: Math.floor(target / 100) + 1 }, (_, ones) => `${(target - ones * 100) / 50} · 50 ct + ${ones} · 1 €`)
      item.solution = `${pairs.join('; ')}. Die Anzahl der 1-Euro-Münzen reicht von 0 bis ${Math.floor(target / 100)}. Der Rest bestimmt eindeutig die Anzahl der 50-Cent-Münzen. Mehr Euro-Münzen wären zu viel. Alle ${pairs.length} Möglichkeiten sind erfasst. Andere vollständige Suchordnungen mit Begründung gelten.`
    } else {
      item.variant = 'changeRule'; item.space = 224
      item.prompt = `Behauptung: Erhöht man den Preis und den bezahlten Betrag jeweils um ${euro(target)} €, bleibt das Rückgeld gleich. Prüfe mit zwei eigenen Preis-Zahlungs-Paaren und begründe allgemein. Was passiert, wenn nur der Preis steigt? Wähle Zahlungen, die jeweils ausreichen.`
      item.solution = `Zum Beispiel Preis ${euro(price)} €, Zahlung ${euro(paid)} €: ${euro(paid - price)} € Rückgeld; neue Werte ${euro(price + target)} € und ${euro(paid + target)} € ergeben dasselbe Rückgeld. Zweites Beispiel: Preis ${euro(price + 100)} €, Zahlung ${euro(paid + 200)} €: ${euro(paid - price + 100)} € Rückgeld; mit ${euro(price + 100 + target)} € und ${euro(paid + 200 + target)} € ebenso. Das Rückgeld ist Zahlung minus Preis; gleiche Erhöhungen heben sich in der Differenz auf. Steigt nur der Preis, sinkt das Rückgeld um ${euro(target)} €, sofern die Zahlung noch ausreicht. Sonst fehlt Geld. Andere zwei richtige Beispiele und allgemeine Begründungen gelten; Beispiele allein reichen nicht.`
    }
    items.push(item)
  }
  return { id: 1, type: MONEY_3_REASONING, title: `Geld untersuchen · ${mode === 'mixed' ? 'AB I–III gemischt' : mode.replace('_', ' ')}`, instruction: 'Rechne mit Euro und Cent, prüfe Schreibweisen und begründe deine Ergebnisse.', items, solutionItems: items.map(item => item.solution) }
}
