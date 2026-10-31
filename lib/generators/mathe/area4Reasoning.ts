import type { GeneratedTask } from '@/types/tools'
import type { MathDemandMode } from '@/lib/curriculum/mathe/mathDemand'
import type { ReasoningItem } from './doubleHalfReasoning'

export const AREA_4_REASONING = 'flaechen_entdecken_k4'
export interface Area4Data { a: number; b: number; scale?: number; pairs?: number[][] }
const rand = (min: number, max: number) => min + Math.floor(Math.random() * (max - min + 1))
const blank = (answer: number) => ({ answer: String(answer), width: 80, height: 36 })

export function generateArea4Reasoning(count: number, mode: MathDemandMode): GeneratedTask {
  const items: ReasoningItem<Area4Data>[] = [], levels = ['AB_I', 'AB_II', 'AB_III'] as const
  const counters = { AB_I: 0, AB_II: 0, AB_III: 0 }
  for (let i = 0; i < Math.max(1, Math.min(24, Math.floor(count) || 1)); i++) {
    const level = mode === 'mixed' ? levels[i % 3] : mode, slot = counters[level]++
    const a = rand(4, 7), b = rand(2, 3)
    const item: ReasoningItem<Area4Data> = { prefix: `${String.fromCharCode(97 + i)})`, level, variant: '', prompt: '', lines: [], solution: '', space: 260, data: { a, b } }
    if (level === 'AB_I' && slot % 2 === 0) {
      item.variant = 'drawRectangle'
      item.prompt = `Zeichne mit Lineal und Geodreieck ein Rechteck mit ${a} cm und ${b} cm Seitenlänge in den freien Raum. Beschrifte die Seiten. Berechne Umfang und Flächeninhalt mit passenden Einheiten.`
      item.lines = [['Umfang (cm):', blank(2 * (a + b))], ['Fläche (cm²):', blank(a * b)]]
      item.solution = `Rechteck: gegenüberliegende Seiten jeweils ${a} cm und ${b} cm, vier rechte Winkel. u = 2 · (${a} + ${b}) cm = ${2 * (a + b)} cm. A = ${a} · ${b} cm² = ${a * b} cm². Lage der Zeichnung beliebig; Längen und rechte Winkel müssen stimmen.`
    } else if (level === 'AB_I') {
      const radius = rand(1, 3); item.variant = 'drawCircle'; item.data = { a: radius, b: radius * 2 }
      item.prompt = `Zeichne mit dem Zirkel einen Kreis mit Radius ${radius} cm. Markiere den Mittelpunkt M, einen Radius und einen Durchmesser. Beschrifte sie und ergänze die Länge des Durchmessers.`
      item.lines = [['Durchmesser (cm):', blank(radius * 2)]]
      item.solution = `Zirkelöffnung ${radius} cm; jeder Kreispunkt ist ${radius} cm von M entfernt. Radius: Strecke von M zum Kreis. Durchmesser: Strecke zwischen zwei Kreispunkten durch M, Länge ${radius * 2} cm. Es gilt d = 2 · r. Jede Lage mit diesen Eigenschaften gilt.`
    } else if (level === 'AB_II' && slot % 3 === 0) {
      item.variant = 'samePerimeter'; item.space = 180
      item.prompt = `Rechteck A hat Seiten ${a} cm und ${b} cm, Rechteck B hat Seiten ${a - 1} cm und ${b + 1} cm. Ein Kind behauptet: „Gleicher Umfang bedeutet gleiche Fläche.“ Prüfe beide Umfänge und Flächen und begründe deine Entscheidung. Falls die Flächen hier gleich sind, suche ein Gegenbeispiel mit demselben Umfang.`
      item.lines = [['Umfang A/B (cm):', blank(2 * (a + b))], ['Fläche A (cm²):', blank(a * b), 'B (cm²):', blank((a - 1) * (b + 1))]]
      item.solution = `Beide Umfänge sind ${2 * (a + b)} cm: Eine Seite wird um 1 cm kürzer, die andere um 1 cm länger. A hat ${a * b} cm², B hat ${(a - 1) * (b + 1)} cm². Gleicher Umfang legt die Fläche nicht fest. ${a - b - 1 > 0 ? `Hier ist B um ${a - b - 1} cm² größer.` : 'Hier sind nur die Seiten vertauscht und die Flächen gleich; dieses Beispiel allein widerlegt die allgemeine Behauptung noch nicht. Ein anderes Rechteck mit demselben Umfang und Seiten 1 cm und ' + (a + b - 1) + ' cm hat ' + (a + b - 1) + ' cm² und widerlegt sie.'} Andere schlüssige Vergleiche gelten.`
    } else if (level === 'AB_II' && slot % 3 === 1) {
      const scale = rand(1, 2) * 100, realA = a * scale / 100, realB = b * scale / 100
      item.variant = 'scaleError'; item.data = { a, b, scale }
      item.prompt = `Ein Raum ist ${realA} m lang und ${realB} m breit. Maßstab 1:${scale}. Ein Kind zeichnet die Länge ${a * 10} cm. Prüfe und verbessere: Wie viel cm in Wirklichkeit entsprechen 1 cm im Plan? Berechne beide Planseiten und zeichne den richtigen Plan mit Lineal und Geodreieck.`
      item.lines = [['Planlänge (cm):', blank(a), 'Planbreite (cm):', blank(b)]]
      item.solution = `1 cm im Plan entspricht ${scale} cm in Wirklichkeit. ${realA} m = ${realA * 100} cm; geteilt durch ${scale} ergibt ${a} cm. ${realB} m = ${realB * 100} cm; geteilt durch ${scale} ergibt ${b} cm. Planrechteck ${a} cm × ${b} cm, vier rechte Winkel. ${a * 10} cm ist zehnmal zu lang. Einheiten zuerst angleichen; Maßstabszahl gibt das Verhältnis der Längen an.`
      item.prompt += ' Danach vor Ort: Erstellt zu zweit auf Zusatzpapier einen Lageplan eures Klassenraums von oben (Skizze ohne Maßstab). Tragt Tür, Tafel und drei feste Gegenstände ein; erklärt eure Zeichen in einer Legende. Markiert Start und Ziel und zeichnet einen freien Weg dazwischen. Richtet den Plan im Raum aus. Ein anderes Kind folgt allein eurem Plan vom Start zum Ziel. Vergleicht Plan und Wirklichkeit: Was half beim Orientieren? Verbessert unklare Stellen und prüft den Weg erneut.'
      item.solution += ' Praktischer Teil: individuelle Lagepläne. Tür, Tafel und drei feste Gegenstände müssen in ihren gegenseitigen Lagen zur Wirklichkeit passen; Zeichen und Legende stimmen überein. Start, Ziel und durchgehend begehbarer Weg sind eindeutig. Plan anhand mindestens zweier fester Bezugspunkte ausrichten; das prüfende Kind erreicht das Ziel anhand des Plans. Orientierungshilfe und nötige Korrekturen mit Bezug auf den tatsächlichen Versuch erklären, verbesserten Weg erneut prüfen. Die freie Skizze benötigt keinen Maßstab; die Maßstabsrechnung oben bleibt davon getrennt.'
    } else if (level === 'AB_II') {
      const radius = rand(1, 3); item.variant = 'radiusError'; item.data = { a: radius, b: radius * 2 }; item.space = 260
      item.prompt = `Ein Kreis soll Durchmesser ${radius * 2} cm haben. Ein Kind öffnet den Zirkel auf ${radius * 2} cm. Erkläre den Fehler. Bestimme den Radius und den Durchmesser des so gezeichneten falschen Kreises. Zeichne anschließend den richtigen Kreis mit Mittelpunkt, Radius und Durchmesser.`
      item.lines = [['Richtiger Radius (cm):', blank(radius)], ['Falscher Durchmesser (cm):', blank(radius * 4)]]
      item.solution = `Die Zirkelöffnung ist der Radius. Richtig sind ${radius} cm Radius und ${radius * 2} cm Durchmesser. Die gewählte Öffnung ${radius * 2} cm erzeugt dagegen Radius ${radius * 2} cm und Durchmesser ${radius * 4} cm. Richtig zeichnen: Zirkelöffnung ${radius} cm, M markieren, Radius bis zum Kreis und Durchmesser durch M eintragen. Es gilt d = 2 · r.`
    } else {
      const areaCase = slot % 2 === 1, target = areaCase ? rand(2, 6) * rand(2, 6) : rand(6, 14), pairs: number[][] = []
      for (let x = 1; x <= target; x++) for (let y = x; y <= target; y++) if (areaCase ? x * y === target : x + y === target) pairs.push([x, y])
      item.variant = areaCase ? 'allAreaRectangles' : 'allPerimeterRectangles'; item.data = { a: target, b: 0, pairs }; item.space = 280
      item.prompt = `Finde alle Rechtecke mit ganzzahligen Seitenlängen in cm und ${areaCase ? `Flächeninhalt ${target} cm²` : `Umfang ${target * 2} cm`}. Quadrate sind erlaubt; Drehungen zählen als dasselbe Rechteck. Notiere alle Seitenpaare und jeweils ${areaCase ? 'den Umfang' : 'die Fläche'}. Begründe die Vollständigkeit und bestimme ${areaCase ? 'den kleinsten Umfang' : 'die größte Fläche'}.`
      const best = areaCase ? Math.min(...pairs.map(([x, y]) => 2 * (x + y))) : Math.max(...pairs.map(([x, y]) => x * y))
      item.solution = `${pairs.map(([x, y]) => `${x} cm × ${y} cm: ${areaCase ? `u = ${2 * (x + y)} cm` : `A = ${x * y} cm²`}`).join('; ')}. ${areaCase ? `Kleinster Umfang: ${best} cm.` : `Größte Fläche: ${best} cm².`} Es genügt, die kürzere Seite ab 1 zu prüfen: ${areaCase ? `Die andere Seite muss ${target} geteilt durch die kürzere Seite sein und ganzzahlig bleiben.` : `Die beiden Seiten müssen zusammen ${target} cm ergeben.`} Sobald die erste Seite größer als die zweite wird, wiederholen sich gedrehte Rechtecke. Damit ist die Liste vollständig. Andere vollständige Ordnungen mit schlüssiger Begründung gelten.`
    }
    items.push(item)
  }
  return { id: 1, type: AREA_4_REASONING, title: `Flächen, Maßstab und Kreis untersuchen · ${mode === 'mixed' ? 'AB I–III gemischt' : mode.replace('_', ' ')}`, instruction: 'Du brauchst Lineal, Geodreieck und Zirkel. Zeichne im freien Raum und begründe deine Antworten.', items, solutionItems: items.map(item => item.solution) }
}
