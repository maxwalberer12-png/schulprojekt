const fs = require('node:fs')
const path = require('node:path')
const assert = require('node:assert/strict')
const ts = require('typescript')
const React = require('react')
const { renderToStaticMarkup } = require('react-dom/server')

const cache = new Map()
function load(file) {
  file = path.resolve(file)
  if (cache.has(file)) return cache.get(file).exports
  const m = { exports: {} }
  cache.set(file, m)
  const output = ts.transpileModule(fs.readFileSync(file, 'utf8'), {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      jsx: ts.JsxEmit.ReactJSX,
      esModuleInterop: true,
    },
  }).outputText
  const req = (id) => {
    if (id.endsWith('.module.css')) return { default: { root: 'site-root', wrap: 'wrap' } }
    if (id.startsWith('@/') || id.startsWith('.')) {
      const base = id.startsWith('@/') ? path.resolve(id.slice(2)) : path.resolve(path.dirname(file), id)
      return load(['.tsx', '.ts', ''].map((e) => base + e).find((p) => fs.existsSync(p)))
    }
    return require(id)
  }
  new Function('require', 'module', 'exports', output)(req, m, m.exports)
  return m.exports
}

const {
  generateQrMatrix,
  renderQrSvgMarkup,
  encodeQrSolutionPayload,
  decodeQrSolutionPayload,
} = load('lib/qrSvg.ts')
const { QrSolutionCheckClient } = load('components/site/QrSolutionCheckClient.tsx')

function assertFinderPattern(matrix, topR, leftC, label) {
  for (let dr = 0; dr < 7; dr++) {
    for (let dc = 0; dc < 7; dc++) {
      const isBorder = dr === 0 || dr === 6 || dc === 0 || dc === 6
      const isCenter = dr >= 2 && dr <= 4 && dc >= 2 && dc <= 4
      const expected = isBorder || isCenter
      assert.equal(
        matrix[topR + dr][leftC + dc],
        expected,
        `${label} finder mismatch at (${dr}, ${dc})`,
      )
    }
  }
}

// 1. Matrix structure checks for short and long URLs (spanning V1 through V12)
const sampleUrls = [
  'https://a.de/1',
  'https://schul-assistent.de/loesung#d=abc123',
  'https://schul-assistent.de/loesung#d=' + 'A'.repeat(120),
  'https://schul-assistent.de/loesung#d=' + 'B'.repeat(290),
]

for (const url of sampleUrls) {
  const matrix = generateQrMatrix(url)
  assert(Array.isArray(matrix) && matrix.length >= 21, 'matrix must be non-empty array')
  const size = matrix.length
  assert.equal((size - 21) % 4, 0, `invalid QR size ${size}`)
  const version = (size - 21) / 4 + 1
  assert(version >= 1 && version <= 12, `unexpected QR version ${version}`)
  for (const row of matrix) {
    assert.equal(row.length, size, 'matrix must be square')
  }

  // Three 7x7 finder patterns
  assertFinderPattern(matrix, 0, 0, `V${version} top-left`)
  assertFinderPattern(matrix, 0, size - 7, `V${version} top-right`)
  assertFinderPattern(matrix, size - 7, 0, `V${version} bottom-left`)

  // Separators must be light
  for (let i = 0; i < 8; i++) {
    assert.equal(matrix[7][i], false, `V${version} top-left horizontal separator`)
    assert.equal(matrix[i][7], false, `V${version} top-left vertical separator`)
    assert.equal(matrix[7][size - 1 - i], false, `V${version} top-right horizontal separator`)
    assert.equal(matrix[i][size - 8], false, `V${version} top-right vertical separator`)
    assert.equal(matrix[size - 8][i], false, `V${version} bottom-left horizontal separator`)
    assert.equal(matrix[size - 1 - i][7], false, `V${version} bottom-left vertical separator`)
  }

  // Timing patterns on row 6 and col 6
  for (let i = 8; i < size - 8; i++) {
    const expected = i % 2 === 0
    assert.equal(matrix[6][i], expected, `V${version} horizontal timing at col ${i}`)
    assert.equal(matrix[i][6], expected, `V${version} vertical timing at row ${i}`)
  }

  // Dark module at (4 * version + 9, 8)
  assert.equal(matrix[4 * version + 9][8], true, `V${version} dark module must be true`)
}

// Capacity overflow must throw clearly (Version 25 ECC-L max = 1273 bytes)
assert.throws(() => generateQrMatrix('x'.repeat(1300)), /too large/i)

// 2. SVG markup checks
const svg = renderQrSvgMarkup('https://schul-assistent.de/loesung#d=test', { sizePx: 140, quietZone: 2 })
assert(svg.startsWith('<svg '), 'SVG must start with <svg')
assert(svg.endsWith('</svg>'), 'SVG must end with </svg>')
assert(svg.includes('viewBox="'), 'SVG must include viewBox')
assert(svg.includes('shape-rendering="crispEdges"'), 'SVG must include crispEdges')
assert(svg.includes('fill="#ffffff"'), 'SVG must have white background')
assert(svg.includes('fill="#000000"'), 'SVG must have black modules')
assert(/<path\s+d="M[^"]+"/.test(svg) || /<rect\b/.test(svg), 'SVG must draw modules')

// 3. Round-trip encoding/decoding with German umlauts & math symbols
const richItems = [
  { n: 1, label: 'Köpfe & Füße', answers: ['3 + 4 = 7', '½'] },
  { n: 2, label: 'Einmaleins', answers: ['6 × 7 = 42', '48 ÷ 6 = 8'] },
  { n: 3, label: 'Größer/Kleiner', answers: ['äöüß'] },
]
const richToken = encodeQrSolutionPayload('Übungsblatt Größe & Brüche', richItems)
assert(richToken.length > 0 && richToken.length <= 300, `rich token length ${richToken.length} <= 300`)
assert(/^[A-Za-z0-9_-]+$/.test(richToken), 'token must be valid Base64URL without padding')

const richDecoded = decodeQrSolutionPayload(`#d=${richToken}`)
assert.deepEqual(richDecoded, {
  title: 'Übungsblatt Größe & Brüche',
  items: richItems,
})
assert.deepEqual(decodeQrSolutionPayload(`d=${richToken}`), richDecoded)
assert.deepEqual(decodeQrSolutionPayload(richToken), richDecoded)

// 4. Very many tasks: must truncate cleanly to <= 300 chars and stay validly decodable
const manyItems = Array.from({ length: 40 }, (_, i) => ({
  n: i + 1,
  label: `Teilaufgabe ${i + 1} mit langem Beschreibungstext`,
  answers: [`Ergebnis ${i * 3 + 7}`, `Probe ${i + 1} × 2 = ${(i + 1) * 2}`],
}))
const truncatedToken = encodeQrSolutionPayload('Großes Wiederholungsblatt Mathematik Klasse 4', manyItems)
assert(truncatedToken.length <= 300, `truncated token length ${truncatedToken.length} must be <= 300`)
const truncatedDecoded = decodeQrSolutionPayload(`#d=${truncatedToken}`)
assert(truncatedDecoded !== null, 'truncated token must remain decodable')
assert(truncatedDecoded.items.length >= 1, 'truncated payload must contain at least one item')
const truncatedQr = generateQrMatrix(`https://example.org/loesung#d=${truncatedToken}`)
assert(truncatedQr.length <= 21 + 4 * 11, 'truncated QR URL must fit within Version 12')

// 5. Invalid tokens must return null
for (const bad of ['', '#', '#d=', '#d=%%%bad', '#d=e30', 'd=!!!', 'not-valid-json', '#x=abc', '#d=a']) {
  assert.equal(decodeQrSolutionPayload(bad), null, `expected null for invalid token: ${JSON.stringify(bad)}`)
}

// 6. SSR check for QrSolutionCheckClient
const ssrHtml = renderToStaticMarkup(React.createElement(QrSolutionCheckClient))
assert.equal((ssrHtml.match(/<h1[ >]/g) || []).length, 1, 'SSR must render exactly one <h1>')
assert(ssrHtml.includes('Scanne den QR-Code auf deinem Arbeitsblatt'), 'SSR empty prompt must be present')
assert(
  ssrHtml.includes('href="/dashboard/tool/aufgaben-differenziert"'),
  'SSR must link to the worksheet generator',
)

// 7. Page metadata check
const pageSource = fs.readFileSync('app/loesung/page.tsx', 'utf8')
assert(pageSource.includes('index: false') && pageSource.includes('follow: false'), 'page metadata must disable indexing')
assert(!/<h1[\s>]/.test(pageSource), 'app/loesung/page.tsx must not add a duplicate <h1>')

console.log('PASS phase5_qr_solution: QR matrix, SVG, Base64URL round-trip, truncation, invalid tokens, and SSR')
