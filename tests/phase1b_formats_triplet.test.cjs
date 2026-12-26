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
        const base = id.startsWith('@/')
          ? path.resolve(id.slice(2))
          : path.resolve(path.dirname(file), id)
        const resolved = ['.tsx', '.ts', '.js', '/index.ts', '/index.tsx', '']
          .map(e => base + e)
          .find(p => fs.existsSync(p) && fs.statSync(p).isFile())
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
    TRIPLET_ORDER,
    TRIPLET_META,
    buildTripletFormPatch,
    getTripletBadgeTitle,
    buildTripletVariantNote,
  } = load('lib/differentiationTriplet.ts')

  const {
    WORKSHEET_FORMAT_META,
    extractCardPairsFromTasks,
    mirrorDuplexGridPage,
  } = load('lib/worksheetFormats.ts')

  const {
    A5HalfSheetView,
    A6FlashcardsView,
    SmartboardPresenter,
  } = load('components/formats/WorksheetAltFormats.tsx')

  // 1. Triplet metadata & stigma-free badge titles
  assert.deepEqual(TRIPLET_ORDER, ['basis', 'regel', 'profi'])
  assert.equal(TRIPLET_META.basis.symbol, '○')
  assert.equal(TRIPLET_META.regel.symbol, '◇')
  assert.equal(TRIPLET_META.profi.symbol, '△')

  const stigmaWords = ['schwach', 'leicht', 'schwer', 'dumm', 'langsam']
  for (const tier of TRIPLET_ORDER) {
    const title = getTripletBadgeTitle(tier)
    assert(title.includes(TRIPLET_META[tier].symbol), `badge title includes symbol for ${tier}`)
    for (const word of stigmaWords) {
      assert(
        !title.toLowerCase().includes(word),
        `getTripletBadgeTitle('${tier}') must not contain '${word}'`
      )
    }
    const note = buildTripletVariantNote(tier)
    assert(note.includes(TRIPLET_META[tier].symbol))
    assert(note.includes(TRIPLET_META[tier].teacherLabel))
    assert(note.includes(TRIPLET_META[tier].targetDemand))
  }

  // 2. buildTripletFormPatch immutability & rules across all 3 tiers
  const origForm = {
    show_wortspeicher: 'false',
    silbenschrift_aktiv: 'false',
    use_lineatur: 'false',
    math_demand_mode: 'mixed',
    deutsch_card_levels: JSON.stringify({ alt_typ: 'AB II', wortarten: 'AB II' }),
  }
  const origCounts = { kopfrechnen: 6, textaufgabe: 2, bonus: 1 }
  const origFormSnapshot = JSON.stringify(origForm)
  const origCountsSnapshot = JSON.stringify(origCounts)
  const activeTypes = ['wortarten', 'satzbau']

  const basisPatch = buildTripletFormPatch('basis', origForm, origCounts, activeTypes)
  assert.equal(basisPatch.formPatch.show_wortspeicher, 'true')
  assert.equal(basisPatch.formPatch.silbenschrift_aktiv, 'true')
  assert.equal(basisPatch.formPatch.use_lineatur, 'true')
  assert.equal(basisPatch.formPatch.math_demand_mode, 'AB I')
  assert.deepEqual(JSON.parse(basisPatch.formPatch.deutsch_card_levels), {
    alt_typ: 'AB II',
    wortarten: 'AB I',
    satzbau: 'AB I',
  })
  assert.deepEqual(basisPatch.countPatch, { kopfrechnen: 4, textaufgabe: 2, bonus: 1 })

  const regelPatch = buildTripletFormPatch('regel', origForm, origCounts, activeTypes)
  assert.equal(regelPatch.formPatch.math_demand_mode, 'mixed')
  assert.deepEqual(JSON.parse(regelPatch.formPatch.deutsch_card_levels), {
    alt_typ: 'AB II',
    wortarten: 'AB II',
    satzbau: 'AB II',
  })
  assert.deepEqual(regelPatch.countPatch, { kopfrechnen: 6, textaufgabe: 2, bonus: 1 })
  assert.notEqual(regelPatch.countPatch, origCounts, 'countPatch must not return same reference')

  const profiPatch = buildTripletFormPatch('profi', origForm, origCounts, activeTypes)
  assert.equal(profiPatch.formPatch.show_wortspeicher, 'false')
  assert.equal(profiPatch.formPatch.silbenschrift_aktiv, 'false')
  assert.equal(profiPatch.formPatch.math_demand_mode, 'AB III')
  assert.deepEqual(JSON.parse(profiPatch.formPatch.deutsch_card_levels), {
    alt_typ: 'AB II',
    wortarten: 'AB III',
    satzbau: 'AB III',
  })
  assert.deepEqual(profiPatch.countPatch, { kopfrechnen: 6, textaufgabe: 3, bonus: 2 })

  assert.equal(JSON.stringify(origForm), origFormSnapshot, 'origForm must not be mutated')
  assert.equal(JSON.stringify(origCounts), origCountsSnapshot, 'origCounts must not be mutated')

  // 3. WORKSHEET_FORMAT_META completeness
  assert.equal(WORKSHEET_FORMAT_META.a4.id, 'a4')
  assert(WORKSHEET_FORMAT_META.a5_half.label.includes('A5'))
  assert(WORKSHEET_FORMAT_META.a6_cards.label.includes('A6'))

  // 4. extractCardPairsFromTasks across all 4 subjects + zero [object Object]
  const multiSubjectTasks = [
    {
      id: 1,
      type: 'kopfrechnen',
      title: 'Mathe Kopfrechnen',
      instruction: 'Rechne aus.',
      items: [{ aufgabe: '7 + 8 = ?', loesung: 15 }],
    },
    {
      id: 2,
      type: 'wortarten',
      title: 'Deutsch Wortarten',
      instruction: 'Bestimme die Wortart.',
      items: [
        { zielwort: 'schnell', wortart: 'Adjektiv' },
        { satz: 'Der Hund bellt laut.', ganzerSatz: 'Laut bellt der Hund.' },
        { before: 'Die Katze', after: 'über die Wiese.', answer: 'läuft' },
      ],
    },
    {
      id: 3,
      type: 'hsu_quiz',
      title: 'HSU Sachwissen',
      instruction: 'Beantworte die Frage.',
      items: [{ question: 'Wie heißt das Junge des Froschs?', correctAnswer: 'Kaulquappe' }],
    },
    {
      id: 4,
      type: 'english_matching',
      title: 'Englisch Vocabulary',
      instruction: 'Ordne zu.',
      items: [
        { pairs: [{ en: 'rubber', de: 'Radiergummi' }, { en: 'book', de: 'Buch' }] },
        { word: 'apple', answer: 'Apfel' },
      ],
    },
    {
      id: 5,
      type: 'custom_text',
      title: 'Freitext',
      instruction: 'Erkläre deinen Rechenweg.',
      items: [],
      solution: 'Erst bis zum Zehner, dann weiter.',
    },
  ]

  const pairs = extractCardPairsFromTasks(multiSubjectTasks, 8)
  assert.equal(pairs.length, 8)
  assert.equal(pairs[0].prompt, '7 + 8 = ?')
  assert.equal(pairs[0].answer, '15')
  assert.equal(pairs[1].answer, 'Adjektiv')
  assert.equal(pairs[2].answer, 'Laut bellt der Hund.')
  assert(pairs[3].prompt.includes('_____'))
  assert.equal(pairs[3].answer, 'läuft')
  assert.equal(pairs[4].answer, 'Kaulquappe')
  assert(pairs[5].answer.includes('rubber = Radiergummi'))
  assert.equal(pairs[6].prompt, 'apple')
  assert.equal(pairs[6].answer, 'Apfel')
  assert.equal(pairs[7].prompt, 'Erkläre deinen Rechenweg.')
  assert.equal(pairs[7].answer, 'Erst bis zum Zehner, dann weiter.')

  for (const card of pairs) {
    assert(!card.title.includes('[object Object]'))
    assert(!card.prompt.includes('[object Object]'))
    assert(!card.answer.includes('[object Object]'))
  }

  // Test string items & unknown objects never produce [object Object]
  const safeFallbackPairs = extractCardPairsFromTasks(
    [
      {
        id: 10,
        title: 'Mixed',
        instruction: 'Löse.',
        items: ['12 + 3', { unknownNested: { foo: 'bar' } }],
        solutionItems: ['15'],
      },
    ],
    4
  )
  assert.equal(safeFallbackPairs.length, 1)
  assert.equal(safeFallbackPairs[0].prompt, '12 + 3')
  assert.equal(safeFallbackPairs[0].answer, '15')

  // 5. mirrorDuplexGridPage
  assert.deepEqual(mirrorDuplexGridPage([0, 1, 2, 3]), [1, 0, 3, 2])
  assert.deepEqual(mirrorDuplexGridPage([0, 1]), [1, 0, null, null])
  assert.deepEqual(mirrorDuplexGridPage([0]), [null, 0, null, null])
  assert.deepEqual(mirrorDuplexGridPage([]), [null, null, null, null])

  // 6. SSR: A5HalfSheetView
  const a5Html = renderToStaticMarkup(
    React.createElement(A5HalfSheetView, {
      title: 'Kopfrechnen Kompakt',
      subtitle: 'Klasse 2',
      tasks: multiSubjectTasks.slice(0, 2),
      tripletSymbol: '○',
      footerText: 'Mathe-Heft',
    })
  )
  assert(a5Html.includes('data-a5-half="1"'))
  assert(a5Html.includes('data-a5-half="2"'))
  assert(a5Html.includes('✂ Hier in der Mitte trennen – 2× DIN A5 fürs Heft'))
  assert(a5Html.includes('Name:'))
  assert(a5Html.includes('Datum:'))

  // 7. SSR: A6FlashcardsView (front + mirrored duplex back + print-page-break)
  const a6Html = renderToStaticMarkup(
    React.createElement(A6FlashcardsView, {
      title: 'Freiarbeit Set 1',
      tasks: multiSubjectTasks.slice(0, 3),
      includeDuplexBack: true,
    })
  )
  assert(a6Html.includes('Vorderseite · Aufgabe'))
  assert(a6Html.includes('Rückseite · Lösung · Duplexdruck lange Kante'))
  assert(a6Html.includes('print-page-break'))
  const backSection = a6Html.slice(a6Html.indexOf('data-a6-page="back-1"'))
  const idxCard2 = backSection.indexOf('data-card-number="2"')
  const idxCard1 = backSection.indexOf('data-card-number="1"')
  const idxCard4 = backSection.indexOf('data-card-number="4"')
  const idxCard3 = backSection.indexOf('data-card-number="3"')
  assert(idxCard2 >= 0 && idxCard1 > idxCard2, 'back page row 1 must mirror [2, 1]')
  assert(idxCard4 >= 0 && idxCard3 > idxCard4, 'back page row 2 must mirror [4, 3]')

  // 8. SSR: SmartboardPresenter
  const closedHtml = renderToStaticMarkup(
    React.createElement(SmartboardPresenter, {
      open: false,
      onClose: () => {},
      title: 'Beamer Test',
      tasks: multiSubjectTasks.slice(0, 2),
    })
  )
  assert.equal(closedHtml, '', 'SmartboardPresenter renders nothing when open=false')

  const openHtml = renderToStaticMarkup(
    React.createElement(SmartboardPresenter, {
      open: true,
      onClose: () => {},
      title: 'Beamer Test',
      tasks: multiSubjectTasks.slice(0, 2),
    })
  )
  assert(openHtml.includes('role="dialog"'))
  assert(openHtml.includes('aria-modal="true"'))
  assert(openHtml.includes('Aufgabe 1 von 4'))
  assert(openHtml.includes('Lösung aufdecken'))
  assert(openHtml.includes('7 + 8 = ?'))
  assert(!openHtml.includes('data-presenter-solution="visible"'))
  assert(openHtml.includes('data-presenter-solution="hidden"'))

  console.log(
    'PASS phase1b_formats_triplet: triplet patches, stigma-free badges, 4-subject flashcards, duplex mirror, A5/A6/Smartboard SSR'
  )
}

main()
