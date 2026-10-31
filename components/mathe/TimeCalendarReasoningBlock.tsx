import type { GeneratedTask } from '@/types/tools'
import { MONTH_NAMES, type TimeCalendarData } from '@/lib/generators/mathe/timeCalendarReasoning'
import { MathReasoningBlock } from './MathReasoningBlock'

export function TimeCalendarReasoningBlock(props: { task: GeneratedTask; isSolution?: boolean; colorMode?: 'color' | 'bw' }) {
  return <MathReasoningBlock {...props} measureItems renderMaterial={item => {
    const calendar = (item.data as TimeCalendarData).calendar
    if (!calendar) return null
    const cells = Math.ceil((calendar.firstWeekday + calendar.days) / 7) * 7
    return <table className="border-collapse text-center text-base" aria-label={`Kalender ${MONTH_NAMES[calendar.month]} ${calendar.year}`}>
      <caption className="font-semibold">{MONTH_NAMES[calendar.month]} {calendar.year}</caption>
      <thead><tr>{['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'].map(day => <th key={day} scope="col" className="border border-slate-500 h-8 w-12">{day}</th>)}</tr></thead>
      <tbody>{Array.from({ length: cells / 7 }, (_, row) => <tr key={row}>{Array.from({ length: 7 }, (_, col) => {
        const day = row * 7 + col - calendar.firstWeekday + 1, valid = day > 0 && day <= calendar.days
        return <td key={col} data-calendar-day={valid ? day : undefined} className="border border-slate-500 h-8 w-12">{valid ? day : ''}</td>
      })}</tr>)}</tbody>
    </table>
  }} />
}
