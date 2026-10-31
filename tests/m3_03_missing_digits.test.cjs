const fs = require('node:fs');
const path = require('node:path');
const Module = require('node:module');
const assert = require('node:assert/strict');
const ts = require('typescript');
const root = path.resolve(__dirname, '..');
const resolve = Module._resolveFilename;
Module._resolveFilename = function(name, ...args) { return resolve.call(this, name.startsWith('@/') ? path.join(root, name.slice(2)) : name, ...args); };
for (const ext of ['.ts', '.tsx']) require.extensions[ext] = (mod, filename) => mod._compile(ts.transpileModule(fs.readFileSync(filename, 'utf8'), {compilerOptions:{module:ts.ModuleKind.CommonJS,jsx:ts.JsxEmit.ReactJSX,esModuleInterop:true,target:ts.ScriptTarget.ES2020}}).outputText, filename);
const React = require('react');
const {renderToStaticMarkup} = require('react-dom/server');
const {WrittenCalcGridSVG} = require('../components/ArbeitsblattPreview.tsx');
const {generateSchriftlichFehlendeZiffernTask} = require('../lib/generators/mathe/klasse3Generator.ts');
function candidates(str, hidden) {
 const chars = str.padStart(3, ' ').split('');
 const idx = hidden[0];
 return Array.from({length:10}, (_,digit) => { const copy=[...chars]; copy[idx]=String(digit); return Number(copy.join('')); });
}
function resultRowTexts(html) {
 const rows=[...html.matchAll(/<g[^>]*>(.*?)<\/g>/g)].map(m=>m[1]);
 const lastY=Math.max(...rows.map(row=>Number(row.match(/<rect[^>]*y="([\d.]+)"/)?.[1] ?? -1)));
 return rows.filter(row=>Number(row.match(/<rect[^>]*y="([\d.]+)"/)?.[1] ?? -1)===lastY)
  .flatMap(row=>[...row.matchAll(/<text[^>]*>([^<]*)<\/text>/g)].map(m=>m[1]));
}
for (let run=0;run<50;run++) for(const item of generateSchriftlichFehlendeZiffernTask(2).items) {
 const m=item.missingMask;
 assert.equal(new Set([...m.num1Hidden,...m.num2Hidden,...m.resultHidden]).size,3);
 let solutions=0;
 for(const a of candidates(item.num1Str,m.num1Hidden)) for(const b of candidates(item.num2Str,m.num2Hidden)) for(const c of candidates(item.resultStr,m.resultHidden)) if ((item.operation==='+'?a+b:a-b)===c) solutions++;
 assert.equal(solutions,1,JSON.stringify(item));
 for(const colorMode of ['color','bw']) {
  const html=renderToStaticMarkup(React.createElement(WrittenCalcGridSVG,{data:item,colorMode}));
  const texts=[...html.matchAll(/<text[^>]*>([^<]*)<\/text>/g)].map(x=>x[1]);
  assert.equal(texts.filter(x=>x==='?').length,3);
  // Four header text nodes, nine digit cells, and the operator.
  assert.equal(texts.length,14);
  const resultTexts=resultRowTexts(html);
  assert.equal(resultTexts.length,3);
  const solution=renderToStaticMarkup(React.createElement(WrittenCalcGridSVG,{data:item,isSolution:true,colorMode}));
  assert(!solution.includes('>?</text>'));
 }
 const plain={...item,missingMask:undefined};
 const html=renderToStaticMarkup(React.createElement(WrittenCalcGridSVG,{data:plain}));
 assert.equal(resultRowTexts(html).length,0,'ordinary results must stay blank');
}
console.log('PASS: 100 generated puzzles uniquely solvable; givens visible in both color modes; ordinary results hidden.');

