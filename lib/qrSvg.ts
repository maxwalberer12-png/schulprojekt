// Pure ISO/IEC 18004 Byte-Mode QR Code Generator (Versions 1-25, ECC Level L)
// Zero external dependencies. Safe for both browser and Node.js runtimes.

export interface QrSolutionItem {
  n: number
  label: string
  answers: string[]
}

export interface QrSolutionPayload {
  title: string
  items: QrSolutionItem[]
}

export interface QrSvgOptions {
  sizePx?: number
  quietZone?: number
  ariaLabel?: string
}

interface EccSpec {
  ecPerBlock: number
  g1Blocks: number
  g1DataCw: number
  g2Blocks: number
  g2DataCw: number
  maxByteCapacity: number
  remainderBits: number
  alignmentCenters: number[]
}

// ISO/IEC 18004 Table 7, Table 9, Table 1 & Annex E for ECC Level L (Versions 1-25)
const ECC_L_SPECS: Record<number, EccSpec> = {
  1: { ecPerBlock: 7, g1Blocks: 1, g1DataCw: 19, g2Blocks: 0, g2DataCw: 0, maxByteCapacity: 17, remainderBits: 0, alignmentCenters: [] },
  2: { ecPerBlock: 10, g1Blocks: 1, g1DataCw: 34, g2Blocks: 0, g2DataCw: 0, maxByteCapacity: 32, remainderBits: 7, alignmentCenters: [6, 18] },
  3: { ecPerBlock: 15, g1Blocks: 1, g1DataCw: 55, g2Blocks: 0, g2DataCw: 0, maxByteCapacity: 53, remainderBits: 7, alignmentCenters: [6, 22] },
  4: { ecPerBlock: 20, g1Blocks: 1, g1DataCw: 80, g2Blocks: 0, g2DataCw: 0, maxByteCapacity: 78, remainderBits: 7, alignmentCenters: [6, 26] },
  5: { ecPerBlock: 26, g1Blocks: 1, g1DataCw: 108, g2Blocks: 0, g2DataCw: 0, maxByteCapacity: 106, remainderBits: 7, alignmentCenters: [6, 30] },
  6: { ecPerBlock: 18, g1Blocks: 2, g1DataCw: 68, g2Blocks: 0, g2DataCw: 0, maxByteCapacity: 134, remainderBits: 7, alignmentCenters: [6, 34] },
  7: { ecPerBlock: 20, g1Blocks: 2, g1DataCw: 78, g2Blocks: 0, g2DataCw: 0, maxByteCapacity: 154, remainderBits: 0, alignmentCenters: [6, 22, 38] },
  8: { ecPerBlock: 24, g1Blocks: 2, g1DataCw: 97, g2Blocks: 0, g2DataCw: 0, maxByteCapacity: 192, remainderBits: 0, alignmentCenters: [6, 24, 42] },
  9: { ecPerBlock: 30, g1Blocks: 2, g1DataCw: 116, g2Blocks: 0, g2DataCw: 0, maxByteCapacity: 230, remainderBits: 0, alignmentCenters: [6, 26, 46] },
  10: { ecPerBlock: 18, g1Blocks: 2, g1DataCw: 68, g2Blocks: 2, g2DataCw: 69, maxByteCapacity: 271, remainderBits: 0, alignmentCenters: [6, 28, 50] },
  11: { ecPerBlock: 20, g1Blocks: 4, g1DataCw: 81, g2Blocks: 0, g2DataCw: 0, maxByteCapacity: 321, remainderBits: 0, alignmentCenters: [6, 30, 54] },
  12: { ecPerBlock: 24, g1Blocks: 2, g1DataCw: 92, g2Blocks: 2, g2DataCw: 93, maxByteCapacity: 367, remainderBits: 0, alignmentCenters: [6, 32, 58] },
  13: { ecPerBlock: 26, g1Blocks: 4, g1DataCw: 107, g2Blocks: 0, g2DataCw: 0, maxByteCapacity: 425, remainderBits: 0, alignmentCenters: [6, 34, 62] },
  14: { ecPerBlock: 30, g1Blocks: 3, g1DataCw: 115, g2Blocks: 1, g2DataCw: 116, maxByteCapacity: 458, remainderBits: 3, alignmentCenters: [6, 26, 46, 66] },
  15: { ecPerBlock: 22, g1Blocks: 5, g1DataCw: 87, g2Blocks: 1, g2DataCw: 88, maxByteCapacity: 520, remainderBits: 3, alignmentCenters: [6, 26, 48, 70] },
  16: { ecPerBlock: 24, g1Blocks: 5, g1DataCw: 98, g2Blocks: 1, g2DataCw: 99, maxByteCapacity: 586, remainderBits: 3, alignmentCenters: [6, 26, 50, 74] },
  17: { ecPerBlock: 28, g1Blocks: 1, g1DataCw: 107, g2Blocks: 5, g2DataCw: 108, maxByteCapacity: 644, remainderBits: 3, alignmentCenters: [6, 30, 54, 78] },
  18: { ecPerBlock: 30, g1Blocks: 5, g1DataCw: 120, g2Blocks: 1, g2DataCw: 121, maxByteCapacity: 718, remainderBits: 3, alignmentCenters: [6, 30, 56, 82] },
  19: { ecPerBlock: 28, g1Blocks: 3, g1DataCw: 113, g2Blocks: 4, g2DataCw: 114, maxByteCapacity: 792, remainderBits: 3, alignmentCenters: [6, 30, 58, 86] },
  20: { ecPerBlock: 28, g1Blocks: 3, g1DataCw: 107, g2Blocks: 5, g2DataCw: 108, maxByteCapacity: 858, remainderBits: 3, alignmentCenters: [6, 34, 62, 90] },
  21: { ecPerBlock: 28, g1Blocks: 4, g1DataCw: 116, g2Blocks: 4, g2DataCw: 117, maxByteCapacity: 929, remainderBits: 4, alignmentCenters: [6, 28, 50, 72, 94] },
  22: { ecPerBlock: 28, g1Blocks: 2, g1DataCw: 111, g2Blocks: 7, g2DataCw: 112, maxByteCapacity: 1003, remainderBits: 4, alignmentCenters: [6, 26, 50, 74, 98] },
  23: { ecPerBlock: 30, g1Blocks: 4, g1DataCw: 121, g2Blocks: 5, g2DataCw: 122, maxByteCapacity: 1091, remainderBits: 4, alignmentCenters: [6, 30, 54, 78, 102] },
  24: { ecPerBlock: 30, g1Blocks: 6, g1DataCw: 117, g2Blocks: 4, g2DataCw: 118, maxByteCapacity: 1171, remainderBits: 4, alignmentCenters: [6, 28, 54, 80, 106] },
  25: { ecPerBlock: 26, g1Blocks: 8, g1DataCw: 106, g2Blocks: 4, g2DataCw: 107, maxByteCapacity: 1273, remainderBits: 4, alignmentCenters: [6, 32, 58, 84, 110] },
}

const MIN_VERSION = 1
const MAX_VERSION = 25
const MAX_PAYLOAD_TOKEN_LEN = 300
const MAX_DECODE_TOKEN_LEN = 2048

// GF(256) log / antilog tables with primitive polynomial 0x11D
const GF_EXP = new Uint8Array(512)
const GF_LOG = new Uint8Array(256)

;(function initGaloisField() {
  let x = 1
  for (let i = 0; i < 255; i++) {
    GF_EXP[i] = x
    GF_LOG[x] = i
    x <<= 1
    if (x & 0x100) x ^= 0x11d
  }
  for (let i = 255; i < 512; i++) {
    GF_EXP[i] = GF_EXP[i - 255]
  }
})()

function gfMul(a: number, b: number): number {
  if (a === 0 || b === 0) return 0
  return GF_EXP[GF_LOG[a] + GF_LOG[b]]
}

function rsGeneratorPoly(degree: number): number[] {
  let poly: number[] = [1]
  for (let i = 0; i < degree; i++) {
    const root = GF_EXP[i]
    const next = new Array<number>(poly.length + 1).fill(0)
    for (let j = 0; j < poly.length; j++) {
      next[j] ^= poly[j]
      next[j + 1] ^= gfMul(poly[j], root)
    }
    poly = next
  }
  return poly
}

function rsComputeEcc(data: number[], ecCount: number): number[] {
  const gen = rsGeneratorPoly(ecCount)
  const buf = new Array<number>(data.length + ecCount).fill(0)
  for (let i = 0; i < data.length; i++) {
    buf[i] = data[i]
  }
  for (let i = 0; i < data.length; i++) {
    const factor = buf[i]
    if (factor === 0) continue
    for (let j = 1; j < gen.length; j++) {
      buf[i + j] ^= gfMul(gen[j], factor)
    }
  }
  return buf.slice(data.length)
}

function utf8Encode(text: string): Uint8Array {
  return new TextEncoder().encode(text)
}

function utf8Decode(bytes: Uint8Array): string {
  return new TextDecoder('utf-8', { fatal: true }).decode(bytes)
}

function selectVersion(byteLength: number): number {
  for (let v = MIN_VERSION; v <= MAX_VERSION; v++) {
    if (byteLength <= ECC_L_SPECS[v].maxByteCapacity) {
      return v
    }
  }
  throw new RangeError(
    `QR payload too large (${byteLength} bytes). Maximum for Version ${MAX_VERSION} ECC-L is ${ECC_L_SPECS[MAX_VERSION].maxByteCapacity} bytes.`,
  )
}

function appendBits(target: number[], value: number, bitCount: number): void {
  for (let i = bitCount - 1; i >= 0; i--) {
    target.push((value >>> i) & 1)
  }
}

function buildDataCodewords(bytes: Uint8Array, version: number, spec: EccSpec): number[] {
  const totalDataCw = spec.g1Blocks * spec.g1DataCw + spec.g2Blocks * spec.g2DataCw
  const totalDataBits = totalDataCw * 8
  const charCountBits = version <= 9 ? 8 : 16
  const bits: number[] = []

  // Byte mode indicator: 0100
  appendBits(bits, 0b0100, 4)
  appendBits(bits, bytes.length, charCountBits)
  for (let i = 0; i < bytes.length; i++) {
    appendBits(bits, bytes[i], 8)
  }

  // Terminator (up to 4 zero bits)
  const terminatorLen = Math.min(4, totalDataBits - bits.length)
  for (let i = 0; i < terminatorLen; i++) {
    bits.push(0)
  }

  // Align to byte boundary
  while (bits.length % 8 !== 0) {
    bits.push(0)
  }

  // Convert bits to bytes
  const codewords: number[] = []
  for (let i = 0; i < bits.length; i += 8) {
    let byte = 0
    for (let j = 0; j < 8; j++) {
      byte = (byte << 1) | bits[i + j]
    }
    codewords.push(byte)
  }

  // Pad bytes alternating 0xEC, 0x11
  const padBytes = [0xec, 0x11]
  let padIdx = 0
  while (codewords.length < totalDataCw) {
    codewords.push(padBytes[padIdx])
    padIdx = 1 - padIdx
  }

  return codewords
}

function interleaveBlocks(dataCodewords: number[], spec: EccSpec): number[] {
  const dataBlocks: number[][] = []
  const ecBlocks: number[][] = []
  let offset = 0

  for (let i = 0; i < spec.g1Blocks; i++) {
    const block = dataCodewords.slice(offset, offset + spec.g1DataCw)
    dataBlocks.push(block)
    ecBlocks.push(rsComputeEcc(block, spec.ecPerBlock))
    offset += spec.g1DataCw
  }

  for (let i = 0; i < spec.g2Blocks; i++) {
    const block = dataCodewords.slice(offset, offset + spec.g2DataCw)
    dataBlocks.push(block)
    ecBlocks.push(rsComputeEcc(block, spec.ecPerBlock))
    offset += spec.g2DataCw
  }

  const maxDataLen = Math.max(spec.g1DataCw, spec.g2DataCw)
  const result: number[] = []

  for (let i = 0; i < maxDataLen; i++) {
    for (let b = 0; b < dataBlocks.length; b++) {
      if (i < dataBlocks[b].length) {
        result.push(dataBlocks[b][i])
      }
    }
  }

  for (let i = 0; i < spec.ecPerBlock; i++) {
    for (let b = 0; b < ecBlocks.length; b++) {
      result.push(ecBlocks[b][i])
    }
  }

  return result
}

function codewordsToBits(codewords: number[], remainderBits: number): boolean[] {
  const bits: boolean[] = []
  for (let i = 0; i < codewords.length; i++) {
    const cw = codewords[i]
    for (let b = 7; b >= 0; b--) {
      bits.push(((cw >>> b) & 1) === 1)
    }
  }
  for (let i = 0; i < remainderBits; i++) {
    bits.push(false)
  }
  return bits
}

function createMatrix(size: number): boolean[][] {
  const matrix: boolean[][] = []
  for (let r = 0; r < size; r++) {
    matrix.push(new Array<boolean>(size).fill(false))
  }
  return matrix
}

function setFunctionModule(
  modules: boolean[][],
  isFunction: boolean[][],
  r: number,
  c: number,
  dark: boolean,
): void {
  modules[r][c] = dark
  isFunction[r][c] = true
}

function drawFinderPattern(
  modules: boolean[][],
  isFunction: boolean[][],
  topR: number,
  leftC: number,
  size: number,
): void {
  for (let dr = -1; dr <= 7; dr++) {
    for (let dc = -1; dc <= 7; dc++) {
      const r = topR + dr
      const c = leftC + dc
      if (r < 0 || r >= size || c < 0 || c >= size) continue
      const inOuter = dr >= 0 && dr <= 6 && dc >= 0 && dc <= 6
      let dark = false
      if (inOuter) {
        const isBorder = dr === 0 || dr === 6 || dc === 0 || dc === 6
        const isCenter = dr >= 2 && dr <= 4 && dc >= 2 && dc <= 4
        dark = isBorder || isCenter
      }
      setFunctionModule(modules, isFunction, r, c, dark)
    }
  }
}

function drawAlignmentPattern(
  modules: boolean[][],
  isFunction: boolean[][],
  centerR: number,
  centerC: number,
): void {
  for (let dr = -2; dr <= 2; dr++) {
    for (let dc = -2; dc <= 2; dc++) {
      const dist = Math.max(Math.abs(dr), Math.abs(dc))
      setFunctionModule(modules, isFunction, centerR + dr, centerC + dc, dist !== 1)
    }
  }
}

function drawTimingPatterns(modules: boolean[][], isFunction: boolean[][], size: number): void {
  for (let i = 8; i < size - 8; i++) {
    const dark = i % 2 === 0
    if (!isFunction[6][i]) {
      setFunctionModule(modules, isFunction, 6, i, dark)
    }
    if (!isFunction[i][6]) {
      setFunctionModule(modules, isFunction, i, 6, dark)
    }
  }
}

function reserveFormatModules(modules: boolean[][], isFunction: boolean[][], size: number): void {
  // Around top-left finder
  for (let i = 0; i <= 8; i++) {
    if (!isFunction[8][i]) setFunctionModule(modules, isFunction, 8, i, false)
    if (!isFunction[i][8]) setFunctionModule(modules, isFunction, i, 8, false)
  }
  // Bottom-left column 8
  for (let i = size - 7; i < size; i++) {
    if (!isFunction[i][8]) setFunctionModule(modules, isFunction, i, 8, false)
  }
  // Top-right row 8
  for (let i = size - 8; i < size; i++) {
    if (!isFunction[8][i]) setFunctionModule(modules, isFunction, 8, i, false)
  }
}

function computeFormatBits(mask: number): number {
  // ECC Level L indicator = 01 (binary)
  const data = (0b01 << 3) | (mask & 0b111)
  let rem = data << 10
  for (let i = 14; i >= 10; i--) {
    if ((rem >>> i) & 1) {
      rem ^= 0x537 << (i - 10)
    }
  }
  return ((data << 10) | rem) ^ 0x5412
}

function drawFormatInfo(modules: boolean[][], mask: number, size: number): void {
  const bits = computeFormatBits(mask)

  // Copy 1: top-left
  for (let i = 0; i <= 5; i++) {
    modules[8][i] = ((bits >>> (14 - i)) & 1) === 1
  }
  modules[8][7] = ((bits >>> 8) & 1) === 1
  modules[8][8] = ((bits >>> 7) & 1) === 1
  modules[7][8] = ((bits >>> 6) & 1) === 1
  for (let i = 0; i <= 5; i++) {
    modules[5 - i][8] = ((bits >>> (5 - i)) & 1) === 1
  }

  // Copy 2: bottom-left & top-right
  for (let i = 0; i <= 6; i++) {
    modules[size - 1 - i][8] = ((bits >>> (14 - i)) & 1) === 1
  }
  for (let i = 0; i <= 7; i++) {
    modules[8][size - 8 + i] = ((bits >>> (7 - i)) & 1) === 1
  }
}

function computeVersionBits(version: number): number {
  let rem = version << 12
  for (let i = 17; i >= 12; i--) {
    if ((rem >>> i) & 1) {
      rem ^= 0x1f25 << (i - 12)
    }
  }
  return (version << 12) | rem
}

function drawVersionInfo(
  modules: boolean[][],
  isFunction: boolean[][],
  version: number,
  size: number,
): void {
  if (version < 7) return
  const bits = computeVersionBits(version)
  for (let i = 0; i < 18; i++) {
    const dark = ((bits >>> i) & 1) === 1
    const a = size - 11 + (i % 3)
    const b = Math.floor(i / 3)
    setFunctionModule(modules, isFunction, a, b, dark)
    setFunctionModule(modules, isFunction, b, a, dark)
  }
}

function placeDataBits(modules: boolean[][], isFunction: boolean[][], dataBits: boolean[]): void {
  const size = modules.length
  let bitIdx = 0
  let upward = true

  for (let right = size - 1; right >= 1; right -= 2) {
    if (right === 6) right = 5
    for (let vert = 0; vert < size; vert++) {
      const r = upward ? size - 1 - vert : vert
      for (let j = 0; j < 2; j++) {
        const c = right - j
        if (!isFunction[r][c]) {
          modules[r][c] = bitIdx < dataBits.length ? dataBits[bitIdx] : false
          bitIdx++
        }
      }
    }
    upward = !upward
  }
}

function shouldMask(mask: number, r: number, c: number): boolean {
  switch (mask) {
    case 0:
      return (r + c) % 2 === 0
    case 1:
      return r % 2 === 0
    case 2:
      return c % 3 === 0
    case 3:
      return (r + c) % 3 === 0
    case 4:
      return (Math.floor(r / 2) + Math.floor(c / 3)) % 2 === 0
    case 5:
      return ((r * c) % 2) + ((r * c) % 3) === 0
    case 6:
      return (((r * c) % 2) + ((r * c) % 3)) % 2 === 0
    case 7:
      return (((r + c) % 2) + ((r * c) % 3)) % 2 === 0
    default:
      return false
  }
}

function cloneMatrix(src: boolean[][]): boolean[][] {
  return src.map((row) => row.slice())
}

function applyMask(modules: boolean[][], isFunction: boolean[][], mask: number): void {
  const size = modules.length
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      if (!isFunction[r][c] && shouldMask(mask, r, c)) {
        modules[r][c] = !modules[r][c]
      }
    }
  }
}

function calculatePenalty(modules: boolean[][]): number {
  const size = modules.length
  let penalty = 0

  // Rule 1: Runs of 5+ identical modules in rows and columns
  for (let r = 0; r < size; r++) {
    let runColor = modules[r][0]
    let runLen = 1
    for (let c = 1; c < size; c++) {
      if (modules[r][c] === runColor) {
        runLen++
      } else {
        if (runLen >= 5) penalty += 3 + (runLen - 5)
        runColor = modules[r][c]
        runLen = 1
      }
    }
    if (runLen >= 5) penalty += 3 + (runLen - 5)
  }

  for (let c = 0; c < size; c++) {
    let runColor = modules[0][c]
    let runLen = 1
    for (let r = 1; r < size; r++) {
      if (modules[r][c] === runColor) {
        runLen++
      } else {
        if (runLen >= 5) penalty += 3 + (runLen - 5)
        runColor = modules[r][c]
        runLen = 1
      }
    }
    if (runLen >= 5) penalty += 3 + (runLen - 5)
  }

  // Rule 2: 2x2 blocks of identical color
  for (let r = 0; r < size - 1; r++) {
    for (let c = 0; c < size - 1; c++) {
      const color = modules[r][c]
      if (
        modules[r][c + 1] === color &&
        modules[r + 1][c] === color &&
        modules[r + 1][c + 1] === color
      ) {
        penalty += 3
      }
    }
  }

  // Rule 3: Finder-like 1:1:3:1:1 patterns preceded or followed by 4 light modules
  const patternA = [true, false, true, true, true, false, true, false, false, false, false]
  const patternB = [false, false, false, false, true, false, true, true, true, false, true]

  for (let r = 0; r < size; r++) {
    for (let c = 0; c <= size - 11; c++) {
      let matchA = true
      let matchB = true
      for (let k = 0; k < 11; k++) {
        const val = modules[r][c + k]
        if (val !== patternA[k]) matchA = false
        if (val !== patternB[k]) matchB = false
        if (!matchA && !matchB) break
      }
      if (matchA || matchB) penalty += 40
    }
  }

  for (let c = 0; c < size; c++) {
    for (let r = 0; r <= size - 11; r++) {
      let matchA = true
      let matchB = true
      for (let k = 0; k < 11; k++) {
        const val = modules[r + k][c]
        if (val !== patternA[k]) matchA = false
        if (val !== patternB[k]) matchB = false
        if (!matchA && !matchB) break
      }
      if (matchA || matchB) penalty += 40
    }
  }

  // Rule 4: Proportion of dark modules
  let darkCount = 0
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      if (modules[r][c]) darkCount++
    }
  }
  const total = size * size
  const percent = (darkCount * 100) / total
  const fivePercentSteps = Math.floor(Math.abs(percent - 50) / 5)
  penalty += fivePercentSteps * 10

  return penalty
}

/**
 * Generates an ISO/IEC 18004 QR code matrix (Versions 1-12, ECC Level L, Byte mode).
 */
export function generateQrMatrix(text: string): boolean[][] {
  const bytes = utf8Encode(text)
  const version = selectVersion(bytes.length)
  const spec = ECC_L_SPECS[version]
  const size = 21 + 4 * (version - 1)

  const baseModules = createMatrix(size)
  const isFunction = createMatrix(size)

  // Finder patterns + separators
  drawFinderPattern(baseModules, isFunction, 0, 0, size)
  drawFinderPattern(baseModules, isFunction, 0, size - 7, size)
  drawFinderPattern(baseModules, isFunction, size - 7, 0, size)

  // Alignment patterns (V2+)
  const centers = spec.alignmentCenters
  for (let i = 0; i < centers.length; i++) {
    for (let j = 0; j < centers.length; j++) {
      const cr = centers[i]
      const cc = centers[j]
      const overlapsTopLeft = cr <= 8 && cc <= 8
      const overlapsTopRight = cr <= 8 && cc >= size - 9
      const overlapsBottomLeft = cr >= size - 9 && cc <= 8
      if (overlapsTopLeft || overlapsTopRight || overlapsBottomLeft) continue
      drawAlignmentPattern(baseModules, isFunction, cr, cc)
    }
  }

  // Timing patterns
  drawTimingPatterns(baseModules, isFunction, size)

  // Dark module at (4 * version + 9, 8)
  setFunctionModule(baseModules, isFunction, 4 * version + 9, 8, true)

  // Reserve format & version info regions
  reserveFormatModules(baseModules, isFunction, size)
  drawVersionInfo(baseModules, isFunction, version, size)

  // Build data + ECC interleaved bitstream & place in matrix
  const dataCodewords = buildDataCodewords(bytes, version, spec)
  const interleaved = interleaveBlocks(dataCodewords, spec)
  const dataBits = codewordsToBits(interleaved, spec.remainderBits)
  placeDataBits(baseModules, isFunction, dataBits)

  // Evaluate all 8 mask patterns and choose lowest penalty score
  let bestMatrix: boolean[][] | null = null
  let bestPenalty = Number.POSITIVE_INFINITY

  for (let mask = 0; mask < 8; mask++) {
    const candidate = cloneMatrix(baseModules)
    applyMask(candidate, isFunction, mask)
    drawFormatInfo(candidate, mask, size)
    const score = calculatePenalty(candidate)
    if (score < bestPenalty) {
      bestPenalty = score
      bestMatrix = candidate
    }
  }

  return bestMatrix as boolean[][]
}

function escapeXmlAttr(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
}

/**
 * Renders a crisp, dependency-free SVG string for a QR code.
 */
export function renderQrSvgMarkup(text: string, opts?: QrSvgOptions): string {
  const matrix = generateQrMatrix(text)
  const size = matrix.length
  const quietZone = Math.max(
    0,
    Math.floor(opts && typeof opts.quietZone === 'number' ? opts.quietZone : 4),
  )
  const viewSize = size + quietZone * 2
  const sizePx = Math.max(
    24,
    Math.round(opts && typeof opts.sizePx === 'number' ? opts.sizePx : 168),
  )

  const pathParts: string[] = []
  for (let r = 0; r < size; r++) {
    const y = r + quietZone
    let c = 0
    while (c < size) {
      if (matrix[r][c]) {
        let run = 1
        while (c + run < size && matrix[r][c + run]) {
          run++
        }
        pathParts.push(`M${c + quietZone},${y}h${run}v1h-${run}z`)
        c += run
      } else {
        c++
      }
    }
  }

  const widthAttr = escapeXmlAttr(String(sizePx))
  const heightAttr = escapeXmlAttr(String(sizePx))
  const viewBoxAttr = escapeXmlAttr(`0 0 ${viewSize} ${viewSize}`)
  const pathData = escapeXmlAttr(pathParts.join(''))
  const ariaLabelAttr = escapeXmlAttr(opts?.ariaLabel || 'QR-Code zur Selbstkontrolle')

  return (
    `<svg xmlns="http://www.w3.org/2000/svg" width="${widthAttr}" height="${heightAttr}" ` +
    `viewBox="${viewBoxAttr}" shape-rendering="crispEdges" role="img" aria-label="${ariaLabelAttr}">` +
    `<rect width="${escapeXmlAttr(String(viewSize))}" height="${escapeXmlAttr(String(viewSize))}" fill="#ffffff"/>` +
    `<path d="${pathData}" fill="#000000"/>` +
    `</svg>`
  )
}

function bytesToBase64Url(bytes: Uint8Array): string {
  let base64: string
  if (typeof Buffer !== 'undefined') {
    base64 = Buffer.from(bytes).toString('base64')
  } else {
    let binary = ''
    for (let i = 0; i < bytes.length; i++) {
      binary += String.fromCharCode(bytes[i])
    }
    base64 = btoa(binary)
  }
  return base64.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '')
}

function base64UrlToBytes(token: string): Uint8Array | null {
  if (!token || token.length % 4 === 1) return null
  if (!/^[A-Za-z0-9_-]+$/.test(token)) return null

  const padded = token.replace(/-/g, '+').replace(/_/g, '/') + '='.repeat((4 - (token.length % 4)) % 4)
  try {
    if (typeof Buffer !== 'undefined') {
      const buf = Buffer.from(padded, 'base64')
      return new Uint8Array(buf.buffer, buf.byteOffset, buf.byteLength)
    }
    const binary = atob(padded)
    const out = new Uint8Array(binary.length)
    for (let i = 0; i < binary.length; i++) {
      out[i] = binary.charCodeAt(i)
    }
    return out
  } catch {
    return null
  }
}

function clampString(value: string, maxLen: number): string {
  const clean = value.replace(/\s+/g, ' ').trim()
  const chars = Array.from(clean)
  if (chars.length <= maxLen) return clean
  if (maxLen <= 1) return chars.slice(0, Math.max(0, maxLen)).join('')
  return chars.slice(0, maxLen - 1).join('').trimEnd() + '…'
}

type CompactPayload = {
  t: string
  i: Array<[number, string, string[]]>
}

function encodeCompactPayload(payload: CompactPayload): string {
  return bytesToBase64Url(utf8Encode(JSON.stringify(payload)))
}

/**
 * Encodes a worksheet solution payload into a compact Base64URL token (default <= 300 chars).
 */
export function encodeQrSolutionPayload(
  title: string,
  items: QrSolutionItem[],
  maxTokenLen = MAX_PAYLOAD_TOKEN_LEN
): string {
  const limit = Math.max(40, Math.min(MAX_PAYLOAD_TOKEN_LEN, Math.floor(maxTokenLen)))
  const normalizedTitle = String(title ?? '').replace(/\s+/g, ' ').trim()
  const normalizedItems: Array<[number, string, string[]]> = []

  for (let idx = 0; idx < items.length; idx++) {
    const item = items[idx]
    if (!item || typeof item !== 'object') continue
    const n = Number.isInteger(item.n) && item.n > 0 ? item.n : idx + 1
    const label = String(item.label ?? '').replace(/\s+/g, ' ').trim()
    const answers = Array.isArray(item.answers)
      ? item.answers.map((a) => String(a ?? '').replace(/\s+/g, ' ').trim()).filter((a) => a.length > 0)
      : []
    if (answers.length > 0) {
      normalizedItems.push([n, label, answers])
    }
  }

  let candidate: CompactPayload = { t: normalizedTitle, i: normalizedItems }
  let token = encodeCompactPayload(candidate)
  if (token.length <= limit) return token

  // Step 1: Progressively trim title length
  for (const maxTitle of [48, 32, 20, 12, 0]) {
    candidate = {
      t: maxTitle === 0 ? '' : clampString(normalizedTitle, maxTitle),
      i: normalizedItems,
    }
    token = encodeCompactPayload(candidate)
    if (token.length <= limit) return token
  }

  // Step 2: Progressively shorten labels and answers while preserving items
  const shortenedTitle = clampString(normalizedTitle, 20)
  for (const [maxLabel, maxAns] of [
    [20, 24],
    [12, 16],
    [6, 12],
    [0, 10],
  ]) {
    const compactItems: Array<[number, string, string[]]> = normalizedItems.map(([n, lbl, ans]) => [
      n,
      maxLabel === 0 ? '' : clampString(lbl, maxLabel),
      ans.map((a) => clampString(a, maxAns)),
    ])
    candidate = { t: shortenedTitle, i: compactItems }
    token = encodeCompactPayload(candidate)
    if (token.length <= limit) return token
  }

  // Step 3: Drop trailing items until token fits strictly within limit characters
  const minimalItems: Array<[number, string, string[]]> = normalizedItems.map(([n, lbl, ans]) => [
    n,
    clampString(lbl, 6),
    ans.slice(0, 3).map((a) => clampString(a, 12)),
  ])
  while (minimalItems.length > 1) {
    minimalItems.pop()
    token = encodeCompactPayload({ t: shortenedTitle, i: minimalItems })
    if (token.length <= limit) return token
  }

  // Step 4: Last-resort tightening of the single remaining item / empty title
  if (minimalItems.length === 1) {
    const [n, lbl, ans] = minimalItems[0]
    for (const [tLen, lLen, aLen] of [
      [12, 4, 10],
      [0, 0, 10],
      [0, 0, 6],
    ]) {
      token = encodeCompactPayload({
        t: tLen === 0 ? '' : clampString(normalizedTitle, tLen),
        i: [[n, lLen === 0 ? '' : clampString(lbl, lLen), [clampString(ans[0] || '', aLen)]]],
      })
      if (token.length <= MAX_PAYLOAD_TOKEN_LEN) return token
    }
  }

  return encodeCompactPayload({ t: '', i: [] })
}

function extractRawToken(hashOrToken: string): string | null {
  if (typeof hashOrToken !== 'string') return null
  const trimmed = hashOrToken.trim()
  if (!trimmed) return null

  const withoutHash = trimmed.startsWith('#') ? trimmed.slice(1) : trimmed
  if (!withoutHash) return null

  if (withoutHash.includes('=')) {
    const parts = withoutHash.split('&')
    for (let i = 0; i < parts.length; i++) {
      const part = parts[i]
      if (part.startsWith('d=')) {
        const value = part.slice(2)
        return value.length > 0 ? value : null
      }
    }
    return null
  }

  return withoutHash
}

/**
 * Decodes a QR solution payload from `#d=...`, `d=...`, or a raw Base64URL token.
 * Returns `null` on any malformed, incomplete, or invalid input.
 */
export function decodeQrSolutionPayload(hashOrToken: string): QrSolutionPayload | null {
  try {
    const token = extractRawToken(hashOrToken)
    if (!token || token.length > MAX_DECODE_TOKEN_LEN) return null

    const bytes = base64UrlToBytes(token)
    if (!bytes || bytes.length === 0) return null

    const jsonText = utf8Decode(bytes)
    const parsed: unknown = JSON.parse(jsonText)
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return null

    const record = parsed as Record<string, unknown>
    if (typeof record.t !== 'string' || record.t.length > 200) return null
    if (!Array.isArray(record.i) || record.i.length === 0 || record.i.length > 100) return null

    const items: QrSolutionItem[] = []
    for (let idx = 0; idx < record.i.length; idx++) {
      const entry = record.i[idx]
      if (!Array.isArray(entry) || entry.length !== 3) return null

      const [rawN, rawLabel, rawAnswers] = entry
      if (typeof rawN !== 'number' || !Number.isInteger(rawN) || rawN < 1 || rawN > 999) return null
      if (typeof rawLabel !== 'string' || rawLabel.length > 200) return null
      if (!Array.isArray(rawAnswers) || rawAnswers.length === 0 || rawAnswers.length > 30) return null

      const answers: string[] = []
      for (let a = 0; a < rawAnswers.length; a++) {
        const val = rawAnswers[a]
        if (typeof val !== 'string' || val.length > 200) return null
        answers.push(val)
      }

      items.push({ n: rawN, label: rawLabel, answers })
    }

    return {
      title: record.t.trim(),
      items,
    }
  } catch {
    return null
  }
}
