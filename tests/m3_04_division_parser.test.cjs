const fs = require('node:fs');
const path = require('node:path');
const Module = require('node:module');
const assert = require('node:assert/strict');
const ts = require('typescript');
const root = path.resolve(__dirname, '..');
const resolve = Module._resolveFilename;
Module._resolveFilename = function(name, ...args) { return resolve.call(this, name.startsWith('@/') ? path.join(root, name.slice(2)) : name, ...args); };
for (const ext of ['.ts', '.tsx']) require.extensions[ext] = (mod, filename) => mod._compile(ts.transpileModule(fs.readFileSync(filename, 'utf8'), {compilerOptions:{module:ts.ModuleKind.CommonJS,jsx:ts.JsxEmit.ReactJSX,esModuleInterop:true,target:ts.ScriptTarget.ES2020}}).outputText, filename);
const {parseHalbschriftlichDivisionItemData: parse} = require('../components/ArbeitsblattPreview.tsx');
const {generateHalbschriftlichDivisionTask: generate} = require('../lib/generators/mathe/klasse3Generator.ts');
for (const [dividend, divisor, z, e] of [[85,5,50,35],[161,7,140,21]]) {
  const item = `a) ${dividend} : ${divisor} = ___ (Zerlege: ${z} : ${divisor} = ___ und ${e} : ${divisor} = ___)`;
  const solution = `a) ${dividend} : ${divisor} = ${dividend/divisor} (${z} : ${divisor} = ${z/divisor} und ${e} : ${divisor} = ${e/divisor})`;
  for (const args of [[item,solution], [item], [undefined,solution]]) {
    const data = parse(...args);
    assert.equal(data.zPart,z);
    assert.equal(data.ePart,e);
    assert.equal(data.zPart/data.divisor,data.resZ);
    assert.equal(data.ePart/data.divisor,data.resE);
  }
}
for (let run=0;run<100;run++) {
  const task=generate(5);
  task.items.forEach((item,i)=>{
    const data=parse(item,task.solutionItems[i],i);
    if(data.isRest) {
      assert.equal(data.dividend,data.divisor*data.q+data.r);
      assert(data.r>0 && data.r<data.divisor);
    } else {
      assert.equal(data.zPart+data.ePart,data.dividend);
      assert.equal(data.zPart/data.divisor,data.resZ);
      assert.equal(data.ePart/data.divisor,data.resE);
      assert.equal(data.resZ+data.resE,data.res);
    }
  });
}
console.log('PASS: export regressions and 500 generated division tasks have consistent steps.');
