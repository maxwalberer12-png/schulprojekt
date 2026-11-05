// TASK-027: live official reference: LehrplanPLUS Deutsch 3/4, D3/4 4.3,
// https://www.lehrplanplus.bayern.de/fachlehrplan/grundschule/3/deutsch
// Satzglieder umstellen; Abhängigkeit vom Prädikat, Subjekt bestimmen.
// Klasse 3 is a product allocation within the official double year 3/4.
const fs = require('node:fs'), path = require('node:path'), Module = require('node:module'), ts = require('typescript')
const assert = require('node:assert/strict'), root = path.resolve(__dirname, '..'), resolve = Module._resolveFilename
Module._resolveFilename = function(name, ...args) { return resolve.call(this, name.startsWith('@/') ? path.join(root, name.slice(2)) : name, ...args) }
require.extensions['.ts'] = (m, f) => m._compile(ts.transpileModule(fs.readFileSync(f, 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } }).outputText, f)
const g = require('../lib/generators/deutsch/deutschGenerator3Klasse.ts')
const originalRandom = Math.random
Math.random = () => 0.999999
try {
  const task = g.generateUmstellprobe3Task(6)
  const reading = task.items.find(i => i.ausgangssatz.includes('Frau Sommer'))
  assert.deepEqual(reading.satzglieder, ['Heute', 'liest', 'Frau Sommer', 'den Kindern', 'ein Märchen', 'vor'], 'Verbpartikel darf nicht am Objekt kleben')
} finally { Math.random = originalRandom }
// Counts must be finite, integral and preserve the requested lower boundary.
for (const [value, up, sp] of [[NaN, 3, 4], [Infinity, 3, 4], [-Infinity, 3, 4], [0, 1, 1], [-2, 1, 1], [2.9, 2, 2], [99, 6, 6]]) {
  assert.equal(g.generateUmstellprobe3Task(value).items.length, up)
  assert.equal(g.generateSubjektPraedikatTask(value).items.length, sp)
}
assert.equal(g.generateDeutsch3Arbeitsblatt({ thema: '', selectedTaskTypes: ['umstellprobe_3'], taskCounts: { umstellprobe_3: 0 } }).tasks[0].items.length, 1)
const upCriteria = g.generateUmstellprobe3Task(6)
assert.match(upCriteria.instruction, /Aussagesätze/)
assert.match(upCriteria.instruction, /Satzanfang/)
for (const sol of upCriteria.solutionItems) {
  assert.match(sol.hinweis, /Weitere/)
  assert.match(sol.hinweis, /zweiten Stelle/)
}
// A fronted constituent must not become the subject; plural questions agree.
Math.random = () => 0.999999
try {
  const task = g.generateSubjektPraedikatTask(6)
  const runners = task.items.find(i => i.praedikat === 'kommen an')
  assert.equal(runners.satz, 'Im Ziel kommen die schnellen Läufer erschöpft an.')
  assert.equal(runners.subjekt, 'die schnellen Läufer')
} finally { Math.random = originalRandom }
// Independently edited oracle, not imported from the production word list.
// [source, indivisible surface blocks, finite verb, separated verb part, extra valid answer]
const upOracle = [
  ['Am Nachmittag spielt Lukas mit seinem Hund im Garten.', ['Am Nachmittag', 'spielt', 'Lukas', 'mit seinem Hund', 'im Garten'], 'spielt', '', 'Mit seinem Hund spielt Lukas am Nachmittag im Garten.'],
  ['Heute liest Frau Sommer den Kindern ein Märchen vor.', ['Heute', 'liest', 'Frau Sommer', 'den Kindern', 'ein Märchen', 'vor'], 'liest', 'vor', 'Den Kindern liest Frau Sommer heute ein Märchen vor.'],
  ['Im Winter füttert die Försterin die Rehe im tiefen Schnee.', ['Im Winter', 'füttert', 'die Försterin', 'die Rehe', 'im tiefen Schnee'], 'füttert', '', 'Die Rehe füttert die Försterin im Winter im tiefen Schnee.'],
  ['Geduldig wartet der kleine Junge an der roten Ampel.', ['Geduldig', 'wartet', 'der kleine Junge', 'an der roten Ampel'], 'wartet', '', 'Der kleine Junge wartet an der roten Ampel geduldig.'],
  ['Mit lauter Stimme ruft der Schiedsrichter den Spieler heran.', ['Mit lauter Stimme', 'ruft', 'der Schiedsrichter', 'den Spieler', 'heran'], 'ruft', 'heran', 'Der Schiedsrichter ruft mit lauter Stimme den Spieler heran.'],
  ['Jeden Morgen singt die Amsel ein wunderschönes Lied auf dem Dach.', ['Jeden Morgen', 'singt', 'die Amsel', 'ein wunderschönes Lied', 'auf dem Dach'], 'singt', '', 'Ein wunderschönes Lied singt die Amsel jeden Morgen auf dem Dach.'],
]
const spOracle = [
  ['Der fleißige Biber fällt einen dicken Baum am Ufer.', 'Der fleißige Biber', 'fällt', false],
  ['Pia öffnet das Fenster im Klassenzimmer weit.', 'Pia', 'öffnet', false],
  ['Im Ziel kommen die schnellen Läufer erschöpft an.', 'die schnellen Läufer', 'kommen an', true],
  ['Mein großer Bruder hat gestern ein spannendes Buch gelesen.', 'Mein großer Bruder', 'hat gelesen', true],
  ['Der alte Kapitän steuert das Schiff sicher in den Hafen.', 'Der alte Kapitän', 'steuert', false],
  ['Marlene packt ihre Schulsachen ordentlich in die Tasche ein.', 'Marlene', 'packt ein', true],
  ['Die neugierigen Erdmännchen beobachten aufmerksam die Umgebung.', 'Die neugierigen Erdmännchen', 'beobachten', false],
  ['Opa hat im Garten köstliche Erdbeeren gepflückt.', 'Opa', 'hat gepflückt', true],
]
// Test-only structural checker for this curated corpus, NOT a general German parser.
function checkSentence(sentence, oracle, allowSource = false) {
  const [source, blocks, finite, tail] = oracle
  assert.match(sentence, /^[A-ZÄÖÜ][^.!?]*\.$/, 'exactly one complete statement')
  if (!allowSource) assert.notEqual(sentence, source, 'must be a new sentence')
  let rest = sentence.slice(0, -1).toLocaleLowerCase('de')
  const remaining = blocks.map(b => b.toLocaleLowerCase('de')), order = []
  while (rest) {
    const index = remaining.findIndex(b => rest === b || rest.startsWith(b + ' '))
    assert(index >= 0, 'no split, omitted, added or duplicated constituent')
    const block = remaining.splice(index, 1)[0]
    order.push(block)
    rest = rest.slice(block.length).trimStart()
  }
  assert.equal(remaining.length, 0, 'all original words exactly once')
  assert.equal(order[1], finite, 'finite verb after exactly one constituent')
  if (tail) assert.equal(order.at(-1), tail, 'right bracket at sentence end')
  const spelled = order.map((b, index) => {
    let text = blocks.find(original => original.toLocaleLowerCase('de') === b)
    if (text === blocks[0]) text = text[0].toLocaleLowerCase('de') + text.slice(1)
    return index === 0 ? text[0].toLocaleUpperCase('de') + text.slice(1) : text
  }).join(' ') + '.'
  assert.equal(sentence, spelled, 'case changes only at the sentence boundary')
}
function validateUp(task, count, seen) {
  assert.equal(task.type, 'umstellprobe_3')
  assert.equal(task.items.length, count)
  assert.equal(task.solutionItems.length, count)
  assert.equal(new Set(task.items.map(i => i.ausgangssatz)).size, count)
  task.items.forEach((item, index) => {
    const oracle = upOracle.find(o => o[0] === item.ausgangssatz)
    assert(oracle, 'known independently checked source')
    seen.add(oracle[0])
    assert.equal(item.id, `up-${index + 1}`)
    assert.deepEqual(item.satzglieder, oracle[1])
    checkSentence(item.ausgangssatz, oracle, true)
    checkSentence(item.loesungSatz1, oracle)
    checkSentence(item.loesungSatz2, oracle)
    assert.notEqual(item.loesungSatz1, item.loesungSatz2)
    assert.deepEqual(task.solutionItems[index], {
      id: item.id, ausgangssatz: oracle[0], satzglieder: oracle[1].join(' | '),
      moeglichkeit1: item.loesungSatz1, moeglichkeit2: item.loesungSatz2,
      hinweis: task.solutionItems[index].hinweis,
    })
    assert.match(task.solutionItems[index].hinweis, /Weitere sinnvolle Umstellungen sind richtig/)
  })
}
function validateSp(task, count, seen) {
  assert.equal(task.type, 'subjekt_praedikat')
  assert.equal(task.items.length, count)
  assert.equal(task.solutionItems.length, count)
  assert.equal(new Set(task.items.map(i => i.satz)).size, count)
  task.items.forEach((item, index) => {
    const oracle = spOracle.find(o => o[0] === item.satz)
    assert(oracle, 'known independently checked source')
    seen.add(item.satz)
    assert.equal(item.id, `sp-${index + 1}`)
    assert.equal(item.subjekt, oracle[1])
    assert.equal(item.praedikat, oracle[2])
    const sol = task.solutionItems[index]
    assert.equal(sol.id, item.id)
    assert.equal(sol.satz, oracle[0])
    assert.equal(sol.subjekt, oracle[1])
    assert.equal(sol.praedikat, oracle[2])
    assert.equal(sol.istZweiteilig, oracle[3])
    assert.match(sol.subjektFrage, /^Wer oder was .+\?$/)
    assert.match(sol.praedikatFrage, /^Was .+\?$/)
    assert(item.satz.includes(item.subjekt))
    for (const part of oracle[2].split(' ')) assert(item.satz.replace('.', '').split(' ').includes(part))
  })
}
const seenUp = new Set(), seenSp = new Set()
let seed = 27027
try {
  for (let round = 0; round < 302; round++) {
    Math.random = round === 0 ? () => 0 : round === 1 ? () => 0.999999 : () => {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
      return seed / 4294967296
    }
    const count = round % 6 + 1
    const sheet = g.generateDeutsch3Arbeitsblatt({ thema: 'Satzbau', selectedTaskTypes: ['subjekt_praedikat', 'satzglieder_3'], taskCounts: { subjekt_praedikat: count, satzglieder_3: count } })
    assert.equal(sheet.tasks.length, 2)
    assert.deepEqual(sheet.tasks.map(t => t.id), [1, 2])
    validateSp(sheet.tasks[0], count, seenSp)
    validateUp(sheet.tasks[1], count, seenUp)
  }
} finally { Math.random = originalRandom }
assert.equal(seenUp.size, upOracle.length)
assert.equal(seenSp.size, spOracle.length)
for (const oracle of upOracle) checkSentence(oracle[4], oracle)
for (const bad of [
  'Spielt Lukas am Nachmittag mit seinem Hund im Garten.', // V1 question order
  'Am Nachmittag Lukas spielt mit seinem Hund im Garten.', // V3
  'Am spielt Nachmittag Lukas mit seinem Hund im Garten.', // split group
  'Lukas spielt am Nachmittag im Garten.', // missing words
  'Lukas spielt am Nachmittag mit seinem Hund im Garten im Garten.',
  'lukas spielt am Nachmittag mit seinem Hund im Garten.',
  'Lukas spielt am Nachmittag mit seinem Hund im Garten',
  'Lukas spielt. Am Nachmittag mit seinem Hund im Garten.',
]) assert.throws(() => checkSentence(bad, upOracle[0]))
assert.throws(() => checkSentence('Ein Märchen vor liest Frau Sommer heute den Kindern.', upOracle[1]))
assert.throws(() => checkSentence('Den Spieler heran ruft der Schiedsrichter mit lauter Stimme.', upOracle[4]))
// Mutating answers, dropping solutions or leaking positional guesses is detected.
const validUp = g.generateUmstellprobe3Task(6)
const invalidUp = structuredClone(validUp)
invalidUp.solutionItems[0].moeglichkeit1 = 'Falsch.'
assert.throws(() => validateUp(invalidUp, 6, new Set()))
invalidUp.solutionItems = []
assert.throws(() => validateUp(invalidUp, 6, new Set()))
const invalidSp = g.generateSubjektPraedikatTask(6)
const multiword = invalidSp.items.find(i => i.subjekt.includes(' '))
multiword.subjekt = multiword.satz.split(' ')[0]
invalidSp.solutionItems.find(i => i.id === multiword.id).subjekt = multiword.subjekt
assert.throws(() => validateSp(invalidSp, 6, new Set()))
const wrongPredicate = g.generateSubjektPraedikatTask(6)
wrongPredicate.solutionItems[0].praedikat = 'falsch'
assert.throws(() => validateSp(wrongPredicate, 6, new Set()))
const missingSp = g.generateSubjektPraedikatTask(6)
missingSp.solutionItems.pop()
assert.throws(() => validateSp(missingSp, 6, new Set()))
console.log(`TASK-027 passed: 302 worksheet rounds, ${seenUp.size} Umstellproben / ${seenSp.size} Subjekt-Prädikat sources; boundaries, variants and negative controls`)
