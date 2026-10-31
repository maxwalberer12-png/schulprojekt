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
const { generateVerdoppelnHalbierenTask } = require('../lib/generators/mathe/universalMathGenerator.ts');
const task = generateVerdoppelnHalbierenTask(2);
const props = {
  rawContent: JSON.stringify({ title: 'Verdoppeln und Halbieren bis 20', tasks: [task] }),
  formValues: { fach: 'Mathematik', klassenstufe: '1' },
};
const useState = React.useState;
for (const role of ['student', 'solution']) {
React.useState = (initial) => useState(initial === 'student' ? role : initial);
const html = renderToStaticMarkup(React.createElement(Preview, props));
assert(!html.includes('[object Object]'), 'Structured items must not be coerced to strings');
for (const item of task.items) {
  const sentence = item.mode === 'verdoppeln' ? `Das Doppelte von ${item.n} ist` : `Die Hälfte von ${item.n} ist`;
  assert(html.includes(sentence), `${role} must use the dedicated card`);
}
if (role === 'student') assert(html.includes('border-dashed'), 'Student answer boxes must exist');
}
React.useState = useState;
console.log('PASS: doubling/halving objects render as cards in both worksheet roles');
