import type { GeneratedTask } from '@/types/tools'
import type { MathDemandMode } from '@/lib/curriculum/mathe/mathDemand'
import type { ReasoningItem } from './doubleHalfReasoning'

export const DATA_4_REASONING = 'daten_entdecken_k4'
export interface Data4Data { kind: 'table' | 'circle' | 'scales' | 'search'; values?: Array<number | null>; mean?: number; sectors?: string[]; total?: number; steps?: number[]; heights?: number[]; pairs?: number[][]; patterns?: string[][]; countA?: number }
const rand = (min: number, max: number) => min + Math.floor(Math.random() * (max - min + 1))
const blank = (answer: number | string) => ({ answer: String(answer), width: 100, height: 36 })

export function generateData4Reasoning(count: number, mode: MathDemandMode): GeneratedTask {
  const items: ReasoningItem<Data4Data>[] = [], levels = ['AB_I', 'AB_II', 'AB_III'] as const
  const counters = { AB_I: 0, AB_II: 0, AB_III: 0 }
  for (let i = 0; i < Math.max(1, Math.min(24, Math.floor(count) || 1)); i++) {
    const level = mode === 'mixed' ? levels[i % 3] : mode, slot = counters[level]++, mean = rand(2, 8)
    const delta = rand(0, mean), other = rand(0, mean), values = [mean - delta, mean + delta, mean - other, mean + other]
    const shift = rand(0, 3), sectors = Array.from({ length: 4 }, (_, j) => ['A', 'A', 'B', 'C'][(j + shift) % 4])
    const item: ReasoningItem<Data4Data> = { prefix: `${String.fromCharCode(97 + i)})`, level, variant: '', prompt: '', lines: [], solution: '', space: 160, data: { kind: 'table', values, mean } }
    if (level === 'AB_I' && slot % 2 === 0) {
      item.variant = 'mean'; item.space = 80
      item.prompt = 'Die Tabelle zeigt die Zahl der ausgeliehenen Bücher an vier Tagen. Berechne die Gesamtzahl und den Durchschnitt pro Tag. Zeige deinen Rechenweg und erkläre, was gleichmäßiges Verteilen hier bedeutet.'
      item.lines = [['Gesamt:', blank(mean * 4)], ['Durchschnitt:', blank(mean)]]
      item.solution = `${values.join(' + ')} = ${mean * 4} Bücher. ${mean * 4} : 4 = ${mean} Bücher pro Tag. Beim gleichmäßigen Verteilen der Gesamtzahl auf alle vier Tage erhält jeder Tag ${mean}; die Gesamtzahl bleibt erhalten.`
    } else if (level === 'AB_I') {
      const total = rand(4, 8) * 4
      item.variant = 'circleRead'; item.space = 100; item.data = { kind: 'circle', sectors, total }
      item.prompt = `Das Kreisdiagramm zeigt die Wahl von ${total} Kindern. Alle vier Sektoren sind gleich groß. Wie viele Kinder wählten A, B und C? Gib die Anteile als Brüche an und prüfe die Summe.`
      item.lines = [['A:', blank(total / 2), 'B:', blank(total / 4), 'C:', blank(total / 4)]]
      item.solution = `A: 2/4 = 1/2, also ${total / 2} Kinder. B und C: jeweils 1/4, also je ${total / 4} Kinder. ${total / 2} + ${total / 4} + ${total / 4} = ${total}. Die vier gleich großen Sektoren bilden das Ganze.`
    } else if (level === 'AB_II' && slot % 3 === 0) {
      const counts = [0, mean, mean, mean * 2]
      item.variant = 'meanZeroError'; item.data = { kind: 'table', values: counts, mean }
      item.prompt = 'Ein Kind addiert die Bücherzahlen und teilt durch 3, weil an einem Tag 0 Bücher ausgeliehen wurden. Prüfe und verbessere den Durchschnitt. Erkläre, warum der Tag mit 0 mitzählt.'
      item.lines = [['Richtiger Durchschnitt:', blank(mean)]]
      item.solution = `Die Summe ist ${mean * 4}. Es sind vier beobachtete Tage, also ${mean * 4} : 4 = ${mean} Bücher pro Tag. 0 Bücher ist ein gültiger Tageswert; dieser Tag darf nicht verschwinden. Durch 3 zu teilen würde nur den Durchschnitt der drei Tage mit Ausleihen bestimmen. Andere schlüssige Verteilungsbegründungen gelten.`
    } else if (level === 'AB_II' && slot % 3 === 1) {
      item.variant = 'chanceError'; item.data = { kind: 'circle', sectors }
      item.prompt = 'Dies ist ein faires Glücksrad: Alle vier gleich großen Felder sind gleich wahrscheinlich. Ein Kind behauptet: „Es gibt drei Buchstaben, deshalb sind A, B und C gleich wahrscheinlich.“ Prüfe die Aussage. Vergleiche die Chancen und erkläre, warum viele Drehungen trotzdem keine feste Anzahl A garantieren.'
      item.solution = 'A steht auf zwei von vier Feldern, B und C jeweils auf einem. A hat Chance 2/4 = 1/2; B und C jeweils 1/4. A ist doppelt so wahrscheinlich wie B oder C. Gleich wahrscheinlich sind die Felder, nicht die drei Buchstaben. Einzelne Drehungen sind zufällig; auch bei vielen Drehungen ist kein exaktes Ergebnis garantiert.'
    } else if (level === 'AB_II') {
      const height = rand(2, 5), steps = [2, 5]
      item.variant = 'scaleCompare'; item.data = { kind: 'scales', heights: [height, height], steps }; item.space = 120
      item.prompt = 'Zwei Diagramme zeigen gelesene Bücher in zwei Klassen. Die Balken sind auf dem Papier gleich hoch. Bedeutet das gleich viele Bücher? Lies beide Werte und begründe mit den unterschiedlichen Achsenskalen. Gib den Unterschied an.'
      item.lines = [['Klasse A:', blank(height * 2), 'B:', blank(height * 5)], ['Unterschied:', blank(height * 3)]]
      item.solution = `A: ${height} Schritte zu 2 = ${height * 2} Bücher. B: ${height} Schritte zu 5 = ${height * 5} Bücher. Unterschied: ${height * 3} Bücher. Gleiche Balkenhöhe bedeutet nur bei derselben Skala denselben Wert; hier ist B größer.`
    } else if (slot % 2 === 0) {
      const target = rand(1, 4), pairs = Array.from({ length: target * 2 + 1 }, (_, x) => [x, target * 2 - x])
      item.variant = 'allMissingData'; item.space = 260; item.data = { kind: 'table', values: [target, null, null], mean: target, pairs }
      item.prompt = `An drei Tagen wurden im Durchschnitt ${target} ${target === 1 ? 'Buch' : 'Bücher'} ausgeliehen. Der erste Tag steht in der Tabelle, die anderen fehlen. Finde alle geordneten Paare für Tag 2 und Tag 3 (ganze Zahlen ab 0). Gib die Anzahl an und begründe die Vollständigkeit. Vertauschte Tageswerte zählen getrennt.`
      item.solution = `Gesamtsumme ${target * 3}, davon Tag 1: ${target}; übrig ${target * 2}. Paare: ${pairs.map(([x, y]) => `(${x}; ${y})`).join(', ')}. Insgesamt ${pairs.length} Paare. Für jeden Wert von Tag 2 zwischen 0 und ${target * 2} ist Tag 3 eindeutig die Ergänzung zu ${target * 2}; außerhalb sind keine nichtnegativen Paare möglich. Andere vollständige Suchordnungen mit Begründung gelten.`
    } else {
      const countA = rand(1, 3), patterns: string[][] = []
      for (let mask = 0; mask < 16; mask++) {
        const pattern = Array.from({ length: 4 }, (_, j) => (mask >> j) & 1 ? 'A' : 'B')
        if (pattern.filter(x => x === 'A').length === countA) patterns.push(pattern)
      }
      item.variant = 'allWheels'; item.space = 260; item.data = { kind: 'search', countA, patterns }
      item.prompt = `Beschrifte ein faires Glücksrad mit vier gleich großen, fest nummerierten Feldern. Genau ${countA} Felder sollen A tragen, alle übrigen B. Finde alle Beschriftungen als Folge für Feld 1, 2, 3, 4. Drehungen zählen getrennt. Begründe die Vollständigkeit und vergleiche die Chancen für A und B.`
      item.solution = `${patterns.map(p => p.join('–')).join('; ')}. Insgesamt ${patterns.length} Beschriftungen. Alle Auswahlen von ${countA} verschiedenen Positionen unter 1, 2, 3, 4 wurden erfasst, jede genau einmal. A hat Chance ${countA}/4, B hat Chance ${4 - countA}/4. ${countA === 2 ? 'Beide sind gleich wahrscheinlich.' : countA > 2 ? 'A ist wahrscheinlicher.' : 'B ist wahrscheinlicher.'} Andere vollständige Suchordnungen mit Begründung gelten.`
    }
    items.push(item)
  }
  return { id: 1, type: DATA_4_REASONING, title: `Daten und Zufall in Klasse 4 untersuchen · ${mode === 'mixed' ? 'AB I–III gemischt' : mode.replace('_', ' ')}`, instruction: 'Lies Beschriftungen und Skalen genau. Zeige deine Rechenwege und begründe.', items, solutionItems: items.map(item => item.solution) }
}
