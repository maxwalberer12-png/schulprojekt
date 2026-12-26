const fs = require('node:fs')
const path = require('node:path')
const assert = require('node:assert/strict')
const ts = require('typescript')
const React = require('react')
const { renderToStaticMarkup } = require('react-dom/server')

function createLoader(mocks = {}) {
  const cache = new Map()
  function load(file) {
    file = path.resolve(file)
    if (cache.has(file)) return cache.get(file).exports
    const mod = { exports: {} }
    cache.set(file, mod)
    const js = ts.transpileModule(fs.readFileSync(file, 'utf8'), {
      compilerOptions: {
        module: ts.ModuleKind.CommonJS,
        jsx: ts.JsxEmit.ReactJSX,
        esModuleInterop: true,
        target: ts.ScriptTarget.ES2020,
      },
    }).outputText
    const req = id => {
      if (id in mocks) return mocks[id]
      if (id.endsWith('.module.css') || id.endsWith('.css')) return { default: {} }
      if (id.startsWith('@/') || id.startsWith('.')) {
        const base = id.startsWith('@/') ? path.resolve(id.slice(2)) : path.resolve(path.dirname(file), id)
        const resolved = ['.tsx', '.ts', '.js', '/index.ts', '/index.tsx', ''].map(e => base + e).find(p => fs.existsSync(p) && fs.statSync(p).isFile())
        if (resolved) return load(resolved)
      }
      return require(id)
    }
    new Function('require', 'module', 'exports', js)(req, mod, mod.exports)
    return mod.exports
  }
  return load
}

function main() {
  const load = createLoader()
  const {
    hasMeasurementScaleTask,
    extractCompactAnswersForTasks,
    buildWorksheetShareUrl,
    parseWorksheetShareCounts,
  } = load('lib/worksheetEnhancements.ts')

  // 1. Scale calibration detection
  assert.equal(hasMeasurementScaleTask([{ id: 1, type: 'laengen_messen', title: 'Strecken messen', items: [] }]), true)
  assert.equal(hasMeasurementScaleTask([{ id: 1, type: 'achsensymmetrie_k3', title: 'Spiegeln', items: [] }]), true)
  assert.equal(hasMeasurementScaleTask([{ id: 1, type: 'kopfrechnen', title: 'Rechnen', items: [] }]), false)
  assert.equal(hasMeasurementScaleTask([{ id: 1, type: 'hsu_quiz', title: 'Quiz', items: [] }]), false)

  // 2. Compact answer extraction across all 4 subjects
  const sampleTasks = [
    { id: 1, type: 'kopfrechnen', title: 'Kopfrechnen', items: [{ aufgabe: '4 + 5', loesung: 9 }, { aufgabe: '8 - 3', loesung: 5 }] },
    { id: 2, type: 'nomen_verb_adjektiv_k2', title: 'Wortarten', items: [{ zielwort: 'Hund', wortart: 'Nomen' }] },
    { id: 3, type: 'hsu_quiz', title: 'Sachwissen', items: [{ question: 'Frosch?', correctAnswer: 'Kaulquappe' }] },
    { id: 4, type: 'english_matching', title: 'Matching', items: [{ pairs: [{ en: 'rubber', de: 'Radiergummi' }, { en: 'rabbit', de: 'Kaninchen' }] }] },
  ]
  const compact = extractCompactAnswersForTasks(sampleTasks)
  assert.equal(compact.length, 4)
  assert.deepEqual(compact[0].answers, ['9', '5'])
  assert.deepEqual(compact[1].answers, ['Hund: Nomen'])
  assert.deepEqual(compact[2].answers, ['Kaulquappe'])
  assert(compact[3].answers[0].includes('rubber=Radiergummi'))

  // 3. Zero-PII Share URL round-trip
  const shareUrl = buildWorksheetShareUrl('https://schule.example/', {
    fach: 'Sachunterricht (HSU)',
    klasse: '4. Klasse',
    topic: 'verkehr34',
    cards: ['hsu_beschriftung', 'hsu_quiz'],
    counts: { hsu_beschriftung: 1, hsu_quiz: 4 },
    mode: 'probearbeit',
    lineatur: true,
  })
  const parsedUrl = new URL(shareUrl)
  assert.equal(parsedUrl.pathname, '/dashboard/tool/aufgaben-differenziert')
  assert.equal(parsedUrl.searchParams.get('fach'), 'Sachunterricht (HSU)')
  assert.equal(parsedUrl.searchParams.get('topic'), 'verkehr34')
  assert.equal(parsedUrl.searchParams.get('cards'), 'hsu_beschriftung,hsu_quiz')
  assert.equal(parsedUrl.searchParams.get('mode'), 'probearbeit')
  assert.equal(parsedUrl.searchParams.get('lineatur'), '1')
  assert.deepEqual(parseWorksheetShareCounts(parsedUrl.searchParams.get('counts')), {
    hsu_beschriftung: 1,
    hsu_quiz: 4,
  })

  // 4. Probearbeit header group A/B badge SSR
  const { WorksheetStudentHeader } = load('components/WorksheetStudentHeader.tsx')
  const headerB = renderToStaticMarkup(
    React.createElement(WorksheetStudentHeader, {
      show: true,
      showNotenraster: true,
      totalPoints: 20,
      probearbeitGroup: 'B',
    })
  )
  assert(headerB.includes('data-probearbeit-group="B"'))
  assert(headerB.includes('Gruppe B'))
  assert(headerB.includes('/ 20 P.'))

  // 5. Toolbar SSR: Übungsblatt vs. Probearbeit mode contracts
  const { ArbeitsblattToolbar } = load('components/ArbeitsblattToolbar.tsx')
  const baseToolbarProps = {
    fontControlId: 'f1',
    worksheetFont: 'standard',
    changeWorksheetFont: () => {},
    fontReady: true,
    totalPagesCount: 1,
    setViewTab: () => {},
    viewTab: 'student',
    setColorMode: () => {},
    colorMode: 'bw',
    printBoth: false,
    setPrintBoth: () => {},
    handlePrint: () => {},
    isMathSheet: false,
    mathPrintCheck: { ready: true, errors: [] },
    onNotenrasterChange: () => {},
    probearbeitGroup: 'A',
    onProbearbeitGroupChange: () => {},
    foldSolutionStrip: false,
    setFoldSolutionStrip: () => {},
    onShareWorksheet: () => {},
    shareCopied: false,
    zoomMode: 'fit-width',
    setZoomMode: () => {},
    zoomScale: 1,
    customScale: 1,
    setCustomScale: () => {},
    zoomIn: () => {},
    zoomOut: () => {},
  }
  const uebungHtml = renderToStaticMarkup(
    React.createElement(ArbeitsblattToolbar, { ...baseToolbarProps, showNotenraster: false })
  )
  assert(uebungHtml.includes('data-fold-solution-toggle="true"'), 'Übungsblatt offers Knick-Lösung toggle')
  assert(uebungHtml.includes('data-share-worksheet-btn="true"'), 'Toolbar offers Teilen-Link button')
  assert(!uebungHtml.includes('data-probearbeit-group-toggle'), 'Übungsblatt hides Gruppe A/B toggle')

  const probeHtml = renderToStaticMarkup(
    React.createElement(ArbeitsblattToolbar, { ...baseToolbarProps, showNotenraster: true, probearbeitGroup: 'B' })
  )
  assert(probeHtml.includes('data-probearbeit-group-toggle="A"'))
  assert(probeHtml.includes('data-probearbeit-group-toggle="B"'))
  assert(!probeHtml.includes('data-fold-solution-toggle="true"'), 'Probearbeit must never offer fold solution strip')

  console.log('PASS phase1a_enhancements: scale bar, compact fold answers, zero-PII share URL, Gruppe A/B header & toolbar contracts')
}

main()
