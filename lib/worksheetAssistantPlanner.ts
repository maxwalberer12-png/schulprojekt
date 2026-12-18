import { MATH_TASK_REGISTRY, type MathTopicModule } from './curriculum/mathe/mathTaskRegistry'
import {
  LEHRPLAN_DEUTSCH_KLASSE_1,
  LEHRPLAN_DEUTSCH_KLASSE_2,
  LEHRPLAN_DEUTSCH_KLASSE_3,
  LEHRPLAN_DEUTSCH_KLASSE_4,
  type DeutschThema,
} from './curriculum/deutsch/deutsch'
import { HSU_LABELS, HSU_TOPICS } from './curriculum/sachunterricht/hsu'
import { ENGLISH_TOPICS } from './curriculum/englisch/englisch'
import { LOCAL_TYPE_LABELS } from './generators/englisch/localLanguageGenerator'
import type { MathTaskDemandLevel } from './mathTaskDemandPlan'
import type {
  AssistantSubject,
  CardNiveauLevel,
  WorksheetAssistantActionPlan,
  WorksheetAssistantCurrentState,
} from './worksheetAssistantTypes'

function normalizeText(input: string): string {
  return input
    .toLowerCase()
    .replace(/ä/g, 'ae')
    .replace(/ö/g, 'oe')
    .replace(/ü/g, 'ue')
    .replace(/ß/g, 'ss')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
}

function tokenize(input: string): string[] {
  return normalizeText(input)
    .split(/\s+/)
    .filter(w => w.length >= 2)
}

const STOP_TOKENS = new Set([
  'klasse', 'kl', 'fach', 'thema', 'arbeitsblatt', 'blatt', 'uebungsblatt',
  'probearbeit', 'klassenarbeit', 'lernzielkontrolle', 'foerderblatt', 'test',
  'deutsch', 'englisch', 'english', 'hsu', 'sachunterricht', 'mathe', 'mathematik',
  'bitte', 'mach', 'mache', 'erstelle', 'baue', 'brauche', 'fuer', 'mit', 'und',
  'oder', 'der', 'die', 'das', 'ein', 'eine', 'einen', 'einer', 'zum', 'zur',
  'auf', 'aus', 'von', 'den', 'dem', 'des', 'mir', 'ich', 'wir', 'aufgaben',
  'aufgabe', 'schueler', 'kinder', 'ab', 'iii', 'ii', 'pro', 'zeile',
])

function topicTokens(input: string): string[] {
  return tokenize(input).filter(t => !STOP_TOKENS.has(t))
}

/**
 * Bidirectional compound-word / stem-aware token match for German compounds
 * (e.g. "fahrradteile" matches "fahrrad", "gedichten" matches "gedicht").
 */
function fuzzyTokenScore(msgTokens: string[], targetText: string): number {
  const targetNorm = normalizeText(targetText)
  const targetWords = tokenize(targetText).filter(w => !STOP_TOKENS.has(w))
  let score = 0
  for (const tok of msgTokens) {
    if (tok.length < 3) continue
    if (targetWords.includes(tok)) {
      score += 6
      continue
    }
    if (targetNorm.includes(tok)) {
      score += 4
      continue
    }
    // German compound & inflection stem matching (e.g. fahrradteile -> fahrrad, gedichten -> gedicht)
    let stemMatched = false
    for (const tw of targetWords) {
      if (tw.length >= 4 && (tok.includes(tw) || tw.includes(tok))) {
        score += 5
        stemMatched = true
        break
      }
      const minStem = Math.min(tok.length, tw.length)
      if (minStem >= 5 && tok.slice(0, minStem - 1) === tw.slice(0, minStem - 1)) {
        score += 4
        stemMatched = true
        break
      }
    }
    if (stemMatched) continue
  }
  return score
}

function detectGrade(msg: string): (1 | 2 | 3 | 4) | undefined {
  const m = msg.match(/\b(?:klasse|kl\.?|jahrgang|jg\.?)\s*([1-4])\b/i)
  if (m) return Number(m[1]) as 1 | 2 | 3 | 4
  const m2 = msg.match(/\b([1-4])\.\s*klasse\b/i)
  if (m2) return Number(m2[1]) as 1 | 2 | 3 | 4
  const m3 = msg.match(/\bk([1-4])\b/i)
  if (m3) return Number(m3[1]) as 1 | 2 | 3 | 4
  if (/\berste(?:n|r)?\s+klasse\b/i.test(msg)) return 1
  if (/\bzweite(?:n|r)?\s+klasse\b/i.test(msg)) return 2
  if (/\bdritte(?:n|r)?\s+klasse\b/i.test(msg)) return 3
  if (/\bvierte(?:n|r)?\s+klasse\b/i.test(msg)) return 4
  return undefined
}

function detectRowDensity(msg: string): (1 | 2 | 3 | 4) | undefined {
  const m = msg.match(/\b([1-4])\s*(?:aufgaben?\s*)?(?:pro|je|in\s+einer)\s*(?:zeile|reihe)\b/i)
  if (m) return Number(m[1]) as 1 | 2 | 3 | 4
  if (/\b(?:eine|nur\s+1)\s+aufgabe\s+pro\s+zeile\b/i.test(msg)) return 1
  if (/\bzwei\s+(?:aufgaben\s+)?pro\s+zeile\b/i.test(msg)) return 2
  if (/\bdrei\s+(?:aufgaben\s+)?pro\s+zeile\b/i.test(msg)) return 3
  if (/\bvier\s+(?:aufgaben\s+)?pro\s+zeile\b/i.test(msg)) return 4
  if (/\bmehr\s+platz\b/i.test(msg)) return 2
  return undefined
}

function detectGraphicStyle(msg: string): 'classic' | 'illustrated' | undefined {
  if (/\b(illustriert|illustration|mit\s+bildern|bilder\s+an|bunt|schulbuchstil)\b/i.test(msg)) {
    return 'illustrated'
  }
  if (/\b(normal\s+gezeichnet|klassisch|ohne\s+bilder|schlicht|einfach\s+gezeichnet)\b/i.test(msg)) {
    return 'classic'
  }
  return undefined
}

function detectPageExtent(msg: string): '1 Seite (Kompakt)' | '2 Seiten (Ausführlich)' | undefined {
  if (/\b(2\s+seiten|zwei\s+seiten|doppelseite|ausf(?:ue|ü)hrlich|mehrere\s+seiten|mehrblatt)\b/i.test(msg)) {
    return '2 Seiten (Ausführlich)'
  }
  if (/\b(1\s+seite|eine\s+seite|ein\s+(?:din-?a4-?)?blatt|kompakt)\b/i.test(msg)) {
    return '1 Seite (Kompakt)'
  }
  return undefined
}

const HEAVY_DEUTSCH_TYPES = new Set([
  'satzglieder_4_komplett',
  'text_ueberarbeiten_3',
  'aufsatz_vorgang_3',
  'aufsatz_bericht_4',
  'aufsatz_erlebnis_3',
  'aufsatz_geschichte_4',
])

function detectProbearbeitMode(msg: string): boolean | undefined {
  if (/\b(ohne\s+punkte|ohne\s+noten|normales?\s+(?:uebungsblatt|übungsblatt|arbeitsblatt)|kein(?:e)?\s+probearbeit)\b/i.test(msg)) {
    return false
  }
  if (/\b(probearbeit|klassenarbeit|lernzielkontrolle|notenschl(?:ue|ü)ssel|notenraster|mit\s+punkten|benotet|leistungsnachweis)\b/i.test(msg)) {
    return true
  }
  return undefined
}

function detectCustomTitle(msg: string): string | undefined {
  const m = msg.match(/(?:titel|ueberschrift|überschrift)\s*[:=]\s*["„]?([^"\n”]+)["”]?/i)
  if (m && m[1].trim().length >= 2) return m[1].trim().slice(0, 90)
  return undefined
}

function detectCardNiveau(msg: string): CardNiveauLevel | undefined {
  if (/\b(ab\s*iii|ab\s*3|profi|schwerer|schwere\s+aufgaben|knifflig|starke\s+sch(?:ue|ü)ler|knobel)\b/i.test(msg)) {
    return 'AB III'
  }
  if (/\b(ab\s*ii|ab\s*2|mittel|mittlere|standardniveau)\b/i.test(msg)) {
    return 'AB II'
  }
  if (/\b(ab\s*i\b|ab\s*1\b|f(?:oe|ö)rderblatt|f(?:oe|ö)rdern|schwache\s+sch(?:ue|ü)ler|einfacher|leichter|basisniveau|sehr\s+leicht)\b/i.test(msg)) {
    return 'AB I'
  }
  if (/\balle\s+niveaus|gemischt\b/i.test(msg)) {
    return 'all'
  }
  return undefined
}

function detectRelativeAdjustments(msg: string): {
  easier: boolean
  harder: boolean
  fewer: boolean
  more: boolean
  explicitCount?: number
} {
  const easier = /\b(einfacher|leichter|f(?:oe|ö)rderblatt|schwache\s+sch(?:ue|ü)ler|runterstufen)\b/i.test(msg)
  const harder = /\b(schwerer|kniffliger|anspruchsvoller|starke\s+sch(?:ue|ü)ler|hochstuff?en)\b/i.test(msg)
  const fewer = /\b(weniger|k(?:ue|ü)rzer|reduzier)\b/i.test(msg)
  const more = /\b(mehr\s+aufgaben|l(?:ae|ä)nger|erweiter)\b/i.test(msg)
  const countMatch = msg.match(/\b(\d{1,2})\s+aufgaben?\b/i)
  const explicitCount = countMatch ? Math.max(1, Math.min(12, Number(countMatch[1]))) : undefined
  return { easier, harder, fewer, more, explicitCount }
}

function parseDemandCounts(msg: string): { ab1: number; ab2: number; ab3: number; isAdditive: boolean; matched: boolean } {
  const isAdditive = /\b(noch|dazu|hinzufuegen|hinzufügen|ergaenz|ergänz)\b/i.test(msg)
  if (/\bkurzuebung|kurzübung\b/i.test(msg)) {
    return { ab1: 4, ab2: 1, ab3: 0, isAdditive: false, matched: true }
  }
  let ab1 = 0
  let ab2 = 0
  let ab3 = 0
  let matched = false

  const m1 = msg.match(/\b(\d{1,2})\s*(?:x\s*)?(?:leichte|einfache|ab\s*1|ab\s*i\b|ueben|üben|basis)/i)
  if (m1) { ab1 = Math.min(12, Number(m1[1])); matched = true }

  const m2 = msg.match(/\b(\d{1,2})\s*(?:x\s*)?(?:mittlere|mittel|mit\s+uebertrag|mit\s+übertrag|ab\s*2|ab\s*ii\b|entdecken|anwenden)/i)
  if (m2) { ab2 = Math.min(12, Number(m2[1])); matched = true }

  const m3 = msg.match(/\b(\d{1,2})\s*(?:x\s*)?(?:schwere|schwer|knobel|knobelaufgaben|begruenden|begründen|ab\s*3|ab\s*iii\b|profi|stern)/i)
  if (m3) { ab3 = Math.min(12, Number(m3[1])); matched = true }

  if (!matched && isAdditive) {
    const mGen = msg.match(/\bnoch\s+(\d{1,2})\s+aufgaben?\b/i)
    if (mGen) {
      ab1 = Math.min(8, Number(mGen[1]))
      matched = true
    }
  }

  return { ab1, ab2, ab3, isAdditive, matched }
}

function buildLevelsArray(ab1: number, ab2: number, ab3: number): MathTaskDemandLevel[] {
  const levels: MathTaskDemandLevel[] = [
    ...Array<MathTaskDemandLevel>(Math.max(0, Math.min(12, ab1))).fill('AB_I'),
    ...Array<MathTaskDemandLevel>(Math.max(0, Math.min(12, ab2))).fill('AB_II'),
    ...Array<MathTaskDemandLevel>(Math.max(0, Math.min(12, ab3))).fill('AB_III'),
  ]
  return levels.slice(0, 24)
}

const KEYWORD_SYNONYMS: Record<string, string[]> = {
  schuettelboxen: ['schuettelbox', 'schuettelboxen', 'verliebte zahlen', 'verliebte', 'zahlzerlegung', 'zerlegen'],
  rechenhaeuser: ['rechenhaus', 'rechenhaeuser', 'zahlenhaus'],
  rechendreiecke: ['rechendreieck', 'rechendreiecke'],
  zahlenmauern: ['zahlenmauer', 'zahlenmauern'],
  zahlenmauern_k3: ['zahlenmauer', 'zahlenmauern'],
  zwanzigerfeld: ['punktefeld', 'zwanzigerfeld', 'zehnerfeld'],
  schriftlich_addition: ['schriftliche addition', 'schriftlichen addition', 'schriftlich addition', 'schriftlich plus', 'schriftlich addieren'],
  schriftlich_subtraktion: ['schriftliche subtraktion', 'schriftlichen subtraktion', 'schriftlich subtraktion', 'schriftlich minus', 'schriftlich subtrahieren'],
  schriftlich_multiplikation: ['schriftliche multiplikation', 'schriftlichen multiplikation', 'schriftlich multiplikation', 'schriftlich mal'],
  schriftlich_division: ['schriftliche division', 'schriftlichen division', 'schriftlich division', 'schriftlich geteilt'],
  schriftlich_fehlende_ziffern: ['fehlende ziffern', 'lueckenaufgaben schriftlich', 'ziffern einsetzen'],
  bruchteile_groessen_k4: ['bruchteile', 'brueche', 'viertel', 'halb'],
  flaecheninhalt_einzeln: ['flaeche', 'flaecheninhalt', 'rechteck', 'quadrat'],
  umfang_einzeln: ['umfang'],
  waagen_gewicht: ['waage', 'waagen', 'gewicht', 'gewichte'],
  messbecher_fuellstand: ['messbecher', 'liter', 'milliliter', 'hohlmasse'],
  uhrzeit_ablesen: ['uhr', 'uhrzeit', 'uhren'],
  uhrzeit_ablesen_k2: ['uhr', 'uhrzeit', 'uhren'],
  zeitpunkt_zeitdauer: ['zeitdauer', 'zeitspanne', 'fahrplan', 'uhrzeit'],
  geld_zaehlen: ['geld', 'euro', 'cent', 'muenzen'],
  geld_komma: ['geld', 'euro', 'komma'],
  geld_schriftlich: ['geld', 'euro', 'schriftlich'],
  einmaleins: ['einmaleins', '1x1', 'malaufgaben'],
  division: ['division', 'geteilt', 'teilen'],
  sachaufgaben: ['sachaufgabe', 'sachaufgaben', 'textaufgabe', 'rechengeschichte'],
  sachaufgaben_k2: ['sachaufgabe', 'sachaufgaben', 'textaufgabe'],
  sachaufgaben_k3: ['sachaufgabe', 'sachaufgaben', 'textaufgabe'],
  sachaufgaben_k4: ['sachaufgabe', 'sachaufgaben', 'textaufgabe'],
  wuerfelnetze: ['wuerfelnetz', 'wuerfelnetze', 'koerpernetz'],
  wuerfelgebaeude_bauplan: ['bauplan', 'bauplaene', 'wuerfelgebaeude'],
  balkendiagramm_k3: ['diagramm', 'saeulendiagramm', 'balkendiagramm'],
  wahrscheinlichkeit_k3: ['wahrscheinlichkeit', 'zufall', 'kugeln'],
  stellenwert_million: ['million', 'stellenwert', 'stellenwerttafel'],
  stellenwert_hze_einzeln: ['stellenwert', 'stellenwerttafel', 'hze'],
  geometrie_winkel_linien_k3: ['geodreieck', 'senkrecht', 'parallel', 'rechter winkel'],
}

function scoreTopicAndCards(
  msg: string,
  targetGrade: (1 | 2 | 3 | 4) | undefined
): { topic: MathTopicModule; matchedCards: string[]; score: number } | undefined {
  const normMsg = normalizeText(msg)
  const msgTokens = topicTokens(msg)
  if (!msgTokens.length) return undefined

  const candidates = targetGrade
    ? MATH_TASK_REGISTRY.filter(t => t.grade === targetGrade)
    : MATH_TASK_REGISTRY

  let best: { topic: MathTopicModule; matchedCards: string[]; score: number } | undefined

  for (const topic of candidates) {
    let score = fuzzyTokenScore(msgTokens, topic.title)

    const matchedCards: { key: string; cScore: number }[] = []
    for (const card of topic.cards) {
      if (!card.individual) continue
      let cScore = 0
      const labelNorm = normalizeText(card.label)
      for (const tok of msgTokens) {
        if (tok.length >= 4 && labelNorm.includes(tok)) cScore += 4
      }
      const syns = KEYWORD_SYNONYMS[card.type] || []
      for (const syn of syns) {
        if (normMsg.includes(syn)) {
          // Multi-word exact phrases (e.g. "schriftliche addition", "verliebte zahlen") get strong priority
          cScore += syn.includes(' ') ? 16 : 9
        }
      }
      if (cScore > 0) {
        matchedCards.push({ key: card.type, cScore })
        score += cScore
      }
    }

    if (score >= 8 && (!best || score > best.score)) {
      matchedCards.sort((a, b) => b.cScore - a.cScore)
      const topScore = matchedCards[0]?.cScore ?? 0
      const strongCards = matchedCards.filter(m => m.cScore >= Math.max(6, topScore * 0.7))
      best = {
        topic,
        matchedCards: strongCards.slice(0, 4).map(m => m.key),
        score,
      }
    }
  }

  return best
}

function detectSubject(msg: string): AssistantSubject | undefined {
  if (/\b(deutsch|wortarten|nomen|verben|adjektive|silben|anlaut|rechtschreibung|satzglieder|umstellprobe|das\s+oder\s+dass|abschreib|koenigsbuchstaben|königsbuchstaben|zeitformen|präteritum|praeteritum|perfekt|wörtliche\s+rede|woertliche\s+rede|vier\s+fälle|vier\s+faelle|reimwörter|reimwoerter|gedicht\w*|fabel\w*|märchen|maerchen|literatur|aufsatz|schreibkonferenz|text\s*überarbeit\w*|textueberarbeitung|wörterbuch|woerterbuch|diktat|großschreibung|grossschreibung|dehnung|schärfung|schaerfung|satzzeichen|komma)\b/i.test(msg)) {
    return 'Deutsch'
  }
  if (/\b(hsu|sachunterricht|heimat|blütenpflanze|bluetenpflanze|pflanze\w*|körperteil\w*|koerperteil\w*|zeitstrahl|sachwissen|jahreszeit\w*|wasser\w*|verkehr\w*|fahrrad\w*|ernährung|ernaehrung|sinne\w*|wald\w*|wiese|bayern|landkreis|strom\w*|magnet\w*|schaubild\w*|beschriften|demokratie|kinderrechte|klassensprecher|feuer|wetter|umwelt|müll|muell|europa|kompass|haustier\w*|bauernhof|versuchsprotokoll)\b/i.test(msg)) {
    return 'Sachunterricht (HSU)'
  }
  if (/\b(englisch|english|vocabulary|vokabeln|hörverstehen|hoerverstehen|listening|mini-?dialog\w*|dialog\w*|suchsel\s+englisch|animals|school|colours|colors|family|food|clothes|hobbies|in\s+town|at\s+home|festivals|days|seasons)\b/i.test(msg)) {
    return 'Englisch'
  }
  if (/\b(mathe|mathematik|rechnen|einmaleins|1x1|zahlenmauer\w*|rechenhaus|rechenhäuser|rechenhaeuser|schüttelbox\w*|schuettelbox\w*|verliebte\s+zahlen|bruchteil\w*|brüche|brueche|schriftlich\w*|addition|subtraktion|multiplikation|division|geodreieck|symmetrie|spiegeln|flaecheninhalt|flächeninhalt|umfang|stellenwert\w*|sachaufgabe\w*|rechengeschichte\w*|würfelnetz\w*|wuerfelnetz\w*|bauplan|diagramm\w*|wahrscheinlichkeit)\b/i.test(msg)) {
    return 'Mathematik'
  }
  return undefined
}

const DEUTSCH_BY_GRADE: Record<1 | 2 | 3 | 4, DeutschThema[]> = {
  1: LEHRPLAN_DEUTSCH_KLASSE_1,
  2: LEHRPLAN_DEUTSCH_KLASSE_2,
  3: LEHRPLAN_DEUTSCH_KLASSE_3,
  4: LEHRPLAN_DEUTSCH_KLASSE_4,
}

function matchDeutschTopic(msg: string, gradeHint?: 1 | 2 | 3 | 4): { grade: 1 | 2 | 3 | 4; topic: DeutschThema; cards: string[]; score: number } | undefined {
  const tokens = topicTokens(msg)
  const grades: (1 | 2 | 3 | 4)[] = gradeHint ? [gradeHint] : [1, 2, 3, 4]
  let best: { grade: 1 | 2 | 3 | 4; topic: DeutschThema; score: number } | undefined
  for (const g of grades) {
    for (const topic of DEUTSCH_BY_GRADE[g]) {
      const score =
        fuzzyTokenScore(tokens, topic.label) * 2 +
        fuzzyTokenScore(tokens, topic.erlaubteAufgabentypen.join(' ')) +
        fuzzyTokenScore(tokens, topic.kompetenzZitat || '') +
        fuzzyTokenScore(tokens, (topic.regeln || []).join(' ')) +
        fuzzyTokenScore(tokens, topic.bereich || '')
      if (!best || score > best.score) best = { grade: g, topic, score }
    }
  }
  if (!best) return undefined
  if (best.score <= 0) {
    if (!gradeHint) return undefined
    const fallback = DEUTSCH_BY_GRADE[gradeHint][0]
    return fallback ? { grade: gradeHint, topic: fallback, cards: fallback.erlaubteAufgabentypen.slice(0, 2), score: 1 } : undefined
  }
  // Prefer task types that match the prompt tokens
  const scoredCards = best.topic.erlaubteAufgabentypen
    .map(t => ({ t, s: fuzzyTokenScore(tokens, t.replace(/_/g, ' ')) }))
    .sort((a, b) => b.s - a.s)
  const matchedCards = scoredCards.filter(c => c.s > 0).map(c => c.t)
  const cards = matchedCards.length > 0 ? matchedCards.slice(0, 2) : best.topic.erlaubteAufgabentypen.slice(0, 2)
  return { grade: best.grade, topic: best.topic, cards, score: best.score }
}

const HSU_SYNONYMS: Record<string, string[]> = {
  verkehr34: ['fahrrad', 'fahrradteil', 'radfahr', 'verkehrsschild', 'vorfahrt', 'fahrradpruefung'],
  wasser34: ['wasserkreislauf', 'wasser', 'verdunstung', 'niederschlag', 'aggregatzustand'],
  wald_wiese34: ['wald', 'stockwerke', 'baumkrone', 'strauchschicht', 'moosschicht', 'wiese'],
  strom_magnet34: ['stromkreis', 'strom', 'magnet', 'batterie', 'gluehbirne', 'schalter'],
  bayern34: ['bayernkarte', 'bayern', 'regierungsbezirk', 'alpen', 'donau', 'landkreis', 'karte', 'kompass', 'himmelsrichtung'],
  ernaehrung12: ['ernaehrungspyramide', 'nahrungspyramide', 'pyramide', 'ernaehrung', 'gesunde ernaehrung', 'obst', 'gemuese'],
  pflanze: ['bluetenpflanze', 'bluete', 'wurzel', 'stengel', 'pflanzenteil'],
  koerper12: ['koerperteil', 'skelett', 'gelenk', 'organ'],
}

function matchHsuTopic(msg: string, gradeHint?: 1 | 2 | 3 | 4) {
  const normMsg = normalizeText(msg)
  const tokens = topicTokens(msg)
  const candidates = gradeHint ? HSU_TOPICS.filter(t => t.grades.includes(gradeHint)) : HSU_TOPICS
  let best = candidates[0] || HSU_TOPICS[0]
  let bestScore = 0
  for (const topic of candidates) {
    let score =
      fuzzyTokenScore(tokens, topic.label) * 2 +
      fuzzyTokenScore(tokens, topic.competence) +
      fuzzyTokenScore(tokens, topic.id.replace(/[0-9_]/g, ' '))
    for (const syn of HSU_SYNONYMS[topic.id] || []) {
      if (normMsg.includes(syn)) score += 16
    }
    if (score > bestScore) {
      bestScore = score
      best = topic
    }
  }
  if (bestScore <= 0 && !gradeHint) return undefined
  const grade = (gradeHint && best.grades.includes(gradeHint) ? gradeHint : best.grades[0]) as 1 | 2 | 3 | 4

  // Respect explicit HSU task format wishes (Schaubild, Lückentext, Quiz, Zeitstrahl, Zuordnung)
  const wantedTypes: string[] = []
  if (/\b(schaubild\w*|beschriften|beschriftung|grafik|zeichnung)\b/i.test(msg) && best.types.includes('hsu_beschriftung')) {
    wantedTypes.push(HSU_LABELS.hsu_beschriftung)
  }
  if (/\b(l(?:ue|ü)ckentext|sachtext)\b/i.test(msg) && best.types.includes('hsu_lueckentext')) {
    wantedTypes.push(HSU_LABELS.hsu_lueckentext)
  }
  if (/\b(quiz|sachwissen|fragen)\b/i.test(msg) && best.types.includes('hsu_quiz')) {
    wantedTypes.push(HSU_LABELS.hsu_quiz)
  }
  if (/\b(zuordn\w*|sortier\w*)\b/i.test(msg) && best.types.includes('hsu_zuordnung')) {
    wantedTypes.push(HSU_LABELS.hsu_zuordnung)
  }
  if (/\b(zeitstrahl|reihenfolge)\b/i.test(msg) && best.types.includes('hsu_zeitstrahl')) {
    wantedTypes.push(HSU_LABELS.hsu_zeitstrahl)
  }

  const cards = wantedTypes.length > 0
    ? wantedTypes
    : best.types.map(t => HSU_LABELS[t] || t)

  return { grade, topic: best, cards, score: bestScore }
}

function matchEnglishTopic(msg: string, gradeHint?: 1 | 2 | 3 | 4) {
  const tokens = topicTokens(msg)
  const grade: 3 | 4 = gradeHint === 4 ? 4 : 3
  let best = ENGLISH_TOPICS[0]
  let bestScore = 0
  for (const topic of ENGLISH_TOPICS) {
    const score = fuzzyTokenScore(tokens, `${topic.label} ${topic.id.replace(/_/g, ' ')}`)
    if (score > bestScore) {
      bestScore = score
      best = topic
    }
  }

  const cards: string[] = []
  if (/\b(h(?:oe|ö)rverstehen|listening|vorlesen|listen)\b/i.test(msg)) {
    cards.push(LOCAL_TYPE_LABELS.english_listening)
  }
  if (/\b(dialog\w*|mini-?dialog\w*|sprechblase\w*|gespr(?:ae|ä)ch\w*)\b/i.test(msg)) {
    cards.push(LOCAL_TYPE_LABELS.english_dialogue)
  }
  if (/\b(leseverst(?:ae|ä)ndnis|reading|true\s*\/?\s*false|lesetext)\b/i.test(msg)) {
    cards.push(LOCAL_TYPE_LABELS.english_reading)
  }
  if (/\b(s(?:ae|ä)tze|l(?:ue|ü)ckens(?:ae|ä)tze|sentences|vervollst(?:ae|ä)ndigen)\b/i.test(msg)) {
    cards.push(LOCAL_TYPE_LABELS.english_sentences)
  }
  if (/\b(suchsel|wordsearch)\b/i.test(msg)) {
    cards.push(LOCAL_TYPE_LABELS.raetsel_suchsel)
  }
  if (/\b(kreuzwort\w*|crossword)\b/i.test(msg)) {
    cards.push(LOCAL_TYPE_LABELS.raetsel_kreuzwort)
  }
  if (/\b(zuordnen|matching|vokabeln|w(?:oe|ö)rter)\b/i.test(msg) || cards.length === 0) {
    if (cards.length === 0 || /\b(zuordnen|matching)\b/i.test(msg)) {
      cards.push(LOCAL_TYPE_LABELS.english_matching)
    }
  }

  return { grade, topic: best, cards, score: bestScore }
}

/**
 * Pure 0-Euro deterministic German planner for fast, reliable worksheet building
 * and editing across all 4 subjects without requiring an external LLM call.
 */
export function buildLocalAssistantPlan(
  message: string,
  currentState: WorksheetAssistantCurrentState
): { plan: WorksheetAssistantActionPlan; reply: string; confident: boolean; needsClarification?: boolean } {
  const plan: WorksheetAssistantActionPlan = {}
  const notes: string[] = []

  const reqSubject = detectSubject(message)
  const reqGrade = detectGrade(message)
  const density = detectRowDensity(message)
  const style = detectGraphicStyle(message)
  const title = detectCustomTitle(message)
  const probearbeit = detectProbearbeitMode(message)
  const pageExtent = detectPageExtent(message)
  const wantsTwoPages = pageExtent === '2 Seiten (Ausführlich)'
  const cardNiveau = detectCardNiveau(message)
  const relative = detectRelativeAdjustments(message)
  const counts = parseDemandCounts(message)
  const msgWithoutTitle = message.replace(/(?:titel|ueberschrift|überschrift)\s*[:=]\s*["„]?[^"\n”]+["”]?/i, '').trim()

  if (density) {
    plan.rowDensity = density
    notes.push(`${density} Aufgabe${density === 1 ? '' : 'n'} pro Zeile`)
  }
  if (style) {
    plan.graphicStyle = style
    notes.push(`Stil „${style === 'illustrated' ? 'Illustriert' : 'Normal gezeichnet'}“`)
  }
  if (title) {
    plan.documentTitle = title
    notes.push(`Titel „${title}“`)
  }
  if (probearbeit !== undefined) {
    plan.showNotenraster = probearbeit
    notes.push(probearbeit ? 'Probearbeit-Modus (Punkte & Notenschlüssel)' : 'Übungsblatt-Modus (ohne Notenraster)')
  }
  if (pageExtent) {
    plan.seitenumfang = pageExtent
    notes.push(pageExtent)
  }

  const effectiveSubject: AssistantSubject = reqSubject || currentState.subject || 'Mathematik'
  const isPureRelativeEdit =
    !reqSubject &&
    !reqGrade &&
    (relative.easier || relative.harder || relative.fewer || relative.more || cardNiveau !== undefined || probearbeit !== undefined || density !== undefined || style !== undefined || title !== undefined || counts.matched) &&
    topicTokens(msgWithoutTitle).filter(t => !/^(einfacher|leichter|schwerer|kniffliger|weniger|mehr|kuerzer|laenger|platz|illustriert|klassisch|normal|gezeichnet|bilder|ohne|punkte|noten|modus|basis|profi|alle|niveaus|gemischt|leichte|mittlere|schwere|uebertrag|noch|dazu|hinzufuegen|kurzuebung|\d+)$/.test(t)).length === 0

  // 1. Relative edits on the currently open worksheet (stay in current subject & topic!)
  if (isPureRelativeEdit && currentState.activeCardKeys.length > 0) {
    if (effectiveSubject === 'Mathematik') {
      if (counts.matched) {
        const nextPlans: Record<string, MathTaskDemandLevel[]> = {}
        for (const key of currentState.activeCardKeys) {
          const existing = currentState.demandPlans[key] || ['AB_I', 'AB_I', 'AB_I', 'AB_I', 'AB_II']
          const added = buildLevelsArray(counts.ab1, counts.ab2, counts.ab3)
          nextPlans[key] = counts.isAdditive ? [...existing, ...added].slice(0, 24) : added
        }
        plan.demandPlans = nextPlans
        notes.push(counts.isAdditive ? `Aufgaben ergänzt (+${counts.ab1 + counts.ab2 + counts.ab3})` : 'Aufgabenverteilung angepasst')
      } else if (relative.easier || relative.harder || relative.fewer || relative.more || relative.explicitCount) {
        const nextPlans: Record<string, MathTaskDemandLevel[]> = {}
        for (const key of currentState.activeCardKeys) {
          const existing = currentState.demandPlans[key] || ['AB_I', 'AB_I', 'AB_I', 'AB_I', 'AB_II']
          let len = relative.explicitCount ?? existing.length
          if (relative.fewer) len = Math.max(2, Math.floor(len * 0.65))
          if (relative.more) len = Math.min(12, len + 2)
          if (relative.easier) {
            nextPlans[key] = Array<MathTaskDemandLevel>(len).fill('AB_I')
          } else if (relative.harder) {
            const ab3 = Math.max(1, Math.ceil(len / 2))
            const ab2 = Math.max(0, len - ab3)
            nextPlans[key] = buildLevelsArray(0, ab2, ab3)
          } else {
            nextPlans[key] = existing.length >= len
              ? existing.slice(0, len)
              : [...existing, ...Array<MathTaskDemandLevel>(len - existing.length).fill(existing[existing.length - 1] || 'AB_I')]
          }
        }
        plan.demandPlans = nextPlans
        if (relative.easier) notes.push('Schwierigkeit auf AB I gesenkt')
        if (relative.harder) notes.push('Schwierigkeit auf AB II/III erhöht')
        if (relative.fewer) notes.push('weniger Aufgaben')
        if (relative.more) notes.push('mehr Aufgaben')
        if (relative.explicitCount) notes.push(`${relative.explicitCount} Aufgaben pro Typ`)
      }
    } else {
      // Deutsch, HSU, Englisch relative edits
      if (cardNiveau && (effectiveSubject === 'Deutsch' || effectiveSubject === 'Englisch')) {
        plan.cardLevels = Object.fromEntries(currentState.activeCardKeys.map(k => [k, cardNiveau]))
        notes.push(`Niveau ${cardNiveau}`)
      }
      if (relative.fewer || relative.more || relative.explicitCount) {
        const nextCounts: Record<string, number> = {}
        for (const key of currentState.activeCardKeys) {
          const cur = currentState.taskCounts?.[key] ?? 4
          let next = relative.explicitCount ?? cur
          if (relative.fewer) next = Math.max(2, cur - 2)
          if (relative.more) next = Math.min(10, cur + 2)
          nextCounts[key] = next
        }
        plan.taskCounts = nextCounts
        if (relative.fewer) notes.push('weniger Aufgaben')
        if (relative.more) notes.push('mehr Aufgaben')
        if (relative.explicitCount) notes.push(`${relative.explicitCount} Aufgaben pro Typ`)
      }
    }
    if (Object.keys(plan).length > 0) {
      return {
        plan,
        reply: `Erledigt! Aktuelles Blatt angepasst: ${notes.join(' · ')}.`,
        confident: true,
      }
    }
  }

  // 2. Non-math subject routing (Deutsch, Sachunterricht/HSU, Englisch)
  if (reqSubject && reqSubject !== 'Mathematik') {
    plan.subject = reqSubject
    if (probearbeit === undefined && currentState.showNotenraster) {
      plan.showNotenraster = false
    }
    if (reqSubject === 'Deutsch') {
      const m = matchDeutschTopic(msgWithoutTitle, reqGrade)
      if (!m) {
        return {
          plan: {},
          reply: 'Welches Deutsch-Thema und welche Klassenstufe (1–4) meinst du? Nenne z. B. „Deutsch Klasse 2 Wortarten“ oder „Deutsch Klasse 3 Gedichte AB III“.',
          confident: false,
          needsClarification: true,
        }
      }
      plan.grade = m.grade
      plan.topicId = m.topic.id
      plan.topicTitle = m.topic.label
      // Keep heavy full-page German types (e.g. Satzglieder 4) cleanly on 1 full A4 page unless 2 pages requested
      const hasHeavy = m.cards.some(c => HEAVY_DEUTSCH_TYPES.has(c))
      const chosenDeCards = hasHeavy && !wantsTwoPages ? [m.cards[0]] : m.cards
      plan.cardKeys = chosenDeCards
      if (cardNiveau) {
        plan.cardLevels = Object.fromEntries(chosenDeCards.map(k => [k, cardNiveau]))
        notes.push(`Niveau ${cardNiveau}`)
      }
      if (relative.explicitCount) {
        plan.taskCounts = Object.fromEntries(chosenDeCards.map(k => [k, relative.explicitCount!]))
      } else {
        // Fill full DIN A4 page cleanly without leaving empty space or overflowing unintentionally
        const perCard = hasHeavy ? (wantsTwoPages ? 4 : 2) : chosenDeCards.length === 1 ? (wantsTwoPages ? 10 : 6) : (wantsTwoPages ? 6 : 4)
        plan.taskCounts = Object.fromEntries(chosenDeCards.map(k => [k, perCard]))
      }
      notes.unshift(`Deutsch Klasse ${m.grade} · ${m.topic.label}`)
    } else if (reqSubject === 'Sachunterricht (HSU)') {
      const m = matchHsuTopic(msgWithoutTitle, reqGrade)
      if (!m) {
        return {
          plan: {},
          reply: 'Welches HSU-Thema möchtest du erstellen? Nenne z. B. „HSU Klasse 3 Wasserkreislauf mit Schaubild“ oder „HSU Klasse 3 Fahrradteile beschriften“.',
          confident: false,
          needsClarification: true,
        }
      }
      plan.grade = m.grade
      plan.topicId = m.topic.id
      plan.topicTitle = m.topic.label
      let hsuCards = [...m.cards]
      // If user asks for a full worksheet / Probearbeit on a diagram topic, add Quiz/Lückentext underneath so the A4 page is full
      const wantsFullHsuSheet =
        (probearbeit === true || /\b(volles?\s+blatt|ganzes?\s+blatt|arbeitsblatt|2\s+seiten)\b/i.test(message)) &&
        !/\bnur\s+schaubild\b/i.test(message)
      if (wantsFullHsuSheet && hsuCards.length === 1 && hsuCards[0] === HSU_LABELS.hsu_beschriftung) {
        const extraType = m.topic.types.find(t => t === 'hsu_lueckentext' || t === 'hsu_quiz')
        if (extraType) hsuCards.push(HSU_LABELS[extraType] || extraType)
      }
      plan.cardKeys = hsuCards
      if (!relative.explicitCount) {
        const hsuCounts: Record<string, number> = {}
        for (const c of hsuCards) {
          hsuCounts[c] = c === HSU_LABELS.hsu_beschriftung ? 1 : (wantsTwoPages ? 6 : 4)
        }
        plan.taskCounts = hsuCounts
      }
      notes.unshift(`HSU Klasse ${m.grade} · ${m.topic.label}`)
    } else if (reqSubject === 'Englisch') {
      const m = matchEnglishTopic(msgWithoutTitle, reqGrade)
      plan.grade = m.grade
      plan.topicId = m.topic.id
      plan.topicTitle = m.topic.label
      plan.cardKeys = m.cards
      if (cardNiveau) {
        plan.cardLevels = Object.fromEntries(m.cards.map(k => [k, cardNiveau]))
        notes.push(`Niveau ${cardNiveau}`)
      }
      if (relative.explicitCount) {
        plan.taskCounts = Object.fromEntries(m.cards.map(k => [k, relative.explicitCount!]))
      } else {
        // Fill full DIN A4 page: 6 items for single-card text/dialogue/listening sheets (full 6-item pools!)
        const enCounts: Record<string, number> = {}
        for (const c of m.cards) {
          if (c === LOCAL_TYPE_LABELS.raetsel_suchsel || c === LOCAL_TYPE_LABELS.raetsel_kreuzwort) {
            enCounts[c] = wantsTwoPages ? 2 : 1
          } else {
            enCounts[c] = m.cards.length === 1 ? (wantsTwoPages ? 8 : 6) : 4
          }
        }
        plan.taskCounts = enCounts
      }
      notes.unshift(`Englisch Klasse ${m.grade} · ${m.topic.label} (${m.cards.join(', ')})`)
    }
    return {
      plan,
      reply: `Erledigt! Ich habe umgestellt auf: ${notes.join(' · ')}.`,
      confident: true,
    }
  }

  // 3. Mathematics routing
  const match =
    effectiveSubject === 'Mathematik' && !(counts.isAdditive && !reqGrade)
      ? scoreTopicAndCards(msgWithoutTitle, reqGrade)
      : undefined

  if (match) {
    plan.subject = 'Mathematik'
    plan.grade = match.topic.grade
    plan.topicId = match.topic.id
    plan.topicTitle = match.topic.title
    const individualKeys = match.topic.cards.filter(c => c.individual).map(c => c.type)
    let chosenKeys = match.matchedCards.length > 0 ? [...match.matchedCards] : individualKeys.slice(0, 2)
    // For full Probearbeiten or 2-page sheets, include 2–3 varied cards of the topic so the A4 page is rich & full
    if ((probearbeit === true || wantsTwoPages) && !counts.matched && chosenKeys.length === 1 && individualKeys.length >= 2) {
      for (const extra of individualKeys) {
        if (!chosenKeys.includes(extra)) chosenKeys.push(extra)
        if (chosenKeys.length >= (wantsTwoPages ? 4 : 3)) break
      }
    }
    plan.cardKeys = chosenKeys

    let levels: MathTaskDemandLevel[]
    if (counts.matched) {
      levels = buildLevelsArray(counts.ab1, counts.ab2, counts.ab3)
    } else if (relative.easier || cardNiveau === 'AB I') {
      const len = chosenKeys.length === 1 ? (wantsTwoPages ? 12 : 8) : chosenKeys.length === 2 ? 6 : 4
      levels = Array<MathTaskDemandLevel>(len).fill('AB_I')
    } else if (relative.harder || cardNiveau === 'AB III') {
      levels = chosenKeys.length === 1
        ? ['AB_II', 'AB_II', 'AB_II', 'AB_II', 'AB_III', 'AB_III', 'AB_III', 'AB_III']
        : ['AB_II', 'AB_II', 'AB_III', 'AB_III']
    } else if (chosenKeys.length === 1) {
      // Single card fills a full A4 page cleanly (8 tasks: 4× AB I, 3× AB II, 1× AB III)
      levels = wantsTwoPages
        ? buildLevelsArray(6, 4, 2)
        : ['AB_I', 'AB_I', 'AB_I', 'AB_I', 'AB_II', 'AB_II', 'AB_II', 'AB_III']
    } else if (chosenKeys.length === 2) {
      levels = wantsTwoPages
        ? buildLevelsArray(5, 3, 2)
        : ['AB_I', 'AB_I', 'AB_I', 'AB_II', 'AB_II', 'AB_III']
    } else {
      levels = wantsTwoPages
        ? buildLevelsArray(4, 2, 1)
        : ['AB_I', 'AB_I', 'AB_I', 'AB_II']
    }

    plan.demandPlans = Object.fromEntries(chosenKeys.map(k => [k, levels]))
    notes.unshift(`Mathe Klasse ${match.topic.grade} · ${match.topic.title} (${chosenKeys.length} Aufgabentyp${chosenKeys.length === 1 ? '' : 'en'})`)
  } else if (counts.matched && currentState.activeCardKeys.length > 0 && effectiveSubject === 'Mathematik') {
    const nextPlans: Record<string, MathTaskDemandLevel[]> = {}
    for (const key of currentState.activeCardKeys) {
      const existing = currentState.demandPlans[key] || ['AB_I', 'AB_I', 'AB_I', 'AB_I', 'AB_II']
      const added = buildLevelsArray(counts.ab1, counts.ab2, counts.ab3)
      nextPlans[key] = counts.isAdditive ? [...existing, ...added].slice(0, 24) : added
    }
    plan.demandPlans = nextPlans
    notes.push(
      counts.isAdditive
        ? `Aufgaben ergänzt (+${counts.ab1 + counts.ab2 + counts.ab3})`
        : `Aufgabenverteilung angepasst (${counts.ab1}× AB I, ${counts.ab2}× AB II, ${counts.ab3}× AB III)`
    )
  } else if (reqGrade && reqGrade !== currentState.grade && effectiveSubject === 'Mathematik') {
    const firstTopic = MATH_TASK_REGISTRY.find(t => t.grade === reqGrade)
    if (firstTopic) {
      plan.subject = 'Mathematik'
      plan.grade = reqGrade
      plan.topicId = firstTopic.id
      plan.topicTitle = firstTopic.title
      const firstCards = firstTopic.cards.filter(c => c.individual).slice(0, 2).map(c => c.type)
      plan.cardKeys = firstCards
      plan.demandPlans = Object.fromEntries(firstCards.map(k => [k, ['AB_I', 'AB_I', 'AB_I', 'AB_I', 'AB_II'] as MathTaskDemandLevel[]]))
      notes.unshift(`Mathe Klasse ${reqGrade} · ${firstTopic.title}`)
    }
  }

  const hasChanges = Object.keys(plan).length > 0
  const wantsCreativeRewrite = /\b(geschichte\s+umschreiben|formuliere\s+um|neue\s+geschichte)\b/i.test(message)
  const confident = hasChanges && !wantsCreativeRewrite

  const reply = hasChanges
    ? `Erledigt! Ich habe dein Arbeitsblatt angepasst: ${notes.join(' · ')}.`
    : 'Ich bin mir noch nicht sicher, welches Fach oder Thema du meinst. Nenne kurz Fach, Klasse und Thema – z. B. „Mathe Klasse 3 Schriftliche Addition“, „Deutsch Klasse 3 Gedichte AB III“, „HSU Fahrradteile beschriften“ oder „Englisch Klasse 4 Hörverstehen In Town“.'

  return { plan, reply, confident, needsClarification: !hasChanges }
}

/**
 * Strictly validates any AI-generated plan against the 4-subject curriculum
 * registries so hallucinated IDs or invalid quantities are impossible.
 */
export function sanitizeAssistantPlan(
  raw: Partial<WorksheetAssistantActionPlan> | null | undefined,
  currentState: WorksheetAssistantCurrentState
): WorksheetAssistantActionPlan {
  if (!raw || typeof raw !== 'object') return {}
  const clean: WorksheetAssistantActionPlan = {}

  const validSubjects: AssistantSubject[] = ['Mathematik', 'Deutsch', 'Sachunterricht (HSU)', 'Englisch']
  const validLevels = new Set<MathTaskDemandLevel>(['AB_I', 'AB_II', 'AB_III'])
  const validCardNiveaus = new Set<CardNiveauLevel>(['all', 'AB I', 'AB II', 'AB III'])

  if (raw.subject && validSubjects.includes(raw.subject)) {
    clean.subject = raw.subject
  }
  const targetSubject = clean.subject || currentState.subject || 'Mathematik'

  if (targetSubject === 'Mathematik') {
    let resolvedTopic: MathTopicModule | undefined
    if (typeof raw.topicId === 'string') {
      resolvedTopic = MATH_TASK_REGISTRY.find(t => t.id === raw.topicId)
    }
    if (resolvedTopic) {
      clean.grade = resolvedTopic.grade
      clean.topicId = resolvedTopic.id
      clean.topicTitle = resolvedTopic.title
    } else if (raw.grade && [1, 2, 3, 4].includes(raw.grade)) {
      clean.grade = raw.grade
    }

    const topicForCards =
      resolvedTopic ||
      (currentState.topicId ? MATH_TASK_REGISTRY.find(t => t.id === currentState.topicId) : undefined)

    if (Array.isArray(raw.cardKeys) && topicForCards) {
      const allowed = new Set(topicForCards.cards.filter(c => c.individual).map(c => c.type))
      const filtered = raw.cardKeys.filter((k): k is string => typeof k === 'string' && allowed.has(k))
      if (filtered.length > 0) clean.cardKeys = filtered.slice(0, 6)
    }

    if (raw.demandPlans && typeof raw.demandPlans === 'object') {
      const allowed = topicForCards ? new Set(topicForCards.cards.filter(c => c.individual).map(c => c.type)) : null
      const nextPlans: Record<string, MathTaskDemandLevel[]> = {}
      for (const [key, arr] of Object.entries(raw.demandPlans)) {
        if (allowed && !allowed.has(key)) continue
        if (!Array.isArray(arr)) continue
        const lvls = arr.filter((l): l is MathTaskDemandLevel => validLevels.has(l as MathTaskDemandLevel)).slice(0, 24)
        if (lvls.length > 0) nextPlans[key] = lvls
      }
      if (Object.keys(nextPlans).length > 0) clean.demandPlans = nextPlans
    }
  } else if (targetSubject === 'Deutsch') {
    const allDe = ([1, 2, 3, 4] as const).flatMap(g => DEUTSCH_BY_GRADE[g].map(t => ({ g, t })))
    const found = typeof raw.topicId === 'string' ? allDe.find(x => x.t.id === raw.topicId) : undefined
    if (found) {
      clean.grade = found.g
      clean.topicId = found.t.id
      clean.topicTitle = found.t.label
      if (Array.isArray(raw.cardKeys)) {
        const filtered = raw.cardKeys.filter(k => found.t.erlaubteAufgabentypen.includes(k))
        if (filtered.length > 0) clean.cardKeys = filtered.slice(0, 4)
      }
    }
  } else if (targetSubject === 'Sachunterricht (HSU)') {
    const found = typeof raw.topicId === 'string' ? HSU_TOPICS.find(t => t.id === raw.topicId) : undefined
    if (found) {
      clean.grade = (raw.grade && found.grades.includes(raw.grade) ? raw.grade : found.grades[0]) as 1 | 2 | 3 | 4
      clean.topicId = found.id
      clean.topicTitle = found.label
      const allowedLabels = found.types.map(t => HSU_LABELS[t] || t)
      if (Array.isArray(raw.cardKeys)) {
        const filtered = raw.cardKeys.filter(k => allowedLabels.includes(k))
        if (filtered.length > 0) clean.cardKeys = filtered
      }
    }
  } else if (targetSubject === 'Englisch') {
    const found = typeof raw.topicId === 'string' ? ENGLISH_TOPICS.find(t => t.id === raw.topicId) : undefined
    if (found) {
      clean.grade = raw.grade === 4 ? 4 : 3
      clean.topicId = found.id
      clean.topicTitle = found.label
      const allowedLabels = Object.values(LOCAL_TYPE_LABELS)
      if (Array.isArray(raw.cardKeys)) {
        const filtered = raw.cardKeys.filter(k => allowedLabels.includes(k))
        if (filtered.length > 0) clean.cardKeys = filtered
      }
    }
  }

  if (raw.cardLevels && typeof raw.cardLevels === 'object') {
    const cleanLevels: Record<string, CardNiveauLevel> = {}
    for (const [k, v] of Object.entries(raw.cardLevels)) {
      if (validCardNiveaus.has(v as CardNiveauLevel)) cleanLevels[k] = v as CardNiveauLevel
    }
    if (Object.keys(cleanLevels).length > 0) clean.cardLevels = cleanLevels
  }

  if (raw.taskCounts && typeof raw.taskCounts === 'object') {
    const cleanCounts: Record<string, number> = {}
    for (const [k, v] of Object.entries(raw.taskCounts)) {
      if (typeof v === 'number' && Number.isFinite(v)) cleanCounts[k] = Math.max(1, Math.min(12, Math.round(v)))
    }
    if (Object.keys(cleanCounts).length > 0) clean.taskCounts = cleanCounts
  }

  if (typeof raw.showNotenraster === 'boolean') {
    clean.showNotenraster = raw.showNotenraster
  }
  if (raw.rowDensity && [1, 2, 3, 4].includes(raw.rowDensity)) {
    clean.rowDensity = raw.rowDensity
  }
  if (raw.graphicStyle === 'classic' || raw.graphicStyle === 'illustrated') {
    clean.graphicStyle = raw.graphicStyle
  }
  if (typeof raw.documentTitle === 'string' && raw.documentTitle.trim().length >= 2) {
    clean.documentTitle = raw.documentTitle.trim().slice(0, 90)
  }
  if (typeof raw.customInstruction === 'string' && raw.customInstruction.trim().length >= 3) {
    clean.customInstruction = raw.customInstruction.trim().slice(0, 200)
  }

  return clean
}

/** Compact registry index across all 4 subjects for the Mistral system prompt. */
export function buildCompactCatalogSummary(gradeHint?: 1 | 2 | 3 | 4): string {
  const mathLines = (gradeHint ? MATH_TASK_REGISTRY.filter(t => t.grade === gradeHint) : MATH_TASK_REGISTRY)
    .map(t => `Mathe|K${t.grade}|${t.id}|${t.title}|[${t.cards.filter(c => c.individual).map(c => c.type).join(',')}]`)
  const deLines = (gradeHint ? [gradeHint] : ([1, 2, 3, 4] as const))
    .flatMap(g => DEUTSCH_BY_GRADE[g].map(t => `Deutsch|K${g}|${t.id}|${t.label}|[${t.erlaubteAufgabentypen.join(',')}]`))
  const hsuLines = HSU_TOPICS
    .filter(t => !gradeHint || t.grades.includes(gradeHint))
    .map(t => `HSU|K${t.grades.join('/')}|${t.id}|${t.label}|[${t.types.map(x => HSU_LABELS[x] || x).join(',')}]`)
  const enLines = ENGLISH_TOPICS
    .map(t => `Englisch|K3/4|${t.id}|${t.label}|[${Object.values(LOCAL_TYPE_LABELS).join(',')}]`)
  return [...mathLines, ...deLines, ...hsuLines, ...enLines].join('\n')
}
