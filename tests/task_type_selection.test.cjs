const fs=require('node:fs'),ts=require('typescript'),assert=require('node:assert/strict');
require.extensions['.ts']=(m,f)=>m._compile(ts.transpileModule(fs.readFileSync(f,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2020}}).outputText,f);
const {parseTaskTypeSelection}=require('../lib/taskTypeSelection.ts');
const {MATHE_KEY_TO_LABEL}=require('../lib/curriculum/mathe/mathTaskLabels.ts');
const labels=Object.values(MATHE_KEY_TO_LABEL);
for(const label of labels)assert.deepEqual(parseTaskTypeSelection(label,labels),[label],label);
for(let i=0;i<labels.length;i++){
 const selection=[...new Set([labels[i],labels[(i+1)%labels.length],labels[(i+7)%labels.length]])];
 assert.deepEqual(parseTaskTypeSelection(selection.join(', '),labels),selection);
}
assert.deepEqual(parseTaskTypeSelection('Unbekannt, Messbecher (ml, l), A, A',['A','Messbecher (ml, l)']),['Messbecher (ml, l)','A']);
assert.deepEqual(parseTaskTypeSelection('A, B, C',['A','A, B','C']),['A, B','C']);
assert.deepEqual(parseTaskTypeSelection('',labels),[]);
console.log(`PASS: all ${labels.length} math labels individually and in mixed selections, embedded commas, unknown labels, duplicates and longest matches`);
