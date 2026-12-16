import type { GeneratedTask } from '@/types/tools'
import type { MathTaskDemandLevel } from '@/lib/mathTaskDemandPlan'

export const ZR100_ORIENTATION_PLAN_TYPES = [
  'zahlenkreuz_k2',
  'stellenwertraetsel_k2',
  'nachbarzehner_einzeln_k2',
  'hunderterfeld_zaehlen',
  'hunderterfeld_ergaenzen100',
  'zehnerstangen_einer',
  'stellenwert_ze_einzeln',
  'ergaenzen100',
  'nachbarzahlen_k2',
] as const

export type Zr100OrientationPlanType = (typeof ZR100_ORIENTATION_PLAN_TYPES)[number]

export function isZr100OrientationPlanType(type: string): type is Zr100OrientationPlanType {
  return ZR100_ORIENTATION_PLAN_TYPES.some(candidate => candidate === type)
}

export interface Zr100OrientationPlanItem {
  prefix: string
  level: MathTaskDemandLevel
  plannedDemandLevel: MathTaskDemandLevel
  zr100OrientationPlan: true
  cardType: Zr100OrientationPlanType
  variant:
    | 'crossCenter'
    | 'crossEdge'
    | 'crossError'
    | 'riddleDirect'
    | 'riddleRelation'
    | 'riddleAllSolutions'
    | 'neighborTens'
    | 'closerTen'
    | 'ownBetweenTens'
    | 'hundredFieldRead'
    | 'hundredFieldCompare'
    | 'hundredFieldClaim'
    | 'hundredFieldTo100'
    | 'hundredFieldStep100'
    | 'hundredFieldHalf'
    | 'dienesRead'
    | 'dienesAddTenOne'
    | 'dienesExchange'
    | 'placeTableRead'
    | 'placeTableSwap'
    | 'placeTableCoins'
    | 'complement100'
    | 'complement100Steps'
    | 'complement100Error'
    | 'neighbors100'
    | 'neighborsJump10'
    | 'neighborsRiddle'
  prompt: string
  solution: string
  space: number
  // Zahlenkreuz
  center?: number
  top?: number
  bottom?: number
  left?: number
  right?: number
  givenSlot?: 'center' | 'top' | 'bottom' | 'left' | 'right'
  wrongSlot?: 'top' | 'bottom' | 'left' | 'right'
  wrongValue?: number
  // Zahlen & Stellenwerte
  num?: number
  zehner?: number
  einer?: number
  extraEiner?: number
  swappedNum?: number
  diff?: number
  answerNumber?: number
  answerNumber2?: number
  answerList?: number[]
  digitSum?: number
  prevTen?: number
  nextTen?: number
  closerTenValue?: number
  distanceToCloser?: number
  claimedNumber?: number
  deltaText?: string
  prevNum?: number
  nextNum?: number
  wrongAddend?: number
  wrongSum?: number
}

function randInt(maxExclusive: number): number {
  return Math.floor(Math.random() * maxExclusive)
}

function pick<T>(arr: readonly T[], index: number, seed: number): T {
  return arr[(index + seed) % arr.length]
}

// ── 1. Zahlenkreuz im Hunderterfeld ─────────────────────────────────────────
const CROSS_CENTERS = [24, 36, 45, 57, 63, 78, 34, 48, 52, 66, 75, 84]

function buildZahlenkreuzItem(prefix: string, level: MathTaskDemandLevel, index: number, seed: number): Zr100OrientationPlanItem {
  const base = { prefix, level, plannedDemandLevel: level, zr100OrientationPlan: true as const, cardType: 'zahlenkreuz_k2' as const }
  const center = pick(CROSS_CENTERS, index, seed)
  const top = center - 10
  const bottom = center + 10
  const left = center - 1
  const right = center + 1

  if (level === 'AB_I') {
    return {
      ...base,
      variant: 'crossCenter',
      prompt: '',
      center,
      top,
      bottom,
      left,
      right,
      givenSlot: 'center',
      space: 0,
      solution: `oben ${top}, unten ${bottom}, links ${left}, rechts ${right}.`,
    }
  }

  if (level === 'AB_II') {
    const slots = ['top', 'bottom', 'left', 'right'] as const
    const givenSlot = pick(slots, index, seed)
    return {
      ...base,
      variant: 'crossEdge',
      prompt: 'Ergänze das ganze Zahlenkreuz.',
      center,
      top,
      bottom,
      left,
      right,
      givenSlot,
      space: 0,
      solution: `Mitte ${center}, oben ${top}, unten ${bottom}, links ${left}, rechts ${right}.`,
    }
  }

  // AB III: spot and fix one classic mistake
  const isBottomErr = (index + seed) % 2 === 0
  const wrongSlot = isBottomErr ? 'bottom' : 'top'
  const wrongValue = isBottomErr ? center + 1 : center - 1
  const correctValue = isBottomErr ? bottom : top
  return {
    ...base,
    variant: 'crossError',
    prompt: 'Hier steckt 1 Fehler! Streiche ihn durch und schreibe die richtige Zahl auf.',
    center,
    top,
    bottom,
    left,
    right,
    wrongSlot,
    wrongValue,
    answerNumber: correctValue,
    space: 0,
    solution: `Fehler ${isBottomErr ? 'unten' : 'oben'} (${wrongValue}): Richtig ist ${correctValue} (${center} ${isBottomErr ? '+ 10' : '− 10'}).`,
  }
}

// ── 2. Stellenwerträtsel (Z/E) ──────────────────────────────────────────────
function buildStellenwertraetselItem(prefix: string, level: MathTaskDemandLevel, index: number, seed: number): Zr100OrientationPlanItem {
  const base = { prefix, level, plannedDemandLevel: level, zr100OrientationPlan: true as const, cardType: 'stellenwertraetsel_k2' as const }

  if (level === 'AB_I') {
    const pairs = [
      [3, 7], [5, 2], [8, 4], [2, 9], [6, 1], [4, 8], [7, 3], [9, 5],
    ] as const
    const [zehner, einer] = pick(pairs, index, seed)
    const num = zehner * 10 + einer
    return {
      ...base,
      variant: 'riddleDirect',
      prompt: `Meine Zahl hat ${zehner} Zehner und ${einer} Einer. Wie heißt sie?`,
      zehner,
      einer,
      num,
      answerNumber: num,
      space: 0,
      solution: `${num} (${zehner} Z + ${einer} E).`,
    }
  }

  if (level === 'AB_II') {
    const specs = [
      { z: 3, diff: 2, more: true },
      { z: 5, diff: 3, more: true },
      { z: 7, diff: 4, more: false },
      { z: 6, diff: 2, more: false },
      { z: 4, diff: 5, more: true },
      { z: 8, diff: 5, more: false },
    ] as const
    const s = pick(specs, index, seed)
    const einer = s.more ? s.z + s.diff : s.z - s.diff
    const num = s.z * 10 + einer
    return {
      ...base,
      variant: 'riddleRelation',
      prompt: `Meine Zahl hat ${s.z} Zehner. Sie hat ${s.diff} Einer ${s.more ? 'mehr' : 'weniger'} als Zehner.`,
      zehner: s.z,
      einer,
      num,
      answerNumber: num,
      space: 0,
      solution: `${num} (${s.z} Zehner und ${s.z} ${s.more ? '+' : '−'} ${s.diff} = ${einer} Einer).`,
    }
  }

  // AB III: all 2-digit numbers with a given digit sum
  const sums = [4, 5, 6, 3] as const
  const digitSum = pick(sums, index, seed)
  const answerList: number[] = []
  for (let z = 1; z <= digitSum; z++) {
    const e = digitSum - z
    if (e >= 0 && e <= 9) answerList.push(z * 10 + e)
  }
  return {
    ...base,
    variant: 'riddleAllSolutions',
    prompt: `Zehner und Einer ergeben zusammen genau ${digitSum}. Schreibe alle möglichen zweistelligen Zahlen auf.`,
    digitSum,
    answerList,
    space: 0,
    solution: `Alle ${answerList.length} Lösungen: ${answerList.join(', ')}.`,
  }
}

// ── 3. Nachbarzehner (im ZR 100) ────────────────────────────────────────────
function buildNachbarzehnerItem(prefix: string, level: MathTaskDemandLevel, index: number, seed: number): Zr100OrientationPlanItem {
  const base = { prefix, level, plannedDemandLevel: level, zr100OrientationPlan: true as const, cardType: 'nachbarzehner_einzeln_k2' as const }
  const nums = [24, 37, 42, 58, 63, 79, 81, 16, 48, 72, 86, 29]
  const num = pick(nums, index, seed)
  const prevTen = Math.floor(num / 10) * 10
  const nextTen = prevTen + 10

  if (level === 'AB_I') {
    return {
      ...base,
      variant: 'neighborTens',
      prompt: '',
      num,
      prevTen,
      nextTen,
      space: 0,
      solution: `${prevTen} < ${num} < ${nextTen}.`,
    }
  }

  if (level === 'AB_II') {
    const einer = num % 10
    const closerTenValue = einer < 5 ? prevTen : nextTen
    const distanceToCloser = Math.abs(num - closerTenValue)
    return {
      ...base,
      variant: 'closerTen',
      prompt: `Zu welchem Nachbarzehner liegt ${num} näher? Wie groß ist der Abstand?`,
      num,
      prevTen,
      nextTen,
      closerTenValue,
      distanceToCloser,
      space: 0,
      solution: `Näher bei ${closerTenValue} (Abstand: ${distanceToCloser}).`,
    }
  }

  const tenStarts = [30, 50, 60, 70, 40, 80]
  const low = pick(tenStarts, index, seed)
  const high = low + 10
  const closerHigh = (index + seed) % 2 === 0
  const examples = closerHigh ? [low + 6, low + 7, low + 8] : [low + 1, low + 2, low + 3]
  return {
    ...base,
    variant: 'ownBetweenTens',
    prompt: `Schreibe drei Zahlen zwischen ${low} und ${high} auf, die näher bei ${closerHigh ? high : low} liegen.`,
    prevTen: low,
    nextTen: high,
    closerTenValue: closerHigh ? high : low,
    answerList: examples,
    space: 0,
    solution: `Beispiel: ${examples.join(', ')} (alle Zahlen ${closerHigh ? `${low + 6}–${high - 1}` : `${low + 1}–${low + 4}`} gelten).`,
  }
}

// ── 4. Hunderterfeld zählen & ablesen ───────────────────────────────────────
function buildHunderterfeldZaehlenItem(prefix: string, level: MathTaskDemandLevel, index: number, seed: number): Zr100OrientationPlanItem {
  const base = { prefix, level, plannedDemandLevel: level, zr100OrientationPlan: true as const, cardType: 'hunderterfeld_zaehlen' as const }
  const counts = [34, 47, 52, 68, 26, 73, 45, 84, 39, 61]
  const num = pick(counts, index, seed)
  const zehner = Math.floor(num / 10)
  const einer = num % 10

  if (level === 'AB_I') {
    return {
      ...base,
      variant: 'hundredFieldRead',
      prompt: 'Zähle die Zehnerreihen und die Einerpunkte.',
      num,
      zehner,
      einer,
      space: 0,
      solution: `${zehner} Z + ${einer} E = ${num}.`,
    }
  }

  if (level === 'AB_II') {
    const plus10 = num + 10
    const minus1 = num - 1
    return {
      ...base,
      variant: 'hundredFieldCompare',
      prompt: 'Lies die Zahl ab. Wie heißt sie mit 10 mehr und mit 1 weniger?',
      num,
      zehner,
      einer,
      answerNumber: plus10,
      answerNumber2: minus1,
      space: 0,
      solution: `Feld: ${num}; +10 = ${plus10}; −1 = ${minus1}.`,
    }
  }

  // AB III: swapped Z/E claim
  const swapped = einer * 10 + zehner
  const claimNum = swapped === num ? num + 10 : swapped
  return {
    ...base,
    variant: 'hundredFieldClaim',
    prompt: `Behauptung: „Das sind ${claimNum} Punkte.“ Stimmt das? Verbessere.`,
    num,
    zehner,
    einer,
    claimedNumber: claimNum,
    answerNumber: num,
    space: 0,
    solution: `Falsch. Es sind ${num} Punkte (${zehner} volle Zehnerreihen und ${einer} Einerpunkte).`,
  }
}

// ── 5. Hunderterfeld: Bis 100 ergänzen ──────────────────────────────────────
function buildHunderterfeldErgaenzenItem(prefix: string, level: MathTaskDemandLevel, index: number, seed: number): Zr100OrientationPlanItem {
  const base = { prefix, level, plannedDemandLevel: level, zr100OrientationPlan: true as const, cardType: 'hunderterfeld_ergaenzen100' as const }
  const counts = [64, 47, 72, 38, 55, 83, 26, 69]
  const num = pick(counts, index, seed)
  const missing = 100 - num
  const nextTen = Math.ceil(num / 10) * 10
  const toNextTen = nextTen - num
  const tenTo100 = 100 - nextTen

  if (level === 'AB_I') {
    return {
      ...base,
      variant: 'hundredFieldTo100',
      prompt: 'Wie viele Punkte fehlen noch bis 100?',
      num,
      answerNumber: missing,
      space: 0,
      solution: `${num} + ${missing} = 100.`,
    }
  }

  if (level === 'AB_II') {
    return {
      ...base,
      variant: 'hundredFieldStep100',
      prompt: 'Ergänze in zwei Schritten bis zur 100.',
      num,
      nextTen,
      answerNumber: toNextTen,
      answerNumber2: tenTo100,
      diff: missing,
      space: 0,
      solution: `${num} + ${toNextTen} = ${nextTen}, ${nextTen} + ${tenTo100} = 100 → gesamt ${missing}.`,
    }
  }

  const diffTo50 = Math.abs(50 - num)
  const isOver50 = num > 50
  return {
    ...base,
    variant: 'hundredFieldHalf',
    prompt: isOver50
      ? 'Sind es mehr oder weniger als die Hälfte (50)? Wie viele Punkte sind über 50?'
      : 'Sind es mehr oder weniger als die Hälfte (50)? Wie viele Punkte fehlen noch bis 50?',
    num,
    answerNumber: diffTo50,
    deltaText: isOver50 ? 'mehr' : 'weniger',
    space: 0,
    solution: isOver50
      ? `Mehr als 50: ${num} − 50 = ${diffTo50} Punkte über der Hälfte.`
      : `Weniger als 50: 50 − ${num} = ${diffTo50} Punkte fehlen bis zur Hälfte.`,
  }
}

// ── 6. Zehnerstangen & Einerwürfel (Dienes) ─────────────────────────────────
function buildZehnerstangenItem(prefix: string, level: MathTaskDemandLevel, index: number, seed: number): Zr100OrientationPlanItem {
  const base = { prefix, level, plannedDemandLevel: level, zr100OrientationPlan: true as const, cardType: 'zehnerstangen_einer' as const }
  const pairs = [
    [3, 6], [5, 4], [2, 8], [6, 3], [4, 7], [7, 2], [8, 5], [1, 9],
  ] as const
  const [zehner, einer] = pick(pairs, index, seed)
  const num = zehner * 10 + einer

  if (level === 'AB_I') {
    return {
      ...base,
      variant: 'dienesRead',
      prompt: '',
      zehner,
      einer,
      num,
      space: 0,
      solution: `${zehner} Z + ${einer} E = ${num}.`,
    }
  }

  if (level === 'AB_II') {
    const addTen = (index + seed) % 2 === 0 && zehner < 9
    const target = addTen ? num + 10 : num - 1
    return {
      ...base,
      variant: 'dienesAddTenOne',
      prompt: addTen
        ? 'Lege 1 Zehnerstange dazu. Welche Zahl entsteht?'
        : 'Nimm 1 Einerwürfel weg. Welche Zahl entsteht?',
      zehner,
      einer,
      num,
      answerNumber: target,
      deltaText: addTen ? '+ 10' : '− 1',
      space: 0,
      solution: `${num} ${addTen ? '+ 10' : '− 1'} = ${target}.`,
    }
  }

  // AB III: bundling 10 ones into 1 ten-rod
  const bundleSpecs = [
    { z: 3, e: 12 },
    { z: 4, e: 15 },
    { z: 2, e: 14 },
    { z: 5, e: 13 },
    { z: 6, e: 11 },
  ] as const
  const b = pick(bundleSpecs, index, seed)
  const total = b.z * 10 + b.e
  return {
    ...base,
    variant: 'dienesExchange',
    prompt: `Paula legt ${b.z} Zehnerstangen und ${b.e} Einerwürfel. Bündle 10 Einer zu 1 Zehnerstange. Welche Zahl entsteht?`,
    zehner: b.z,
    extraEiner: b.e,
    answerNumber: total,
    space: 0,
    solution: `${total} (${b.z} Z + ${b.e} E = ${b.z + 1} Z + ${b.e - 10} E = ${total}).`,
  }
}

// ── 7. Stellenwerttafel Z | E ───────────────────────────────────────────────
function buildStellenwertTafelItem(prefix: string, level: MathTaskDemandLevel, index: number, seed: number): Zr100OrientationPlanItem {
  const base = { prefix, level, plannedDemandLevel: level, zr100OrientationPlan: true as const, cardType: 'stellenwert_ze_einzeln' as const }
  const nums = [47, 63, 28, 85, 39, 74, 52, 19]
  const num = pick(nums, index, seed)
  const zehner = Math.floor(num / 10)
  const einer = num % 10

  if (level === 'AB_I') {
    return {
      ...base,
      variant: 'placeTableRead',
      prompt: '',
      num,
      zehner,
      einer,
      space: 0,
      solution: `${zehner} Z, ${einer} E → ${zehner * 10} + ${einer} = ${num}.`,
    }
  }

  if (level === 'AB_II') {
    const swapPairs = [27, 38, 49, 62, 73, 84]
    const n = pick(swapPairs, index, seed)
    const z = Math.floor(n / 10)
    const e = n % 10
    const swappedNum = e * 10 + z
    const diff = Math.abs(swappedNum - n)
    return {
      ...base,
      variant: 'placeTableSwap',
      prompt: `Vertausche Zehner und Einer bei ${n}. Welche neue Zahl entsteht? Um wie viel ändert sie sich?`,
      num: n,
      zehner: z,
      einer: e,
      swappedNum,
      diff,
      deltaText: swappedNum > n ? 'größer' : 'kleiner',
      space: 0,
      solution: `Neue Zahl: ${swappedNum} (um ${diff} ${swappedNum > n ? 'größer' : 'kleiner'}).`,
    }
  }

  const coinCounts = [4, 5, 3, 6] as const
  const coins = pick(coinCounts, index, seed)
  const answerList: number[] = []
  for (let z = coins; z >= 1; z--) {
    answerList.push(z * 10 + (coins - z))
  }
  return {
    ...base,
    variant: 'placeTableCoins',
    prompt: `Du legst genau ${coins} Plättchen in die Stellenwerttafel (Z | E). Welche zweistelligen Zahlen kannst du legen?`,
    digitSum: coins,
    answerList,
    space: 0,
    solution: `Alle ${answerList.length} Zahlen: ${answerList.join(', ')}.`,
  }
}

// ── 8. Ergänzen zur 100 ─────────────────────────────────────────────────────
function buildErgaenzen100Item(prefix: string, level: MathTaskDemandLevel, index: number, seed: number): Zr100OrientationPlanItem {
  const base = { prefix, level, plannedDemandLevel: level, zr100OrientationPlan: true as const, cardType: 'ergaenzen100' as const }
  const starts = [64, 37, 45, 72, 28, 83, 56, 19, 61, 48, 33, 77]
  const num = pick(starts, index, seed)
  const missing = 100 - num

  if (level === 'AB_I') {
    return {
      ...base,
      variant: 'complement100',
      prompt: '',
      num,
      answerNumber: missing,
      space: 0,
      solution: `${num} + ${missing} = 100.`,
    }
  }

  if (level === 'AB_II') {
    const nextTen = Math.ceil(num / 10) * 10
    const step1 = nextTen - num
    const step2 = 100 - nextTen
    return {
      ...base,
      variant: 'complement100Steps',
      prompt: 'Rechne in zwei Schritten bis 100.',
      num,
      nextTen,
      answerNumber: step1,
      answerNumber2: step2,
      diff: missing,
      space: 0,
      solution: `${num} + ${step1} = ${nextTen}, ${nextTen} + ${step2} = 100 → ${num} + ${missing} = 100.`,
    }
  }

  // AB III: classic "+10 too much" error when complementing to 100 (e.g. 36 + 74 = 110!)
  const wrongAddend = missing + 10
  const wrongSum = num + wrongAddend
  return {
    ...base,
    variant: 'complement100Error',
    prompt: `Behauptung: „${num} + ${wrongAddend} = 100.“ Stimmt das? Prüfe und verbessere.`,
    num,
    wrongAddend,
    wrongSum,
    answerNumber: missing,
    space: 0,
    solution: `Falsch! ${num} + ${wrongAddend} = ${wrongSum} (10 zu viel durch die Einer). Richtig: ${num} + ${missing} = 100.`,
  }
}

// ── 9. Nachbarzahlen im ZR 100 ──────────────────────────────────────────────
function buildNachbarzahlenK2Item(prefix: string, level: MathTaskDemandLevel, index: number, seed: number): Zr100OrientationPlanItem {
  const base = { prefix, level, plannedDemandLevel: level, zr100OrientationPlan: true as const, cardType: 'nachbarzahlen_k2' as const }
  const nums = [59, 70, 40, 38, 89, 50, 64, 99, 21, 80, 49, 75]
  const num = pick(nums, index, seed)

  if (level === 'AB_I') {
    return {
      ...base,
      variant: 'neighbors100',
      prompt: '',
      num,
      prevNum: num - 1,
      nextNum: num + 1,
      space: 0,
      solution: `${num - 1} – ${num} – ${num + 1}.`,
    }
  }

  if (level === 'AB_II') {
    const safeMid = pick([34, 47, 56, 62, 78, 25, 83], index, seed)
    return {
      ...base,
      variant: 'neighborsJump10',
      prompt: `Ergänze Vorgänger, Nachfolger sowie −10 und +10 zu ${safeMid}.`,
      num: safeMid,
      prevNum: safeMid - 1,
      nextNum: safeMid + 1,
      top: safeMid - 10,
      bottom: safeMid + 10,
      space: 0,
      solution: `Vorgänger ${safeMid - 1}, Nachfolger ${safeMid + 1}, −10 = ${safeMid - 10}, +10 = ${safeMid + 10}.`,
    }
  }

  const askBySuccessor = (index + seed) % 2 === 0
  const target = pick([69, 49, 79, 50, 30, 89], index, seed)
  const clue = askBySuccessor ? target + 1 : target - 1
  const otherNeighbor = askBySuccessor ? target - 1 : target + 1
  return {
    ...base,
    variant: 'neighborsRiddle',
    prompt: askBySuccessor
      ? `Mein Nachfolger ist ${clue}. Wie heiße ich und wie heißt mein Vorgänger?`
      : `Mein Vorgänger ist ${clue}. Wie heiße ich und wie heißt mein Nachfolger?`,
    num: target,
    answerNumber: target,
    answerNumber2: otherNeighbor,
    deltaText: askBySuccessor ? 'Vorgänger' : 'Nachfolger',
    space: 0,
    solution: `Zahl: ${target}, ${askBySuccessor ? 'Vorgänger' : 'Nachfolger'}: ${otherNeighbor}.`,
  }
}

const META: Record<Zr100OrientationPlanType, { title: string; instruction: string }> = {
  zahlenkreuz_k2: {
    title: 'Zahlenkreuz im Hunderterfeld',
    instruction: 'Ergänze die fehlenden Zahlen im Ausschnitt der Hundertertafel (oben −10, unten +10, links −1, rechts +1).',
  },
  stellenwertraetsel_k2: {
    title: 'Stellenwerträtsel (Zehner & Einer)',
    instruction: 'Lies genau und finde die gesuchte Zahl im Zahlenraum bis 100.',
  },
  nachbarzehner_einzeln_k2: {
    title: 'Nachbarzehner im ZR 100',
    instruction: 'Trage den kleineren und den größeren Nachbarzehner ein.',
  },
  hunderterfeld_zaehlen: {
    title: 'Zahlen am Hunderterfeld ablesen',
    instruction: 'Nutze die vollen Zehnerreihen und die 5er-Teilung zum schnellen Zählen.',
  },
  hunderterfeld_ergaenzen100: {
    title: 'Bis zur 100 am Hunderterfeld ergänzen',
    instruction: 'Finde heraus, wie viele Punkte noch bis zur 100 fehlen.',
  },
  zehnerstangen_einer: {
    title: 'Zehnerstangen und Einerwürfel',
    instruction: 'Lies die Zehnerstangen (Z) und Einerwürfel (E) ab und schreibe die Zahl auf.',
  },
  stellenwert_ze_einzeln: {
    title: 'Stellenwerttafel (Z | E)',
    instruction: 'Zerlege die Zahlen in Zehner (Z) und Einer (E) oder bilde die passende Zahl.',
  },
  ergaenzen100: {
    title: 'Ergänzen zur 100',
    instruction: 'Ergänze geschickt bis zur 100 (erst zum nächsten Zehner, dann bis 100).',
  },
  nachbarzahlen_k2: {
    title: 'Nachbarzahlen im ZR 100',
    instruction: 'Trage Vorgänger (−1) und Nachfolger (+1) sauber ein.',
  },
}

export function generateZr100OrientationPlan(
  type: Zr100OrientationPlanType,
  levels: MathTaskDemandLevel[]
): GeneratedTask {
  const safeLevels: MathTaskDemandLevel[] = levels.length ? levels.slice(0, 24) : ['AB_I']
  const seed = randInt(11)

  const items: Zr100OrientationPlanItem[] = safeLevels.map((level, index) => {
    const prefix = `${String.fromCharCode(97 + index)})`
    switch (type) {
      case 'zahlenkreuz_k2':
        return buildZahlenkreuzItem(prefix, level, index, seed)
      case 'stellenwertraetsel_k2':
        return buildStellenwertraetselItem(prefix, level, index, seed)
      case 'nachbarzehner_einzeln_k2':
        return buildNachbarzehnerItem(prefix, level, index, seed)
      case 'hunderterfeld_zaehlen':
        return buildHunderterfeldZaehlenItem(prefix, level, index, seed)
      case 'hunderterfeld_ergaenzen100':
        return buildHunderterfeldErgaenzenItem(prefix, level, index, seed)
      case 'zehnerstangen_einer':
        return buildZehnerstangenItem(prefix, level, index, seed)
      case 'stellenwert_ze_einzeln':
        return buildStellenwertTafelItem(prefix, level, index, seed)
      case 'ergaenzen100':
        return buildErgaenzen100Item(prefix, level, index, seed)
      case 'nachbarzahlen_k2':
        return buildNachbarzahlenK2Item(prefix, level, index, seed)
    }
  })

  return {
    id: 1,
    type,
    title: META[type].title,
    instruction: META[type].instruction,
    items,
    solutionItems: items.map(item => `${item.prefix} ${item.solution}`),
  }
}
