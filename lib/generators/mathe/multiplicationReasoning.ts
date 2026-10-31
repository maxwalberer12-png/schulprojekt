import type { GeneratedTask } from '@/types/tools'
import type { MathDemandMode } from '@/lib/curriculum/mathe/mathDemand'
import type { ReasoningItem } from './doubleHalfReasoning'

export const MULTIPLICATION_REASONING = 'einmaleins_entdecken_k2'
export const DIVISION_REASONING = 'division_entdecken_k2'
export interface MultiplicationData { factor: number; groups: number; product: number; wrong?: number; target?: number; remainder?: number; dividend?: number; baseFactor?: number; correctionFactor?: number; subtract?: boolean; square?: boolean }
const blank = (answer: number) => ({ answer: String(answer), width: 48, height: 40 })

export function generateMultiplicationReasoning(count: number, mode: MathDemandMode, division: boolean): GeneratedTask {
  const levels = ['AB_I', 'AB_II', 'AB_III'] as const, counters = { AB_I: 0, AB_II: 0, AB_III: 0 }
  const items: ReasoningItem<MultiplicationData>[] = []
  for (let i = 0; i < Math.max(1, Math.min(24, Math.floor(count) || 1)); i++) {
    const level = mode === 'mixed' ? levels[i % 3] : mode, slot = counters[level]++
    const factor = division ? 2 + Math.floor(Math.random() * 9) : [2, 5, 10][slot % 3]
    const groups = level === 'AB_I' && slot % 4 === 0 ? 0 : 2 + Math.floor(Math.random() * 8), product = factor * groups
    const item: ReasoningItem<MultiplicationData> = { prefix: `${String.fromCharCode(97 + i)})`, level, variant: '', prompt: '', lines: [], solution: '', space: level === 'AB_I' ? 0 : 144, data: { factor, groups, product } }
    if (level === 'AB_I') {
      item.variant = division ? 'divide' : 'multiply'
      item.prompt = division ? `Verteile ${product} Plättchen gleichmäßig auf ${factor} Schalen. Wie viele liegen in jeder Schale? Rechne ${product} : ${factor}.` : `Rechne ${factor} · ${groups}.`
      item.lines = [['Ergebnis:', blank(division ? groups : product)]]
      item.solution = division ? `${product} : ${factor} = ${groups}. Probe: ${factor} · ${groups} = ${product}.${product === 0 ? ' Es werden null Plättchen verteilt, alle Schalen bleiben leer. Durch 0 wird nicht geteilt.' : ''}` : `${factor} · ${groups} = ${product}.${groups === 0 ? ' Null in jeder Gruppe ergibt insgesamt null.' : ''}`
    } else if (!division && level === 'AB_II' && slot % 4 === 0) {
      const square = slot % 8 === 4
      const row = [3,4,6,7,8,9][Math.floor(Math.random()*6)]
      const base = row < 5 ? 2 : row < 8 ? 5 : 10
      const correction = Math.abs(row-base), subtract = row>7
      const targetFactor = square ? groups+1 : row, baseFactor = square ? groups : base, correctionFactor = square ? 1 : correction
      const result = targetFactor*groups, baseProduct = baseFactor*groups, correctionProduct = correctionFactor*groups
      item.variant = 'deriveFromCore'; item.data = { factor:targetFactor, groups, product:result, baseFactor, correctionFactor, subtract:square ? false : subtract, square }
      item.prompt = `Bekannt: ${baseFactor} · ${groups} = ${baseProduct}${square ? ' (Quadrataufgabe)' : ''} und ${correctionFactor} · ${groups} = ${correctionProduct}. Nutze diese Aufgaben für ${targetFactor} · ${groups}, ohne neu abzuzählen. Musst du Gruppen dazunehmen oder wegnehmen? Notiere deinen Rechenweg und begründe mit einer Zeichnung oder Plättchen.`
      item.lines = [['Ergebnis:',blank(result)]]
      item.solution = `${targetFactor} · ${groups} = ${baseProduct} ${item.data.subtract ? '−' : '+'} ${correctionProduct} = ${result}. ${item.data.subtract ? correctionFactor+' Gruppen werden von '+baseFactor+' Gruppen weggenommen' : 'Zu '+baseFactor+' Gruppen kommen '+correctionFactor+' Gruppen dazu'}; jede Gruppe enthält ${groups} Plättchen. ${square ? 'Aus dem Quadrat mit '+groups+' Reihen entsteht durch eine zusätzliche Reihe das benachbarte Rechteck.' : 'Die bekannten Aufgaben mit 1, 2, 5 oder 10 als erstem Faktor helfen beim Ableiten der anderen Reihen.'} Andere schlüssige Darstellungen und mündliche Erklärungen gelten.`
    } else if (level === 'AB_II' && slot % (division ? 3 : 2) === 0) {
      item.variant = division ? 'inverse' : 'derive'
      item.prompt = division ? `Bekannt: ${factor} · ${groups} = ${product}. Nutze die Malaufgabe, um ${product} : ${factor} zu lösen. Erkläre, warum die beiden Aufgaben zusammenpassen.` : `Bekannt: ${factor} · ${groups - 1} = ${factor * (groups - 1)}. Nutze diese Aufgabe für ${factor} · ${groups}, ohne neu zu zählen. Was kommt dazu? Erkläre mit Gruppen oder Punkten.`
      item.lines = [['Ergebnis:', blank(division ? groups : product)]]
      item.solution = division ? `${product} : ${factor} = ${groups}. ${factor} gleich große Gruppen mit je ${groups} Plättchen ergeben ${product}; beim Verteilen auf ${factor} Gruppen erhält jede ${groups}. Eine passende Zeichnung oder mündliche Erklärung gilt.` : `Eine Gruppe mit ${factor} kommt dazu: ${factor * (groups - 1)} + ${factor} = ${product}. Deshalb ${factor} · ${groups} = ${product}. Andere passende Darstellungen gelten.`
    } else if (level === 'AB_II' && slot % (division ? 3 : 2) === 1) {
      const wrong = division ? groups + 1 : product + factor
      item.variant = 'multiplicativeError'; item.data.wrong = wrong
      item.prompt = division ? `Behauptung: ${product} : ${factor} = ${wrong}. Prüfe mit einer Malaufgabe. Verbessere und erkläre den Fehler.` : `Behauptung: ${factor} · ${groups} = ${wrong}. Prüfe mit gleich großen Gruppen. Verbessere und erkläre, was am Ergebnis nicht passt.`
      item.lines = [['Richtiges Ergebnis:', blank(division ? groups : product)]]
      item.solution = division ? `Richtig: ${product} : ${factor} = ${groups}, denn ${factor} · ${groups} = ${product}. Die behauptete Probe ${factor} · ${wrong} ergibt ${factor * wrong} und ist um ${factor} zu groß. Andere passende Erklärungen gelten.` : `Richtig: ${factor} · ${groups} = ${product}. Das falsche Ergebnis ${wrong} enthält eine Gruppe mit ${factor} zu viel. Dies beschreibt den Unterschied; der ursprüngliche Rechenweg ist nicht bekannt. Zeichnung oder mündliche Begründung gilt.`
    } else if (level === 'AB_II') {
      const remainder = 1 + Math.floor(Math.random() * (factor - 1)), dividend = product + remainder
      item.variant = 'remainder'; item.data.remainder = remainder; item.data.dividend = dividend
      item.prompt = `Lege aus ${dividend} Plättchen möglichst viele vollständige Gruppen mit je ${factor} Plättchen. Wie viele vollständige Gruppen entstehen? Wie viele Plättchen bleiben übrig? Erkläre, warum der Rest kleiner als ${factor} sein muss.`
      item.lines = [['Vollständige Gruppen:', blank(groups)], ['Rest:', blank(remainder)]]
      item.solution = `${dividend} : ${factor} = ${groups} Rest ${remainder}. Probe: ${factor} · ${groups} + ${remainder} = ${dividend}. Es bleibt weniger als eine vollständige Gruppe übrig. Wäre der Rest mindestens ${factor}, könnte noch eine weitere Gruppe gebildet werden. Andere passende Darstellungen und mündliche Begründungen gelten.`
    } else if (slot % 2 === 0) {
      const target = division ? [12, 18, 24, 36][Math.floor(Math.random() * 4)] : [10, 20, 30, 40][Math.floor(Math.random() * 4)]
      const pairs: string[] = []
      for (let a = division ? 1 : 0; a <= 10; a++) for (let b = 0; b <= 10; b++) if (a * b === target && (division || [2, 5, 10].includes(a))) pairs.push(division ? `${target} : ${a} = ${b}` : `${a} · ${b} = ${target}`)
      item.variant = 'allFacts'; item.data.target = target; item.space = 208
      item.prompt = division ? `Finde alle Aufgaben ${target} : □ = □, bei denen die beiden gesuchten Zahlen ganze Zahlen von 1 bis 10 sind. Es darf kein Rest bleiben. Ordne deine Versuche und erkläre, warum keine passende Aufgabe fehlt.` : `Finde alle Malaufgaben mit Ergebnis ${target}. Die erste Zahl darf nur 2, 5 oder 10 sein; die zweite Zahl muss zwischen 0 und 10 liegen. Ordne deine Aufgaben und erkläre, warum keine fehlt.`
      item.solution = `Alle Aufgaben: ${pairs.join('; ')}. ${division ? 'Prüfe jeden möglichen Teiler von 1 bis 10 und behalte nur Aufgaben ohne Rest mit Ergebnis höchstens 10.' : 'Prüfe die drei erlaubten ersten Zahlen 2, 5 und 10. Behalte nur ganzzahlige zweite Zahlen zwischen 0 und 10.'} Andere vollständige Ordnungen und nachvollziehbare Begründungen gelten.`
    } else {
      item.variant = 'doubleClaim'; item.space = 208
      item.prompt = division ? 'Behauptung: Wenn ich bei einer Geteiltaufgabe die erste Zahl und den Teiler verdopple, bleibt das Ergebnis gleich. Prüfe mit zwei eigenen Beispielen ohne Rest, mit Zahlen bis 100 und einem Teiler bis 10. Begründe mit gleich großen Gruppen. Der Teiler darf nie 0 sein.' : 'Behauptung: Wenn ich bei einer Malaufgabe die zweite Zahl verdopple, verdoppelt sich das Ergebnis. Prüfe mit zwei verschiedenen Aufgaben aus der 2er-, 5er- oder 10er-Reihe. Die zweite Zahl soll vor und nach dem Verdoppeln zwischen 0 und 10 liegen. Begründe mit Gruppen oder einer Zeichnung.'
      item.solution = division ? 'Die Regel gilt. Beispiele: 12 : 2 = 6 und 24 : 4 = 6; 15 : 3 = 5 und 30 : 6 = 5. Doppelt so viele Plättchen auf doppelt so viele gleich große Gruppen verteilt ergeben gleich viele je Gruppe. Andere zwei zulässige Beispiele gelten. Beispiele allein ersetzen die Begründung nicht.' : 'Die Regel gilt. Beispiele: 2 · 3 = 6 und 2 · 6 = 12; 5 · 4 = 20 und 5 · 8 = 40. Doppelt so viele gleich große Gruppen ergeben die doppelte Gesamtmenge. Andere zwei zulässige Beispiele gelten, auch solche mit 0. Beispiele allein ersetzen die Begründung nicht.'
    }
    items.push(item)
  }
  return { id: 1, type: division ? DIVISION_REASONING : MULTIPLICATION_REASONING, title: `${division ? 'Division und Umkehrung' : 'Einmaleins-Kernaufgaben'} untersuchen · ${mode === 'mixed' ? 'AB I–III gemischt' : mode.replace('_', ' ')}`, instruction: 'Nutze Plättchen, gleich große Gruppen oder eine Zeichnung. Rechne, prüfe und begründe; du darfst deine Erklärung erzählen.', items, solutionItems: items.map(item => item.solution) }
}
