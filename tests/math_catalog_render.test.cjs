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
  require.extensions[ext] = (mod, filename) => mod._compile(ts.transpileModule(
    fs.readFileSync(filename, 'utf8'), {
      compilerOptions: {
        module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX,
        esModuleInterop: true, target: ts.ScriptTarget.ES2020,
      },
    },
  ).outputText, filename);
}
const React = require('react');
const { renderToStaticMarkup } = require('react-dom/server');
const Preview = require('../components/ArbeitsblattPreview.tsx').default;
const { MATH_UI_TOPICS } = require('../lib/curriculum/mathe/mathUiTopics.ts');
const { generateUniversalMathArbeitsblatt } = require('../lib/generators/mathe/universalMathGenerator.ts');
const { getMathTaskMaxCount } = require('../lib/mathTaskCountPolicy.ts');
const originalRandom = Math.random;
const originalState = React.useState;
let seed = 261026;
let generated = 0;
let rendered = 0;
let pairs = 0;
const grades = new Set();
Math.random = () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296);
try {
  for (const topic of MATH_UI_TOPICS) {
    grades.add(topic.klasse);
    for (const type of topic.erlaubteAufgabentypen) {
      pairs++;
      const max = getMathTaskMaxCount(topic.klasse, type, 'ui', topic.id);
      for (const count of new Set([1, max])) {
        const label = `${topic.id}/${type}/n${count}`;
        const data = generateUniversalMathArbeitsblatt({basicTables:{rows:[1,2,3,4,5,6,7,8,9,10],factorMax:10},
          grade: topic.klasse, thema: topic.id, selectedTaskTypes: [type],
          taskCounts: { [type]: count },
        });
        assert.equal(data.tasks.length, 1, label + ': exactly the selected section');
        assert(data.tasks[0].items.length > 0, label + ': nonempty task');
        generated++;
        for (const view of ['student', 'solution']) for (const color of ['color', 'bw']) {
          React.useState = initial => originalState(
            initial === 'student' ? view : initial === 'color' ? color : initial,
          );
          const html = renderToStaticMarkup(React.createElement(Preview, {
            rawContent: JSON.stringify(data), formValues: {
              fach: 'Mathematik', klasse: String(topic.klasse), seitenumfang: '2 Seiten (Ausführlich)',
            },
          }));
          const context = `${label}/${view}/${color}`;
          assert(!/\[object Object\]|\bundefined\b|\bNaN\b|\bInfinity\b/.test(html), context + ': valid text and SVG numbers');
          assert(html.includes(`data-math-view="${view}"`), context + ': expected view');
          const actualItems = [...html.matchAll(/data-task-item-count="(\d+)"/g)]
            .reduce((total, match) => total + Number(match[1]), 0);
          assert.equal(actualItems, data.tasks[0].items.length, context + ': all items survive rendering and splitting');
          rendered++;
        }
      }
    }
  }
  assert.deepEqual([...grades].sort(), [1, 2, 3, 4]);
} finally {
  Math.random = originalRandom;
  React.useState = originalState;
}
console.log('PASS complete UI catalog:', JSON.stringify({
  topics: MATH_UI_TOPICS.length, topicTypePairs: pairs, generated, rendered,
  counts: '1 and supported maximum', views: ['student', 'solution'], colors: ['color', 'bw'],
  limitation: 'Server rendering; physical print geometry is checked separately in the browser.',
}));
