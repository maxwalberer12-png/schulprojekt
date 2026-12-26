'use strict'

const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const ts = require('typescript')
const React = require('react')
const { renderToStaticMarkup } = require('react-dom/server')

const ROOT = path.resolve(__dirname, '..')
const cache = new Map()

function loadTs(relPath) {
  const full = path.resolve(ROOT, relPath)
  if (cache.has(full)) return cache.get(full).exports
  const src = fs.readFileSync(full, 'utf8')
  const { outputText } = ts.transpileModule(src, {
    fileName: full,
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2020,
      jsx: ts.JsxEmit.ReactJSX,
      esModuleInterop: true,
    },
  })
  const mod = { exports: {} }
  cache.set(full, mod)
  const localRequire = (spec) => {
    if (spec.startsWith('@/')) {
      const base = path.join(ROOT, spec.slice(2))
      for (const ext of ['.ts', '.tsx', '/index.ts', '/index.tsx']) {
        if (fs.existsSync(base + ext)) return loadTs(path.relative(ROOT, base + ext))
      }
      return require(base)
    }
    if (spec.startsWith('./') || spec.startsWith('../')) {
      const base = path.resolve(path.dirname(full), spec)
      for (const ext of ['', '.ts', '.tsx', '/index.ts', '/index.tsx']) {
        if (fs.existsSync(base + ext) && fs.statSync(base + ext).isFile()) {
          return loadTs(path.relative(ROOT, base + ext))
        }
      }
    }
    if (spec === 'next/navigation') {
      return { usePathname: () => '/dashboard/werkzeug/eigene-woerter', useRouter: () => ({ push: () => {} }) }
    }
    return require(spec)
  }
  const fn = new Function('require', 'module', 'exports', '__filename', '__dirname', outputText)
  fn(localRequire, mod, mod.exports, full, path.dirname(full))
  return mod.exports
}

// 1. Focus mode in ArbeitsblattToolbar
const toolbarMod = loadTs('components/ArbeitsblattToolbar.tsx')
const tbHtml = renderToStaticMarkup(React.createElement(toolbarMod.ArbeitsblattToolbar, {
  totalPagesCount: 1,
  viewTab: 'student',
  setViewTab: () => {},
  colorMode: 'color',
  setColorMode: () => {},
  printBoth: false,
  setPrintBoth: () => {},
  handlePrint: () => {},
  handleExportDocx: () => {},
  handleExportServerPdf: () => {},
  isMathSheet: true,
  mathPrintCheck: { ready: true, errors: [] },
  showNotenraster: false,
  onNotenrasterChange: () => {},
  foldSolutionStrip: false,
  setFoldSolutionStrip: () => {},
  qrSelfCheck: false,
  setQrSelfCheck: () => {},
  onShareWorksheet: () => {},
  tripletTier: null,
  onTripletTierChange: () => {},
  onBuildBatchPacket: () => null,
  onOpenBatchPacket: () => {},
  onOpenCorrection: () => {},
  onOpenLiveRoom: () => {},
  printFormat: 'a4',
  setPrintFormat: () => {},
  setSmartboardOpen: () => {},
  zoomMode: 'fit-width',
  setZoomMode: () => {},
  zoomScale: 0.9,
  customScale: 1,
  setCustomScale: () => {},
  zoomIn: () => {},
  zoomOut: () => {},
}))
assert(tbHtml.includes('data-toggle-pro-options="true"'), 'Toolbar must render pro options toggle')
assert(tbHtml.includes('data-pro-options-open="false"'), 'Focus mode must default to collapsed pro options')
assert(tbHtml.includes('data-toolbar-card="exports-bridges"'), 'Pro export card must stay mounted in DOM')
assert(tbHtml.includes('data-fold-solution-toggle="true"'), 'Pro controls must remain reachable in DOM')
assert(tbHtml.includes('data-qr-self-check-toggle="true"'), 'QR toggle must remain reachable in DOM')

// 2. Unified workspace route & middleware
const mw = fs.readFileSync(path.join(ROOT, 'middleware.ts'), 'utf8')
assert(mw.includes('/dashboard\\/werkzeug\\/'), 'middleware.ts must allow /dashboard/werkzeug/* for guests')
const pageSrc = fs.readFileSync(path.join(ROOT, 'app/dashboard/werkzeug/[slug]/page.tsx'), 'utf8')
for (const slug of ['eigene-woerter', 'vertretung', 'wochenplan', 'korrektur', 'lernraum', 'notenschluessel', 'lineatur']) {
  assert(pageSrc.includes(slug), `Atelier tool route must handle slug: ${slug}`)
}

const shellSrc = fs.readFileSync(path.join(ROOT, 'components/dashboard/DashboardShell.tsx'), 'utf8')
assert(shellSrc.includes('/dashboard/werkzeug/eigene-woerter'), 'Sidebar must link /dashboard/werkzeug/eigene-woerter')
assert(shellSrc.includes('inAtelier={true}'), 'DashboardShell must pass inAtelier={true} to CommandPalette')

// 3. Custom words studio engine
const studio = loadTs('lib/customWordsStudio.ts')

assert.deepEqual(studio.splitGermanSyllables('To·ma·te'), ['To', 'ma', 'te'])
assert(studio.splitGermanSyllables('Banane').length >= 2, 'Heuristic must split Banane into syllables')

const parsed = studio.parseCustomGermanWords('I·gel\nKür·bis\nAp·fel\nFuchs', 3)
assert.equal(parsed.length, 4)
assert.equal(parsed[0].word, 'Igel')
assert.equal(parsed[0].syllables.join('-'), 'I-gel')

const suchsel = studio.buildCustomSuchsel(['Äpfel', 'Igel', 'Kürbis', 'Fuß', 'Sonne'], 'de', 1)
assert.equal(suchsel.error, null, `Suchsel should succeed: ${suchsel.error}`)
assert(suchsel.result && suchsel.result.grid.length >= 10)
assert(suchsel.result.words.some(w => w.word === 'FUSS'), 'German ß must normalize to SS in Suchsel')

const pairs = studio.parseVocabPairs('rabbit = Kaninchen\nduck = Ente\nfrog = Frosch\nbird = Vogel')
assert.equal(pairs.length, 4)
const rightCol = studio.buildDerangedRightColumn(pairs, 2)
assert.equal(rightCol.length, 4)
assert(rightCol.every((r, idx) => r.pairId !== pairs[idx].id), 'Matching right column must be deranged')

const tokens = studio.tokenizeClozeText('Der kleine Igel sucht trockene Blätter unter einer Hecke.')
const gaps = studio.autoSelectClozeIndices(tokens, 4)
assert(gaps.length >= 2, 'Cloze auto-selection must pick gaps')
const bank = studio.buildClozeWordBank(tokens, gaps)
assert.equal(bank.length, gaps.length)

const quiz = studio.buildLiveQuizFromCustomStudio({
  mode: 'vocab_pairs',
  title: 'Test Quiz',
  grade: 3,
  rawInput: 'rabbit = Kaninchen\nduck = Ente\nfrog = Frosch\nbird = Vogel',
  seed: 1,
})
assert(quiz && quiz.questions.length === 4)
assert(quiz.questions.every(q => new Set(q.options).size === 4), 'Every generated quiz question must have 4 unique options')

// 4. SSR CustomWordsStudioClient & SubstitutePackClient (with GrundschulLineatur!)
const customClient = loadTs('components/site/CustomWordsStudioClient.tsx')
const customHtml = renderToStaticMarkup(React.createElement(customClient.CustomWordsStudioClient))
assert(customHtml.includes('id="eigene-woerter-print-area"'), 'CustomWordsStudioClient must expose print area')
assert(customHtml.includes('Grundschullineatur'), 'CustomWordsStudioClient must render real GrundschulLineatur')
assert(customHtml.includes('data-custom-start-quiz="true"'), 'CustomWordsStudioClient must expose Live-Quiz bridge')

const subClient = loadTs('components/site/SubstitutePackClient.tsx')
const subHtml = renderToStaticMarkup(React.createElement(subClient.SubstitutePackClient))
assert(subHtml.includes('Grundschullineatur'), 'SubstitutePackClient must use real GrundschulLineatur in Deutsch')
assert(subHtml.includes('aria-label="Rechenkästchen"'), 'SubstitutePackClient must use dashed Rechenkästchen in Mathe')

console.log('PASS phase7_alltagstauglich: Focus Mode, unified /dashboard/werkzeug/*, custom words/vocab/cloze/Suchsel/quiz & textbook SubstitutePack SSR')
