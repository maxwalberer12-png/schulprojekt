const fs = require('node:fs'), path = require('node:path'), Module = require('node:module'), ts = require('typescript')
const assert = require('node:assert/strict'), root = path.resolve(__dirname, '..'), resolve = Module._resolveFilename
Module._resolveFilename = function(name, ...args) { return resolve.call(this, name.startsWith('@/') ? path.join(root, name.slice(2)) : name, ...args) }
require.extensions['.ts'] = (m, f) => m._compile(ts.transpileModule(fs.readFileSync(f, 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } }).outputText, f)
const { generateAnalogClockGrade2Task, generateZeigerEinzeichnenGrade2Task } = require('../lib/generators/mathe/klasse2Generator.ts')
function force(values, fn) { const original = Math.random; let index = 0; Math.random = () => values[index++ % values.length]; try { return fn() } finally { Math.random = original } }
let checked = 0
const readMinutes = [0, 15, 30, 45, 10, 20, 40, 50]
for (let i = 0; i < readMinutes.length; i++) {
  const task = force([0.999, (i + 0.1) / readMinutes.length], () => generateAnalogClockGrade2Task(1))
  const item = task.items[0], minutes = String(readMinutes[i]).padStart(2, '0')
  assert.equal(item.hours12, 12)
  assert.equal(item.morningTime, `00:${minutes} Uhr`, '12 on the clock face represents hour 0 in the first half of the day')
  assert.equal(item.afternoonTime, `12:${minutes} Uhr`, '12 on the clock face represents hour 12 in the second half')
  assert(!task.solutionItems[0].includes('24:'))
  checked++
}
const drawMinutes = [15, 30, 45, 10, 20, 50]
for (let i = 0; i < drawMinutes.length; i++) for (const afternoon of [false, true]) {
  const item = force([0.999, (i + 0.1) / drawMinutes.length, afternoon ? 0.9 : 0.1], () => generateZeigerEinzeichnenGrade2Task(1)).items[0]
  assert.equal(item.hours12, 12)
  assert.equal(item.digitalTime, `${afternoon ? '12' : '00'}:${String(drawMinutes[i]).padStart(2, '0')} Uhr`)
  checked++
}
console.log(`PASS: ${checked} focused twelve/midnight/noon clock cases; no 24:xx output`)
