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
    return require(spec)
  }
  const fn = new Function('require', 'module', 'exports', '__filename', '__dirname', outputText)
  fn(localRequire, mod, mod.exports, full, path.dirname(full))
  return mod.exports
}

const corr = loadTs('lib/correctionAssistant.ts')

// 1. Default spec & task extraction
const specBY = corr.buildDefaultCorrectionSpec('Mathematik', 2, 'BY', 'tasks')
assert.equal(specBY.tasks.length, 4)
assert.equal(corr.getSpecMaxPoints(specBY), 20)

// 2. DACH grade calculation (BY 1-6, AT 1-5, CH 6-1)
const pPerfect = { paperNo: 1, group: 'A', scores: { t1: 6, t2: 6, t3: 4, t4: 4 }, errorTags: [] }
const pWeak = { paperNo: 2, group: 'A', scores: { t1: 2, t2: 2, t3: 0, t4: 1 }, errorTags: ['zehneruebergang'] }

const evBY = corr.computePaperEvaluation(pPerfect, specBY, 'ermutigend')
assert.equal(evBY.grade, 1, 'BY perfect score must be grade 1')
assert(evBY.feedbackText.length > 20, 'Should generate helpful feedback')

const specAT = { ...specBY, regionId: 'AT' }
assert.equal(corr.computePaperEvaluation(pWeak, specAT).grade, 5, 'AT weak score must be grade 5')

const specCH = { ...specBY, regionId: 'CH' }
assert.equal(corr.computePaperEvaluation(pPerfect, specCH).grade, 6, 'CH perfect score must be grade 6')
assert(corr.computePaperEvaluation(pWeak, specCH).grade <= 2, 'CH weak score must be <= 2')

// 3. Feedback tones
const sachlich = corr.computePaperEvaluation(pWeak, specBY, 'sachlich').feedbackText
const eltern = corr.computePaperEvaluation(pWeak, specBY, 'elternhinweis').feedbackText
assert(sachlich.includes('5 von 20 Punkten'), 'Sachlich tone must cite points')
assert(eltern.startsWith('Liebe Eltern'), 'Eltern tone must use respectful salutation')

// 4. Dictation mode
const specDict = corr.buildDefaultCorrectionSpec('Deutsch', 3, 'BY', 'dictation')
const dictEv = corr.computePaperEvaluation({
  paperNo: 1,
  group: 'A',
  scores: {},
  errorTags: [],
  dictationCounts: { gross_klein: 2, auslaut: 1 },
}, specDict)
assert.equal(dictEv.errorCount, 3)
assert.equal(dictEv.points, corr.getSpecMaxPoints(specDict) - 3)

// 5. Essay rubric mode
const specEssay = corr.buildDefaultCorrectionSpec('Deutsch', 4, 'BY', 'essay')
const essayEv = corr.computePaperEvaluation({
  paperNo: 1,
  group: 'A',
  scores: {},
  errorTags: [],
  rubricLevels: { inhalt: 4, aufbau: 4, sprache: 4, form: 4 },
}, specEssay)
assert.equal(essayEv.percent, 100)
assert.equal(essayEv.grade, 1)

// 6. Class diagnosis & heatmap sorting
const diag = corr.computeClassDiagnosis([pPerfect, pWeak], specBY)
assert.equal(diag.count, 2)
assert.equal(diag.heatmap[0].taskId, 't3', 'Task t3 has 50% error rate and must rank first')
assert.equal(diag.topErrorTags[0].tag.id, 'zehneruebergang')
assert(diag.remedialDeepLink.startsWith('/dashboard/tool/aufgaben-differenziert?'))

// 7. Transfer payload roundtrip
const raw = corr.encodeCorrectionTransferPayload(specBY)
const decoded = corr.decodeCorrectionTransferPayload(raw)
assert.equal(decoded.title, specBY.title)
assert.equal(corr.decodeCorrectionTransferPayload('invalid-json'), null)

// 8. SSR Zero-PII & print sheet check
const clientMod = loadTs('components/site/CorrectionDeskClient.tsx')
const html = renderToStaticMarkup(React.createElement(clientMod.CorrectionDeskClient))
assert(html.includes('id="korrektur-print-area"'), 'Must render print area for feedback cards')
assert(html.includes('arbeitsblatt-page'), 'Print sheet must use .arbeitsblatt-page print contract')
assert(html.includes('data-open-camera-overlay="true"'), 'Must offer local camera overlay trigger')
assert(!/placeholder="[^"]*name/i.test(html), 'Must NOT expose a student name input field (Zero-PII)')
assert(html.includes('Keine Schülernamen'), 'Must clearly state Zero-PII guarantee')

console.log('PASS phase6c_correction_desk: DACH grades (BY/AT/CH), dictation, essay rubric, heatmap, remedial link & Zero-PII SSR')
