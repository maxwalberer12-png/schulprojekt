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
const { generateAchsensymmetrieK3Task } = require('../lib/generators/mathe/klasse3Generator.ts');
const { parseAchsensymmetrieItemData, AchsensymmetrieCard } = require('../components/ArbeitsblattPreview.tsx');
for (const item of generateAchsensymmetrieK3Task(2).items) {
  const data = parseAchsensymmetrieItemData(item);
  assert.deepEqual(data.leftPoints, item.points);
  assert(data.leftPoints.length >= 3);
  data.reflectedPoints.forEach((p, i) => {
    if (data.axisDirection === 'horizontal') {
      assert.equal(p.x, data.leftPoints[i].x);
      assert.equal(p.y + data.leftPoints[i].y, 2 * data.axisRow);
    } else {
      assert.equal(p.x + data.leftPoints[i].x, 2 * data.axisCol);
      assert.equal(p.y, data.leftPoints[i].y);
    }
    assert(p.x >= 0 && p.x <= data.cols && p.y >= 0 && p.y <= data.rows);
  });
  for (const colorMode of ['color', 'bw']) {
    for (const isSolution of [false, true]) {
      const html = renderToStaticMarkup(React.createElement(AchsensymmetrieCard, { data, colorMode, isSolution }));
      assert.equal((html.match(/<path /g) || []).length, isSolution ? 2 : 1);
      assert(!/NaN|undefined/.test(html));
    }
  }
}
console.log('PASS: K3 source figures and reflections, both roles and color modes');
