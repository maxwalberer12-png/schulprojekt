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
const task={id:1,type:'runden_k3',title:'Runden auf Zehner und Hunderter',instruction:'Runde auf Nachbarzehner und Nachbarhunderter.',items:['a) 439 ≈ [___] (auf Zehner) | 439 ≈ [___] (auf Hunderter)','b) 809 ≈ [___] (auf Zehner) | 809 ≈ [___] (auf Hunderter)'],solutionItems:['a) 439 ≈ 440 (auf Zehner) | 439 ≈ 400 (auf Hunderter)','b) 809 ≈ 810 (auf Zehner) | 809 ≈ 800 (auf Hunderter)']};
const original=React.useState;
try {
for(const role of ['student','solution']) {
 React.useState=initial=>original(initial==='student'?role:initial);
 const html=renderToStaticMarkup(React.createElement(Preview,{rawContent:JSON.stringify({title:'Runden',tasks:[task]}),formValues:{fach:'Mathematik',klassenstufe:'3'}}));
 const text=html.replace(/<[^>]*>/g,' ').replace(/\s+/g,' ');
 assert.equal((text.match(/Runde auf Zehner/g)||[]).length,2);
 assert.equal((text.match(/Runde auf Hunderter/g)||[]).length,2);
 if(role==='student') {
   const boxes=[...html.matchAll(/<div class="([^"]*border-dashed[^"]*)"[^>]*>(.*?)<\/div>/g)];
   assert.equal(boxes.length,4);
   assert(boxes.every(box=>box[2]===''),'Student rounding fields must be empty');
   assert(!html.includes('aufrunden') && !html.includes('abrunden'));
 } else {
   for(const n of [440,400,810,800]) assert(html.includes(String(n)));
 }
}
}finally{React.useState=original;}
console.log('PASS: grade-3 rounding renders separate labelled targets and correct solutions');
