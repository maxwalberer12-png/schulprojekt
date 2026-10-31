const fs = require('node:fs'), path = require('node:path'), Module = require('node:module'), ts = require('typescript')
const assert = require('node:assert/strict'), root = path.resolve(__dirname, '..'), resolve = Module._resolveFilename
Module._resolveFilename = function(name, ...args) { return resolve.call(this, name.startsWith('@/') ? path.join(root, name.slice(2)) : name, ...args) }
for (const ext of ['.ts', '.tsx']) require.extensions[ext] = (m, f) => m._compile(ts.transpileModule(fs.readFileSync(f, 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX, esModuleInterop: true, target: ts.ScriptTarget.ES2020 } }).outputText, f)
const { generateUniversalMathArbeitsblatt: gen, getTopicConfig } = require('../lib/generators/mathe/universalMathGenerator.ts')
const { TimeCalendarReasoningBlock } = require('../components/mathe/TimeCalendarReasoningBlock.tsx')
const { MathReasoningBlock } = require('../components/mathe/MathReasoningBlock.tsx')
const { resolveMathTaskCount } = require('../lib/mathTaskCountPolicy.ts')
const { measureMathTaskHeightWithSnapshot } = require('../lib/mathWorksheetPagination.ts')
const React = require('react'), { renderToStaticMarkup: render } = require('react-dom/server')
const original = Math.random, variants = new Set(), monthLengths = new Set(), topic = 'k2_uhrzeit_kalender', type = 'zeit_entdecken_k2'
const weekdays = ['Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag', 'Sonntag']
let checked = 0
try {
  for (let seed = 1; seed <= 100; seed++) {
    let state = seed
    Math.random = () => ((state = (Math.imul(state, 1664525) + 1013904223) >>> 0) / 4294967296)
    for (const mode of ['AB_I', 'AB_II', 'AB_III', 'mixed']) {
      const task = gen({ grade: 2, thema: topic, selectedTaskTypes: [type], tasksPerLevel: 6, demandMode: mode }).tasks[0]
      assert.equal(task.type, type); assert.equal(task.items.length, 6)
      if (mode === 'mixed') assert.deepEqual([...new Set(task.items.map(x => x.level))], ['AB_I', 'AB_II', 'AB_III'])
      for (const [index, item] of task.items.entries()) {
        variants.add(item.variant); if (mode !== 'mixed') assert.equal(item.level, mode)
        assert.equal(task.solutionItems[index], item.solution)
        const d = item.data, answers = item.lines.flat().filter(x => typeof x !== 'string').map(x => x.answer)
        if (item.variant === 'readCalendar') {
          const c = d.calendar, date = new Date(Date.UTC(c.year, c.month, d.day)), expectedDay = weekdays[(date.getUTCDay() + 6) % 7]
          assert.deepEqual(answers, [expectedDay, String(new Date(Date.UTC(c.year, c.month + 1, 0)).getUTCDate())])
          monthLengths.add(c.days)
          if (c.month === 1) assert.equal(c.days, c.year === 2028 ? 29 : 28)
          const html = render(React.createElement(TimeCalendarReasoningBlock, { task: { ...task, items: [item] } }))
          assert.deepEqual([...html.matchAll(/data-calendar-day="(\d+)"/g)].map(m => +m[1]), Array.from({ length: c.days }, (_, k) => k + 1))
        }
        if (item.variant === 'hourError') { assert.equal(d.end - d.start, d.duration); assert.notEqual(d.wrong, d.duration); assert.deepEqual(answers, [String(d.duration)]); assert(Math.floor(d.end / 60) > Math.floor(d.start / 60)) }
        if (item.variant === 'compareDurations') { assert.equal(d.end - d.start, d.secondEnd - d.secondStart); assert(d.secondEnd > d.end); assert.deepEqual(answers, [String(d.end - d.start), String(d.end - d.start)]) }
        if (item.variant === 'estimateDuration') { assert.deepEqual(answers, ['individuell', 'individuell']); assert(item.solution.includes('Keine feste')); assert(item.space >= 144) }
        if (item.variant === 'allStarts') {
          const expected = []
          for (let t = d.start; t <= d.start + 60; t += 15) if (t + 45 <= d.latest) expected.push([t, t + 45])
          const times = [...item.solution.split('. Prüfe')[0].matchAll(/(\d{2}):(\d{2})/g)].map(m => 60 * +m[1] + +m[2])
          assert.deepEqual(times, expected.flat()); assert.equal(expected.length, 4)
        }
        if (item.variant === 'monthBoundary') {
          const c = d.calendar, expected = []
          for (let day = 1; day <= c.days; day++) if (new Date(Date.UTC(c.year, c.month, day + 7)).getUTCMonth() !== c.month) expected.push(day)
          const actual = item.solution.split('Alle Starttage: ')[1].split('.')[0].split(', ').map(Number)
          assert.deepEqual(actual, expected); assert.equal(actual.length, 7)
        }
        checked++
      }
      if (seed === 1) for (const colorMode of ['color', 'bw']) {
        const pupil = render(React.createElement(TimeCalendarReasoningBlock, { task, colorMode })), solution = render(React.createElement(TimeCalendarReasoningBlock, { task, colorMode, isSolution: true }))
        assert(!/NaN|undefined|\[object Object\]/.test(pupil + solution)); assert([...pupil.matchAll(/data-reasoning-blank="true"[^>]*>(.*?)<\/span>/g)].every(m => m[1] === ''))
        assert.equal((pupil.match(/data-math-measure-item=/g) || []).length, 6)
        assert(!render(React.createElement(MathReasoningBlock, { task })).includes('data-math-measure-item='), 'Individual measurement must remain opt-in for unchanged renderers')
        assert(!pupil.includes('Alle Starttage:'))
      }
    }
  }
} finally { Math.random = original }
assert.equal(variants.size, 6); assert(monthLengths.has(28) && monthLengths.has(29) && monthLengths.has(30) && monthLengths.has(31))
const december = gen({ grade: 2, thema: topic, selectedTaskTypes: [type], tasksPerLevel: 8, demandMode: 'AB_III' }).tasks[0].items[7]
assert.equal(december.data.calendar.month, 11); assert(december.solution.includes('Januar 2028'))
// Different pupil/solution item heights must follow the item when a section is split.
const measurement = { tasks: { '1': { taskId: '1', totalHeightPx: 1040, headerHeightPx: 40, continuationHeaderHeightPx: 22, bodyHeightPx: 1000, itemCount: 3, gridCols: 1, itemHeightsByPrefixPx: { 'a)': 516, 'b)': 216, 'c)': 616 } } } }
const measuredTask = { id: 1, type, title: 'Zeit', instruction: 'Auftrag', items: [{ prefix: 'a)' }, { prefix: 'b)' }, { prefix: 'c)' }] }
assert.equal(measureMathTaskHeightWithSnapshot(measuredTask, measurement, 1), 556)
assert.equal(measureMathTaskHeightWithSnapshot({ ...measuredTask, title: 'Zeit (Fortsetzung)', instruction: '', items: [{ prefix: 'c)' }] }, measurement), 638)
assert.equal(measureMathTaskHeightWithSnapshot(measuredTask, { tasks: { '1': { ...measurement.tasks['1'], itemHeightsByPrefixPx: undefined } } }, 1), 374, 'Existing measurement behavior remains unchanged without individual heights')
const config = getTopicConfig(2, topic)
assert.deepEqual(config.defaultTaskTypes, ['uhrzeit_ablesen_k2', 'uhrzeit_zeichnen_k2', 'zeitspannen_k2'])
assert.throws(() => gen({ grade: 1, thema: 'k1_geld', selectedTaskTypes: [type] }), /nur für Klasse 2/)
const out = path.resolve(root, process.env.QA_REPORT_DIR || 'output/math/k2-zeit')
fs.mkdirSync(out, { recursive: true })
fs.writeFileSync(path.join(out, 'catalog-a4-plan.json'), JSON.stringify([1, 6, 12, 18, 24].map(count => ({ id: topic + '-n' + count, grade: 2, topic, types: config.availableTaskTypes, count, taskCounts: Object.fromEntries(config.availableTaskTypes.map(taskType => [taskType, resolveMathTaskCount({ grade: 2, topic, taskType, explicitCount: count })])) })), null, 2))
console.log(`PASS time/calendar: ${checked} new items plus December boundary; leap month, actual calendar cells, hours, duration comparison, measurement criteria and complete schedules`)
