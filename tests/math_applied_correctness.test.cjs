// Independent checks of displayed quantities and story answers, not stored results alone.
const fs = require('node:fs'), path = require('node:path'), Module = require('node:module'), ts = require('typescript');
const assert = require('node:assert/strict');
const root = path.resolve(__dirname, '..'), resolve = Module._resolveFilename;
Module._resolveFilename = function(name, ...args) { return resolve.call(this, name.startsWith('@/') ? path.join(root, name.slice(2)) : name, ...args); };
require.extensions['.ts'] = (m, f) => m._compile(ts.transpileModule(fs.readFileSync(f, 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, esModuleInterop: true, target: ts.ScriptTarget.ES2020 } }).outputText, f);
const k3 = require('../lib/generators/mathe/klasse3Generator.ts');
const { generateZeitspannenGrade2Task } = require('../lib/generators/mathe/klasse2Generator.ts');
const { generateSachaufgabenK4Task } = require('../lib/generators/mathe/grade34Generator.ts');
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
try {
  for (let run = 0; run < 100; run++) {
    for (const generate of [k3.generateLaengenUmrechnenK3Task, k3.generateLaengenKommaK3Task, k3.generateRechnenLaengenK3Task, k3.generateGewichteUmrechnenK3Task, k3.generateZeiteinheitenK3Task]) {
      const task = generate(24);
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
    duration.items.forEach((item, i) => {
      close(clock(item.endTime) - clock(item.startTime), item.durationMinutes, 'K2 elapsed minutes');
      assert(duration.solutionItems[i].includes(`${item.durationMinutes} Minuten`));
      if (item.startTime.slice(0, 2) !== item.endTime.slice(0, 2)) coverage.hourCrossing++;
    });
    const journeys = k3.generateZeitpunktZeitdauerTask(24);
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
} finally { Math.random = random; }
console.log(`PASS: ${checked} independent applied-math equalities; 100 seeded batches of 24, coverage ${JSON.stringify(coverage)}`);
