require('./deutsch_ui_routing.test.cjs')
const assert = require('node:assert/strict')
const {
  DEUTSCH_NIVEAU_OPTIONS,
  normalizeDeutschNiveau,
  applyDeutschDifferentiation,
} = require('../lib/deutschDifferentiation.ts')
const { generateDeutsch3Arbeitsblatt } = require('../lib/generators/deutsch/deutschGenerator3Klasse.ts')

assert.equal(DEUTSCH_NIVEAU_OPTIONS.length, 4)
assert.equal(normalizeDeutschNiveau('AB I'), 'AB I')
assert.equal(normalizeDeutschNiveau('AB II'), 'AB II')
assert.equal(normalizeDeutschNiveau('AB III'), 'AB III')
assert.equal(normalizeDeutschNiveau('anything'), 'all')

// 1. 'all' returns worksheet unchanged
const base = generateDeutsch3Arbeitsblatt({
  thema: 'Aufsatz-Werkstatt: Vorgangsbeschreibung & Anleitung',
  selectedTaskTypes: ['aufsatz_vorgang_3'],
  taskCounts: { aufsatz_vorgang_3: 6 },
})
assert.deepEqual(applyDeutschDifferentiation(base, 'all'), base)

// 2. 'AB III' prioritizes AB III items first and tags title + instruction
const profi = applyDeutschDifferentiation(base, 'AB III')
assert.ok(profi.titel.includes('★★★ AB III · Profi'))
assert.equal(profi.tasks[0].items.length, 6)
assert.equal(profi.tasks[0].items[0].demandLevel, 'AB III')
assert.equal(profi.tasks[0].items[1].demandLevel, 'AB III')
assert.ok(profi.tasks[0].instruction.includes('Profi-Stufe'))

// 3. 'AB I' tags legacy Deutsch tasks cleanly without losing items
const legacy = generateDeutsch3Arbeitsblatt({
  thema: 'Zeitformen der Verben',
  selectedTaskTypes: ['zeitformen_3'],
  taskCounts: { zeitformen_3: 3 },
})
const basis = applyDeutschDifferentiation(legacy, 'AB I')
assert.ok(basis.titel.includes('★ AB I · Basis'))
assert.equal(basis.tasks[0].items.length, legacy.tasks[0].items.length)
assert.ok(basis.tasks[0].instruction.includes('Basis-Stufe'))

// 4. Per-card mixed differentiation on the SAME worksheet (e.g. Task 1 = AB I, Task 2 = AB III)
const mixed = generateDeutsch3Arbeitsblatt({
  thema: 'Wortfamilien',
  selectedTaskTypes: ['wortstamm_bausteine', 'zeitformen_3'],
  taskCounts: { wortstamm_bausteine: 2, zeitformen_3: 2 },
})
const perCard = applyDeutschDifferentiation(mixed, {
  wortstamm_bausteine: 'AB I',
  zeitformen_3: 'AB III',
})
assert.equal(perCard.tasks[0].deutschNiveau, 'AB I')
assert.equal(perCard.tasks[1].deutschNiveau, 'AB III')

console.log('PASS Deutsch AB I-III differentiation (all 4 levels, per-card mixed levels, item prioritization & legacy tagging)')
