import type { GeneratedTask } from '@/types/tools'
import type { MathDemandMode } from '@/lib/curriculum/mathe/mathDemand'
import type { ReasoningItem } from './doubleHalfReasoning'

export const ORIENTATION_MILLION_REASONING = 'orientierung_entdecken_k4'
export interface OrientationMillionData { n: number; target: number; digit: number; base: number; lineStart?: number; lineStep?: number; lineIndex?: number; sampleCount?: number }
const fmt = (n: number) => n.toLocaleString('de-DE')
const field = (answer: number) => ({ answer: fmt(answer), width: 110, height: 36 })
const digitWords = ['null', 'ein', 'zwei', 'drei', 'vier', 'fünf', 'sechs', 'sieben', 'acht', 'neun']

export function generateOrientationMillionReasoning(count: number, mode: MathDemandMode): GeneratedTask {
  const levels = ['AB_I', 'AB_II', 'AB_III'] as const, counters = { AB_I: 0, AB_II: 0, AB_III: 0 }
  const items: ReasoningItem<OrientationMillionData>[] = []
  for (let i = 0; i < Math.max(1, Math.min(24, Math.floor(count) || 1)); i++) {
    const level = mode === 'mixed' ? levels[i % 3] : mode, slot = counters[level]++
    // Nachfolgeraufgaben brauchen einen positiven Zielwert; Stellenwerte und Rundungsintervalle schließen 0 ein.
    const target = (level === 'AB_II' ? 1 + Math.floor(Math.random() * 10) : Math.floor(Math.random() * 11)) * 100000, base = Math.floor(Math.random() * 10) * 100000
    const n = base + 49950 + Math.floor(Math.random() * 50), digit = 1 + Math.floor(Math.random() * 7)
    const item: ReasoningItem<OrientationMillionData> = { prefix: `${String.fromCharCode(97 + i)})`, level, variant: '', prompt: '', lines: [], solution: '', space: level === 'AB_I' ? 0 : 176, data: { n, target, digit, base } }
    if (level === 'AB_I' && slot % 6 === 3) {
      const step = [100,1000,10000,100000][Math.floor(Math.random()*4)]
      const start = Math.floor(Math.random()*(1000000/step-9))*step, index = 3+Math.floor(Math.random()*5), value = start+index*step
      item.variant = 'numberLineMillion'; item.data = { ...item.data, lineStart:start, lineStep:step, lineIndex:index }; item.space=80
      item.prompt = `Lies die Zahl am Pfeil ab. Zwischen den beiden beschrifteten Enden liegen zehn gleich große Abschnitte. Bestimme zuerst die Schrittweite. Zähle vom Pfeil zwei Schritte rückwärts und zwei Schritte vorwärts. Notiere jeweils die Zwischenzahl und das Ziel. Erkläre mit den Abständen am Zahlenstrahl.`
      item.lines = [['Schrittweite:',field(step)],['Pfeil:',field(value)],['Rückwärts:',field(value-step),field(value-2*step)],['Vorwärts:',field(value+step),field(value+2*step)]]
      item.solution = `Schrittweite (${fmt(start+10*step)} − ${fmt(start)}) : 10 = ${fmt(step)}. Pfeil: ${fmt(value)}. Rückwärts: ${fmt(value-step)}, ${fmt(value-2*step)}; vorwärts: ${fmt(value+step)}, ${fmt(value+2*step)}. Gleich große Abschnitte bedeuten gleiche Zahlunterschiede. Andere nachvollziehbare Ablese-/Zählbegründungen gelten.`
    } else if (level === 'AB_I' && slot % 3 === 0) {
      item.variant = 'places'; const digits = String(target).padStart(7, '0').split('').map(Number), labels = ['M', 'HT', 'ZT', 'T', 'H', 'Z', 'E']
      item.prompt = `Trage ${fmt(target)} in die Stellenwerte M, HT, ZT, T, H, Z und E ein. Schreibe auch die Nullen.`
      item.lines = [labels.slice(0, 3).flatMap((label, k) => [label + ':', { ...field(digits[k]), width: 48 }]), labels.slice(3).flatMap((label, k) => [label + ':', { ...field(digits[k + 3]), width: 48 }])]
      item.solution = labels.map((label, k) => `${label}: ${digits[k]}`).join('; ') + '. Die Nullen halten die unbesetzten Stellen frei.'
    } else if (level === 'AB_I' && slot % 3 === 1) {
      item.variant = 'word'; const value = digit * 100000 + (digit + 1) * 1000
      const word = `${digitWords[digit]}hundert${digitWords[digit + 1]}tausend`
      item.prompt = `Schreibe das Zahlwort „${word}“ als Zahl. Zerlege sie in HT, ZT und T; H, Z und E sind 0.`
      item.lines = [[field(value)], ['HT:', { ...field(digit), width: 48 }, 'ZT:', { ...field(0), width: 48 }, 'T:', { ...field(digit + 1), width: 48 }]]
      item.solution = `${word} = ${fmt(value)} = ${digit} HT + 0 ZT + ${digit + 1} T. Die letzten drei Stellen sind 0.`
    } else if (level === 'AB_I') {
      const boundaryCase = Math.floor(Math.random() * 4)
      const neighbourN = boundaryCase === 0 ? 1 : boundaryCase === 1 ? 999999 : n
      item.data.n = neighbourN
      item.variant = 'neighbours'; item.prompt = `Bestimme die beiden benachbarten Tausender und Zehntausender, zwischen denen ${fmt(neighbourN)} liegt.`
      item.lines = [['Unterer T:', field(Math.floor(neighbourN / 1000) * 1000)], ['Oberer T:', field(Math.ceil(neighbourN / 1000) * 1000)], ['Unterer ZT:', field(Math.floor(neighbourN / 10000) * 10000)], ['Oberer ZT:', field(Math.ceil(neighbourN / 10000) * 10000)]]
      item.solution = `${fmt(Math.floor(neighbourN / 1000) * 1000)} < ${fmt(neighbourN)} < ${fmt(Math.ceil(neighbourN / 1000) * 1000)}. ${fmt(Math.floor(neighbourN / 10000) * 10000)} < ${fmt(neighbourN)} < ${fmt(Math.ceil(neighbourN / 10000) * 10000)}. Die Tausendernachbarn sind benachbarte Vielfache von 1.000, die Zehntausendernachbarn von 10.000.`
    } else if (level === 'AB_II' && slot % 4 === 3) {
      const sampleCount = (2+Math.floor(Math.random()*4))*10
      item.variant = 'estimateCollection'; item.data.sampleCount=sampleCount; item.space=224
      item.prompt = `Die Lehrkraft stellt eine größere Sammlung gleichartiger kleiner Gegenstände bereit, zum Beispiel trockene Bohnen oder Plättchen. Arbeite im Zahlenraum bis 1.000.000. Zähle eine Vergleichsmenge von ${sampleCount} Gegenständen ab. Schätze damit zuerst die Anzahl der ganzen Sammlung und notiere deine Schätzung. Plane danach zwei verschiedene Wege zum genauen Bestimmen, zum Beispiel gleich große Bündel oder Reihen. Wähle begründet einen Weg und führe ihn aus. Notiere Teilmengen und Rest. Prüfe das Ergebnis mit dem anderen Weg oder einer unabhängigen Nachzählung. Vergleiche Schätzung und Ergebnis. Welcher Weg war übersichtlicher und warum?`
      item.lines = [['Geschätzt:',{answer:'individuell',width:160,height:36}],['Genau:',{answer:'individuell',width:160,height:36}]]
      item.solution = `Individuelle Schätzung und tatsächliche Anzahl, keine vorgegebene Musteranzahl. Vergleichsmenge mit genau ${sampleCount} Gegenständen vor der Schätzung abzählen und auf dieselbe Art von Gegenständen beziehen. Schätzung vor dem vollständigen Zählen festhalten; Abweichung ist erlaubt. Zwei geeignete Zählpläne benennen und Wahl begründen. Bei Bündeln/Reihen: Zahl vollständiger Gruppen mal Gruppengröße plus Rest; jedes Objekt genau einmal, Rest kleiner als Gruppengröße. Ergebnis zwischen 0 und 1.000.000 und durch zweite Methode oder unabhängiges Nachzählen prüfen. Unterschied zur Schätzung und Übersichtlichkeit/Fehleranfälligkeit der Verfahren begründet bewerten. Andere passende Verfahren sowie Zeichnungen und mündliche Begründungen gelten.`
    } else if (level === 'AB_II' && slot % 2 === 0) {
      item.variant = 'roundingError'; item.prompt = `Runde ${fmt(n)} direkt auf Hunderttausender. Ein Kind rundet zuerst auf Tausender und dann auf Hunderttausender. Prüfe beide Wege und begründe, warum die Ergebnisse hier verschieden sind. Welcher Weg erfüllt den ursprünglichen Auftrag?`
      item.lines = [['Direkt:', field(base)], ['Über Tausender:', field(base + 100000)]]
      item.solution = `Direkt: ${fmt(base)}, denn ${fmt(n)} liegt unter der Mitte ${fmt(base + 50000)}. Zuerst auf Tausender ergibt ${fmt(base + 50000)}; danach auf Hunderttausender ${fmt(base + 100000)}, weil die Mitte aufgerundet wird. Zwischengerundete Zahlen können die entscheidende Grenze erreichen. Der Auftrag verlangt direktes Runden; schrittweises Runden ist nicht allgemein gleichwertig.`
    } else if (level === 'AB_II') {
      item.variant = 'carry'; item.prompt = `Ein Kind sagt: Den Nachfolger von ${fmt(target - 1)} bildet man, indem man rechts eine 1 anhängt. Prüfe und verbessere. Erkläre die nötigen Bündelungen in der Stellenwerttafel.`
      item.lines = [['Nachfolger:', field(target)]]
      item.solution = `Nachfolger ist ${fmt(target)}. Man addiert 1 statt eine Ziffer anzuhängen. 10 E werden 1 Z, 10 Z werden 1 H, 10 H werden 1 T, 10 T werden 1 ZT und 10 ZT werden 1 HT. ${target === 1000000 ? 'Hier werden außerdem 10 HT zu 1 M gebündelt.' : 'Die Hunderttausenderstelle wächst um 1.'} Andere schlüssige Darstellungen mit Bündelung gelten.`
    } else if (slot % 2 === 0) {
      item.variant = 'allNumbers'; item.space = 224
      const digits = [digit, digit + 1, digit + 2], values = digits.flatMap(a => digits.filter(b => b !== a).map(b => (a * 100 + b * 10 + digits.find(c => c !== a && c !== b)!) * 1000)).sort((a, b) => a - b)
      item.prompt = `Bilde alle sechsstelligen Zahlen mit den Ziffern ${digits.join(', ')} auf HT, ZT und T. Jede dieser Ziffern wird genau einmal benutzt; H, Z und E sind 0. Ordne die Zahlen aufsteigend und begründe, warum keine fehlt.`
      item.solution = `${values.map(fmt).join('; ')}. Drei Möglichkeiten für HT, danach zwei für ZT, dann genau eine für T: 3 · 2 · 1 = 6. Für jede erste Ziffer sind beide Reihenfolgen der restlichen Ziffern erfasst. Andere vollständige Suchordnungen mit abschließender richtiger Sortierung und Begründung gelten.`
    } else {
      item.variant = 'roundingRange'; item.space = 224
      const lower = Math.max(0, target - 50000), upper = Math.min(1000000, target + 49999)
      item.prompt = `Untersuche alle ganzen Zahlen von 0 bis 1.000.000, die beim Runden auf Hunderttausender ${fmt(target)} ergeben. Nenne die kleinste und größte Zahl, beschreibe alle Zahlen dazwischen und bestimme ihre Anzahl. Begründe die Grenzen und die Vollständigkeit. Regel: Ab der Mitte wird aufgerundet.`
      item.lines = [['Kleinste:', field(lower)], ['Größte:', field(upper)], ['Anzahl:', field(upper - lower + 1)]]
      item.solution = `Alle ganzen Zahlen von ${fmt(lower)} bis ${fmt(upper)} einschließlich; Anzahl ${fmt(upper - lower + 1)}. ${target === 0 ? 'Die untere Grenze des vorgegebenen Zahlenraums ist 0.' : `Die untere Mitte ${fmt(lower)} wird schon zu ${fmt(target)} aufgerundet.`} ${target === 1000000 ? 'Die obere Grenze des vorgegebenen Zahlenraums ist 1.000.000.' : `Ab ${fmt(target + 50000)} würde zum nächsten Hunderttausender aufgerundet, daher endet der Bereich eine Zahl davor.`} Innerhalb dieser Grenzen wird stets zum Ziel gerundet; außerhalb nicht. Bei inklusiven Grenzen zählt man obere Grenze minus untere Grenze plus 1. Andere schlüssige Intervallbegründungen gelten.`
    }
    items.push(item)
  }
  return { id: 1, type: ORIENTATION_MILLION_REASONING, title: `Zahlen bis 1.000.000 untersuchen · ${mode === 'mixed' ? 'AB I–III gemischt' : mode.replace('_', ' ')}`, instruction: 'Nutze Stellenwerte, prüfe Rundungen und begründe deine Suchordnung.', items, solutionItems: items.map(item => item.solution) }
}
