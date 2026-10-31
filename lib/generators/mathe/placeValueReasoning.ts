import type { GeneratedTask } from '@/types/tools'
import type { MathDemandMode } from './zerlegungAnforderungsbereiche'
import type { ReasoningItem } from './doubleHalfReasoning'

export const PLACE_VALUE_REASONING = 'stellenwerte_entdecken_k2'
export interface PlaceValueData { n: number; tens: number; ones: number; digitSum?: number }
const blank = (answer: string | number, width = 48) => ({ answer: String(answer), width, height: 40 })

export function numberWord100(n: number): string {
  if (!Number.isInteger(n) || n < 0 || n > 100) throw new RangeError('Zahlwort nur für ganze Zahlen von 0 bis 100')
  const small = ['null','eins','zwei','drei','vier','fünf','sechs','sieben','acht','neun','zehn','elf','zwölf','dreizehn','vierzehn','fünfzehn','sechzehn','siebzehn','achtzehn','neunzehn']
  if (n < 20) return small[n]
  if (n === 100) return 'einhundert'
  const tensWords = ['','','zwanzig','dreißig','vierzig','fünfzig','sechzig','siebzig','achtzig','neunzig']
  return (n%10 ? (n%10===1 ? 'ein' : small[n%10])+'und' : '')+tensWords[Math.floor(n/10)]
}

export function generatePlaceValueReasoning(count: number, mode: MathDemandMode): GeneratedTask {
  const levels = ['AB_I', 'AB_II', 'AB_III'] as const, counters = { AB_I: 0, AB_II: 0, AB_III: 0 }
  const items: ReasoningItem<PlaceValueData>[] = []
  for (let i = 0; i < Math.max(1, Math.min(24, Math.floor(count) || 1)); i++) {
    const level = mode === 'mixed' ? levels[i % 3] : mode, slot = counters[level]++
    const n = slot % 5 === 4 ? 100 : 10 + Math.floor(Math.random() * 90), tens = Math.floor(n / 10), ones = n % 10
    const item: ReasoningItem<PlaceValueData> = { prefix: `${String.fromCharCode(97 + i)})`, level, variant: '', prompt: '', lines: [], solution: '', space: level === 'AB_I' ? 0 : 144, data: { n, tens, ones } }
    if (level === 'AB_I' && slot % 3 === 1) {
      const toWord = Math.floor(slot/3)%2===1, word = numberWord100(n)
      item.variant = toWord ? 'numberToWord' : 'wordToNumber'
      item.prompt = toWord ? `Schreibe ${n} als Zahlwort. Zerlege die Zahl außerdem in Zehner und Einer. Du darfst das Zahlwort zuerst sprechen.` : `Schreibe das Zahlwort „${word}“ als Zahl. Wie viele Zehner und Einer hat diese Zahl?`
      item.lines = [[toWord ? 'Zahlwort:' : 'Zahl:', blank(toWord ? word : n,toWord ? 350 : 64)], ['Zehner:',blank(tens),'Einer:',blank(ones)]]
      item.solution = `${n} = ${word}; ${tens} Zehner und ${ones} Einer.${n===100 ? ' Auch „hundert“ ist richtig; zehn Zehner sind ein Hunderter.' : n>20 && ones>0 ? ' Im Zahlwort spricht man die Einer vor den Zehnern, in der Ziffernschreibweise stehen die Zehner links.' : ''}`
    } else if (level === 'AB_I') {
      item.variant = 'bundle'
      item.prompt = `Stelle ${n} mit Zehnerstangen und einzelnen Würfeln dar. Bündele so viele Zehner wie möglich. Ergänze.`
      item.lines = [['Zehnerstangen:', blank(tens)], ['Einzelne Würfel:', blank(ones)], [`${n} =`, blank(tens * 10), '+', blank(ones)]]
      item.solution = `${tens} Zehnerstangen und ${ones} einzelne Würfel: ${tens * 10} + ${ones} = ${n}.${n === 100 ? ' Zehn Zehner sind ein Hunderter.' : ''} Eine passende Zeichnung gilt.`
      item.space = 96
    } else if (level === 'AB_II' && slot % 4 === 3) {
      const quantity = 21 + Math.floor(Math.random()*80)
      item.variant = 'estimateQuantity100'; item.data = { n: quantity, tens: Math.floor(quantity/10), ones: quantity%10 }; item.space = 96
      item.prompt = 'Decke zuerst das rechte Bild ab. Schätze die Anzahl der schwarzen Punkte links, ohne einzeln zu zählen, und notiere deine Schätzung. Decke dann auf: Rechts sind genauso viele schwarze Punkte. Nutze die Fünfergruppen und Zehnerreihen für die genaue Anzahl. Erkläre deinen schnellen Zählweg. Sind es mehr, weniger oder genauso viele wie 50? Vergleiche auch Schätzung und genaue Anzahl.'
      item.lines = [['Geschätzt:',blank('individuell',140)], ['Genau:',blank(quantity,64),'schwarze Punkte']]
      item.solution = `Genau ${quantity} schwarze Punkte in beiden Bildern. ${Math.floor(quantity/10)} volle Zehnerreihen und ${quantity%10} weitere Punkte; alternativ ${Math.floor(quantity/5)} Fünfergruppen und ${quantity%5} weitere Punkte. ${quantity} ist ${quantity>50?'größer als':quantity<50?'kleiner als':'gleich'} 50. Schätzwerte dürfen abweichen; vor dem Aufdecken notieren und danach den Unterschied zur genauen Anzahl beschreiben. Jeder schwarze Punkt zählt genau einmal, leere Kreise zählen nicht. Anordnung verändert die Anzahl nicht. Andere nachvollziehbare Zählwege und mündliche Begründungen gelten.`
    } else if (level === 'AB_II' && slot % 2 === 0) {
      const before = slot % 4 === 2 ? 90 : 10 + Math.floor(Math.random() * 80)
      item.variant = 'addTen'; item.data = { n: before, tens: Math.floor(before / 10), ones: before % 10 }
      item.prompt = `Zu ${before} kommt eine Zehnerstange dazu. Wie heißt die neue Zahl? Was verändert sich an Zehnern und Einern? Erkläre mit Material oder einer Zeichnung.`
      item.lines = [['Neue Zahl:', blank(before + 10)]]
      item.solution = `${before} + 10 = ${before + 10}. Ein Zehner kommt dazu, die Zahl der Einer bleibt ${before % 10}.${before === 90 ? ' Aus neun Zehnern werden zehn Zehner; diese können zu einem Hunderter gebündelt werden.' : ''} Zeichnung oder mündliche Erklärung gilt.`
    } else if (level === 'AB_II') {
      const t = 2 + Math.floor(Math.random() * 7), e = (t + 1 + Math.floor(Math.random() * 8)) % 10
      item.variant = 'placeError'; item.data = { n: 10 * t + e, tens: t, ones: e }
      item.prompt = `Behauptung: ${t} Zehner und ${e} Einer ergeben ${10 * e + t}. Prüfe und verbessere. Erkläre, was verwechselt wurde.`
      item.lines = [['Richtige Zahl:', blank(10 * t + e)]]
      item.solution = `${t} Zehner sind ${10 * t}, dazu ${e} Einer: ${10 * t + e}. Zehner und Einer wurden vertauscht. Die Stellen haben unterschiedliche Werte. Eine Zeichnung oder Erklärung mit Material gilt.`
    } else if (slot % 2 === 0) {
      const digitSum = 3 + Math.floor(Math.random() * 7)
      item.variant = 'allNumbers'; item.data.digitSum = digitSum; item.space = 224
      const numbers = Array.from({ length: digitSum }, (_, k) => 10 * (k + 1) + digitSum - (k + 1))
      item.prompt = `Finde alle zweistelligen Zahlen, bei denen Zehnerziffer und Einerziffer zusammen ${digitSum} ergeben. Ordne deine Zahlen. Wie kannst du zeigen, dass keine fehlt?`
      item.solution = `Alle Zahlen: ${numbers.join(', ')}. Die Zehnerziffer kann jede Zahl von 1 bis ${digitSum} sein. Die Einerziffer ist jeweils die Ergänzung zu ${digitSum}; auch 0 als Einerziffer gehört dazu. Eine führende 0 bildet keine zweistellige Zahl. Andere vollständige Ordnungen und passende Begründungen gelten.`
    } else {
      item.variant = 'swapClaim'; item.space = 192
      item.prompt = 'Behauptung: Wenn ich bei einer zweistelligen Zahl die Ziffern vertausche, wird die Zahl immer größer. Stimmt das? Nutze nur Ziffern von 1 bis 9. Finde ein Beispiel, bei dem die Zahl größer wird, und eines, bei dem sie kleiner wird. Begründe deine Beobachtung.'
      item.lines = [['Größer: vorher', blank(24), 'nachher', blank(42)], ['Kleiner: vorher', blank(73), 'nachher', blank(37)]]
      item.solution = 'Die Behauptung ist falsch. Beispiele: 24 → 42 wird größer, 73 → 37 wird kleiner. Die neue Zehnerziffer entscheidet: Ist die bisherige Einerziffer größer als die Zehnerziffer, wird die Zahl größer; ist sie kleiner, wird die Zahl kleiner. Gleiche Ziffern ergeben dieselbe Zahl. Andere passende Beispiele und nachvollziehbare Begründungen gelten.'
    }
    items.push(item)
  }
  return { id: 1, type: PLACE_VALUE_REASONING, title: `Stellenwerte bis 100 untersuchen · ${mode === 'mixed' ? 'AB I–III gemischt' : mode.replace('_', ' ')}`, instruction: 'Nutze Zehnerstangen und Einerwürfel oder zeichne. Begründe deine Entdeckungen; du darfst sie auch erzählen.', items, solutionItems: items.map(item => item.solution) }
}
