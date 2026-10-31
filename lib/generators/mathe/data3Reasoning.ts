import type { GeneratedTask } from '@/types/tools'
import type { MathDemandMode } from '@/lib/curriculum/mathe/mathDemand'
import type { ReasoningItem } from './doubleHalfReasoning'

export const DATA_3_REASONING = 'daten_entdecken_k3'
export interface Data3Data { a: number; b: number; scale: number; digit: number; draws?: number }
const field = (answer: string | number) => ({ answer: String(answer), width: 110, height: 36 })

export function generateData3Reasoning(count: number, mode: MathDemandMode): GeneratedTask {
  const levels = ['AB_I', 'AB_II', 'AB_III'] as const, counters = { AB_I: 0, AB_II: 0, AB_III: 0 }
  const items: ReasoningItem<Data3Data>[] = []
  for (let i = 0; i < Math.max(1, Math.min(24, Math.floor(count) || 1)); i++) {
    const level = mode === 'mixed' ? levels[i % 3] : mode, slot = counters[level]++
    const a = 2 + Math.floor(Math.random() * 7), b = 1 + Math.floor(Math.random() * 5)
    const scale = (1 + Math.floor(Math.random() * 5)) * 10, digit = 1 + Math.floor(Math.random() * 7)
    const item: ReasoningItem<Data3Data> = { prefix: `${String.fromCharCode(97 + i)})`, level, variant: '', prompt: '', lines: [], solution: '', space: level === 'AB_I' ? 0 : 176, data: { a, b, scale, digit } }
    if (level === 'AB_I' && slot % 2 === 0) {
      item.variant = 'frequency'; item.prompt = `Eine Befragung zum Schulweg ergibt: Bus ${a * scale}, Rad ${b * scale}, zu Fuß ${scale}. Jedes Kind nennt genau einen Weg. Wie viele Kinder sind es insgesamt? Wie viele kommen mit Rad oder zu Fuß?`
      item.lines = [['Insgesamt:', field((a + b + 1) * scale)], ['Rad oder zu Fuß:', field((b + 1) * scale)]]
      item.solution = `Insgesamt ${(a + b + 1) * scale} Kinder; Rad oder zu Fuß ${(b + 1) * scale} Kinder. Die Gruppen überschneiden sich hier nicht.`
    } else if (level === 'AB_I') {
      item.variant = 'classify'; item.prompt = `In einem Beutel sind ${a} rote und ${b} blaue, sonst keine Kugeln. Du ziehst blind eine Kugel. Ordne zu: rot; grün; rot oder blau. Nutze jeweils sicher, möglich oder unmöglich (möglich bedeutet hier: nicht sicher).`
      item.lines = [['Rot:', field('möglich')], ['Grün:', field('unmöglich')], ['Rot oder blau:', field('sicher')]]
      item.solution = 'Rot: möglich; grün: unmöglich; rot oder blau: sicher.'
    } else if (level === 'AB_II' && slot % 4 === 3) {
      const draws=10*(1+Math.floor(Math.random()*2))
      item.variant='varyRealExperiment'; item.data.draws=draws; item.space=272
      item.prompt=`Lege ${a} rote und ${b} blaue gleich große Kugeln oder Plättchen in einen undurchsichtigen Beutel. Sage mit Begründung vorher, welche Farbe wahrscheinlicher ist oder ob beide gleich wahrscheinlich sind. Ziehe ${draws}-mal blind, lege jedes Stück zurück und mische. Führe eine beschriftete Strichliste. Lege danach zusätzlich genau ein rotes Stück hinein; sonst bleibt alles gleich. Vermute und begründe, wie sich die Chance auf Rot ändert. Wiederhole ${draws} Züge mit Zurücklegen und neuer Strichliste. Vergleiche beide Versuche mit einem anderen Kind. Muss Rot im zweiten Versuch tatsächlich öfter vorkommen? Begründe und unterscheide Chance von beobachteter Häufigkeit.`
      item.solution=`Individuelle Vorhersagen und zwei tatsächliche Strichlisten mit je ${draws} Einträgen; keine feste Ergebnisfolge vorgeben. Anfangs ${a} rote und ${b} blaue Stücke: ${a===b?'gleiche Chancen':a>b?'Rot wahrscheinlicher':'Blau wahrscheinlicher'}. Danach ${a+1} rote und ${b} blaue Stücke. Die Chance auf Rot steigt, weil genau eine rote Möglichkeit hinzukommt und die Zahl blauer gleich bleibt. Es muss trotzdem in ${draws} Zügen nicht öfter Rot auftreten; auch eine entgegengesetzte Häufigkeit ist möglich. Nach jedem Zug zurücklegen und mischen, genau eine Bedingung verändern, Ergebnisse getrennt dokumentieren und gemeinsam beurteilen. Andere richtige verbale/zeichnerische Begründungen gelten; Bruchrechnung ist nicht erforderlich.`
    } else if (level === 'AB_III' && slot % 4 === 3) {
      item.variant='realSurveyRepresentations'; item.space=320
      item.prompt='Plane eine anonyme Befragung einer Gruppe aus deiner Klasse zu vier Sportarten. Formuliere eine verständliche Frage mit vier eindeutigen Antwortmöglichkeiten; jede Person wählt genau eine. Führe die Befragung tatsächlich durch und notiere nur Striche, keine Namen. Übertrage die Strichliste in eine beschriftete Häufigkeitstabelle und ein Balken- oder Säulendiagramm mit Nullpunkt und gleichmäßiger Skala. Erfinde zwei verschiedene mathematische Fragen zu Tabelle und Diagramm. Beantworte sie mit Daten und Begründung. Tausche dich mit einem anderen Kind über Fragen, Antworten und passende Darstellung aus. Prüft, ob alle drei Darstellungen dieselben Daten enthalten und jede Stimme genau einmal gezählt wurde. Notiere, wie viele Personen du befragt hast. Nutze bei Bedarf zusätzliches Papier für Diagramm und Antworten.'
      item.solution='Individuelle tatsächliche Befragungsdaten, keine erfundene Musterverteilung. Vier unterscheidbare Antwortmöglichkeiten; jede Person genau einmal, keine Namen erfassen. Nichtnegative ganze Häufigkeiten einschließlich 0 und Gleichständen zulassen. Summe aller Häufigkeiten muss der dokumentierten Personenzahl entsprechen. Strichliste, Tabelle und Diagramm müssen dieselben vier Anzahlen enthalten, mit eindeutiger Beschriftung, Nullpunkt und einheitlicher Skala. Zwei unterschiedliche beantwortbare Fragen zu den Darstellungen mit passenden Rechnungen/Antworten und Begründung; z. B. Gesamtheit, Unterschied oder gemeinsame Anzahl zweier Kategorien. Austausch und wechselseitige Kontrolle tatsächlich durchführen. Eine kleine Gruppe belegt keine gleichen Vorlieben der ganzen Schule. Andere geeignete Darstellungen/Fragen gelten.'
    } else if (level === 'AB_II' && slot % 2 === 0) {
      item.variant = 'scaleError'; item.prompt = `Ein Säulendiagramm beginnt bei 0. Ein Skalenabstand steht für ${scale} Kinder. Eine Säule reicht genau ${a} Abstände hoch. Ein Kind liest ${a} Kinder ab. Prüfe, verbessere und begründe. Beschreibe auch, wie sich die Höhe in Abständen ändert, wenn jeder Abstand doppelt so viele Kinder darstellt und die Anzahl der Kinder gleich bleibt.`
      item.lines = [['Richtige Anzahl:', field(a * scale), 'Kinder']]
      item.solution = `${a} · ${scale} = ${a * scale} Kinder. Die Abstände müssen mit der Schrittweite multipliziert werden. Bei doppelter Schrittweite (${2 * scale} Kinder) wird die Höhe halb so groß: ${String(a / 2).replace('.', ',')} Abstände. Ein halber Abstand ist zulässig. Die Kinderzahl bleibt gleich. Andere schlüssige Erklärungen gelten.`
    } else if (level === 'AB_II') {
      item.variant = 'bagError'; item.prompt = `Beutel A enthält ${a} rote und ${a} blaue Kugeln. Beutel B enthält ${a + b} rote und ${a + b} blaue Kugeln. Alle Kugeln sind gleich groß und werden gut gemischt. Ein Kind sagt: In B ist Rot wahrscheinlicher, weil mehr rote Kugeln darin sind. Prüfe und begründe ohne Versuch. Wird bei mehreren Ziehungen aus A mit Zurücklegen sicher jedes zweite Mal Rot gezogen? Begründe.`
      item.solution = 'In beiden Beuteln sind gleich viele rote wie blaue Kugeln, also ist Rot jeweils genauso wahrscheinlich wie Blau. B hat zwar mehr rote, aber auch entsprechend mehr blaue Kugeln. Die Chance auf Rot ist in beiden Beuteln gleich. Bei Ziehungen mit Zurücklegen ist keine abwechselnde Folge garantiert; zum Beispiel können zweimal nacheinander blaue Kugeln gezogen werden. Andere schlüssige Verhältnisbegründungen und mögliche Gegenbeispiele gelten.'
    } else if (slot % 2 === 0) {
      item.variant = 'allCodes'; item.space = 224
      const digits = [digit, digit + 1, digit + 2]
      const codes = digits.flatMap(x => digits.filter(y => y !== x).map(y => `${x}${y}`))
      item.prompt = `Bilde zweistellige Zahlencodes aus ${digits.join(', ')}. Jede Ziffer darf im Code höchstens einmal vorkommen. Die Reihenfolge zählt: vertauschte Ziffern ergeben einen anderen Code. Finde alle Codes und ordne sie. Begründe die Vollständigkeit. Wie viele Codes kämen hinzu, wenn dieselbe Ziffer zweimal erlaubt wäre? Begründe.`
      item.lines = [['Zusätzliche Codes:', field(3)]]
      item.solution = `${codes.join(', ')}: sechs Codes. Jede der drei ersten Ziffern wird mit jeder der zwei anderen zweiten Ziffern verbunden: 3 · 2 = 6. Bei Wiederholung kommen ${digits.map(x => `${x}${x}`).join(', ')} hinzu: drei weitere, insgesamt 3 · 3 = 9. Andere vollständige Ordnungen mit Begründung gelten.`
    } else if (level === 'AB_III' && slot % 8 === 5) {
      item.variant = 'externalTimetables'; item.space = 144
      item.prompt = 'Untersucht zu zweit zwei echte Fahrplanquellen, etwa einen Aushang und eine Fahrplanauskunft, die eure Lehrkraft bereitstellt. Wählt dieselbe Haltestelle, Richtung und denselben Gültigkeitstag sowie ein Zeitfenster mit mindestens drei Abfahrten. Notiert auf Zusatzpapier je Quelle Herausgeber, Stand/Gültigkeit und Zeitfenster. Sammelt alle Abfahrtszeiten darin getrennt in zwei Tabellen. Zählt für jede Stundengruppe im Zeitfenster die Abfahrten je Quelle und zeichnet zwei beschriftete Säulendiagramme mit gleicher Skala und Nullpunkt. Berechnet aus jeder Quelle zwei aufeinanderfolgende Warteabstände in Minuten; notiert Start, Ende und Rechenweg. Vergleicht Zeiten, Häufigkeiten und Abstände mit einem anderen Team. Stimmen die Quellen überein? Erklärt Abweichungen, etwa andere Gültigkeit oder fehlende Fahrten, anhand der Quellen; kennzeichnet ungeklärte Unterschiede. Begründet, welche Angaben ihr für eure Fahrt verwenden würdet.'
      item.solution = 'Individuelle Originalquellen und Werte, keine erfundenen Fahrplandaten. Haltestelle, Richtung, Tag und Zeitfenster müssen übereinstimmen; Gültigkeit prüfen. Alle Abfahrten im gewählten Fenster genau einmal je Quelle erfassen. Stundengruppen eindeutig bilden: z. B. 8:00 bis vor 9:00; Randstunden nur im gewählten Fenster zählen. Summe der Säulenhäufigkeiten entspricht der Tabellenzahl. Gleiche Diagrammskalen erlauben Vergleich. Warteabstand = spätere minus frühere Abfahrtszeit, nötigenfalls über die Stundengrenze; Minuten mit Einheit angeben. Gleiche Quellenangaben dürfen gleiche Ergebnisse liefern. Unterschiede mit konkreten Belegen und dem anderen Team besprechen, ungeklärte Widersprüche nicht erfinden oder still korrigieren. Für die Fahrt passende gültige Angaben begründet auswählen; Originalquellen zur Prüfung aufbewahren.'
    } else {
      item.variant = 'ownSurvey'; item.space = 224
      const total = a + b + 1
      item.prompt = `Plane eine anonyme Befragung von ${total} Kindern zu drei Sportarten. Jedes Kind soll genau eine Lieblingssportart nennen. Formuliere eine eindeutige Frage mit drei Antwortmöglichkeiten. Erfinde eine passende Häufigkeitstabelle und zwei damit beantwortbare Fragen samt Antworten. Erkläre, woran man eine passende Tabelle erkennt. Beweist sie, dass alle Kinder deiner Schule dieselben Vorlieben haben? Begründe.`
      item.solution = `Zum Beispiel: Welche dieser Sportarten magst du am liebsten: Fußball, Schwimmen oder Turnen? Tabelle: Fußball ${a}, Schwimmen ${b}, Turnen 1. Summe ${total}; jede Häufigkeit ist eine ganze Zahl ab 0 und jedes Kind wird genau einmal gezählt. Beispiel-Fragen: Wie viele nennen Fußball? ${a}. Wie viele nennen Schwimmen oder Turnen? ${b + 1}. Andere drei Sportarten, nichtnegative ganzzahlige Verteilungen mit Summe ${total} und zwei passende Fragen/Antworten gelten. Die Befragung beschreibt nur diese ${total} Kinder; daraus folgt keine sichere Aussage über alle Kinder der Schule. Eigene plausible Begründungen gelten.`
    }
    items.push(item)
  }
  return { id: 1, type: DATA_3_REASONING, title: `Daten und Zufall untersuchen · ${mode === 'mixed' ? 'AB I–III gemischt' : mode.replace('_', ' ')}`, instruction: 'Werte Angaben aus, prüfe Aussagen und begründe systematisch.', items, solutionItems: items.map(item => item.solution) }
}
