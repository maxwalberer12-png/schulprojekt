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
      { id: 'kopf', label: 'Kopf', x: 350, y: 96, lineX: 210, lineY: 75 },
      { id: 'arm', label: 'Arm', x: 316, y: 176, lineX: 210, lineY: 170 },
      { id: 'hand', label: 'Hand', x: 296, y: 206, lineX: 210, lineY: 265 },
      { id: 'rumpf', label: 'Rumpf', x: 350, y: 176, lineX: 490, lineY: 105 },
      { id: 'bein', label: 'Bein', x: 364, y: 248, lineX: 490, lineY: 210 },
      { id: 'fuss', label: 'Fuß', x: 368, y: 294, lineX: 490, lineY: 300 },
    ],
  },
  pflanze: {
    diagram: 'pflanze',
    title: 'Teile einer Blütenpflanze',
    alt: 'Schematische Blütenpflanze mit oberirdischen Teilen und Wurzeln unter der Bodenlinie.',
    note: 'HSU1/2 3.1: Bau und Aufgaben der Pflanzenorgane. Vereinfachte Blütenpflanze, nicht alle Pflanzenformen.',
    band: '1/2',
    targets: [
      { id: 'bluete', label: 'Blüte', x: 350, y: 102, lineX: 210, lineY: 75 },
      { id: 'blatt', label: 'Blatt', x: 322, y: 178, lineX: 210, lineY: 175 },
      { id: 'staengel', label: 'Stängel', x: 350, y: 208, lineX: 490, lineY: 195 },
      { id: 'wurzel', label: 'Wurzel', x: 350, y: 272, lineX: 210, lineY: 285 },
    ],
  },
  wasser34: {
    diagram: 'wasserkreislauf',
    title: 'Der Wasserkreislauf in der Natur',
    alt: 'Schematischer Wasserkreislauf mit Sonne, Verdunstung, Wolke, Niederschlag, See und Grundwasser.',
    note: 'HSU3/4 3.2: Kreislauf des Wassers (Verdunstung, Kondensation, Niederschlag, Grundwasser).',
    band: '3/4',
    targets: [
      { id: 'sonne', label: 'Sonne', x: 276, y: 98, lineX: 210, lineY: 75 },
      { id: 'verdunstung', label: 'Verdunstung', x: 305, y: 162, lineX: 210, lineY: 175 },
      { id: 'see', label: 'See / Meer', x: 308, y: 224, lineX: 210, lineY: 280 },
      { id: 'wolke', label: 'Wolkenbildung', x: 412, y: 114, lineX: 490, lineY: 85 },
      { id: 'niederschlag', label: 'Niederschlag', x: 412, y: 166, lineX: 490, lineY: 185 },
      { id: 'grundwasser', label: 'Grundwasser', x: 405, y: 270, lineX: 490, lineY: 280 },
    ],
  },
  verkehr34: {
    diagram: 'fahrrad',
    title: 'Teile eines verkehrssicheren Fahrrads',
    alt: 'Schematisches Fahrrad von der Seite mit Sattel, Lenker, Scheinwerfer, Kette, Vorder- und Hinterrad.',
    note: 'HSU3/4 5.2: Verkehrssicheres Fahrrad und wesentliche Bauteile.',
    band: '3/4',
    targets: [
      { id: 'sattel', label: 'Sattel', x: 316, y: 130, lineX: 210, lineY: 80 },
      { id: 'hinterrad', label: 'Hinterrad', x: 262, y: 215, lineX: 210, lineY: 195 },
      { id: 'kette', label: 'Kette', x: 330, y: 218, lineX: 210, lineY: 295 },
      { id: 'lenker', label: 'Lenker', x: 392, y: 108, lineX: 490, lineY: 80 },
      { id: 'scheinwerfer', label: 'Scheinwerfer', x: 420, y: 134, lineX: 490, lineY: 175 },
      { id: 'vorderrad', label: 'Vorderrad', x: 432, y: 215, lineX: 490, lineY: 285 },
    ],
  },
  wald_wiese34: {
    diagram: 'wald',
    title: 'Die fünf Stockwerke des Waldes',
    alt: 'Schematischer Querschnitt des Waldes mit Baum-, Strauch-, Kraut-, Moos- und Wurzelschicht.',
    note: 'HSU3/4 3.1: Lebensraum Wald und seine Stockwerke.',
    band: '3/4',
    targets: [
      { id: 'baumschicht', label: 'Baumschicht', x: 332, y: 102, lineX: 210, lineY: 80 },
      { id: 'krautschicht', label: 'Krautschicht', x: 294, y: 212, lineX: 210, lineY: 200 },
      { id: 'wurzelschicht', label: 'Wurzelschicht', x: 335, y: 278, lineX: 210, lineY: 295 },
      { id: 'strauchschicht', label: 'Strauchschicht', x: 406, y: 178, lineX: 490, lineY: 155 },
      { id: 'moosschicht', label: 'Moosschicht', x: 385, y: 232, lineX: 490, lineY: 265 },
    ],
  },
  strom_magnet34: {
    diagram: 'stromkreis',
    title: 'Der einfache elektrische Stromkreis',
    alt: 'Schematischer geschlossener Stromkreis mit Batterie, Kabeln, Schalter und Glühlampe.',
    note: 'HSU3/4 6.1: Einfacher geschlossener Stromkreis und seine Bauteile.',
    band: '3/4',
    targets: [
      { id: 'batterie', label: 'Batterie', x: 262, y: 184, lineX: 210, lineY: 120 },
      { id: 'kabel', label: 'Kabel', x: 262, y: 260, lineX: 210, lineY: 260 },
      { id: 'lampe', label: 'Glühlampe', x: 400, y: 114, lineX: 490, lineY: 115 },
      { id: 'schalter', label: 'Schalter', x: 384, y: 264, lineX: 490, lineY: 265 },
    ],
  },
  bayern34: {
    diagram: 'bayernkarte',
    title: 'Orientierung auf der Bayernkarte',
    alt: 'Schematische Umrisskarte von Bayern mit Nordbayern, Donau, Alpen und Regionen.',
    note: 'HSU3/4 5.1: Sich im Raum mit Karten zu Bayern orientieren (Flüsse, Alpen, Regionen).',
    band: '3/4',
    targets: [
      { id: 'nordbayern', label: 'Nordbayern (Franken)', x: 322, y: 108, lineX: 210, lineY: 80 },
      { id: 'donau', label: 'Donau', x: 312, y: 210, lineX: 210, lineY: 190 },
      { id: 'schwaben', label: 'Schwaben', x: 296, y: 256, lineX: 210, lineY: 290 },
      { id: 'oberpfalz', label: 'Oberpfalz', x: 396, y: 136, lineX: 490, lineY: 95 },
      { id: 'niederbayern', label: 'Niederbayern', x: 408, y: 196, lineX: 490, lineY: 195 },
      { id: 'alpen', label: 'Alpen (Südbayern)', x: 384, y: 248, lineX: 490, lineY: 290 },
    ],
  },
  ernaehrung12: {
    diagram: 'ernaehrungspyramide',
    title: 'Die fünf Stufen der Ernährungspyramide',
    alt: 'Ernährungspyramide mit fünf Stufen von Getränken ganz unten bis Süßigkeiten an der Spitze.',
    note: 'HSU1/2 2.2: Gesunde Lebensmittel unterscheiden und die Stufen der Ernährungspyramide kennen.',
    band: '1/2',
    targets: [
      { id: 'suessigkeiten', label: 'Süßigkeiten (selten)', x: 350, y: 92, lineX: 210, lineY: 75 },
      { id: 'getreide', label: 'Brot & Getreide', x: 332, y: 168, lineX: 210, lineY: 175 },
      { id: 'getraenke', label: 'Getränke (Wasser)', x: 318, y: 255, lineX: 210, lineY: 280 },
      { id: 'milch', label: 'Milch, Fisch & Ei', x: 365, y: 134, lineX: 490, lineY: 120 },
      { id: 'obst_gemuese', label: 'Obst & Gemüse', x: 376, y: 210, lineX: 490, lineY: 225 },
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
