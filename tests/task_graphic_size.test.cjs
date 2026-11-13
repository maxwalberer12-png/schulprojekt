const fs=require('node:fs'),path=require('node:path'),Module=require('node:module'),ts=require('typescript'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..'),resolve=Module._resolveFilename;Module._resolveFilename=function(name,...args){return resolve.call(this,name.startsWith('@/')?path.join(root,name.slice(2)):name,...args)};
for(const ext of ['.ts','.tsx'])require.extensions[ext]=(m,f)=>m._compile(ts.transpileModule(fs.readFileSync(f,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,jsx:ts.JsxEmit.ReactJSX,esModuleInterop:true}}).outputText,f);
const React=require('react'),{renderToStaticMarkup}=require('react-dom/server'),{renderMathTask}=require('../components/mathe/MathTaskDispatcher.tsx');
const base={id:1,type:'zahlenmauern',title:'Zahlenmauern',instruction:'Ergänze.',rowDensity:1,items:[{prefix:'a)',rows:3,layers:[[2,3,1],[5,4],[9]],missing:[{row:2,col:0}]}]};
let html=renderToStaticMarkup(renderMathTask(base,'color'));
assert(html.includes('data-task-graphic-size="normal"'),'A one-column wall must use a bounded normal-size graphic, not fill the whole paper');
const {supportsTaskGraphicSize,taskGraphicColumns,taskGraphicWidth,applyTaskGraphicSize}=require('../lib/taskGraphicSize.ts');
const {getMathTaskGridCols}=require('../lib/mathWorksheetPagination.ts');
for(const type of ['zahlenmauern','zahlenmauern_k3','rechenhaeuser','rechenhaus'])for(const size of ['small','normal','large'])for(const cols of [undefined,1,2,3,4]){
 const t=applyTaskGraphicSize({...base,type,rowDensity:cols},size);assert.equal(t.items,base.items);assert.equal(t.graphicSize,size);assert.equal(getMathTaskGridCols(t),taskGraphicColumns(t));
 for(const solution of [false,true]){html=renderToStaticMarkup(renderMathTask(t,'bw',solution));assert(html.includes(`data-task-graphic-size="${size}"`),type+size);assert.equal((html.match(/data-density-item="true"/g)||[]).length,1);assert(html.includes('data-task-graphic-frame="true"'));assert.equal(html.includes('data-row-density="1"'),cols===1)}
}
assert(taskGraphicWidth({...base,graphicSize:'small'})<taskGraphicWidth(base));assert(taskGraphicWidth({...base,graphicSize:'large'})>taskGraphicWidth(base));
assert.equal(taskGraphicColumns({...base,rowDensity:undefined,graphicSize:'small'}),4);assert.equal(taskGraphicColumns({...base,rowDensity:undefined}),3);assert.equal(taskGraphicColumns({...base,rowDensity:undefined,graphicSize:'large'}),2);
assert.equal(taskGraphicWidth({...base,rowDensity:1}),taskGraphicWidth({...base,rowDensity:4}),'columns never change preferred graphic size');
for(const type of ['kopfrechnen','schuettelboxen','rechendreiecke','achsensymmetrie','laengen_messen']){assert(!supportsTaskGraphicSize(type));const t={...base,type};assert.equal(applyTaskGraphicSize(t,'large'),t,'unrelated types unchanged')}
assert(supportsTaskGraphicSize('Rechenhäuser'));assert(supportsTaskGraphicSize('Zahlenmauern'));assert.equal(applyTaskGraphicSize(base,'invalid').graphicSize,'normal');assert.equal(applyTaskGraphicSize({...base,paginationGridCols:4},'large').paginationGridCols,undefined);
const {measureMathTaskHeightWithSnapshot}=require('../lib/mathWorksheetPagination.ts');
const autoTask={...base,rowDensity:undefined,items:['a','b','c','d','e','f','g','h'].map(prefix=>({prefix}))};const snap={tasks:{'1':{totalHeightPx:360,itemCount:8,headerHeightPx:24,bodyHeightPx:336,gridCols:3,itemHeightsByPrefixPx:Object.fromEntries(autoTask.items.map(t=>[t.prefix,100]))}}};
assert.equal(measureMathTaskHeightWithSnapshot(autoTask,snap),360,'Auto must use measured rows, not sum every graphic as a separate row');
const labeledHouse={...base,type:'Rechenhäuser',items:[{roof:5,floors:[{left:2,right:3,missing:'right'}]}]};assert(renderToStaticMarkup(renderMathTask(labeledHouse,'color')).includes('<svg'),'Supported display-label aliases must render the house, not an object fallback');
const {generateMixedMathWorksheet,upsertMathTopicSelection}=require('../lib/mathTopicWorksheet.ts');
const a={grade:1,thema:'k1_zr10_zerlegung',selectedTaskTypes:['zahlenmauern'],tasksPerLevel:4,taskGraphicSizes:{zahlenmauern:'small'}},b={...a,thema:'k1_zr20_ohne_uebergang',taskGraphicSizes:{zahlenmauern:'large'}};
const cache=new Map(),first=generateMixedMathWorksheet([a,b],cache);assert.deepEqual(first.tasks.map(t=>t.graphicSize),['small','large'],'Pinned topics must keep independent graphic sizes');const next=generateMixedMathWorksheet([{...a,taskGraphicSizes:{zahlenmauern:'normal'}},b],cache);assert.deepEqual(next.tasks.map(t=>t.graphicSize),['normal','large']);assert.deepEqual(next.tasks.map(t=>t.items),first.tasks.map(t=>t.items),'size changes reuse generated numbers');const saved=upsertMathTopicSelection([],a);a.taskGraphicSizes.zahlenmauern='large';assert.equal(saved[0].taskGraphicSizes.zahlenmauern,'small','saved sizes must be copied, not shared');
console.log('PASS bounded normal graphics, independent small/normal/large width, Auto/1–4 columns, both views, canonical labels, mixed-topic caching and non-target isolation');
