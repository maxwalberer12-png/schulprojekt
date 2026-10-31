import type { GeneratedTask } from '@/types/tools'
import type { MathDemandMode } from '@/lib/curriculum/mathe/mathDemand'
import type { ReasoningItem } from './doubleHalfReasoning'

export const LENGTH_3_REASONING = 'laengen_entdecken_k3'
export interface Length3Data { metres: number; centimetres: number; total: number; object?: string }
const field = (answer: number | string) => ({ answer: String(answer), width: 88, height: 36 })
const decimal = (cm: number) => `${Math.floor(cm / 100)},${String(cm % 100).padStart(2, '0')}`

export function generateLength3Reasoning(count: number, mode: MathDemandMode): GeneratedTask {
  const levels = ['AB_I', 'AB_II', 'AB_III'] as const, counters = { AB_I: 0, AB_II: 0, AB_III: 0 }
  const items: ReasoningItem<Length3Data>[] = []
  for (let i = 0; i < Math.max(1, Math.min(24, Math.floor(count) || 1)); i++) {
    const level = mode === 'mixed' ? levels[i % 3] : mode, slot = counters[level]++
    const metres = 1 + Math.floor(Math.random() * 8), centimetres = Math.floor(Math.random() * 10), total = metres * 100 + centimetres
    const item: ReasoningItem<Length3Data> = { prefix: `${String.fromCharCode(97 + i)})`, level, variant: '', prompt: '', lines: [], solution: '', space: level === 'AB_I' ? 0 : 176, data: { metres, centimetres, total } }
    if (level === 'AB_I' && slot % 2 === 0) {
      item.variant = 'notations'
      item.prompt = `Schreibe ${metres} m ${centimetres} cm als Kommazahl in m und als ganze Zahl in mm.`
      item.lines = [[field(decimal(total)), 'm =', field(total * 10), 'mm']]
      item.solution = `${decimal(total)} m = ${total} cm = ${total * 10} mm. 1 m = 100 cm; 1 cm = 10 mm.`
    } else if (level === 'AB_I') {
      item.variant = 'kilometre'
      const part = centimetres * 100
      item.prompt = `Von 1 km sind ${part} m gegangen. Wie viele Meter fehlen?`
      item.lines = [['Es fehlen:', field(1000 - part), 'm']]
      item.solution = `1 km = 1.000 m; 1.000 m − ${part} m = ${1000 - part} m.`
      item.space = 144
      item.prompt += ' Messt danach gemeinsam mit der Lehrkraft eine echte Strecke von 1 km: Wählt einen geeigneten Weg oder eine Schulhofrunde und einen Meterzähler (Messrad). Prüft dessen Anzeige an einer mit Maßband gemessenen 10-m-Strecke. Markiert Start und Messabschnitte; rollt ohne Abheben oder Abkürzen. Notiert auf Zusatzpapier jeden Abschnitt in m und die laufende Summe. Bei Runden zuerst die Rundenlänge messen, volle Runden zählen und den Rest bis 1.000 m gesondert messen. Markiert das Ziel bei insgesamt 1.000 m. Prüft eure Aufzeichnungen zu zweit und besprecht mögliche Messabweichungen.'
      item.solution += ' Praktischer Teil: individuelle Wegabschnitte, keine erfundenen Messwerte. Messrad an 10 m prüfen und gegebenenfalls nach Geräteanleitung einstellen. Abschnitte lückenlos und ohne Doppelzählung messen; ihre Summe muss 1.000 m = 1 km ergeben. Bei Runden gilt: Anzahl voller Runden · gemessene Rundenlänge + gemessene Reststrecke = 1.000 m. Rest kleiner als eine Runde, bei genauem Aufgehen 0 m; letzte Strecke am Messrad ablesen. Gemeinsame Kontrolle von Abschnittsliste, Rundenanzahl und Summe; Abweichungen etwa durch schiefes Rollen oder ungenaue Startpunkte erklären und nachmessen. Eine berechnete Rundenzahl allein ersetzt die reale Messung nicht.'
    } else if (level === 'AB_II' && slot % 4 === 3) {
      const object=['einer Heftkante','deines Radiergummis','eines Papierstreifens'][Math.floor(Math.random()*3)]
      item.variant='measureMillimetres'; item.data.object=object; item.space=208
      item.prompt=`Miss die Länge ${object}. Wähle zuerst selbst eine kleine Längeneinheit, zum Beispiel die Breite eines Papierstreifens. Lege sie ohne Lücken und ohne Überlappung an und notiere Maßzahl, Einheit und nötiges Reststück. Miss danach mit einem passenden Lineal ungefähr auf ganze Millimeter. Notiere das Ergebnis in mm und gemischt in cm und mm; schreibe die Länge auch in cm mit Komma. Vergleiche beide Messweisen: Welche ist genauer oder besser mit Ergebnissen anderer Kinder vergleichbar? Begründe.`
      item.lines=[['Eigene Einheit:',{answer:'individuell',width:240,height:36}],['Lineal:',field('individuell'),'mm'],['Gemischt:',field('individuell'),'cm',field('individuell'),'mm'],['Mit Komma:',field('individuell'),'cm']]
      item.solution='Individuelle Messwerte am tatsächlichen Gegenstand. Eigene Einheit gleichmäßig ohne Lücken/Überlappung wiederholen, volle Einheiten und Rest notieren. Lineal: Nullmarke am Anfang, gerade anlegen und Endpunkt auf ganze mm ablesen. Für n mm gilt: ganze Zentimeter plus Restmillimeter, Rest von 0 bis 9; in cm steht die Millimeterziffer nach dem Komma. Wertgleichheit der drei Standardangaben prüfen. Selbst gewählte Einheiten sind verfügbar, aber unterschiedlich groß; standardisierte mm erleichtern Vergleich und genaue Angabe. Abweichungen mit Ansatz-/Ablesefehlern begründen. Keine feste Heft-/Radiergummilänge als einzig richtige Lösung verlangen.'
    } else if (level === 'AB_III' && slot % 4 === 3) {
      item.variant='estimateRealLength'; item.space=256
      item.prompt='Wähle eine längere Strecke im Klassenraum oder Schulflur. Stelle zunächst mit Metermaß oder Maßband eine Strecke von 1 m her. Nutze diese Bezugsgröße, um die längere Strecke in m und cm zu schätzen. Notiere und begründe deine Schätzung, bevor du vollständig misst. Wähle danach ein geeignetes Messgerät und miss nach. Notiere m und cm sowie Meter mit Komma. Vergleiche Schätzung und Messung. Wie könntest du das Ergebnis unabhängig prüfen? Erkläre auch, warum die Wahl eines sehr kurzen Lineals mehr Ansatzfehler verursachen kann.'
      item.lines=[['Geschätzt:',field('individuell'),'m',field('individuell'),'cm'],['Gemessen:',field('individuell'),'m',field('individuell'),'cm'],['Mit Komma:',field('individuell'),'m']]
      item.solution='Individuelle Strecke und Werte. Erst 1 m als Bezugsgröße sachgerecht herstellen und damit die größere Strecke vergleichen; Schätzung vor vollständiger Messung begründet festhalten. Danach Metermaß/Maßband lückenlos und gerade anlegen, Teilstrecken/Rest dokumentieren. Zentimeteranteil von 0 bis 99; Meter mit zwei Nachkommastellen muss denselben Wert ausdrücken. Schätzabweichung zulassen und beschreiben. Unabhängige Prüfung z. B. erneut in Gegenrichtung, durch ein anderes Kind oder mit anderem Messgerät. Ein kurzes Lineal braucht mehr Ansätze; kleine Lücken/Überlappungen können sich summieren. Geeignete andere Vorgehensweisen gelten.'
      item.prompt += ' Wiederhole dies für zwei weitere Strecken. Führe auf Zusatzpapier eine Tabelle mit Streckenname, Schätzung und Messwert für alle drei Strecken. Ordne zuerst die Schätzungen, dann die Messwerte von kurz nach lang; gleiche Längen dürfen denselben Rang haben. Verwende zum Vergleichen dieselbe Einheit. Beschreibe mit kürzer als, länger als oder gleich lang wie. Vergleicht zu zweit beide Reihenfolgen, begründet Unterschiede und messt bei Zweifeln erneut.'
      item.solution += ' Zusatzpapier: drei eindeutig benannte Strecken, jeweils Schätzung vor Messung und tatsächlicher Messwert. Für die Messwertordnung alle Werte z. B. in cm umwandeln und aufsteigend ordnen; bei gleichen Werten Gleichheit zulassen. Sprachliche Vergleiche müssen zu den Werten passen. Schätzreihenfolge darf von der Messwertreihenfolge abweichen. Abweichungen gemeinsam anhand der Bezugsgröße und Messweise erklären, zweifelhafte Werte nachmessen und gegebenenfalls Tabelle und Ordnung korrigieren. Ohne reale Werte keine feste Reihenfolge vorgeben.'
    } else if (level === 'AB_II' && slot % 2 === 0) {
      item.variant = 'decimalError'
      item.prompt = `Ein Kind schreibt: ${metres} m 5 cm = ${metres},5 m. Prüfe und verbessere. Erkläre, welche Länge ${metres},5 m tatsächlich bedeutet.`
      item.lines = [['Richtig:', field(`${metres},05`), 'm']]
      item.solution = `Richtig: ${metres} m 5 cm = ${metres},05 m. ${metres},5 m bedeutet ${metres} m 50 cm. Ein Zehntelmeter sind 10 cm, ein Hundertstelmeter ist 1 cm. Die Null hält die Zehntelstelle frei.`
    } else if (level === 'AB_II') {
      item.variant = 'mixedSum'
      item.prompt = `Ein Band von ${decimal(total)} m wird mit einem 95 cm langen Band ohne Überlappung verbunden. Rechne in cm und gib das Ergebnis in m und cm an. Erkläre, weshalb man nicht einfach die Maßzahlen mit verschiedenen Einheiten addieren darf.`
      item.lines = [['Gesamt:', field(Math.floor((total + 95) / 100)), 'm', field((total + 95) % 100), 'cm']]
      item.solution = `${total} cm + 95 cm = ${total + 95} cm = ${Math.floor((total + 95) / 100)} m ${(total + 95) % 100} cm. Erst gleiche Einheiten verwenden: Meter und Zentimeter bezeichnen unterschiedlich große Einheiten. Andere richtige Rechenwege mit Erklärung gelten.`
    } else if (slot % 2 === 0) {
      item.variant = 'allBands'; item.space = 224
      const target = metres + 2
      item.prompt = `Du verbindest zwei Bänder ohne Überlappung zu ${target} m. Jedes Band ist mindestens 50 cm lang; alle Längen sind Vielfache von 50 cm. Finde alle Längenpaare. Vertauschte Bänder zählen als dasselbe Paar. Ordne deine Ergebnisse und begründe, warum keines fehlt.`
      const pairs = Array.from({ length: target }, (_, n) => `${decimal((n + 1) * 50)} m + ${decimal(target * 100 - (n + 1) * 50)} m`)
      item.solution = `${pairs.join('; ')}. Das kürzere Band wächst von 50 cm bis ${target * 50} cm in 50-cm-Schritten; das andere ergänzt auf ${target} m. Danach entstehen nur vertauschte Paare. So sind alle ${target} Paare erfasst. Andere vollständige Ordnungen mit Begründung gelten.`
    } else {
      item.variant = 'unitRule'; item.space = 224
      item.prompt = 'Behauptung: Bei derselben Länge ist die Maßzahl in mm immer zehnmal so groß wie die Maßzahl in cm. Prüfe an zwei eigenen verschiedenen Längen, auch mit Restmillimetern. Begründe allgemein. Gilt derselbe Faktor von m zu cm? Begründe.'
      item.solution = 'Beispiele: 2 cm = 20 mm und 2,5 cm = 25 mm. Jeder Zentimeter besteht aus 10 Millimetern; daher ist die Maßzahl in mm zehnmal so groß, auch bei Restmillimetern. Von m zu cm gilt Faktor 100, weil jeder Meter aus 100 Zentimetern besteht. Andere zwei verschiedene richtige Beispiele und schlüssige allgemeine Begründungen gelten. Beispiele allein ersetzen die allgemeine Begründung nicht.'
    }
    items.push(item)
  }
  return { id: 1, type: LENGTH_3_REASONING, title: `Längen untersuchen · ${mode === 'mixed' ? 'AB I–III gemischt' : mode.replace('_', ' ')}`, instruction: 'Rechne mit passenden Einheiten. Prüfe Aussagen und begründe deine Entdeckungen.', items, solutionItems: items.map(item => item.solution) }
}
