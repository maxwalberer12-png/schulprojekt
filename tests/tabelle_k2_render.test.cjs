const fs = require('node:fs');
const path = require('node:path');
const Module = require('node:module');
const assert = require('node:assert/strict');
const ts = require('typescript');
const root = path.resolve(__dirname, '..');
const resolve = Module._resolveFilename;
Module._resolveFilename = function (name, ...args) {
  return resolve.call(this, name.startsWith('@/') ? path.join(root, name.slice(2)) : name, ...args);
};
for (const ext of ['.ts', '.tsx']) {
  require.extensions[ext] = (module, filename) => module._compile(ts.transpileModule(fs.readFileSync(filename, 'utf8'), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX, esModuleInterop: true, target: ts.ScriptTarget.ES2020 },
  }).outputText, filename);
}
const React = require('react');
const { renderToStaticMarkup } = require('react-dom/server');
const Preview = require('../components/ArbeitsblattPreview.tsx').default;
const { generateTabelleKlasse2Task, generateKombinatorikKlasse2Task } = require('../lib/generators/mathe/klasse2Generator.ts');

// 1. Test TabelleKlasse2
const tabelleTask = generateTabelleKlasse2Task();
tabelleTask.items = tabelleTask.items.slice(0, 3);
tabelleTask.solutionItems = tabelleTask.solutionItems.slice(0, 3);
tabelleTask.items.forEach((item, i) => { item.count = [13, 18, 16][i]; });

// 2. Test KombinatorikKlasse2
const kombiTask = generateKombinatorikKlasse2Task();

const originalUseState = React.useState;
try {
  for (const role of ['student', 'solution']) {
    React.useState = initial => originalUseState(initial === 'student' ? role : initial);
    const html = renderToStaticMarkup(React.createElement(Preview, {
      rawContent: JSON.stringify({ title: 'Daten und Kombinatorik', tasks: [tabelleTask, kombiTask] }),
      formValues: { fach: 'Mathematik', klassenstufe: '2' },
    }));

    // Tabelle Tests
    assert.equal((html.match(/<table/g) || []).length, 1, `${role}: one source table`);
    const table = html.match(/<table[\s\S]*?<\/table>/)[0];
    for (const item of tabelleTask.items) {
      assert(table.includes(item.fruit));
      assert(table.includes(`>${item.count}</td>`));
    }
    assert(!table.includes('Erdbeeren'), 'Only displayed task items belong in source table');

    // Antwortfelder Tabelle: min-w-[60px] und Stück außerhalb
    assert(html.includes('min-w-[60px]'), 'Tabelle answer box must have min-w-[60px]');
    assert(html.includes('>Stück</span>'), 'Unit Stück must be rendered outside box in both roles');

    if (role === 'student') {
      assert(html.includes('border-dashed'));
      assert(!html.includes('>13</div>'), 'Student answer 13 must remain blank');
      assert(!html.includes('>18</div>'), 'Student answer 18 must remain blank');
      assert(!html.includes('>16</div>'), 'Student answer 16 must remain blank');
    } else {
      for (const n of [13, 18, 16]) {
        assert(html.includes(`>${n}</div>`), `Solution must show count ${n} in box`);
      }
    }

    // Kombinatorik Tests
    assert(html.includes('min-h-[168px]'), 'Kombinatorik area must have min-h-[168px] for 6 lines of 28px');
    assert(html.includes('min-w-[150px]'), 'Kombinatorik calculation box must have min-w-[150px]');
    assert(html.includes('>Möglichkeiten</span>'), 'Unit Möglichkeiten must be rendered outside box in both roles');

    if (role === 'student') {
      // 6 writing lines with 1. to 6.
      for (let i = 1; i <= 6; i++) {
        assert(html.includes(`>${i}.</span>`), `Student sheet must contain line ${i}.`);
      }
      assert(!html.includes('· 3 = 6'), 'Student calculation box must be blank');
    } else {
      assert(html.includes('· 3 = 6') || html.includes('2 · 3 = 6'), 'Solution must show formula in box');
    }
  }
} finally {
  React.useState = originalUseState;
}
console.log('PASS: TabelleKlasse2 and KombinatorikKlasse2 render correctly in both roles');
