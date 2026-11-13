const fs=require('node:fs'),path=require('node:path'),Module=require('node:module'),ts=require('typescript'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..'),resolve=Module._resolveFilename;Module._resolveFilename=function(name,...args){return resolve.call(this,name.startsWith('@/')?path.join(root,name.slice(2)):name,...args)};
for(const ext of ['.ts','.tsx'])require.extensions[ext]=(m,f)=>m._compile(ts.transpileModule(fs.readFileSync(f,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,jsx:ts.JsxEmit.ReactJSX,esModuleInterop:true}}).outputText,f);
const React=require('react'),{renderToStaticMarkup:render}=require('react-dom/server');
const {ZahlenmauerSVG,RechenhausItem}=require('../components/mathe/items/RechenformateItems.tsx');
const wall={rows:3,layers:[[2,3,1],[5,4],[9]],missing:[{row:2,col:0}]};
const house={roof:5,floors:[{left:2,right:3,missing:'right'}]};
const text=h=>[...h.matchAll(/<text\b[^>]*>(.*?)<\/text>/g)].map(m=>m[1]);
for(const [Component,data] of [[ZahlenmauerSVG,wall],[RechenhausItem,house]])for(const isSolution of [false,true])for(const colorMode of ['color','bw']){
 const base=render(React.createElement(Component,{data,isSolution,colorMode}));
 assert.equal(base,render(React.createElement(Component,{data,isSolution,colorMode,graphicStyle:'classic'})),'Classic must remain byte-identical');
 for(const graphicStyle of ['handdrawn','friendly']){
  const h=render(React.createElement(Component,{data,isSolution,colorMode,graphicStyle}));
  assert.notEqual(h,base,'Requested style must change actual vector geometry');
  assert.deepEqual(text(h),text(base),'Numbers and answers must not change');
  assert(!/<image|<filter/.test(h),'No raster replacements or filter tricks');
  assert.equal(h.match(/viewBox="([^"]*)"/)[1],base.match(/viewBox="([^"]*)"/)[1],'Preserve diagram bounds');
 }
}
const {composeWorksheetDocument}=require('../lib/worksheetDocument.ts');
const raw=JSON.stringify({titel:'Test',tasks:[{id:1,type:'zahlenmauern',title:'Mauer',instruction:'',items:[wall,{...wall,prefix:'b)'}]}]});
const composed=JSON.parse(composeWorksheetDocument(['0','1'],{'0':raw,'1':raw},'Test',undefined,true));
assert.equal(new Set(composed.tasks.flatMap(t=>t.graphicStyleKeys||[])).size,4,'Each diagram needs a unique persistent identity, even for identical mathematics on different pages');
const single=JSON.parse(composeWorksheetDocument(['0'],{'0':raw},'Test',undefined,true));
assert.deepEqual(single.tasks[0].graphicStyleKeys,composed.tasks[0].graphicStyleKeys,'Appending a page must not reset overrides on page 1');
const materialized=JSON.parse(composeWorksheetDocument(['7'],{'7':JSON.stringify({titel:'Test',tasks:[{...composed.tasks[0],items:[wall],graphicStyleKeys:composed.tasks[0].graphicStyleKeys.slice(1)}]})},'Test',undefined,true));
assert.equal(materialized.tasks[0].graphicStyleKeys[0],composed.tasks[0].graphicStyleKeys[1],'Materialized continuation keeps original identity');
const {updateWorksheet}=require('../lib/worksheetUpdate.ts');
const seed=materialized.tasks[0],cache=new Map();updateWorksheet({titel:'Test',tasks:[seed]},cache);
const restored=updateWorksheet({titel:'Test',tasks:[{...seed,graphicStyleKeys:undefined}]},cache);
assert.deepEqual(restored.tasks[0].graphicStyleKeys,seed.graphicStyleKeys,'Candidate generation must not discard the retained item identities');
for(const t of [{...seed,type:'zahlenmauern_k3'},{...seed,type:'Rechenhäuser'}])assert.equal(JSON.parse(composeWorksheetDocument(['0'],{'0':JSON.stringify({titel:'Test',tasks:[t]})},'Test',undefined,true)).tasks[0].graphicStyleKeys[0],seed.graphicStyleKeys[0]);
console.log('PASS classic parity and distinct vector geometry, unchanged numbers/answer visibility and dimensions, both views/color modes');
