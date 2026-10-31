import type { GeneratedTask } from '@/types/tools'
import type { MathDemandMode } from '@/lib/curriculum/mathe/mathDemand'
import type { ReasoningItem } from './doubleHalfReasoning'

export const ORIENTATION_1000_REASONING = 'orientierung_entdecken_k3'
export interface Orientation1000Data { n: number; result?: number; digitSum?: number; numbers?: number[]; direct?: number; viaTen?: number }
const blank = (answer: number) => ({ answer: String(answer), width: 64, height: 36 })
const rand = (min: number, max: number) => min + Math.floor(Math.random() * (max - min + 1))

export function generateOrientation1000Reasoning(count: number, mode: MathDemandMode): GeneratedTask {
  const levels = ['AB_I', 'AB_II', 'AB_III'] as const, counters = { AB_I: 0, AB_II: 0, AB_III: 0 }
  const items: ReasoningItem<Orientation1000Data>[] = []
  for (let i = 0; i < Math.max(1, Math.min(24, Math.floor(count) || 1)); i++) {
    const level = mode === 'mixed' ? levels[i % 3] : mode, slot = counters[level]++
    const item: ReasoningItem<Orientation1000Data> = { prefix: `${String.fromCharCode(97 + i)})`, level, variant: '', prompt: '', lines: [], solution: '', space: 144, data: { n: 0 } }
    if (level === 'AB_I') {
      const n = slot % 3 === 0 ? rand(1, 9) * 100 + rand(1, 9) : slot % 3 === 1 ? rand(1, 9) * 100 : 1000
      const t = Math.floor(n / 1000), h = Math.floor(n / 100) % 10, z = Math.floor(n / 10) % 10, e = n % 10
      item.variant = 'places'; item.data = { n }; item.space = 0
      item.prompt = `Zerlege ${n} in Tausender (T), Hunderter (H), Zehner (Z) und Einer (E). Trage auch die Nullen ein.`
      item.lines = [['T:', blank(t), 'H:', blank(h), 'Z:', blank(z), 'E:', blank(e)]]
      item.solution = `${n} = ${t} T + ${h} H + ${z} Z + ${e} E. Eine 0 zeigt, dass an dieser Stelle kein Bündel dieser Größe liegt.`
    } else if (level === 'AB_II' && slot % 3 !== 2) {
      const up = slot % 3 === 0, base = slot % 2 === 0 ? 200 : 1000
      const n = up ? base - 1 : base, result = up ? base : base - 1
      item.variant = up ? 'carryUp' : 'carryDown'; item.data = { n, result }
      item.prompt = `Bei ${n} ${up ? 'kommt 1 Einer dazu' : 'wird 1 Einer weggenommen'}. Bestimme die neue Zahl. Erkläre mit Bündeln oder einer Zeichnung, warum sich mehrere Stellen ändern. Wie lässt sich die Zahl schnell erfassen: Begründe, warum hier Bündelungen in Hunderter und Zehner gegenüber einzelnen Einern die schnellere und sicherere Zahlerfassung ermöglichen.`
      item.lines = [['Neue Zahl:', blank(result)]]
      item.solution = up
        ? `${n} + 1 = ${result}. Zehn Einer werden zu einem Zehner gebündelt, zehn Zehner zu einem Hunderter.${base === 1000 ? ' Zehn Hunderter ergeben einen Tausender.' : ' Dadurch werden aus 1 Hunderter, 9 Zehnern und 10 Einern genau 2 Hunderter.'} Schnelle Zahlerfassung: Das Zusammenfassen in größere Bündel (H/Z) vermeidet fehleranfälliges Einzelzählen und macht Stellenübergänge sofort erkennbar. Eine passende Materialdarstellung oder Zeichnung gilt als Begründung.`
        : `${n} − 1 = ${result}. ${base === 1000 ? 'Ein Tausender wird in zehn Hunderter getauscht. Ein Hunderter davon wird in zehn Zehner getauscht.' : 'Einer der zwei Hunderter wird in zehn Zehner getauscht.'} Ein Zehner wird in zehn Einer getauscht; ein Einer wird weggenommen. Es bleiben ${Math.floor(result / 100)} Hunderter, 9 Zehner und 9 Einer. Schnelle Zahlerfassung: Durch Entbündeln nach Stellenwerten bleibt die Gesamtzahl strukturiert erfassbar. Eine passende Zeichnung gilt als Begründung.`
    } else if (level === 'AB_II') {
      const h = rand(1, 9), e = rand(1, 9), n = h * 100 + e
      item.variant = 'placeError'; item.data = { n }
      item.prompt = `Behauptung: ${h} Hunderter und ${e} Einer ergeben ${h * 100 + e * 10}. Prüfe, verbessere und erkläre die Bedeutung der Nullstelle.`
      item.lines = [['Richtige Zahl:', blank(n)]]
      item.solution = `${h} Hunderter sind ${h * 100}; dazu ${e} Einer ergeben ${n}. Die Zehnerziffer ist 0. In ${h * 100 + e * 10} wurden die Einer fälschlich als Zehner gezählt. Andere passende Erklärungen oder Materialdarstellungen gelten.`
    } else if (slot % 2 === 0) {
      const digitSum = rand(3, 5), numbers: number[] = []
      for (let h = 1; h <= digitSum; h++) for (let z = 0; z <= digitSum - h; z++) numbers.push(100 * h + 10 * z + digitSum - h - z)
      item.variant = 'allNumbers'; item.data = { n: 0, digitSum, numbers }; item.space = 224
      item.prompt = `Finde alle dreistelligen Zahlen mit der Ziffernsumme ${digitSum}. Nullen sind erlaubt, aber nicht als erste Ziffer. Ordne deine Zahlen und begründe, warum keine fehlt.`
      item.solution = `Alle Zahlen: ${numbers.join(', ')}. Die Hunderterziffer läuft von 1 bis ${digitSum}. Für jede Hunderterziffer h läuft die Zehnerziffer von 0 bis ${digitSum} − h; die Einerziffer ergänzt die Summe zu ${digitSum}. So wird jede Möglichkeit genau einmal erfasst. Andere vollständige Ordnungen mit nachvollziehbarer Begründung gelten.`
    } else {
      const n = rand(1, 8) * 100 + rand(45, 49), direct = Math.round(n / 100) * 100, viaTen = Math.round(Math.round(n / 10) / 10) * 100
      item.variant = 'roundingClaim'; item.data = { n, direct, viaTen }; item.space = 160
      item.prompt = `Behauptung: Erst auf Zehner und dann auf Hunderter zu runden ergibt immer dasselbe wie direkt auf Hunderter zu runden. Prüfe beide Wege mit ${n}. Entscheide über die Behauptung und erkläre den Unterschied.`
      item.lines = [['Direkt auf Hunderter:', blank(direct)], ['Erst auf Zehner:', blank(Math.round(n / 10) * 10), 'dann auf Hunderter:', blank(viaTen)]]
      item.solution = `Direkt: ${n} ≈ ${direct}. Über Zehner: ${n} ≈ ${Math.round(n / 10) * 10} ≈ ${viaTen}. Die Behauptung ist falsch: Durch das erste Runden entsteht eine 50 an den letzten beiden Stellen; dadurch wird anschließend auf den höheren Hunderter gerundet. Dieses Gegenbeispiel widerlegt „immer“. Andere zutreffende Erläuterungen gelten.`
    }
    items.push(item)
  }
  return { id: 1, type: ORIENTATION_1000_REASONING, title: `Zahlen bis 1.000 untersuchen · ${mode === 'mixed' ? 'AB I–III gemischt' : mode.replace('_', ' ')}`, instruction: 'Nutze Stellenwerte und Bündel. Schreibe oder zeichne deine Begründungen in den freien Raum.', items, solutionItems: items.map(item => item.solution) }
}
