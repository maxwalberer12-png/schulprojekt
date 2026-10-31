import type { GeneratedTask } from '@/types/tools'
import type { MathDemandMode } from '@/lib/curriculum/mathe/mathDemand'
import type { ReasoningItem } from './doubleHalfReasoning'

export const TIME_CALENDAR_REASONING = 'zeit_entdecken_k2'
export const MONTH_NAMES = ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember']
export const DAY_NAMES = ['Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag', 'Sonntag']
export interface MonthMaterial { year: number; month: number; days: number; firstWeekday: number }
export interface TimeCalendarData { calendar?: MonthMaterial; day?: number; start?: number; end?: number; duration?: number; wrong?: number; secondStart?: number; secondEnd?: number; starts?: number[]; latest?: number }
export const clockText = (minutes: number) => `${String(Math.floor(minutes / 60)).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`
const field = (answer: string | number, width = 96) => ({ answer: String(answer), width, height: 40 })
const makeMonth = (slot: number): MonthMaterial => {
  const cases = [[2027, 1], [2028, 1], [2027, 3], [2027, 11]]
  const [year, month] = cases[slot % cases.length]
  return { year, month, days: new Date(Date.UTC(year, month + 1, 0)).getUTCDate(), firstWeekday: (new Date(Date.UTC(year, month, 1)).getUTCDay() + 6) % 7 }
}

/** Complements existing clock reading/drawing and elapsed-time routines. */
export function generateTimeCalendarReasoning(count: number, mode: MathDemandMode): GeneratedTask {
  const levels = ['AB_I', 'AB_II', 'AB_III'] as const, counters = { AB_I: 0, AB_II: 0, AB_III: 0 }
  const items: ReasoningItem<TimeCalendarData>[] = []
  for (let i = 0; i < Math.max(1, Math.min(24, Math.floor(count) || 1)); i++) {
    const level = mode === 'mixed' ? levels[i % 3] : mode, slot = counters[level]++
    const item: ReasoningItem<TimeCalendarData> = { prefix: `${String.fromCharCode(97 + i)})`, level, variant: '', prompt: '', lines: [], solution: '', space: 0, data: {} }
    if (level === 'AB_I') {
      const calendar = makeMonth(slot), day = 1 + Math.floor(Math.random() * calendar.days), weekday = DAY_NAMES[(calendar.firstWeekday + day - 1) % 7]
      item.variant = 'readCalendar'; item.data = { calendar, day }
      item.prompt = `Lies den Kalender: Welcher Wochentag ist der ${day}. ${MONTH_NAMES[calendar.month]}? Wie viele Tage hat dieser Monat in diesem Jahr?`
      item.lines = [['Wochentag:', field(weekday, 240)], ['Tage im Monat:', field(calendar.days, 48)]]
      item.solution = `${day}. ${MONTH_NAMES[calendar.month]} ${calendar.year}: ${weekday}. Der Monat hat ${calendar.days} Tage. Den Wochentag an der Spaltenüberschrift und die Monatslänge an der letzten eingetragenen Tageszahl ablesen.`
    } else if (level === 'AB_II' && slot % 3 === 0) {
      const start = (8 + Math.floor(Math.random() * 7)) * 60 + [40, 45, 50, 55][slot % 4], duration = [20, 25, 30, 35][slot % 4], end = start + duration
      item.variant = 'hourError'; item.space = 144; item.data = { start, end, duration, wrong: duration + 40 }
      item.prompt = `Von ${clockText(start)} Uhr bis ${clockText(end)} Uhr am selben Tag: Jemand rechnet beim Stundenwechsel mit 100 Minuten pro Stunde und erhält ${duration + 40} Minuten. Prüfe und verbessere. Erkläre mit Schritten bis zur nächsten vollen Stunde und danach weiter.`
      item.lines = [['Richtige Dauer:', field(duration, 48), 'min']]
      item.solution = `Richtig sind ${duration} min. Bis zur vollen Stunde sind es ${60 - start % 60} min, danach ${end % 60} min; zusammen ${duration} min. Eine Stunde hat 60 min, nicht 100 min. Andere richtige Rechenwege oder Erklärungen mit einer Uhr gelten.`
    } else if (level === 'AB_II' && slot % 3 === 1) {
      const start = (8 + Math.floor(Math.random() * 6)) * 60 + 15, duration = [20, 30, 45][Math.floor(slot / 3) % 3], secondStart = start + 90
      item.variant = 'compareDurations'; item.space = 128; item.data = { start, end: start + duration, duration, secondStart, secondEnd: secondStart + duration }
      item.prompt = `Spiel A dauert von ${clockText(start)} Uhr bis ${clockText(start + duration)} Uhr. Spiel B dauert von ${clockText(secondStart)} Uhr bis ${clockText(secondStart + duration)} Uhr am selben Tag. Dauert B länger, weil es später endet? Berechne beide Zeitspannen und begründe.`
      item.lines = [['Dauer A:', field(duration, 48), 'min'], ['Dauer B:', field(duration, 48), 'min']]
      item.solution = `Beide dauern ${duration} min. Spiel B beginnt und endet später; sein Abstand zwischen Beginn und Ende ist genauso groß. Eine spätere Endzeit allein beweist keine längere Dauer. Andere passende Darstellungen oder mündliche Begründungen gelten.`
    } else if (level === 'AB_II') {
      item.variant = 'estimateDuration'; item.space = 144
      item.prompt = 'Schätze zuerst, wie viele Minuten du zum Ordnen deines Arbeitsplatzes brauchst. Nutze als Vergleich eine Tätigkeit, deren Dauer du kennst. Miss danach mit einer Uhr und vergleiche. Prüfe auch die sachliche Plausibilität: Könnte das Aufräumen realistisch auch 5 Stunden dauern? Begründe. Wenn es kürzer als eine Minute dauert, schreibe „weniger als 1“ in das Feld vor min. Erkläre, ob deine Bezugsgröße geholfen hat.'
      item.lines = [['Geschätzt:', field('individuell', 240), 'min'], ['Gemessen:', field('individuell', 240), 'min']]
      item.solution = 'Individuelle Angaben. Erwartet: vor der Tätigkeit schätzen, bekannte Bezugsdauer nennen, mit einer Uhr nachmessen und Schätzung/Messung vergleichen. Plausibilität: 5 Stunden für einen Schreibtisch sind im Alltag völlig unplausibel. Ungefähr ganze Minuten oder bei sehr kurzer Tätigkeit „weniger als 1 min“ zulassen; das min hinter dem Feld dann nicht doppelt schreiben. Keine feste Aufräumdauer als richtige Antwort vorgeben. Mündliche Erklärung oder Zeichnung ist zulässig.'
    } else if (slot % 2 === 0) {
      const start = (9 + Math.floor(Math.random() * 4)) * 60, duration = 45, latest = start + 90, starts = Array.from({ length: 5 }, (_, k) => start + k * 15)
      item.variant = 'allStarts'; item.space = 224; item.data = { start, duration, latest, starts }
      item.prompt = `Eine Tätigkeit dauert 45 min. Sie darf zwischen ${clockText(start)} Uhr und ${clockText(start + 60)} Uhr einschließlich beginnen, immer zu einer vollen Viertelstunde. Spätestens um ${clockText(latest)} Uhr muss sie enden. Finde alle möglichen Startzeiten und die Endzeit dazu. Ordne deine Tabelle und begründe, warum keine Startzeit fehlt.`
      item.solution = `Alle Möglichkeiten: ${starts.filter(t => t + duration <= latest).map(t => `${clockText(t)} → ${clockText(t + duration)}`).join('; ')}. Prüfe die fünf Viertelstunden von ${clockText(start)} bis ${clockText(start + 60)}. Die letzte Startzeit ${clockText(start + 60)} endet erst um ${clockText(start + 105)} und scheidet aus. Alle anderen enden spätestens um ${clockText(latest)}. Andere vollständige Ordnungen und passende Begründungen gelten.`
    } else {
      const calendar = makeMonth(Math.floor(slot / 2)), next = new Date(Date.UTC(calendar.year, calendar.month + 1, 1)), days = Array.from({ length: 7 }, (_, k) => calendar.days - 6 + k)
      item.variant = 'monthBoundary'; item.space = 208; item.data.calendar = calendar
      item.prompt = 'Behauptung: Sieben Tage später ist man immer noch im selben Monat. Prüfe am Kalender. Finde alle Starttage dieses Monats, bei denen sieben Tage später schon der nächste Monat begonnen hat. Ordne die Tage und begründe, warum keiner fehlt.'
      item.solution = `Die Behauptung ist falsch. Alle Starttage: ${days.join(', ')}. Sie führen sieben Tage später auf den 1. bis 7. ${MONTH_NAMES[next.getUTCMonth()]} ${next.getUTCFullYear()}. Für frühere Starttage reicht die Woche noch bis zu einem Tag dieses Monats. Die letzten sieben Tage bilden deshalb die vollständige Liste. Andere vollständige Reihenfolgen und nachvollziehbare Begründungen gelten.`
    }
    items.push(item)
  }
  return { id: 1, type: TIME_CALENDAR_REASONING, title: `Zeit und Kalender untersuchen · ${mode === 'mixed' ? 'AB I–III gemischt' : mode.replace('_', ' ')}`, instruction: 'Lies genau und nutze bei Bedarf eine Uhr. Bei eigenen Messungen gelten individuelle Werte. Erkläre schriftlich, mit einer Zeichnung oder mündlich.', items, solutionItems: items.map(item => item.solution) }
}
