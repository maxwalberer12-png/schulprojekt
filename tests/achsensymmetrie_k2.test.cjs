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
const { generateAchsensymmetrieTask } = require('../lib/generators/mathe/klasse2Generator.ts');
const { AchsensymmetrieCard } = require('../components/ArbeitsblattPreview.tsx');
const task = generateAchsensymmetrieTask(4);
assert.equal(task.items.length, 4);
for (const item of task.items) {
  assert.equal(item.reflectedPoints.length, item.leftPoints.length);
  item.leftPoints.forEach((p, i) => {
    const q = item.reflectedPoints[i];
    assert.equal((p.x + q.x) / 2, item.axisCol, 'Axis must bisect each point pair');
    assert.equal(q.y, p.y);
    assert(q.x >= 0 && q.x <= item.cols);
  });
  for (const colorMode of ['color', 'bw']) {
    for (const isSolution of [false, true]) {
      const html = renderToStaticMarkup(React.createElement(AchsensymmetrieCard, {data:item,isSolution,colorMode}));
      const paths = [...html.matchAll(/<path[^>]*d="([^"]*)"/g)].map(m => m[1]);
      assert.equal(paths.length, isSolution ? 2 : 1);
      if (isSolution) {
        const expected = item.reflectedPoints.map((p,i) => `${i === 0 ? 'M' : 'L'} ${p.x*18} ${p.y*18}`).join(' ');
        assert.equal(paths[1], expected);
      }
    }
  }
}
assert.deepEqual(task.items[0].reflectedPoints, [{x:5,y:1},{x:7,y:3},{x:5,y:5}]);
assert.equal(task.items[3].reflectedPoints[1].x, 8, 'Boundary reflection must fit the grid');
console.log('PASS: all four reflection patterns, grid boundary, both roles and color modes');
