import type { GeneratedTask } from '@/types/tools'
import type { MathDemandMode } from './zerlegungAnforderungsbereiche'
import type { ReasoningItem } from './doubleHalfReasoning'
export const TIME_REASONING = 'zeit_entdecken'
export const WEEKDAYS = ['Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag', 'Sonntag'] as const
export interface TimeData { day?: number; start?: number; duration?: number; end?: number; claim?: boolean; examples?: number[]; intervals?: { start: number; duration: number }[] }
const rand = (max: number) => Math.floor(Math.random() * (max + 1))
const blank = (n: number) => ({ answer: String(n) })
const dayBlank = (day: number) => ({ answer: WEEKDAYS[(day + 7) % 7], width: 280, height: 48 })
export function generateTimeReasoning(count: number, mode: MathDemandMode): GeneratedTask {
  const items: ReasoningItem<TimeData>[] = [], levels = ['AB_I', 'AB_II', 'AB_III'] as const, counters = { AB_I: 0, AB_II: 0, AB_III: 0 }
  for (let i = 0; i < Math.max(1, Math.min(24, Math.floor(count) || 1)); i++) {
    const level = mode === 'mixed' ? levels[i % 3] : mode, slot = counters[level]++, day = rand(6), start = 6 + rand(3), duration = 1 + rand(2), end = start + duration
    const item: ReasoningItem<TimeData> = { prefix: `${String.fromCharCode(97 + i)})`, level, variant: 'weekday', prompt: '', lines: [], solution: '', space: level === 'AB_I' ? 0 : 96, data: { day, start, duration, end } }
    if (level === 'AB_I' && slot % 2 === 0) {
      item.prompt = `Heute ist ${WEEKDAYS[day]}. Ergänze die fehlenden Tage.`
      item.lines = [['Gestern war', dayBlank(day - 1)], ['Morgen ist', dayBlank(day + 1)]]
      item.solution = `Gestern: ${WEEKDAYS[(day + 6) % 7]}; morgen: ${WEEKDAYS[(day + 1) % 7]}. Auch der Wechsel Sonntag/Montag gehört zur Wochenfolge.`
    } else if (level === 'AB_I') {
      item.variant = 'later'; item.prompt = `Es ist ${start} Uhr. Zähle ${duration === 1 ? 'eine volle Stunde' : `${duration} volle Stunden`} weiter. Wie spät ist es dann?`
      item.lines = [['Dann ist es', blank(end), 'Uhr.']]; item.solution = `${start} + ${duration} = ${end}; also ${end} Uhr.`
    } else if (level === 'AB_II' && slot % 3 === 0) {
      item.variant = 'duration'; item.prompt = `Eine Beschäftigung beginnt um ${start} Uhr und endet um ${end} Uhr am selben Tag. Wie lange dauert sie? Begründe mit einer Stundenfolge oder Zeichnung.`
      item.lines = [['Dauer in Stunden:', blank(duration)]]
      item.solution = `Die Dauer beträgt ${duration} ${duration === 1 ? 'Stunde' : 'Stunden'}: ${Array.from({ length: duration + 1 }, (_, n) => start + n).join(' → ')}. Gezählt werden die Stundenabstände, nicht die ${duration + 1} genannten Zeitpunkte.`
    } else if (level === 'AB_II' && slot % 3 === 1) {
      item.variant = 'relation'; item.prompt = `Morgen ist ${WEEKDAYS[day]}. Welcher Tag war dann gestern? Erkläre die einzelnen Schritte.`
      item.lines = [['Gestern war', dayBlank(day - 2)]]
      item.solution = `Wenn morgen ${WEEKDAYS[day]} ist, ist heute ${WEEKDAYS[(day + 6) % 7]}. Gestern war ${WEEKDAYS[(day + 5) % 7]}. Andere nachvollziehbare Darstellungen gelten.`
    } else if (level === 'AB_II') {
      item.variant = 'error'; item.prompt = `Behauptung: Von ${start} Uhr bis ${end} Uhr am selben Tag sind es ${duration + 1} Stunden. Das ist falsch. Verbessere und erkläre den Fehler.`
      item.lines = [['Richtige Dauer in Stunden:', blank(duration)]]
      item.solution = `Richtig: ${duration} ${duration === 1 ? 'Stunde' : 'Stunden'}. ${duration + 1} Zeitpunkte wurden gezählt; zwischen ihnen ${duration === 1 ? 'liegt nur ein Stundenabstand' : `liegen nur ${duration} Stundenabstände`}. Eine passende Zeichnung, Uhrhandlung oder mündliche Erklärung gilt ebenfalls.`
    } else if (slot % 2 === 0) {
      const days = Array.from({ length: 7 }, (_, n) => n), first = days.splice(rand(6), 1)[0], second = days[rand(5)], claim = !!rand(1)
      item.variant = 'claimWeek'; item.space = 128; item.data.claim = claim; item.data.examples = [first, second]
      item.prompt = `Behauptung: Sieben Tage später ist ${claim ? 'wieder derselbe' : 'immer ein anderer'} Wochentag. Stimmt das? Wähle zwei verschiedene Starttage. Prüfe an der Wochenfolge und begründe deine Regel.`
      item.lines = [first, second].flatMap((d, j) => [[`Beispiel ${j + 1}: Starttag`, dayBlank(d)], ['Nach sieben Tagen:', dayBlank(d)]])
      item.solution = `Die Behauptung ist ${claim ? 'richtig' : 'falsch'}. Nach den sieben verschiedenen Wochentagen beginnt dieselbe Reihenfolge von vorn. Beispiele: ${WEEKDAYS[first]} → ${WEEKDAYS[first]}, ${WEEKDAYS[second]} → ${WEEKDAYS[second]}. Andere Starttage sind richtig; Beispiele allein ersetzen die Begründung nicht. Wochenstreifen, Zeichnung oder mündliche Erklärung sind zulässig.`
    } else {
      const pool = Array.from({ length: 8 }, (_, n) => ({ start: 6 + Math.floor(n / 2), duration: 1 + n % 2 })), first = pool.splice(rand(7), 1)[0], second = pool[rand(6)], claim = !!rand(1)
      item.variant = 'claimDuration'; item.space = 128; item.data.claim = claim; item.data.intervals = [first, second]
      item.prompt = `Behauptung: Bei gleichem Beginn und einer Stunde späterem Ende ${claim ? 'dauert etwas eine Stunde länger' : 'bleibt die Dauer gleich'}. Stimmt das immer? Wähle zwei eigene Beispiele mit vollen Stunden zwischen 6 und 12 Uhr am selben Tag. Prüfe vorher/nachher und begründe.`
      item.lines = [first, second].flatMap((e, j) => [[`Beispiel ${j + 1}: von`, blank(e.start), 'bis', blank(e.start + e.duration), 'Uhr; Dauer:', blank(e.duration)], ['Neues Ende:', blank(e.start + e.duration + 1), 'Uhr; neue Dauer:', blank(e.duration + 1)]])
      item.solution = `Die Behauptung ist ${claim ? 'richtig' : 'falsch'}. Bei gleichem Beginn kommt am Ende genau ein Stundenabstand hinzu. Beispiele: ${[first, second].map(e => `${e.start}–${e.start + e.duration} Uhr: ${e.duration} h; ${e.start}–${e.start + e.duration + 1} Uhr: ${e.duration + 1} h`).join(' | ')}. Andere zulässige Beispiele und Zeichnungen/Uhrhandlungen gelten. Beispiele allein ersetzen die allgemeine Begründung nicht.`
    }
    items.push(item)
  }
  return { id: 1, type: TIME_REASONING, title: `Zeit und Wochentage untersuchen · ${mode === 'mixed' ? 'AB I–III gemischt' : mode.replace('_', ' ')}`, instruction: 'Nutze volle Stunden und die Wochenfolge. Du darfst zeichnen, einen Wochenstreifen nutzen oder deine Erklärung erzählen.', items, solutionItems: items.map(x => x.solution) }
}
