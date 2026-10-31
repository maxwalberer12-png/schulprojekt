import type { GeneratedTask } from '@/types/tools'
import type { MathDemandMode } from './zerlegungAnforderungsbereiche'
import type { ReasoningItem, ReasoningSegment } from './doubleHalfReasoning'

export const FORMS_REASONING = 'formen_entdecken'
export const SPACE_REASONING = 'lage_entdecken'
export type ShapeName = 'Kreis' | 'Dreieck' | 'Quadrat'
export interface GeometryMaterial { kind: 'shapes' | 'grid' | 'action'; shapes?: ShapeName[]; start?: number; end?: number; path?: ('rechts' | 'links' | 'oben' | 'unten')[]; directions?: string[] }
const blank = (answer: string | number, width = 48): ReasoningSegment => ({ answer: String(answer), width, height: 40 })
const names: ShapeName[] = ['Kreis', 'Dreieck', 'Quadrat']

export function generateGeometryReasoning(count: number, mode: MathDemandMode, kind: 'forms' | 'space'): GeneratedTask {
  const levels = ['AB_I', 'AB_II', 'AB_III'] as const, counters = { AB_I: 0, AB_II: 0, AB_III: 0 }
  const items: ReasoningItem<GeometryMaterial>[] = []
  for (let i = 0; i < Math.max(1, Math.min(24, Math.floor(count) || 1)); i++) {
    const level = mode === 'mixed' ? levels[i % 3] : mode, slot = counters[level]++
    const item: ReasoningItem<GeometryMaterial> = { prefix: `${String.fromCharCode(97 + i)})`, level, variant: '', prompt: '', lines: [], solution: '', space: level === 'AB_I' ? 0 : 128, data: { kind: kind === 'forms' ? 'shapes' : 'grid' } }
    if (kind === 'forms') {
      const first = Math.floor(Math.random() * 3), second = (first + 1 + Math.floor(Math.random() * 2)) % 3
      if (level === 'AB_I' && slot % 6 === 3) {
        item.variant = 'copyFigure'; item.data.shapes = [names[first]]; item.space = 288
        item.prompt = 'Zeichne die Vorlage viermal auf ein Zusatzblatt: auf Kästchenpapier einmal frei Hand und einmal mit Lineal; auf Papier ohne Kästchen ebenfalls einmal frei Hand und einmal mit Lineal. Beim Kreis hilft dir ein runder Gegenstand statt des Lineals. Vergleiche jede Zeichnung mit der Vorlage: Form, Größe und Lage. Erzähle einem anderen Kind, wobei die Kästchen geholfen haben. Lass dir den Auftrag bei Bedarf vorlesen.'
        item.solution = `Vier Nachzeichnungen der Vorlage ${names[first]}: mit und ohne Kästchenhilfe, jeweils frei und mit Werkzeug. Beim Kreis ist eine runde Schablone statt eines Lineals sinnvoll. Form, Größe und Lage mit der Vorlage vergleichen, Abweichungen benennen und bei Bedarf verbessern. Kästchen helfen beim Ausrichten, Abzählen und Vergleichen von Abständen. Individuelle Zeichnungen und mündliche Erklärungen gelten; Freihandzeichnungen müssen nicht werkzeuggenau sein.`
      } else if (level === 'AB_II' && slot % 6 === 4) {
        item.variant = 'createSymmetry'; item.data = { kind: 'action' }; item.space = 256
        item.prompt = 'Falte ein Blatt und zeichne auf eine Hälfte eine eigene Form bis an die Faltkante. Übertrage sie durch Durchpausen auf die andere Hälfte. Öffne das Blatt und markiere die Faltlinie. Prüfe durch erneutes Falten oder mit einem Spiegel, ob die Hälften genau passen. Beschreibe einem anderen Kind deine Figur mit beiden Wörtern: achsensymmetrisch und Symmetrieachse. Lass dir den Auftrag bei Bedarf vorlesen.'
        item.solution = 'Individuelle Figur mit zwei spiegelbildlichen Hälften. Beim Durchpausen bleibt das Blatt gefaltet; beide Hälften liegen anschließend beim Falten genau aufeinander. Die markierte Faltlinie ist eine Symmetrieachse. Die Figur ist achsensymmetrisch, weil ihre Hälften beim Falten an dieser Achse zur Deckung kommen. Beide Begriffe selbst auf die eigene Figur beziehen, Abweichungen gegebenenfalls verbessern. Passende Zeichnungen und mündliche Erklärungen gelten.'
      } else if (level === 'AB_III' && slot % 4 === 2) {
        item.variant = 'bodyPatterns'; item.data = { kind: 'action' }; item.space = 256
        item.prompt = 'Nimm Würfel und Zylinder als Modelle. Lege eine eigene Reihe mit einem Baustein, der sich mindestens dreimal wiederholt. Ein anderes Kind legt mit denselben Körperarten eine andere Musterreihe. Zeichnet oder beschreibt eure Reihen und markiert jeweils den Baustein. Setzt die Reihe des anderen um einen Baustein fort. Vergleicht eure Vorgehensweisen: Wie habt ihr den Baustein gefunden und geprüft? Würdigt eine hilfreiche Idee des anderen Kindes. Lass dir den Auftrag bei Bedarf vorlesen.'
        item.solution = 'Individuelle Körperreihen mit jeweils mindestens drei vollständigen Wiederholungen, zum Beispiel Würfel–Zylinder und Würfel–Zylinder–Zylinder als unterschiedliche Bausteine. Eigene Reihen beschreiben/skizzieren, Bausteine markieren und fremde Reihe regelgerecht um einen ganzen Baustein fortsetzen. Vorgehensweisen ausdrücklich vergleichen, etwa Abgrenzen eines Bausteins und Abgleichen jeder Wiederholung; eine hilfreiche fremde Idee benennen. Andere gültige Körpermuster und nachvollziehbare mündliche Erklärungen gelten.'
      } else if (level === 'AB_I' && slot % 3 === 2) {
        item.variant = 'sortPlaneShapes'; item.data = { kind: 'action' }; item.space = 208
        item.prompt = 'Nimm Formenkarten: Kreis, Dreieck, Quadrat, längliches Rechteck und ein schiefes Viereck ohne rechte Winkel. Die Lehrkraft hilft beim Bereitstellen. Benenne die Formen. Sortiere zuerst nach: genau vier Ecken / nicht genau vier Ecken. Finde danach eine eigene andere Sortierregel und ordne alle Karten neu. Erkläre einem anderen Kind deine Gruppen mit Ecke und Seite. Lass dir den Auftrag bei Bedarf vorlesen.'
        item.solution = 'Individuelle Karten und eigene Regel. Genau vier Ecken: Quadrat, längliches Rechteck und schiefes Viereck. Nicht genau vier Ecken: Kreis und Dreieck. Viereck ist der Oberbegriff für die drei geradseitigen Formen mit vier Ecken und vier Seiten. Dreieck: drei Ecken und drei Seiten; Kreis: runde Begrenzung ohne Ecke. Eigene Regel zum Beispiel mit / ohne gerade Seiten: alle außer Kreis / Kreis. Jede Karte pro Regel genau einmal zuordnen und die Zuordnung erklären. Andere eindeutige Regeln und mündliche Erklärungen gelten.'
      } else if (level === 'AB_II' && slot % 4 === 2) {
        item.variant = 'planeActions'; item.data = { kind: 'action' }; item.space = 256
        item.prompt = 'Nimm ein quadratisches Papier. Stelle dir zuerst vor: Was entsteht beim Falten Ecke auf die gegenüberliegende Ecke? Beschreibe deine Vermutung, falte und prüfe. Öffne und zerlege das Blatt an der Faltlinie mit Hilfe der Lehrkraft. Vermute vor dem Legen, wie du die beiden Teile wieder zum Quadrat zusammenfügst. Drehe ein Teil und probiere es. Zeichne vorher und nachher oder erkläre einem anderen Kind: Was wurde verändert, was blieb gleich? Lass dir den Auftrag bei Bedarf vorlesen.'
        item.solution = 'Individuelle Durchführung mit quadratischem Papier. Die diagonale Faltung ergibt ein Dreieck aus zwei deckungsgleichen Hälften. Geöffnet und entlang der Diagonale zerlegt entstehen zwei gleich große rechtwinklige Dreiecke. Durch passendes Drehen und Zusammenfügen an den langen Seiten entsteht wieder das Quadrat, ohne Lücke oder Überlappung. Beim Drehen ändern sich Lage und Richtung, nicht Form oder Größe des Teils. Vermutungen jeweils vor dem Handeln nennen und danach mit dem Ergebnis vergleichen; abweichende Vermutungen dürfen verbessert werden. Passende Skizzen und mündliche Erklärungen gelten.'
      } else if (level === 'AB_II' && slot % 4 === 3) {
        item.variant = 'planeBodyRelations'; item.data = { kind: 'action' }; item.space = 208
        item.prompt = 'Nimm Würfel, länglichen Quader und Zylinder als Modelle. Vergleiche ihre ebenen Seitenflächen mit Karten von Quadrat, Rechteck und Kreis. Zeige an einer Karte Ecke und Seite, am Körper Ecke, Kante und Seitenfläche. Fahre die Ränder nach oder zeichne einen Abdruck. Welche Flächen passen zusammen? Erkläre einem anderen Kind auch den Unterschied zwischen Karte und Körper. Lass dir den Auftrag bei Bedarf vorlesen.'
        item.solution = 'Individuelle Modelle prüfen. Würfel: sechs quadratische Seitenflächen. Quader: rechteckige Seitenflächen, je nach Modell auch quadratische; ein Quadrat ist ebenfalls ein Rechteck. Zylinder: zwei kreisförmige ebene Flächen und eine gekrümmte Mantelfläche. Die ganze Oberfläche ist daher nicht eben. An der ebenen Form heißt die gerade Begrenzung Seite; am Körper treffen Seitenflächen an Kanten zusammen. Ecke am Modell zeigen, der Zylinder hat keine Ecke. Karte/Abdruck stellt eine ebene Form dar, der Körper besitzt räumliche Ausdehnung. Passende Zuordnungen, Skizzen und mündliche Erklärungen gelten.'
      } else if (level === 'AB_III' && slot % 2 === 1) {
        item.variant = 'quadrilateralFamily'; item.data = { kind: 'action' }; item.space = 288
        item.prompt = 'Nimm ein Quadrat, ein längliches Rechteck und ein schiefes Viereck ohne rechte Winkel als Formenkarten. Prüfe Ecken, Seitenlängen und rechte Winkel mit der Ecke eines Blattes. Zeichne drei ineinanderliegende Gruppen: Vierecke, darin Rechtecke, darin Quadrate. Ordne jede Karte in den kleinsten passenden Bereich ein. Erkläre einem anderen Kind: Warum gehört jedes Quadrat auch zu den Rechtecken und Vierecken? Gilt das auch umgekehrt? Zeige Gegenbeispiele mit deinen Karten. Lass dir den Auftrag bei Bedarf vorlesen.'
        item.solution = 'Individuelle Karten: Alle drei sind Vierecke mit vier geraden Seiten und vier Ecken. Rechtecke haben vier rechte Winkel; Quadrate zusätzlich vier gleich lange Seiten. Quadrat in die innerste Gruppe, längliches Rechteck in Rechtecke außerhalb Quadrate, schiefes Viereck in Vierecke außerhalb Rechtecke. Die äußeren Gruppen schließen ihre inneren Gruppen ein. Jedes Quadrat erfüllt die Rechteck-Eigenschaften, jedes Rechteck die Viereck-Eigenschaften. Umkehrungen gelten nicht: längliches Rechteck ist kein Quadrat; schiefes Viereck ohne rechte Winkel ist kein Rechteck. Drehen ändert die Zugehörigkeit nicht. Richtige Gruppenskizzen und mündliche Begründungen gelten.'
      } else if (level === 'AB_I') {
        item.variant = 'corners'; item.data.shapes = [names[first]]
        const corners = [0, 3, 4][first]
        item.prompt = 'Welche Form siehst du? Wie viele Ecken hat sie?'
        item.lines = [['Name:', blank(names[first], 220)], ['Ecken:', blank(corners)]]
        item.solution = `${names[first]} mit ${corners} Ecken. Beim Kreis ist die Begrenzung rund und hat keine Ecke.`
      } else if (level === 'AB_II' && slot % 2 === 0) {
        item.variant = 'pattern'; item.data.shapes = [names[first], names[second], names[second], names[first], names[second], names[second]]
        item.prompt = 'Setze die Reihe mit den nächsten drei Formen fort. Erkläre, welcher Baustein sich wiederholt.'
        item.lines = [['Danach:', blank(names[first], 150), blank(names[second], 150), blank(names[second], 150)]]
        item.solution = `Fortsetzung: ${names[first]}, ${names[second]}, ${names[second]}. Der Baustein ${names[first]} – ${names[second]} – ${names[second]} wird wiederholt. Eine Zeichnung oder passende mündliche Erklärung gilt.`
      } else if (level === 'AB_II') {
        item.variant = 'shapeError'; item.data.shapes = ['Dreieck', 'Quadrat']
        item.prompt = 'Behauptung: Beide Formen sind Dreiecke, weil beide gerade Seiten haben. Stimmt das? Erkläre an den Ecken oder Seiten.'
        item.lines = []
        item.solution = 'Nein. Gerade Seiten allein reichen nicht. Ein Dreieck hat drei Seiten und drei Ecken. Das Quadrat hat vier Seiten und vier Ecken. Andere passende Erklärungen oder markierte Zeichnungen gelten.'
      } else {
        item.variant = 'ownPattern'; item.data.shapes = [names[first], names[second]]; item.space = 208
        item.prompt = 'Diese zwei Formen sind der Anfang. Erfinde zwei verschiedene Muster, die so beginnen. Zeichne jedes Muster mit mindestens sechs Formen und markiere den Baustein, der sich wiederholt. Erkläre: Warum reichen zwei Formen noch nicht, um die Fortsetzung sicher zu kennen?'
        item.solution = `Mögliche Bausteine: ${names[first]} – ${names[second]}; oder ${names[first]} – ${names[second]} – ${names[second]}. Jeweils mindestens sechs Formen zeichnen, passend wiederholen und Baustein kenntlich machen. Andere gültige Muster gelten. Zwei Anfangsformen legen den Baustein nicht eindeutig fest; je nach Regel kann als dritte Form ${names[first]} oder ${names[second]} folgen. Zeichnung und mündliche Begründung sind zulässig.`
      }
    } else if (level === 'AB_I' && slot % 3 === 2) {
      item.variant='bodyAndObjectPositions'; item.data={kind:'action'}; item.space=144
      item.prompt='Nimm ein Heft, zwei Stifte, einen Radiergummi und einen Becher. Zeige zuerst an deinem Körper links und rechts. Lege mit den Dingen verschiedene Anordnungen und beschreibe sie aus deiner Sicht. Verwende: links/rechts, neben, zwischen, oben/unten, vor/hinter, über/unter und auf/unter. Ein anderes Kind steht neben dir und schaut in dieselbe Richtung. Es legt nach deinen Worten eine Anordnung nach. Vergleicht und verbessert unklare Beschreibungen. Lass dir den Auftrag bei Bedarf vorlesen.'
      item.solution='Individuelle passende Anordnungen. Links/rechts zunächst auf den eigenen Körper beziehen; Gegenstände danach mit eindeutigem Bezugspunkt beschreiben. Neben/zwischen braucht benannte Bezugsgegenstände; vor/hinter die vereinbarte Blickrichtung. Auf bedeutet mit Kontakt, über kann ohne Kontakt sein; unter als Gegenbeziehung prüfen. Die Wörter an wirklichen Anordnungen verwenden, nicht nur aufsagen. Nachlegen aus derselben Blickrichtung und Abgleich mit dem Original. Andere richtige Anordnungen sowie Zeichnungen und mündliche Erklärungen gelten.'
    } else if (level === 'AB_II' && slot % 4 === 3) {
      item.variant='realClassroomRoute'; item.data={kind:'action'}; item.space=208
      item.prompt='Vereinbart im Klassenraum einen Start und ein Ziel. Beschreibe zuerst den Weg mit Orientierungspunkten und Richtungen, ohne loszugehen. Ein anderes Kind soll deinen Weg nach der Beschreibung gehen. Prüft, ob es das vereinbarte Ziel erreicht. Zeichne danach den Weg als einfache Skizze oder Pfeilfolge und erkläre den Rückweg. Geht zur Kontrolle auch den Rückweg. Was musstest du an deiner ersten Beschreibung genauer sagen? Lass dir den Auftrag bei Bedarf vorlesen.'
      item.solution='Individueller tatsächlich möglicher Weg. Start, Ziel, gemeinsame Ausgangsblickrichtung und erkennbare Orientierungspunkte nennen. Richtungs-/Schrittfolge muss das andere Kind nachvollziehen können; am wirklichen Weg prüfen und unklare Angaben verbessern. Skizze/Pfeile müssen zum zurückgelegten Weg passen. Auf demselben Weg zurück wird die Reihenfolge der Wegstücke umgekehrt und jede Bewegung rückgängig gemacht. Andere passende Wegbeschreibungen, Skizzen und mündliche Erklärungen gelten.'
    } else if (level === 'AB_III' && slot % 3 === 2) {
      item.variant='realPerspectives'; item.data={kind:'action'}; item.space=256
      item.prompt='Wählt eine leichte Schachtel oder ein Körpermodell mit unterscheidbaren Seiten. Vereinbart, wo vorne ist; markiert die Vorderseite bei Bedarf. Ein Kind hält das Modell in derselben Ausrichtung. Betrachtet es nacheinander von vorne, hinten, links, rechts, oben und unten. Beschreibt oder zeichnet auffällige Merkmale jeder Ansicht. Vermute vor jedem Standortwechsel, was du sehen wirst, und prüfe danach. Stellt euch zuletzt gegenüber: Warum kann dasselbe Merkmal für ein Kind links und für das andere rechts liegen? Begründet mit euren Blickrichtungen. Lass dir den Auftrag bei Bedarf vorlesen.'
      item.solution='Individuelles Modell und sechs tatsächliche Blickrichtungen. Vorderseite/Ausrichtung vereinbaren und das Modell beim Standortwechsel nicht unbemerkt drehen. Vorhersagen vor dem Anschauen festhalten, danach Merkmale vergleichen; Ansichten müssen zur gewählten Markierung und zum Gegenstand passen. Oben/unten ebenfalls praktisch betrachten. Gegenüberstehende Kinder haben unterschiedliche Blickrichtungen; links/rechts beziehen sich auf den jeweiligen Körper. Ein Merkmal kann deshalb links aus der einen und rechts aus der gegenüberliegenden Sicht liegen. Andere nachvollziehbare Modellbeschreibungen, Zeichnungen und mündliche Begründungen gelten.'
    } else {
      // A numbered 3x3 grid: 1 top left, 9 bottom right. All paths stay inside.
      const horizontal = Math.random() < 0.5 ? 'rechts' : 'links'
      const vertical = Math.random() < 0.5 ? 'oben' : 'unten'
      const h = horizontal === 'rechts' ? 1 : -1, v = vertical === 'unten' ? 3 : -3
      item.data.start = 5
      if (level === 'AB_I') {
        const direction = slot % 2 ? vertical : horizontal, end = 5 + (slot % 2 ? v : h)
        item.variant = 'step'; item.data.path = [direction]; item.data.end = end
        item.prompt = `Starte in Feld 5. Gehe ein Feld nach ${direction}. In welchem Feld landest du?`
        item.lines = [['Zielfeld:', blank(end)]]
        item.solution = `Feld ${end}. Ein Schritt nach ${direction} bleibt in derselben ${slot % 2 ? 'Spalte' : 'Zeile'}.`
      } else if (level === 'AB_II' && slot % 2 === 0) {
        item.variant = 'reverse'; item.data.path = [horizontal, vertical]; item.data.end = 5 + h + v
        const oppositeH = horizontal === 'rechts' ? 'links' : 'rechts', oppositeV = vertical === 'oben' ? 'unten' : 'oben'
        item.prompt = `Starte in Feld 5. Gehe ein Feld nach ${horizontal}, dann ein Feld nach ${vertical}. Notiere das Ziel. Wie kommst du auf demselben Weg zurück? Erkläre.`
        item.lines = [['Zielfeld:', blank(5 + h + v)], ['Rückweg: zuerst', blank(oppositeV, 180), 'dann', blank(oppositeH, 180)]]
        item.solution = `Ziel: Feld ${5 + h + v}. Auf demselben Weg zurück: erst ${oppositeV}, dann ${oppositeH}. Die Reihenfolge wird umgekehrt und jede Richtung durch ihre Gegenrichtung ersetzt. Andere Formulierungen und eingezeichnete Pfeile gelten.`
      } else if (level === 'AB_II') {
        item.variant = 'pathError'; item.data.path = ['rechts', 'unten']; item.data.end = 9
        item.prompt = 'Starte in Feld 5. Behauptung: Ein Feld nach rechts und dann ein Feld nach unten führt zu Feld 7. Prüfe und verbessere. Zeige die beiden Schritte im Gitter.'
        item.lines = [['Richtiges Zielfeld:', blank(9)]]
        item.solution = 'Falsch: 5 → 6 → 9. Feld 7 liegt unten links; der Weg führt unten rechts zu Feld 9.'
      } else {
        const orientation = slot % 4, start = [7, 9, 1, 3][orientation], end = [3, 1, 9, 7][orientation]
        const across = orientation % 2 ? 'links' : 'rechts', along = orientation >= 2 ? 'unten' : 'oben'
        const symbols = { H: across === 'rechts' ? '→' : '←', V: along === 'oben' ? '↑' : '↓' }
        const paths = ['HHVV', 'HVHV', 'HVVH', 'VHHV', 'VHVH', 'VVHH'].map(path => Array.from(path).map(step => symbols[step as 'H' | 'V']).join(''))
        item.variant = 'allPaths'; item.data.start = start; item.data.end = end; item.data.directions = [across, along]; item.space = 208
        item.prompt = `Finde alle Wege von Feld ${start} zu Feld ${end} mit genau vier Schritten. Du darfst nur nach ${across} oder ${along} in ein Nachbarfeld gehen. Schreibe jeden Weg als Folge von vier Richtungspfeilen auf. Ordne deine Wege so, dass keiner fehlt. Warum sind es alle?`
        item.solution = `Sechs Wege: ${paths.join('; ')}. Immer sind zwei Schritte ${across} und zwei Schritte ${along} nötig. Systematisch: Bei erstem Schritt ${across} gibt es drei Möglichkeiten für den zweiten Schritt ${across}; bei erstem Schritt ${along} bleiben drei weitere Wege. Andere vollständige Ordnungen und verständliche Begründungen gelten. Alle sechs Wege bleiben im Gitter.`
      }
    }
    items.push(item)
  }
  return { id: 1, type: kind === 'forms' ? FORMS_REASONING : SPACE_REASONING, title: `${kind === 'forms' ? 'Formen und Muster' : 'Lage und Wege'} untersuchen · ${mode === 'mixed' ? 'AB I–III gemischt' : mode.replace('_', ' ')}`, instruction: 'Schau genau hin. Du darfst zeichnen, Formen legen und deine Erklärung erzählen.', items, solutionItems: items.map(item => item.solution) }
}
