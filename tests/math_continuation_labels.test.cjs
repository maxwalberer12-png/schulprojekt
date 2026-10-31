const fs = require('node:fs'), path = require('node:path'), Module = require('node:module');
const assert = require('node:assert/strict'), ts = require('typescript');
const root = path.resolve(__dirname, '..'), resolve = Module._resolveFilename;
Module._resolveFilename = function (name, ...args) {
  return resolve.call(this, name.startsWith('@/') ? path.join(root, name.slice(2)) : name, ...args);
};
for (const ext of ['.ts', '.tsx']) require.extensions[ext] = (mod, file) => mod._compile(
  ts.transpileModule(fs.readFileSync(file, 'utf8'), { compilerOptions: {
    module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX,
    esModuleInterop: true, target: ts.ScriptTarget.ES2020,
  } }).outputText, file,
);
const React = require('react'), { renderToStaticMarkup: render } = require('react-dom/server');
const { generateUniversalMathArbeitsblatt: generate } = require('../lib/generators/mathe/universalMathGenerator.ts');
const { paginateMathTasks, verifyMathPaginationIntegrity } = require('../lib/mathWorksheetPagination.ts');
const { DecompositionInvestigationBlock } = require('../components/mathe/DecompositionInvestigation.tsx');
const { PlusMinusInvestigationBlock } = require('../components/mathe/PlusMinusInvestigation.tsx');
const { OrientationInvestigationBlock, NumberLine20Block } = require('../components/mathe/OrientationInvestigation.tsx');
for (const [topic, type, Component] of [
  ['k1_zr10_zerlegung', 'zerlegung_entdecken', DecompositionInvestigationBlock],
  ['k1_zr10_plusminus', 'plusminus_entdecken', PlusMinusInvestigationBlock],
  ['k1_zr20_orientierung', 'orientierung_entdecken', OrientationInvestigationBlock],
  ['k1_zr20_orientierung', 'zahlenstrahl_20', NumberLine20Block],
]) {
  const task = generate({ grade: 1, thema: topic, selectedTaskTypes: [type], tasksPerLevel: 24 }).tasks[0];
  const pages = paginateMathTasks([task], { isTwoPageMode: true });
  assert(pages.length > 1, type + ': exercise must actually continue');
  assert(verifyMathPaginationIntegrity([task], pages).valid, type + ': retain question/answer pairs');
  let offset = 0;
  for (const chunk of pages.flat()) {
    for (const isSolution of [false, true]) {
      const html = render(React.createElement(Component, { task: chunk, isSolution }));
      const letters = [...html.matchAll(/(?:>|^)([a-z])\) /g)].map(match => match[1]);
      assert.deepEqual(letters, chunk.items.map((_, index) => String.fromCharCode(97 + offset + index)),
        `${type}: stable exercise letters, solution=${isSolution}, offset=${offset}`);
    }
    offset += chunk.items.length;
  }
}
console.log('PASS: continuous exercise letters across pages in four K1 formats and both views');
