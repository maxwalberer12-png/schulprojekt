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
    // Plain React SSR has no styled-jsx transform; strip only its boolean markers.
    transformers: { before: [(context) => (source) => {
      const visit = (node) => {
        if (ts.isJsxAttribute(node) && ['jsx', 'global'].includes(node.name.getText(source))) return undefined
        return ts.visitEachChild(node, visit, context)
      }
      return ts.visitNode(source, visit)
    }] },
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

require.extensions['.css'] = () => {} // Styles are bundled by Next, not executed in Node SSR.
const { TOOLS } = require('@/config/tools.config')
const ToolDetailClientModule = require('@/components/dashboard/ToolDetailClient')
const ToolDetailClient = ToolDetailClientModule.default || ToolDetailClientModule

const worksheetTool = TOOLS.find((t) => t.id === 'aufgaben-differenziert') || TOOLS[0]
assert.ok(worksheetTool, 'Arbeitsblatt-Generator Tool must exist in tools.config')

console.log('--- 1. Testing SSR HTML of ToolDetailClient ---')
const ssrHtml = renderToStaticMarkup(React.createElement(ToolDetailClient, { tool: worksheetTool }))

// a) Max 4 primary decision groups
const primaryGroupMatches = ssrHtml.match(/data-primary-decision-group/g) || []
console.log(`Found ${primaryGroupMatches.length} primary decision groups with data-primary-decision-group`)
assert.strictEqual(
  primaryGroupMatches.length,
  3,
  `Expected exactly 3 primary decision groups with data-primary-decision-group, found ${primaryGroupMatches.length}`
)

// Verify primary elements exist outside <details>
const detailsSplit = ssrHtml.split('<details')
const beforeFirstDetails = detailsSplit[0]
assert.ok(beforeFirstDetails.includes('id="fach"'), 'Fach select must be outside <details>')
assert.ok(beforeFirstDetails.includes('id="klasse"'), 'Klasse select must be outside <details>')
assert.ok(beforeFirstDetails.includes('id="thema"'), 'Thema select must be outside <details>')
const footer = ssrHtml.slice(ssrHtml.indexOf('<footer'))
assert.ok(footer.includes('data-page-footer') && footer.includes('data-add-page') && footer.includes('data-remove-page'), 'Page +/- controls must be in their own footer')
assert.ok(ssrHtml.indexOf('<footer') > ssrHtml.lastIndexOf('</details>'), 'Page footer must remain outside all disclosures')
assert.ok(!beforeFirstDetails.includes('1 DIN-A4-Seite (Kompakt)'), 'No manual page-mode choice')
assert.ok(beforeFirstDetails.includes('data-task-type-cards'), 'Task selection stays in primary area outside <details>')
assert.ok(!beforeFirstDetails.includes('Anzahl '), 'Fresh editor has no selected task count inputs')

// b) Keyboard-accessible accordions (<details>/<summary>) present and initially closed
assert.ok(ssrHtml.includes('<details'), 'Must contain at least one <details> accordion')
assert.ok(ssrHtml.includes('<summary'), 'Must contain <summary> tag for keyboard accessibility')
// Initial state: details should not be open
assert.doesNotMatch(ssrHtml.replace(/<details[^>]*data-worksheet-actions-rail[^>]*>/g, ''), /<details\b[^>]*\sopen(?:\s|=|>)/, 'Advanced settings start closed; document tools may remain visible')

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

// e) The generation action must remain outside every closed disclosure.
function findGenerationButton(html) {
  return [...html.matchAll(/<button\b[^>]*>[\s\S]*?<\/button>/g)]
    .map(match => match[0])
    .find(button => button.replace(/<[^>]*>/g, '').trim() === 'Arbeitsblatt generieren')
}
function verifyVisibleGenerationAction(html) {
  const outsideDetails = html.replace(/<details\b[^>]*>[\s\S]*?<\/details>/g, '')
  assert.ok(findGenerationButton(outsideDetails), 'Generieren muss außerhalb der Accordions erreichbar sein')
}
verifyVisibleGenerationAction(ssrHtml)
const generationButton = findGenerationButton(ssrHtml)
assert.ok(generationButton, 'Tatsächlicher Generieren-Button mit Icon muss vorhanden sein')
const hiddenAction = ssrHtml.replace(generationButton, `<details><summary>Versteckt</summary>${generationButton}</details>`)
assert.notEqual(hiddenAction, ssrHtml, 'Gegenprobe muss den tatsächlichen Generieren-Button verschieben')
assert.throws(() => verifyVisibleGenerationAction(hiddenAction), /Generieren muss außerhalb/, 'Versteckter Generieren-Button muss erkannt werden')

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
const { getTopicConfig } = require('@/lib/generators/mathe/universalMathGenerator')
const { MATHE_KEY_TO_LABEL } = require('@/lib/curriculum/mathe/mathTaskLabels')
const { parseTaskTypeSelection } = require('@/lib/taskTypeSelection')
assert.ok(typeof getMathTaskMaxCount === 'function', 'getMathTaskMaxCount should be exported')
assert.ok(MATH_UI_TOPICS, 'MATH_UI_TOPICS should be exported')
assert.strictEqual(getMathTaskMaxCount(1, 'wuerfelnetze'), 4, 'Würfelnetze max count should be 4')
assert.strictEqual(getMathTaskMaxCount(3, 'achsensymmetrie_k3'), 24, 'Varied K3 symmetry exercises allow up to 24 items')
assert.strictEqual(getMathTaskMaxCount(1, 'addition'), 24, 'Default task max count should be 24')

// --- 3. Production registries: default configuration consistency (not React state transitions) ---
console.log('--- 3. Testing Real Production Defaults Across Classes & Subjects ---')

// Grade 1-4 Math Smart Defaults
for (const grade of [1, 2, 3, 4]) {
  const gradeEntries = MATH_UI_TOPICS.filter((e) => e.klasse === grade)
  assert.ok(gradeEntries.length > 0, `Grade ${grade} should have UI topics`)
  const defaultThema = gradeEntries[0].titel
  const topicCfg = getTopicConfig(grade, defaultThema)
  assert.ok(topicCfg, `TopicConfig should resolve for grade ${grade} default topic`)
  assert.ok(topicCfg.defaultTaskTypes && topicCfg.defaultTaskTypes.length > 0, `Grade ${grade} default topic should have defaultTaskTypes`)
  const defaultLabels = topicCfg.defaultTaskTypes.map((k) => MATHE_KEY_TO_LABEL[k] || k)
  const allowedSet = new Set(topicCfg.availableTaskTypes.map((k) => MATHE_KEY_TO_LABEL[k] || k))
  const parsedActive = parseTaskTypeSelection(defaultLabels.join(', '), allowedSet)
  assert.strictEqual(parsedActive.length, defaultLabels.length, `Parsed active chips should match default labels for grade ${grade}`)
  assert.ok(parsedActive.length >= 1 && parsedActive.length <= 4, `Smart default chip count should be 1-4, got ${parsedActive.length}`)
}

// Grade 1-4 Deutsch Smart Defaults
for (const gr of [1, 2, 3, 4]) {
  const list = gr === 4 ? ToolDetailClientModule.LEHRPLAN_DEUTSCH_KLASSE_4 : gr === 3 ? ToolDetailClientModule.LEHRPLAN_DEUTSCH_KLASSE_3 : gr === 2 ? ToolDetailClientModule.LEHRPLAN_DEUTSCH_KLASSE_2 : ToolDetailClientModule.LEHRPLAN_DEUTSCH_KLASSE_1
  const defaultThema = list[0]
  assert.ok(defaultThema.defaultSelectedTypes && defaultThema.defaultSelectedTypes.length > 0, `Deutsch grade ${gr} should have defaultSelectedTypes`)
  const defaultLabels = defaultThema.defaultSelectedTypes.map((k) => DEUTSCH_KEY_TO_LABEL_MAP[k] || k)
  const allowedSet = new Set(defaultThema.erlaubteAufgabentypen.map((k) => DEUTSCH_KEY_TO_LABEL_MAP[k] || k))
  const parsedActive = parseTaskTypeSelection(defaultLabels.join(', '), allowedSet)
  assert.strictEqual(parsedActive.length, defaultLabels.length, `Parsed active Deutsch chips should match default labels for grade ${gr}`)
  assert.ok(parsedActive.length >= 1 && parsedActive.length <= 4, `Deutsch smart default chip count should be 1-4, got ${parsedActive.length}`)
}

console.log('ALL generator_settings tests passed successfully!')
