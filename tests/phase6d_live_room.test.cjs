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

const quizMod = loadTs('lib/liveRoom/worksheetToQuiz.ts')
const engineMod = loadTs('lib/liveRoom/liveRoomEngine.ts')

// 1. Starter decks for all 4 subjects x grades 1-4
const subjects = ['Mathematik', 'Deutsch', 'Sachunterricht (HSU)', 'Englisch']
for (const subject of subjects) {
  for (const grade of [1, 2, 3, 4]) {
    const deck = quizMod.buildCuratedStarterQuiz(subject, grade, 1)
    assert(deck.questions.length >= 5, `Starter deck ${subject} K${grade} must have >= 5 questions`)
    for (const q of deck.questions) {
      assert.equal(q.options.length, 4, `Question ${q.id} must have 4 options`)
      assert.equal(new Set(q.options).size, 4, `Question ${q.id} options must be unique: ${q.options.join('|')}`)
      assert(q.correctIndex >= 0 && q.correctIndex <= 3, `Invalid correctIndex in ${q.id}`)
      assert(q.explanation.length > 5, `Question ${q.id} must have an explanation`)
    }
  }
}

// 2. Didactic math distractors: unique, non-negative, not equal to correct
let seed = 1
const rng = () => ((seed = (seed * 16807) % 2147483647) / 2147483647)
for (const val of [0, 4, 15, 65, 390, 1000, 3050]) {
  const dist = quizMod.buildMathDistractors(val, rng)
  assert.equal(dist.length, 3)
  assert.equal(new Set([val, ...dist]).size, 4, `Distractors for ${val} must be unique`)
  assert(dist.every(n => n >= 0), `Distractors for ${val} must be non-negative: ${dist}`)
}

// 3. Worksheet conversion
const wsDeck = quizMod.buildQuizFromWorksheet({
  title: 'Plus & Minus Test',
  subject: 'Mathematik',
  grade: 2,
  tasks: [
    {
      id: 1,
      type: 'kopfrechnen',
      title: 'Kopfrechnen',
      instruction: 'Rechne',
      items: [
        { aufgabe: '12 + 8 =', loesung: 20 },
        { aufgabe: '15 + 17 =', loesung: 32 },
        { aufgabe: '40 - 15 =', loesung: 25 },
      ],
    },
  ],
})
assert.equal(wsDeck.questions.length, 3)
assert(wsDeck.questions[0].options.includes('20'))

// 4. Zero-server self-paced hash roundtrip
const hash = quizMod.encodeSelfPacedQuiz(wsDeck)
assert(hash.startsWith('#q='))
const decoded = quizMod.decodeSelfPacedQuiz(hash)
assert(decoded !== null)
assert.equal(decoded.title, wsDeck.title)
assert.equal(decoded.questions.length, wsDeck.questions.length)
assert.equal(quizMod.decodeSelfPacedQuiz('#q=broken'), null)

// 5. Engine: Zero-PII avatars, PIN formatting, scoring & hardest questions
assert(engineMod.ANIMAL_AVATARS.length >= 12)
assert.equal(engineMod.formatPinDisplay('482915'), '482 915')
assert.equal(engineMod.calculateRoundScore({ isCorrect: true, accuracyFirst: true, elapsedRatio: 0.9 }), 100)
assert(engineMod.calculateRoundScore({ isCorrect: true, accuracyFirst: false, elapsedRatio: 0.1 }) > 100)
assert.equal(engineMod.calculateRoundScore({ isCorrect: false, accuracyFirst: false, elapsedRatio: 0.1 }), 0)

const countsForQ2 = [0, 0, 0, 0]
countsForQ2[wsDeck.questions[1].correctIndex] = 1
countsForQ2[(wsDeck.questions[1].correctIndex + 1) % 4] = 4
const hardest = engineMod.computeHardestQuestions(
  wsDeck.questions,
  [
    { choiceCounts: [0, 0, 0, 0] },
    { choiceCounts: countsForQ2 },
  ],
  1
)
assert.equal(hardest.length, 1)
assert.equal(hardest[0].errorRatePercent, 80)

// 6. SSR checks for Host & Player components
const hostMod = loadTs('components/liveRoom/LiveRoomHostClient.tsx')
const hostHtml = renderToStaticMarkup(React.createElement(hostMod.LiveRoomHostClient))
assert(hostHtml.includes('data-liveroom-host="true"'), 'Host must render host root')
assert(hostHtml.includes('Klassen-Mission') && hostHtml.includes('Lern-Duell') && hostHtml.includes('Selbstlern-Station'), 'Host must expose all 3 game modes')
assert(hostHtml.includes('data-liveroom-start-btn="true"'), 'Host must render start button')

const playerMod = loadTs('components/liveRoom/LiveRoomPlayerClient.tsx')
const playerHtml = renderToStaticMarkup(React.createElement(playerMod.LiveRoomPlayerClient))
assert(playerHtml.includes('data-liveroom-pin-input="true"'), 'Player must render PIN input')
assert(playerHtml.includes('Schlauer Fuchs'), 'Player must offer animal avatars')
assert(!/<input[^>]*placeholder="[^"]*name/i.test(playerHtml), 'Player must NOT have a name input field')
assert(playerHtml.includes('Kein echter Name nötig'), 'Player must reassure children no real name is needed')

console.log('PASS phase6d_live_room: 16 starter decks, didactic distractors, worksheet converter, #q= roundtrip, scoring & Zero-PII SSR')
