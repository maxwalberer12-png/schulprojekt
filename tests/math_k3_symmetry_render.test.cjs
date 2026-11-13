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
const fixture={prefix:'a)',cols:8,rows:8,axisDirection:'horizontal',axisRow:4,axisCol:4,points:[{x:1,y:1},{x:3,y:1},{x:3,y:3},{x:1,y:3}],closed:true,figureName:'Quadrat',shapeKey:'quadrat'};
const parsed=parseAchsensymmetrieItemData(fixture);
assert.deepEqual(parsed.reflectedPoints,[{x:1,y:7},{x:3,y:7},{x:3,y:5},{x:1,y:5}],'Parser must reflect about a horizontal axis when solution points are absent');
for(const item of generateAchsensymmetrieK3Task(24).items){
 const data=parseAchsensymmetrieItemData(item);assert.equal(data.axisDirection,item.axisDirection);assert.equal(data.closed,item.closed);assert.equal(data.figureName,item.figureName);assert.deepEqual(data.reflectedPoints,item.reflectedPoints);
 for(const colorMode of ['color','bw'])for(const isSolution of [false,true]){
 const html=renderToStaticMarkup(React.createElement(AchsensymmetrieCard,{data,colorMode,isSolution}));
 assert(html.includes(`data-symmetry-shape="${item.shapeKey}"`));assert(html.includes(`data-symmetry-direction="${item.axisDirection}"`));
 const paths=[...html.matchAll(/<path[^>]*d="([^"]*)"/g)].map(m=>m[1]);assert.equal(paths.length,isSolution?2:1);assert(paths.every(p=>p.endsWith(' Z')===item.closed),'Actual closed SVG paths, not just metadata');
 assert.equal((html.match(/data-symmetry-reflection="true"/g)||[]).length,isSolution?1:0,'No solution paths on pupil sheets');
 const axis=html.match(/<line[^>]*data-symmetry-axis="true"[^>]*>/)?.[0];assert(axis,'Inspectable actual axis line');
 const coordinate=key=>Number(axis.match(new RegExp(key+'="([^"]+)"'))[1]);
 if(item.axisDirection==='horizontal'){assert.equal(coordinate('y1'),72);assert.equal(coordinate('y2'),72);assert.notEqual(coordinate('x1'),coordinate('x2'))}else{assert.equal(coordinate('x1'),72);assert.equal(coordinate('x2'),72);assert.notEqual(coordinate('y1'),coordinate('y2'))}
 assert(!/NaN|undefined/.test(html));if(colorMode==='bw')assert(!html.includes('roten Spiegelachse'));
 }
}
console.log('PASS horizontal fallback parser, closed/open SVG paths, both axis coordinates, shape captions, pupil/solution separation and BW');
