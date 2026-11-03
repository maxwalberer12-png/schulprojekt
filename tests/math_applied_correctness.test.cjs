// Independent checks of displayed quantities and story answers, not stored results alone.
// TASK-021: official LehrplanPLUS pages checked live on 03.11.2026:
// https://www.lehrplanplus.bayern.de/fachlehrplan/grundschule/1/mathematik
// https://www.lehrplanplus.bayern.de/fachlehrplan/grundschule/3/mathematik
// M1/2 and M3/4: 1.2/1.3 arithmetic/modelling, 2 geometry, 3 quantities,
// 4.1/4.2 data/chance. Single-grade distribution is a product decision.
const fs = require('node:fs'), path = require('node:path'), Module = require('node:module'), ts = require('typescript');
const assert = require('node:assert/strict');
const root = path.resolve(__dirname, '..'), resolve = Module._resolveFilename;
// Exercise runner orchestration without recursively executing this very suite.
// Only process execution/report writes are doubled; discovery reads the real test directory.
function runnerContract(failName) {
  const calls = [], reports = new Map(), fakeProcess = { execPath: process.execPath, env: {} };
  require('node:vm').runInNewContext(fs.readFileSync(path.join(root, 'scripts/check_math.cjs'), 'utf8'), {
    __dirname: path.join(root, 'scripts'), process: fakeProcess, console: { log() {} },
    require(name) {
      if (name === 'node:fs') return { ...fs, mkdirSync() {}, writeFileSync(file, text) { reports.set(path.basename(file), text); } };
      if (name === 'node:child_process') return { spawnSync(executable, args) {
        calls.push(path.basename(args[0]));
        return { status: path.basename(args[0]) === failName ? 1 : 0, stdout: '', stderr: '' };
      } };
      return require(name);
    },
  });
  return { calls, report: JSON.parse(reports.get('checks.json')), exitCode: fakeProcess.exitCode };
}
const runner = runnerContract();
assert(runner.calls.includes('task_type_selection.test.cjs'), 'qa:math must execute the math label-selection suite');
assert.equal(new Set(runner.calls).size, runner.calls.length, 'No duplicate suite execution');
assert.deepEqual(runner.report.includedTests, runner.calls.filter(name => name !== 'tsc'));
assert(!runner.report.excludedTests.includes('task_type_selection.test.cjs'));
const failedRunner = runnerContract('math_applied_correctness.test.cjs');
assert.equal(failedRunner.exitCode, 1, 'A failed suite must fail overall QA');
assert.equal(failedRunner.report.status, 'failed');
assert.equal(failedRunner.calls.length, runner.calls.length, 'Continue collecting findings after a failure');
Module._resolveFilename = function(name, ...args) { return resolve.call(this, name.startsWith('@/') ? path.join(root, name.slice(2)) : name, ...args); };
require.extensions['.ts'] = (m, f) => m._compile(ts.transpileModule(fs.readFileSync(f, 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, esModuleInterop: true, target: ts.ScriptTarget.ES2020 } }).outputText, f);
const k3 = require('../lib/generators/mathe/klasse3Generator.ts');
const { generateZeitspannenGrade2Task } = require('../lib/generators/mathe/klasse2Generator.ts');
const { generateSachaufgabenK4Task } = require('../lib/generators/mathe/grade34Generator.ts');
const { generateUniversalMathArbeitsblatt: generate } = require('../lib/generators/mathe/universalMathGenerator.ts');
let seed = 241026, checked = 0;
const random = Math.random;
Math.random = () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296);
const num = s => Number(s.replace(/\./g, '').replace(',', '.'));
const factors = { mm: 1, cm: 10, m: 1000, km: 1000000, g: 1, kg: 1000, t: 1000000, s: 1, min: 60, h: 3600, Tage: 86400 };
function quantity(expression) {
  const terms = expression.trim().split(/\s+([+−-])\s+/);
  let total = 0, sign = 1;
  for (const term of terms) {
    if (['+', '−', '-'].includes(term)) { sign = term === '+' ? 1 : -1; continue; }
    const matches = [...term.matchAll(/(\d[\d.,]*(?:\/\d+)?)\s*(mm|cm|km|kg|min|Tage|m|g|t|s|h)\b/g)];
    assert(matches.length && term.replace(/(\d[\d.,]*(?:\/\d+)?)\s*(mm|cm|km|kg|min|Tage|m|g|t|s|h)\b/g, '').trim() === '', `Unparsed quantity: ${term}`);
    total += sign * matches.reduce((sum, m) => {
      const parts = m[1].split('/');
      return sum + num(parts[0]) / (parts[1] ? num(parts[1]) : 1) * factors[m[2]];
    }, 0);
  }
  return total;
}
function close(a, b, label) { checked++; assert(Math.abs(a - b) < 0.000001, `${label}: ${a} != ${b}`); }
function clock(text) { const m = text.match(/^(\d{2}):(\d{2}) Uhr$/); assert(m, text); assert(+m[1] < 24 && +m[2] < 60, text); return +m[1] * 60 + +m[2]; }
const coverage = { truck: 0, ribbon: 0, bakery: 0, walk: 0, ribbonShort: 0, ribbonSurplus: 0, hourCrossing: 0 };
// Stronger than finding expected pairs somewhere in a solution: reject omissions,
// extra rows and duplicates, while accepting other complete search orders.
function sameSet(actual, expected, label) {
  assert.equal(new Set(actual).size, actual.length, `${label}: duplicate`);
  assert.deepEqual([...actual].sort(), [...expected].sort(), label);
}
function verifyData4(item) {
  const d = item.data;
  const answers = item.lines.flat().filter(x => typeof x !== 'string').map(x => x.answer);
  const fields = expected => assert.deepEqual(answers, expected.map(String), 'Data4 answer fields');
  if (item.variant === 'mean' || item.variant === 'meanZeroError') {
    assert(d.values.every(Number.isSafeInteger));
    const sum = d.values.reduce((a, b) => a + b, 0), average = sum / d.values.length;
    assert.equal(d.mean, average, 'Data4 mean');
    fields(item.variant === 'mean' ? [sum, average] : [average]);
    assert(item.solution.includes(`${sum} : ${d.values.length} = ${average}`), 'Data4 written mean');
    if (item.variant === 'meanZeroError') {
      assert(d.values.includes(0));
      assert(item.solution.includes('Tag darf nicht verschwinden'), 'Data4 zero-day criterion');
    }
  } else if (item.variant === 'circleRead' || item.variant === 'chanceError') {
    const counts = ['A', 'B', 'C'].map(letter => d.sectors.filter(x => x === letter).length);
    assert.deepEqual(counts, [2, 1, 1]);
    if (item.variant === 'circleRead') {
      const expected = counts.map(n => d.total * n / d.sectors.length);
      fields(expected);
      const written = item.solution.match(/also (\d+) Kinder.*also je (\d+) Kinder/);
      assert(written, 'Data4 written sector counts');
      assert.deepEqual(written.slice(1).map(Number), expected.slice(0, 2), 'Data4 written sector counts');
      assert(item.prompt.includes(`${d.total} Kindern`));
    } else {
      fields([]);
      assert(item.solution.includes('2/4 = 1/2') && item.solution.includes('jeweils 1/4'), 'Data4 written chances');
      assert(item.solution.includes('kein exaktes Ergebnis garantiert'), 'Data4 uncertainty criterion');
    }
  } else if (item.variant === 'scaleCompare') {
    const values = d.heights.map((height, i) => height * d.steps[i]);
    const difference = Math.abs(values[0] - values[1]);
    fields([...values, difference]);
    const written = [...item.solution.matchAll(/= (\d+) Bücher/g)].map(m => Number(m[1]));
    assert.deepEqual(written, values, 'Data4 written scales');
    assert(item.solution.includes(`Unterschied: ${difference} Bücher`), 'Data4 written difference');
  } else if (item.variant === 'allMissingData') {
    fields([]);
    const expected = [];
    for (let a = 0; a <= 3 * d.mean; a++) for (let b = 0; b <= 3 * d.mean; b++) {
      if (d.values[0] + a + b === 3 * d.mean) expected.push(`${a};${b}`);
    }
    sameSet(d.pairs.map(pair => pair.join(';')), expected, 'Data4 pair metadata');
    sameSet([...item.solution.matchAll(/\((\d+); (\d+)\)/g)].map(m => `${m[1]};${m[2]}`), expected, 'Data4 written pairs');
    assert(item.solution.includes(`Insgesamt ${expected.length} Paare`), 'Data4 written pair count');
    assert(item.solution.includes('außerhalb sind keine nichtnegativen Paare möglich'), 'Data4 completeness criterion');
    assert(item.solution.includes('Andere vollständige Suchordnungen'), 'Data4 alternative search orders');
  } else {
    assert.equal(item.variant, 'allWheels', 'Unknown Data4 variant must not pass silently');
    fields([]);
    const expected = [];
    for (const a of ['A', 'B']) for (const b of ['A', 'B']) for (const c of ['A', 'B']) for (const e of ['A', 'B']) {
      const pattern = [a, b, c, e];
      if (pattern.filter(x => x === 'A').length === d.countA) expected.push(pattern.join('–'));
    }
    sameSet(d.patterns.map(pattern => pattern.join('–')), expected, 'Data4 wheel metadata');
    sameSet(item.solution.match(/[AB](?:–[AB]){3}/g) || [], expected, 'Data4 written wheels');
    assert(item.solution.includes(`Insgesamt ${expected.length} Beschriftungen`), 'Data4 written wheel count');
    assert(item.solution.includes(`A hat Chance ${d.countA}/4, B hat Chance ${4 - d.countA}/4`), 'Data4 written wheel chances');
    assert(item.prompt.includes('Drehungen zählen getrennt'), 'Data4 distinct-position criterion');
    assert(item.solution.includes('jede genau einmal') && item.solution.includes('Andere vollständige Suchordnungen'), 'Data4 completeness criterion');
  }
}
let dataItems = 0, mutations = 0;
const dataSamples = new Map(), observed = { means: new Set(), wheelCounts: new Set(), scales: new Set(), zero: false };
try {
  for (let run = 0; run < 100; run++) {
    for (const generate of [k3.generateLaengenUmrechnenK3Task, k3.generateLaengenKommaK3Task, k3.generateRechnenLaengenK3Task, k3.generateGewichteUmrechnenK3Task, k3.generateZeiteinheitenK3Task]) {
      const task = generate(24);
      assert.equal(task.items.length, 24);
      assert.equal(task.solutionItems.length, task.items.length, 'Every conversion needs a solution');
      task.solutionItems.forEach((solution, i) => {
        const sides = solution.replace(/^[a-z]\)\s*/, '').split('=');
        assert(sides.length >= 2);
        for (const side of sides.slice(1)) close(quantity(side), quantity(sides[0]), solution);
        // Fill the displayed blanks from the solution; every given operand must agree.
        const pattern = task.items[i].split(/\[?___\]?/).map(s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('[\\d.,/]+');
        assert(new RegExp(`^${pattern}$`).test(solution), `Question/answer mismatch: ${task.items[i]} -> ${solution}`);
      });
    }
    const duration = generateZeitspannenGrade2Task(24);
    assert.equal(duration.solutionItems.length, duration.items.length);
    duration.items.forEach((item, i) => {
      close(clock(item.endTime) - clock(item.startTime), item.durationMinutes, 'K2 elapsed minutes');
      assert(duration.solutionItems[i].includes(`${item.durationMinutes} Minuten`));
      if (item.startTime.slice(0, 2) !== item.endTime.slice(0, 2)) coverage.hourCrossing++;
    });
    const journeys = k3.generateZeitpunktZeitdauerTask(24);
    assert.equal(journeys.solutionItems.length, journeys.items.length);
    journeys.items.forEach((item, i) => {
      close((clock(item.ankunft) - clock(item.abfahrt) + 1440) % 1440, item.dauerMin, 'K3 arrival');
      assert(journeys.solutionItems[i].endsWith(`Ankunft: ${item.ankunft}`));
    });
    for (const item of generateSachaufgabenK4Task(24).items) {
      const text = item.storyText;
      const answer = item.answerText.match(/([\d.]+) (kg|m)/);
      assert(answer, item.answerText);
      let expected;
      if (text.startsWith('Ein Lastwagen')) {
        const m = text.match(/höchstens (\d+) t.*bereits (\d+) t (\d+) kg/); assert(m, text);
        expected = +m[1] * 1000 - +m[2] * 1000 - +m[3]; coverage.truck++;
      } else if (text.startsWith('Für das Schulsportfest')) {
        const m = text.match(/(\d+) Rollen.*je (\d+) m.*Reichen ([\d,]+) km/); assert(m, text);
        const difference = +m[1] * +m[2] - num(m[3]) * 1000;
        expected = Math.abs(difference); coverage.ribbon++;
        if (difference > 0) { assert(item.answerText.includes('reicht nicht aus') && item.answerText.includes('fehlen')); coverage.ribbonShort++; }
        else { assert(item.answerText.includes('reicht aus') && item.answerText.includes('übrig')); coverage.ribbonSurplus++; }
      } else if (text.startsWith('In einer Bäckerei')) {
        const m = text.match(/(\d+) Sack Mehl zu je (\d+) kg und (\d+) Packungen Zucker zu je ([\d,]+) kg/); assert(m, text);
        expected = +m[1] * +m[2] + +m[3] * num(m[4]); coverage.bakery++;
      } else {
        const m = text.match(/^Auf einer ([\d,]+) km langen Wanderstrecke/); assert(m, text);
        expected = num(m[1]) * 1000 / 2; coverage.walk++;
      }
      close(num(answer[1]), expected, `${text} -> ${item.answerText}`);
    }
  }
  for (const [name, count] of Object.entries(coverage)) assert(count > 0, `Missing branch: ${name}`);
  // Real public generator entry, including explicit chip, quantities, all four modes
  // and forced endpoint draws. These are extra checks, not a replacement for subject suites.
  const draws = [() => 0, () => 1 - Number.EPSILON, Math.random];
  for (const draw of draws) {
    Math.random = draw;
    for (const mode of ['AB_I', 'AB_II', 'AB_III', 'mixed']) {
      const task = generate({ grade: 4, thema: 'k4_daten_tabellen', selectedTaskTypes: ['daten_entdecken_k4'], tasksPerLevel: 24, demandMode: mode }).tasks[0];
      assert.equal(task.items.length, 24);
      assert.equal(task.solutionItems.length, task.items.length);
      task.items.forEach((item, i) => {
        verifyData4(item); dataItems++;
        assert.equal(task.solutionItems[i], item.solution);
        dataSamples.set(item.variant, item);
        if (item.variant === 'mean') { observed.means.add(item.data.mean); observed.zero ||= item.data.values.includes(0); }
        if (item.variant === 'allWheels') observed.wheelCounts.add(item.data.countA);
        if (item.variant === 'scaleCompare') observed.scales.add(item.data.heights[0]);
      });
    }
  }
  assert.equal(dataSamples.size, 7);
  assert(observed.means.has(2) && observed.means.has(8) && observed.zero);
  assert(observed.wheelCounts.has(1) && observed.wheelCounts.has(3));
  assert(observed.scales.has(2) && observed.scales.has(5));
  // Same positive oracle rejects real damaged solution keys. Counts exclude mutations.
  for (const [variant, originalItem] of dataSamples) {
    const damaged = structuredClone(originalItem);
    let reason;
    if (variant === 'allMissingData') { damaged.solution += ' (99; 99)'; reason = /Data4 written pairs/; }
    else if (variant === 'allWheels') { damaged.solution += `; ${damaged.data.patterns[0].join('–')}`; reason = /Data4 written wheels: duplicate/; }
    else if (variant === 'chanceError') { damaged.solution = damaged.solution.replace('kein exaktes Ergebnis garantiert', 'ein exaktes Ergebnis garantiert'); reason = /Data4 uncertainty criterion/; }
    else { const field = damaged.lines.flat().find(x => typeof x !== 'string'); field.answer = String(Number(field.answer) + 1); reason = /Data4 answer fields/; }
    assert.throws(() => verifyData4(damaged), reason); mutations++;
  }
  for (const [variant, originalItem] of dataSamples) {
    const damaged = structuredClone(originalItem);
    let reason;
    if (variant === 'mean' || variant === 'meanZeroError') {
      damaged.solution = damaged.solution.replace(/: 4 = \d+/, ': 4 = 999'); reason = /Data4 written mean/;
    } else if (variant === 'circleRead') {
      damaged.solution = damaged.solution.replace(/also \d+ Kinder/, 'also 999 Kinder'); reason = /Data4 written sector counts/;
    } else if (variant === 'scaleCompare') {
      damaged.solution = damaged.solution.replace(/Unterschied: \d+ Bücher/, 'Unterschied: 999 Bücher'); reason = /Data4 written difference/;
    } else if (variant === 'chanceError') {
      damaged.solution = damaged.solution.replace('2/4 = 1/2', '2/4 = 1/3'); reason = /Data4 written chances/;
    } else if (variant === 'allMissingData') {
      damaged.solution = damaged.solution.replace(/\(\d+; \d+\), /, ''); reason = /Data4 written pairs/;
    } else {
      damaged.solution = damaged.solution.replace(/[AB](?:–[AB]){3}; /, ''); reason = /Data4 written wheels/;
    }
    assert.notEqual(damaged.solution, originalItem.solution, 'Mutation must actually change the solution');
    assert.throws(() => verifyData4(damaged), reason); mutations++;
  }
  for (const variant of ['allMissingData', 'allWheels']) {
    const item = structuredClone(dataSamples.get(variant));
    if (variant === 'allMissingData') {
      item.data.pairs.reverse();
      const rows = item.solution.match(/\(\d+; \d+\)/g);
      item.solution = item.solution.replace(rows.join(', '), [...rows].reverse().join(', '));
    } else {
      item.data.patterns.reverse();
      const rows = item.solution.match(/[AB](?:–[AB]){3}/g);
      item.solution = item.solution.replace(rows.join('; '), [...rows].reverse().join('; '));
    }
    verifyData4(item); // valid alternative enumeration is not a new generated item
  }
} finally { Math.random = random; }
console.log(`PASS: ${checked} independent applied-math equalities; 100 seeded batches of 24, coverage ${JSON.stringify(coverage)}`);
console.log(`PASS: runner discovery/failure contract; ${dataItems} real Data4 items, 7 variants, ${mutations} rejected mutations and valid alternative orders`);
