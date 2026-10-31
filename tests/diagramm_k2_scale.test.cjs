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
const { BarChartKlasse2Card } = require('../components/ArbeitsblattPreview.tsx');
for (const values of [[12,11,9,7], [9,8,6,5], [0,0,0,0], [18,16,14,12]]) {
  for (const isSolution of [false,true]) for (const colorMode of ['color','bw']) {
    const data = {title:'Test', categories:values.map((count,i)=>({label:`Tier ${i}`,count,color:'#000000'})),questions:[]};
    const html=renderToStaticMarkup(React.createElement(BarChartKlasse2Card,{data,isSolution,colorMode}));
    const max=Math.max(10,Math.ceil(Math.max(...values)/2)*2);
    assert(html.includes(`>${max}</text>`), 'Top of scale must be labelled');
    const rects=[...html.matchAll(/<rect[^>]* y="([^"]+)"[^>]* height="([^"]+)"/g)];
    assert.equal(rects.length,4);
    rects.forEach((m,i)=>{
      const y=Number(m[1]),h=Number(m[2]);
      assert(y>=10 && y<=120,'Bar must fit scale');
      assert(Math.abs(y+h-120)<1e-8,'Common baseline');
      assert(Math.abs(h-values[i]/max*110)<1e-8,'Height must match data');
    });
  }
}
console.log('PASS: dynamic chart scale, bar geometry, both roles and color modes');
