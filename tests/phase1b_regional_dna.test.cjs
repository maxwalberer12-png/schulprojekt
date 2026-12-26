const fs = require('node:fs')
const assert = require('node:assert/strict')
const ts = require('typescript')

require.extensions['.ts'] = (mod, filename) => {
  const source = fs.readFileSync(filename, 'utf8')
  const transpiled = ts.transpileModule(source, {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2020,
      esModuleInterop: true,
    },
  }).outputText
  mod._compile(transpiled, filename)
}

const {
  REGIONAL_PROFILES,
  getRegionalProfile,
  buildRegionalGradeScale,
  gradeForPoints,
  evaluateClassScores,
  parseAnonymousScoreInput,
} = require('../lib/regionalProfile.ts')
const { buildBavarianGradeScale } = require('../lib/probearbeitScoring.ts')
const {
  CLASS_DNA_STORAGE_KEY,
  CLASS_DNA_UPDATED_EVENT,
  DEFAULT_CLASS_DNA,
  sanitizeClassDna,
  loadClassDna,
  saveClassDna,
} = require('../lib/teacherProfile.ts')
const {
  PARENT_FOOTER_ENTRIES,
  INCLUSION_MODE_META,
} = require('../lib/inclusionAndParents.ts')

function assertScaleInvariant(scale, totalPoints, expectedNotes, label) {
  assert.equal(scale.length, expectedNotes.length, `${label}: band count`)
  assert.deepEqual(
    scale.map((b) => b.note),
    expectedNotes,
    `${label}: grade order`
  )
  assert.equal(scale[0].maxPoints, totalPoints, `${label}: top band ends at totalPoints`)
  assert.equal(scale[scale.length - 1].minPoints, 0, `${label}: bottom band starts at 0`)

  for (let i = 0; i < scale.length; i++) {
    const band = scale[i]
    assert.ok(Number.isInteger(band.minPoints) && Number.isInteger(band.maxPoints), `${label}: integer bounds`)
    assert.ok(band.minPoints <= band.maxPoints, `${label}: min <= max for note ${band.note}`)
    if (i > 0) {
      const prev = scale[i - 1]
      assert.equal(
        band.maxPoints,
        prev.minPoints - 1,
        `${label}: gapless and non-overlapping between ${prev.note} and ${band.note}`
      )
      assert.ok(band.minPoints < prev.minPoints, `${label}: monotonic minPoints`)
    }
  }
}

// 1. All 9 regions + fallback
{
  const expectedIds = ['BY', 'BW', 'NRW', 'NI', 'HE', 'BE', 'DE_ALL', 'AT', 'CH']
  assert.equal(REGIONAL_PROFILES.length, 9)
  assert.deepEqual(
    REGIONAL_PROFILES.map((p) => p.id),
    expectedIds
  )
  assert.equal(getRegionalProfile('BY').sachunterrichtLabel, 'Sachunterricht (HSU)')
  assert.equal(getRegionalProfile('BY').examLabel, 'Probearbeit')
  assert.equal(getRegionalProfile('BW').examLabel, 'Klassenarbeit')
  assert.equal(getRegionalProfile('AT').gradeDirection, '1-5')
  assert.equal(getRegionalProfile('CH').gradeDirection, '6-1')
  assert.equal(getRegionalProfile('CH').sachunterrichtLabel, 'NMG')
  assert.equal(getRegionalProfile('CH').curriculumLabel, 'Lehrplan 21')
  assert.equal(getRegionalProfile('UNKNOWN').id, 'BY')
  assert.equal(getRegionalProfile(undefined).id, 'BY')
  assert.equal(getRegionalProfile('toString').id, 'BY')
}

// 2. Grade scales for DE (1-6), AT (1-5), CH (6-1)
{
  const totals = [10, 20, 24, 30, 50]
  for (const total of totals) {
    const de = buildRegionalGradeScale(total, 'BY')
    const byRef = buildBavarianGradeScale(total)
    assertScaleInvariant(de, total, [1, 2, 3, 4, 5, 6], `DE@${total}`)
    assert.deepEqual(
      de.map((b) => ({ note: b.note, minPoints: b.minPoints, maxPoints: b.maxPoints })),
      byRef,
      `BY@${total} matches buildBavarianGradeScale`
    )
    assert.equal(gradeForPoints(total, total, 'BY'), 1)
    assert.equal(gradeForPoints(0, total, 'BY'), 6)

    const at = buildRegionalGradeScale(total, 'AT')
    assertScaleInvariant(at, total, [1, 2, 3, 4, 5], `AT@${total}`)
    assert.equal(gradeForPoints(total, total, 'AT'), 1)
    assert.equal(gradeForPoints(0, total, 'AT'), 5)

    const ch = buildRegionalGradeScale(total, 'CH')
    assertScaleInvariant(ch, total, [6, 5, 4, 3, 2, 1], `CH@${total}`)
    assert.equal(gradeForPoints(total, total, 'CH'), 6)
    assert.equal(gradeForPoints(0, total, 'CH'), 1)
  }

  // Spot check AT thresholds at 100 points: 90 / 78 / 64 / 50
  assert.equal(gradeForPoints(90, 100, 'AT'), 1)
  assert.equal(gradeForPoints(89, 100, 'AT'), 2)
  assert.equal(gradeForPoints(78, 100, 'AT'), 2)
  assert.equal(gradeForPoints(64, 100, 'AT'), 3)
  assert.equal(gradeForPoints(50, 100, 'AT'), 4)
  assert.equal(gradeForPoints(49, 100, 'AT'), 5)

  // Spot check CH thresholds at 100 points: 92 / 80 / 68 / 56 / 40
  assert.equal(gradeForPoints(92, 100, 'CH'), 6)
  assert.equal(gradeForPoints(91, 100, 'CH'), 5)
  assert.equal(gradeForPoints(80, 100, 'CH'), 5)
  assert.equal(gradeForPoints(68, 100, 'CH'), 4)
  assert.equal(gradeForPoints(56, 100, 'CH'), 3)
  assert.equal(gradeForPoints(40, 100, 'CH'), 2)
  assert.equal(gradeForPoints(39, 100, 'CH'), 1)

  // Decimal score handling
  assert.equal(gradeForPoints(18.5, 20, 'BY'), 2)
  assert.equal(gradeForPoints(19, 20, 'BY'), 1)
}

// 3. Anonymous class score evaluation
{
  const empty = evaluateClassScores([], 20, 'BY')
  assert.equal(empty.count, 0)
  assert.equal(empty.averagePoints, 0)
  assert.equal(empty.averageGrade, 0)
  assert.equal(empty.medianPoints, 0)
  assert.equal(empty.minPoints, 0)
  assert.equal(empty.maxPoints, 0)
  assert.equal(empty.distribution.length, 6)
  assert.ok(empty.distribution.every((d) => d.count === 0 && d.percent === 0))

  // Outliers clamped, non-finite values filtered
  const summary = evaluateClassScores([25, -5, NaN, Infinity, 16, 10], 20, 'BY')
  // Clamped valid scores: [20, 0, 16, 10] -> sorted [0, 10, 16, 20]
  assert.equal(summary.count, 4)
  assert.equal(summary.minPoints, 0)
  assert.equal(summary.maxPoints, 20)
  assert.equal(summary.averagePoints, 11.5)
  assert.equal(summary.medianPoints, 13)
  // Grades for 20: 20->1, 16->2, 10->4, 0->6 -> avg (1+2+4+6)/4 = 3.25
  assert.equal(summary.averageGrade, 3.25)
  const noteMap = Object.fromEntries(summary.distribution.map((d) => [d.note, d]))
  assert.equal(noteMap[1].count, 1)
  assert.equal(noteMap[1].percent, 25)
  assert.equal(noteMap[2].count, 1)
  assert.equal(noteMap[3].count, 0)
  assert.equal(noteMap[4].count, 1)
  assert.equal(noteMap[5].count, 0)
  assert.equal(noteMap[6].count, 1)

  // Odd count median & CH distribution order
  const chSummary = evaluateClassScores([10, 18, 20], 20, 'CH')
  assert.equal(chSummary.medianPoints, 18)
  assert.deepEqual(
    chSummary.distribution.map((d) => d.note),
    [6, 5, 4, 3, 2, 1]
  )
}

// 4. parseAnonymousScoreInput
{
  assert.deepEqual(parseAnonymousScoreInput(''), [])
  assert.deepEqual(parseAnonymousScoreInput('   '), [])
  assert.deepEqual(parseAnonymousScoreInput('18, 20, 14, 9'), [18, 20, 14, 9])
  assert.deepEqual(parseAnonymousScoreInput('18,20,14,9'), [18, 20, 14, 9])
  assert.deepEqual(parseAnonymousScoreInput('18 20 14 9'), [18, 20, 14, 9])
  assert.deepEqual(parseAnonymousScoreInput('18,5; 20; 14,5; 9'), [18.5, 20, 14.5, 9])
  assert.deepEqual(parseAnonymousScoreInput('18,5 20 14,5 9'), [18.5, 20, 14.5, 9])
  assert.deepEqual(parseAnonymousScoreInput('18.5, 20, 14.5'), [18.5, 20, 14.5])
  assert.deepEqual(parseAnonymousScoreInput('18,5'), [18.5])
  assert.deepEqual(parseAnonymousScoreInput('Max; 18; Anna; 19,5; Leon'), [18, 19.5])
  assert.deepEqual(parseAnonymousScoreInput('12,5\n15\t20'), [12.5, 15, 20])
}

// 5. TeacherClassDna defaults, sanitization, SSR safety, and mocked localStorage/events
{
  assert.deepEqual(DEFAULT_CLASS_DNA, {
    region: 'BY',
    defaultGrade: 1,
    classLabel: '',
    defaultFont: 'standard',
    defaultColorMode: 'bw',
    showSelfCheckSmiley: false,
    inclusionMode: 'none',
    parentFooterLang: 'none',
  })

  assert.deepEqual(sanitizeClassDna(null), DEFAULT_CLASS_DNA)
  assert.deepEqual(sanitizeClassDna('bad'), DEFAULT_CLASS_DNA)
  assert.deepEqual(sanitizeClassDna([]), DEFAULT_CLASS_DNA)

  const sanitized = sanitizeClassDna({
    region: 'XX',
    defaultGrade: 9,
    classLabel: '  ' + 'A'.repeat(60) + '  ',
    defaultFont: 'comic-sans',
    defaultColorMode: 'rainbow',
    showSelfCheckSmiley: 'yes',
    inclusionMode: 'ultra',
    parentFooterLang: 'xx',
  })
  assert.equal(sanitized.region, 'BY')
  assert.equal(sanitized.defaultGrade, 1)
  assert.equal(sanitized.classLabel.length, 40)
  assert.equal(sanitized.defaultFont, 'standard')
  assert.equal(sanitized.defaultColorMode, 'bw')
  assert.equal(sanitized.showSelfCheckSmiley, false)
  assert.equal(sanitized.inclusionMode, 'none')
  assert.equal(sanitized.parentFooterLang, 'none')

  // SSR-safe (no window defined)
  assert.equal(typeof window, 'undefined')
  assert.deepEqual(loadClassDna(), DEFAULT_CLASS_DNA)
  const ssrSaved = saveClassDna({ region: 'CH', defaultGrade: 3 })
  assert.equal(ssrSaved.region, 'CH')
  assert.equal(ssrSaved.defaultGrade, 3)

  // Mocked window + localStorage + CustomEvent
  const store = new Map()
  const events = []
  const prevWindow = global.window
  const prevCustomEvent = global.CustomEvent
  global.CustomEvent = class MockCustomEvent {
    constructor(type, init) {
      this.type = type
      this.detail = init && init.detail
    }
  }
  global.window = {
    localStorage: {
      getItem: (k) => (store.has(k) ? store.get(k) : null),
      setItem: (k, v) => store.set(k, v),
    },
    dispatchEvent: (evt) => {
      events.push(evt)
      return true
    },
  }
  try {
    const saved1 = saveClassDna({
      region: 'NRW',
      defaultGrade: 4,
      classLabel: ' 4b ',
      defaultFont: 'lexend',
      defaultColorMode: 'color',
      showSelfCheckSmiley: true,
      inclusionMode: 'lrs',
      parentFooterLang: 'tr',
    })
    assert.equal(saved1.classLabel, '4b')
    assert.equal(store.has(CLASS_DNA_STORAGE_KEY), true)
    assert.equal(events.length, 1)
    assert.equal(events[0].type, CLASS_DNA_UPDATED_EVENT)
    assert.deepEqual(events[0].detail, saved1)
    assert.deepEqual(loadClassDna(), saved1)

    // Partial update preserves existing values
    const saved2 = saveClassDna({ parentFooterLang: 'ar' })
    assert.equal(saved2.region, 'NRW')
    assert.equal(saved2.defaultGrade, 4)
    assert.equal(saved2.parentFooterLang, 'ar')
    assert.equal(events.length, 2)

    // Corrupt localStorage JSON falls back safely
    store.set(CLASS_DNA_STORAGE_KEY, '{broken json')
    assert.deepEqual(loadClassDna(), DEFAULT_CLASS_DNA)
  } finally {
    if (prevWindow === undefined) delete global.window
    else global.window = prevWindow
    if (prevCustomEvent === undefined) delete global.CustomEvent
    else global.CustomEvent = prevCustomEvent
  }
}

// 6. Parent footer entries & inclusion mode metadata
{
  const expectedLangs = ['de', 'tr', 'ar', 'uk', 'ru', 'pl', 'en']
  assert.deepEqual(Object.keys(PARENT_FOOTER_ENTRIES), expectedLangs)
  for (const lang of expectedLangs) {
    const entry = PARENT_FOOTER_ENTRIES[lang]
    assert.equal(entry.lang, lang)
    assert.ok(entry.label.length > 0)
    assert.ok(entry.nativeLabel.length > 0)
    assert.ok(entry.text.length > 0 && entry.text.length <= 140, `text length for ${lang}: ${entry.text.length}`)
    assert.equal(entry.dir, lang === 'ar' ? 'rtl' : 'ltr')
  }

  assert.deepEqual(Object.keys(INCLUSION_MODE_META), ['none', 'lrs', 'large_print'])
  assert.equal(INCLUSION_MODE_META.lrs.recommendedFont, 'lexend')
  assert.equal(INCLUSION_MODE_META.large_print.recommendedFont, 'atkinson')
}

console.log('phase1b_regional_dna.test.cjs: PASS')
