import type { GeneratedTask } from '@/types/tools'
import type { MathDemandMode } from '@/lib/curriculum/mathe/mathDemand'
import type { ReasoningItem } from './doubleHalfReasoning'

export const TIME_3_REASONING = 'zeit_entdecken_k3'
export interface Time3Data { hours: number; minutes: number; start: number; duration: number; target: number }
const field = (answer: number | string) => ({ answer: String(answer), width: 100, height: 36 })
export const time3Clock = (total: number) => `${String(Math.floor(total / 60) % 24).padStart(2, '0')}:${String(total % 60).padStart(2, '0')}`

export function generateTime3Reasoning(count: number, mode: MathDemandMode): GeneratedTask {
  const levels = ['AB_I', 'AB_II', 'AB_III'] as const, counters = { AB_I: 0, AB_II: 0, AB_III: 0 }
  const items: ReasoningItem<Time3Data>[] = []
  for (let i = 0; i < Math.max(1, Math.min(24, Math.floor(count) || 1)); i++) {
    const level = mode === 'mixed' ? levels[i % 3] : mode, slot = counters[level]++
    const hours = 1 + Math.floor(Math.random() * 3), minutes = Math.floor(Math.random() * 12) * 5
    const start = 23 * 60 + 30 + Math.floor(Math.random() * 6) * 5, duration = 30 + Math.floor(Math.random() * 7) * 5
    const target = (2 + Math.floor(Math.random() * 7)) * 5
    const item: ReasoningItem<Time3Data> = { prefix: `${String.fromCharCode(97 + i)})`, level, variant: '', prompt: '', lines: [], solution: '', space: level === 'AB_I' ? 0 : 176, data: { hours, minutes, start, duration, target } }
    if (level === 'AB_I' && slot % 2 === 0) {
      item.variant = 'convertMinutes'; item.prompt = `Wandle ${hours} h ${minutes} min in Minuten um.`
      item.lines = [[field(hours * 60 + minutes), 'min']]
      item.solution = `${hours} · 60 min + ${minutes} min = ${hours * 60 + minutes} min.`
    } else if (level === 'AB_I') {
      item.variant = 'convertSeconds'; item.prompt = `Wandle ${hours} min ${minutes} s in Sekunden um.`
      item.lines = [[field(hours * 60 + minutes), 's']]
      item.solution = `${hours} · 60 s + ${minutes} s = ${hours * 60 + minutes} s.`
    } else if (level === 'AB_II' && slot % 4 === 3) {
      item.variant='measureAndEstimateTime'; item.space=224
      item.prompt='Erlebe zuerst mit einer Uhr oder Stoppuhr, wie lange 10 s und 1 min dauern. Wähle zwei kurze Tätigkeiten, zum Beispiel Material ordnen und eine kurze Wortliste schreiben. Schätze mit diesen Bezugszeiten die Dauer jeder Tätigkeit, bevor du misst. Notiere Schätzung und Einheit. Miss danach beide Tätigkeiten mit einer geeigneten Stoppuhr auf ganze Sekunden. Notiere jeweils s sowie min und s. Ordne die Tätigkeiten nach Dauer und vergleiche Schätzung und Messung. Wiederhole eine Messung. Besprich mit einem anderen Kind, warum Wiederholungen unterschiedlich ausfallen können: Hat sich die Tätigkeit verändert oder nur das Starten/Stoppen?'
      item.lines=['A','B'].flatMap(label=>[[`${label} geschätzt:`,{answer:'individuell',width:150,height:36}],[`${label} gemessen:`,{answer:'individuell',width:150,height:36},'s'],[`${label} gemischt:`,{answer:'individuell',width:100,height:36},'min',{answer:'individuell',width:100,height:36},'s']])
      item.solution='Individuelle Tätigkeiten und Werte. Bezugszeiten 10 s/1 min zuerst tatsächlich erleben, vor dem Messen schätzen und Abweichungen zulassen. Stoppuhr passend starten/stoppen, Einheit s nennen. Sekunden in vollständige Minuten und Restsekunden zerlegen: 1 min = 60 s, Rest von 0 bis 59. Gemischte und reine Sekundenangabe müssen wertgleich sein. Dauer in derselben Einheit ordnen, Gleichstände zulassen. Wiederholung mit vergleichbaren Start-/Endbedingungen; Unterschiede können durch echte Tätigkeitsänderung oder Reaktion beim Starten/Stoppen entstehen. Plausibilität gemeinsam prüfen; keine feste Schreib-/Aufräumzeit als richtige Musterlösung vorgeben.'
    } else if (level === 'AB_III' && slot % 4 === 3) {
      const duration = 60 + target
      item.data.duration = duration
      item.variant='findStartTime'; item.space=176
      item.prompt=`Ein Nachtbus kommt um ${time3Clock(start+duration)} Uhr am nächsten Kalendertag an. Seine Fahrt dauert ${duration} min. Wann ist er am Vortag abgefahren? Rechne rückwärts über Mitternacht. Notiere die Abfahrtszeit und die Fahrtdauer in min sowie in h und min. Prüfe durch Vorwärtsrechnen bis zur angegebenen Ankunft.`
      item.lines=[['Abfahrt am Vortag:',field(time3Clock(start)),'Uhr'],['Dauer:',field(duration),'min =',field(Math.floor(duration/60)),'h',field(duration%60),'min']]
      item.solution=`Abfahrt ${time3Clock(start)} Uhr am Vortag. Dauer ${duration} min = ${Math.floor(duration/60)} h ${duration%60} min. Rückwärts von ${time3Clock(start+duration)} Uhr des Ankunftstages um ${duration} min ergibt die Abfahrt vor Mitternacht. Probe: ${time3Clock(start)} Uhr + ${duration} min = ${time3Clock(start+duration)} Uhr am nächsten Tag. In einer fortlaufenden Zeitrechnung ist die Ankunft ${start+duration} min nach Beginn des Vortages; davon die Dauer abziehen. Andere richtige Rückwärtswege mit eindeutigen Tagesangaben gelten.`
    } else if (level === 'AB_II' && slot % 2 === 0) {
      item.variant = 'midnight'; item.prompt = `Ein Nachtbus fährt um ${time3Clock(start)} Uhr ab. Die Fahrt dauert ${duration} min. Wann kommt er an? Gib auch an, an welchem Tag: am Abfahrtstag oder am nächsten Tag. Erkläre deinen Rechenweg über Mitternacht.`
      item.lines = [['Ankunft:', field(time3Clock(start + duration)), 'Uhr']]
      item.solution = `${time3Clock(start + duration)} Uhr am nächsten Tag. Bis 24:00 Uhr sind es ${1440 - start} min, danach noch ${start + duration - 1440} min. Zusammen ${duration} min. Auch 00:00 Uhr bezeichnet hier bereits den nächsten Tag. Andere richtige Rechenwege mit Tagesangabe gelten.`
    } else if (level === 'AB_II') {
      item.variant = 'decimalTimeError'; item.prompt = `Ein Kind behauptet: ${hours} h ${minutes} min sind ${hours * 100 + minutes} min, denn bei Metern und Zentimetern rechnet man mit 100. Prüfe, verbessere und begründe. Erkläre auch, warum diese Übertragung nicht passt.`
      item.lines = [['Richtig:', field(hours * 60 + minutes), 'min']]
      item.solution = `${hours} h ${minutes} min = ${hours * 60 + minutes} min. 1 h hat 60 min, nicht 100 min. Deshalb ${hours} · 60 + ${minutes}. Der Umrechnungsfaktor hängt von den Einheiten ab: bei m/cm 100, bei h/min 60. Andere schlüssige Erklärungen gelten.`
    } else if (slot % 2 === 0) {
      item.variant = 'allDurations'; item.space = 224
      item.prompt = `Plane genau ${target} min Übungszeit mit 5-min- und 10-min-Blöcken. Jede Sorte darf beliebig oft vorkommen oder fehlen. Finde alle Möglichkeiten. Die Reihenfolge zählt nicht. Ordne deine Ergebnisse und begründe, warum keines fehlt.`
      const pairs = Array.from({ length: Math.floor(target / 10) + 1 }, (_, tens) => `${(target - tens * 10) / 5} · 5 min + ${tens} · 10 min`)
      item.solution = `${pairs.join('; ')}. Es gibt ${pairs.length} Möglichkeiten: Die Zahl der 10-min-Blöcke reicht von 0 bis ${Math.floor(target / 10)}, der Rest bestimmt die Zahl der 5-min-Blöcke eindeutig. Mehr 10-min-Blöcke wären zu lang. Andere vollständige Suchordnungen mit Begründung gelten.`
    } else {
      item.variant = 'durationRule'; item.space = 224
      item.prompt = `Behauptung: Verschiebt man Abfahrt und Ankunft um jeweils ${target} min nach hinten, bleibt die Fahrtdauer gleich. Prüfe an zwei eigenen Beispielen, eines davon über Mitternacht. Gib die Tage eindeutig an. Begründe allgemein. Bleibt die Dauer auch gleich, wenn nur die Abfahrt später wird und die Ankunft unverändert bleibt?`
      item.solution = `Zum Beispiel 10:00–11:00 Uhr und ${time3Clock(600 + target)}–${time3Clock(660 + target)} Uhr am selben Tag: je 60 min. 23:50 Uhr bis 00:20 Uhr am nächsten Tag und ${time3Clock(1430 + target)}–${time3Clock(1460 + target)} Uhr (beide Zeitpunkte am nächsten Tag): je 30 min. Die Zeitspanne ist der Abstand der Zeitpunkte auf einer fortlaufenden Zeitlinie. Gleiche Verschiebungen ändern diesen Abstand nicht. Wird nur die Abfahrt um ${target} min später, verkürzt sich eine hinreichend lange Fahrt um ${target} min. Andere zwei richtige Beispiele mit Tagesangaben und allgemeiner Begründung gelten; Beispiele allein reichen nicht.`
    }
    items.push(item)
  }
  return { id: 1, type: TIME_3_REASONING, title: `Zeit untersuchen · ${mode === 'mixed' ? 'AB I–III gemischt' : mode.replace('_', ' ')}`, instruction: 'Rechne mit Zeiteinheiten, beachte Tageswechsel und begründe deine Ergebnisse.', items, solutionItems: items.map(item => item.solution) }
}
