import { normalizeHsuGrade, normalizeHsuCount, HSU_SOURCES, type HsuOptions, type BeschriftungTask, type DiagramTarget, type HsuDiagramId } from '../../curriculum/sachunterricht/hsu'

interface DiagramSpec {
  diagram: HsuDiagramId
  title: string
  alt: string
  note: string
  band: '1/2' | '3/4'
  targets: DiagramTarget[]
}

const DIAGRAMS: Record<string, DiagramSpec> = {
  koerper: {
    diagram: 'koerper',
    title: 'Äußere Körperteile benennen',
    alt: 'Schematische menschliche Gestalt von vorn mit markierten äußeren Körperteilen.',
    note: 'HSU1/2 2.1: mein Körper; in Klasse 3/4 bewusste Wiederholung, keine Anatomie-Vollabdeckung.',
    band: '1/2',
    targets: [
      { id: 'kopf', label: 'Kopf', x: 350, y: 55, lineX: 210, lineY: 55 },
      { id: 'arm', label: 'Arm', x: 300, y: 165, lineX: 210, lineY: 165 },
      { id: 'hand', label: 'Hand', x: 283, y: 208, lineX: 210, lineY: 255 },
      { id: 'rumpf', label: 'Rumpf', x: 350, y: 170, lineX: 490, lineY: 100 },
      { id: 'bein', label: 'Bein', x: 370, y: 270, lineX: 490, lineY: 210 },
      { id: 'fuss', label: 'Fuß', x: 385, y: 320, lineX: 490, lineY: 310 },
    ],
  },
  pflanze: {
    diagram: 'pflanze',
    title: 'Teile einer Blütenpflanze',
    alt: 'Schematische Blütenpflanze mit oberirdischen Teilen und Wurzeln unter der Bodenlinie.',
    note: 'HSU1/2 3.1: Bau und Aufgaben der Pflanzenorgane. Vereinfachte Blütenpflanze, nicht alle Pflanzenformen.',
    band: '1/2',
    targets: [
      { id: 'bluete', label: 'Blüte', x: 350, y: 70, lineX: 210, lineY: 55 },
      { id: 'blatt', label: 'Blatt', x: 315, y: 175, lineX: 210, lineY: 175 },
      { id: 'staengel', label: 'Stängel', x: 350, y: 230, lineX: 490, lineY: 200 },
      { id: 'wurzel', label: 'Wurzel', x: 335, y: 310, lineX: 210, lineY: 300 },
    ],
  },
  wasser34: {
    diagram: 'wasserkreislauf',
    title: 'Der Wasserkreislauf in der Natur',
    alt: 'Schematischer Wasserkreislauf mit Sonne, Verdunstung, Wolke, Niederschlag, See und Grundwasser.',
    note: 'HSU3/4 3.2: Kreislauf des Wassers (Verdunstung, Kondensation, Niederschlag, Grundwasser).',
    band: '3/4',
    targets: [
      { id: 'sonne', label: 'Sonne', x: 280, y: 65, lineX: 210, lineY: 65 },
      { id: 'verdunstung', label: 'Verdunstung', x: 295, y: 185, lineX: 210, lineY: 185 },
      { id: 'see', label: 'See / Meer', x: 310, y: 285, lineX: 210, lineY: 295 },
      { id: 'wolke', label: 'Wolkenbildung', x: 405, y: 75, lineX: 490, lineY: 75 },
      { id: 'niederschlag', label: 'Niederschlag', x: 420, y: 190, lineX: 490, lineY: 190 },
      { id: 'grundwasser', label: 'Grundwasser', x: 405, y: 315, lineX: 490, lineY: 310 },
    ],
  },
  verkehr34: {
    diagram: 'fahrrad',
    title: 'Teile eines verkehrssicheren Fahrrads',
    alt: 'Schematisches Fahrrad von der Seite mit Sattel, Lenker, Scheinwerfer, Kette, Vorder- und Hinterrad.',
    note: 'HSU3/4 5.2: Verkehrssicheres Fahrrad und wesentliche Bauteile.',
    band: '3/4',
    targets: [
      { id: 'sattel', label: 'Sattel', x: 315, y: 120, lineX: 210, lineY: 80 },
      { id: 'hinterrad', label: 'Hinterrad', x: 270, y: 240, lineX: 210, lineY: 195 },
      { id: 'kette', label: 'Kette', x: 325, y: 255, lineX: 210, lineY: 300 },
      { id: 'lenker', label: 'Lenker', x: 405, y: 115, lineX: 490, lineY: 80 },
      { id: 'scheinwerfer', label: 'Scheinwerfer', x: 432, y: 155, lineX: 490, lineY: 175 },
      { id: 'vorderrad', label: 'Vorderrad', x: 430, y: 240, lineX: 490, lineY: 285 },
    ],
  },
  wald_wiese34: {
    diagram: 'wald',
    title: 'Die fünf Stockwerke des Waldes',
    alt: 'Schematischer Querschnitt des Waldes mit Baum-, Strauch-, Kraut-, Moos- und Wurzelschicht.',
    note: 'HSU3/4 3.1: Lebensraum Wald und seine Stockwerke.',
    band: '3/4',
    targets: [
      { id: 'baumschicht', label: 'Baumschicht', x: 315, y: 70, lineX: 210, lineY: 70 },
      { id: 'krautschicht', label: 'Krautschicht', x: 315, y: 215, lineX: 210, lineY: 215 },
      { id: 'wurzelschicht', label: 'Wurzelschicht', x: 320, y: 315, lineX: 210, lineY: 315 },
      { id: 'strauchschicht', label: 'Strauchschicht', x: 395, y: 145, lineX: 490, lineY: 145 },
      { id: 'moosschicht', label: 'Moosschicht', x: 395, y: 265, lineX: 490, lineY: 265 },
    ],
  },
  strom_magnet34: {
    diagram: 'stromkreis',
    title: 'Der einfache elektrische Stromkreis',
    alt: 'Schematischer geschlossener Stromkreis mit Batterie, Kabeln, Schalter und Glühlampe.',
    note: 'HSU3/4 6.1: Einfacher geschlossener Stromkreis und seine Bauteile.',
    band: '3/4',
    targets: [
      { id: 'batterie', label: 'Batterie', x: 290, y: 175, lineX: 210, lineY: 115 },
      { id: 'kabel', label: 'Kabel', x: 290, y: 260, lineX: 210, lineY: 265 },
      { id: 'lampe', label: 'Glühlampe', x: 410, y: 115, lineX: 490, lineY: 115 },
      { id: 'schalter', label: 'Schalter', x: 410, y: 260, lineX: 490, lineY: 265 },
    ],
  },
}

export function generateHsuBeschriftung(options: HsuOptions): BeschriftungTask {
  const grade = normalizeHsuGrade(options.grade)
  const topic = options.topic || 'koerper'
  const spec = DIAGRAMS[topic]
  if (!spec) throw new Error('Unbekanntes Beschriftungsthema.')
  const seed = Number.isFinite(options.seed) ? options.seed! >>> 0 : 0
  const items: BeschriftungTask['items'] = Array.from({ length: normalizeHsuCount(options.count) }, (_, i) => {
    const source = spec.targets
    // Younger pupils label four selected familiar parts on body diagram; higher grades label all six.
    const selected = topic === 'koerper' && grade < 3 ? source.filter((_, j) => j !== (seed + i) % 6 && j !== (seed + i + 3) % 6) : source
    const targets = selected.map(t => ({ ...t }))
    const labels = targets.map(t => t.label)
    const shift = (seed + i + 1) % labels.length
    return {
      id: `hsu-b-${topic}-${seed}-${i + 1}`,
      diagram: spec.diagram,
      alt: spec.alt,
      wordBank: [...labels.slice(shift), ...labels.slice(0, shift)],
      targets,
    }
  })
  return {
    id: 'hsu-beschriftung',
    type: 'hsu_beschriftung',
    title: spec.title,
    instruction: 'Beschrifte die markierten Stellen. Nutze jedes Wort aus dem Wortspeicher genau einmal.',
    items,
    solutionItems: items.map(i => ({ id: i.id, answers: i.targets.map(t => ({ targetId: t.id, label: t.label })) })),
    criteria: [
      'Jeden markierten Teil mit dem passenden Wort beschriften.',
      'Sinngleiche Fachwörter sind zulässig (z. B. Sprossachse für Stängel); Rechtschreibung getrennt vom Sachwissen bewerten.',
    ],
    sources: [{ url: HSU_SOURCES[spec.band], note: spec.note }],
  }
}
