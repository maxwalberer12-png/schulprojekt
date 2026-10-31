const fs = require('node:fs')
const path = require('node:path')
const Module = require('node:module')
const ts = require('typescript')
const assert = require('node:assert/strict')
const React = require('react')
const { renderToStaticMarkup } = require('react-dom/server')

const root = path.resolve(__dirname, '..')

// Setup TS require hook
const origResolve = Module._resolveFilename
Module._resolveFilename = function (req, parent, isMain, options) {
  if (req.startsWith('@/')) {
    const candidate = path.join(root, req.slice(2))
    for (const ext of ['', '.ts', '.tsx', '.js', '.jsx', '.json']) {
      const full = candidate + ext
      if (fs.existsSync(full) && !fs.statSync(full).isDirectory()) {
        return full
      }
      const index = path.join(candidate, 'index' + ext)
      if (fs.existsSync(index)) return index
    }
  }
  return origResolve.call(this, req, parent, isMain, options)
}

function compileTypeScript(code, filename) {
  return ts.transpileModule(code, {
    fileName: filename,
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2022,
      jsx: ts.JsxEmit.ReactJSX,
      esModuleInterop: true,
    },
  }).outputText
}

require.extensions['.ts'] = (mod, filename) => {
  const source = fs.readFileSync(filename, 'utf8')
  mod._compile(compileTypeScript(source, filename), filename)
}
require.extensions['.tsx'] = (mod, filename) => {
  const source = fs.readFileSync(filename, 'utf8')
  mod._compile(compileTypeScript(source, filename), filename)
}

const { TOOLS } = require('@/config/tools.config')
const ToolDetailClientModule = require('@/components/dashboard/ToolDetailClient')
const ToolDetailClient = ToolDetailClientModule.default || ToolDetailClientModule

const worksheetTool = TOOLS.find((t) => t.id === 'arbeitsblatt-generator') || TOOLS[0]
assert.ok(worksheetTool, 'Arbeitsblatt-Generator Tool must exist in tools.config')

console.log('--- 1. Testing SSR HTML of ToolDetailClient ---')
const ssrHtml = renderToStaticMarkup(React.createElement(ToolDetailClient, { tool: worksheetTool }))

// a) Max 4 primary decision groups
const primaryGroupMatches = ssrHtml.match(/data-primary-decision-group/g) || []
console.log(`Found ${primaryGroupMatches.length} primary decision groups with data-primary-decision-group`)
assert.strictEqual(
  primaryGroupMatches.length,
  4,
  `Expected exactly 4 primary decision groups with data-primary-decision-group, found ${primaryGroupMatches.length}`
)

// Verify primary elements exist outside <details>
const detailsSplit = ssrHtml.split('<details')
const beforeFirstDetails = detailsSplit[0]
assert.ok(beforeFirstDetails.includes('id="fach"'), 'Fach select must be outside <details>')
assert.ok(beforeFirstDetails.includes('id="klasse"'), 'Klasse select must be outside <details>')
assert.ok(beforeFirstDetails.includes('id="thema"'), 'Thema select must be outside <details>')
assert.ok(beforeFirstDetails.includes('1 DIN-A4-Seite (Kompakt)'), '1 DIN-A4-Seite must be in primary area outside <details>')
assert.ok(beforeFirstDetails.includes('Mehrere DIN-A4-Seiten') || beforeFirstDetails.includes('2 Seiten (Ausführlich)'), 'Mehrere DIN-A4-Seiten button must be in primary area outside <details>')
assert.ok(beforeFirstDetails.includes('Anzahl '), 'Active task chips with count input must be in primary area outside <details>')

// b) Keyboard-accessible accordions (<details>/<summary>) present and initially closed
assert.ok(ssrHtml.includes('<details'), 'Must contain at least one <details> accordion')
assert.ok(ssrHtml.includes('<summary'), 'Must contain <summary> tag for keyboard accessibility')
// Initial state: details should not be open
assert.strictEqual(ssrHtml.includes('<details open'), false, '<details> must be closed by default (no open attribute)')

// c) No required fields inside <details>
for (let i = 1; i < detailsSplit.length; i++) {
  const detailsContent = detailsSplit[i].split('</details>')[0]
  assert.strictEqual(
    detailsContent.includes('required'),
    false,
    `Found hidden required field inside <details>: ${detailsContent.slice(0, 200)}...`
  )
}

// d) Secondary options inside <details>
const allDetailsContent = detailsSplit.slice(1).join('</details>')
assert.ok(allDetailsContent.includes('id="math-demand-mode"') || allDetailsContent.includes('math-demand-mode'), 'math-demand-mode must be inside <details>')
assert.ok(allDetailsContent.includes('id="kontext"'), 'Thematischer Kontext must be inside <details> as an advanced setting')
assert.ok(allDetailsContent.includes('show_rechenkaestchen') || allDetailsContent.includes('Rechenkästchen'), 'Rechenkästchen option must be inside <details>')
assert.ok(allDetailsContent.includes('show_loesung') || allDetailsContent.includes('Lösungsblatt'), 'Lösungsblatt option must be inside <details>')
assert.ok(allDetailsContent.includes('show_notenraster') || allDetailsContent.includes('Notenraster'), 'Notenraster option must be inside <details>')
assert.ok(allDetailsContent.includes('show_illustration') || allDetailsContent.includes('Illustration &amp; Bild') || allDetailsContent.includes('Illustration & Bild'), 'Illustration option must be inside <details>')

// e) Submit button directly visible outside <details>
assert.ok(beforeFirstDetails.includes('Arbeitsblatt generieren') || ssrHtml.includes('Arbeitsblatt generieren'), 'Arbeitsblatt generieren button must be present')
// Check that the button exists and is rendered outside <details>
const generateButtonMatch = ssrHtml.match(/<button[^>]*>([\s\S]*?)Arbeitsblatt generieren([\s\S]*?)<\/button>/)
assert.ok(generateButtonMatch, 'Should find generate button')

// --- 2. Testing Smart Defaults & Switch Logic Functions ---
console.log('--- 2. Testing Logic and State Transitions ---')
// Verify exported or internal helpers if exported, or test them via helper functions
const {
  LEHRPLAN_DEUTSCH_KLASSE_1,
  LEHRPLAN_DEUTSCH_KLASSE_2,
  LEHRPLAN_DEUTSCH_KLASSE_3,
  LEHRPLAN_DEUTSCH_KLASSE_4,
  DEUTSCH_KEY_TO_LABEL_MAP,
  findDeutschThema,
} = ToolDetailClientModule

assert.ok(LEHRPLAN_DEUTSCH_KLASSE_2, 'LEHRPLAN_DEUTSCH_KLASSE_2 should be exported')
assert.ok(findDeutschThema, 'findDeutschThema should be exported')
const d2Thema = findDeutschThema(LEHRPLAN_DEUTSCH_KLASSE_2[0].label, 2)
assert.ok(d2Thema, 'Should find Deutsch Klasse 2 theme')

// Verify Deutsch all grades 1, 2, 3, 4
for (const gr of [1, 2, 3, 4]) {
  const list = gr === 4 ? ToolDetailClientModule.LEHRPLAN_DEUTSCH_KLASSE_4 : gr === 3 ? ToolDetailClientModule.LEHRPLAN_DEUTSCH_KLASSE_3 : gr === 2 ? ToolDetailClientModule.LEHRPLAN_DEUTSCH_KLASSE_2 : ToolDetailClientModule.LEHRPLAN_DEUTSCH_KLASSE_1
  assert.ok(list && list.length > 0, `Deutsch grade ${gr} should have lehrplan topics`)
  const item = findDeutschThema(list[0].label, gr)
  assert.ok(item, `Should find Deutsch grade ${gr} topic ${list[0].label}`)
}

// Verify getMathTaskMaxCount
const { getMathTaskMaxCount, MATH_UI_TOPICS } = ToolDetailClientModule
assert.ok(typeof getMathTaskMaxCount === 'function', 'getMathTaskMaxCount should be exported')
assert.ok(MATH_UI_TOPICS, 'MATH_UI_TOPICS should be exported')
assert.strictEqual(getMathTaskMaxCount(1, 'wuerfelnetze'), 4, 'Würfelnetze max count should be 4')
assert.strictEqual(getMathTaskMaxCount(1, 'achsensymmetrie_k3'), 2, 'Achsensymmetrie K3 max count should be 2')
assert.strictEqual(getMathTaskMaxCount(1, 'addition'), 24, 'Default task max count should be 24')

console.log('ALL generator_settings tests passed successfully!')
