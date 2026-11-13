require('./task_graphic_style.test.cjs');
const assert=require('node:assert/strict');
const React=require('react'),{renderToStaticMarkup:render}=require('react-dom/server');
const {taskGraphicStyleChoices,TASK_GRAPHIC_STYLES,normalizeTaskGraphicStyle,resolveTaskGraphicStyle}=require('../lib/taskGraphicStyle.ts');
assert.deepEqual(taskGraphicStyleChoices('Rechendreiecke').map(s=>s.value),['classic','illustrated','partitioned'],'Triangle-only extra style');
assert.equal(taskGraphicStyleChoices('rechendreiecke').at(-1).label,'Dreigeteilt');
assert.deepEqual(TASK_GRAPHIC_STYLES.map(s=>s.value),['classic','illustrated'],'Global defaults remain simplified');
for(const type of ['rechenhaeuser','zahlenmauern','zahlenmauern_k3','zwanzigerfeld','schuettelboxen']){
 assert.deepEqual(taskGraphicStyleChoices(type).map(s=>s.value),['classic','illustrated']);
 assert.equal(resolveTaskGraphicStyle('partitioned',type),'classic');
}
assert.equal(normalizeTaskGraphicStyle('partitioned'),'partitioned');assert.equal(resolveTaskGraphicStyle('partitioned','Rechendreiecke'),'partitioned');
const {RechendreieckItem,parseRechendreieckData}=require('../components/mathe/items/RechenformateItems.tsx');
const {PARTITIONED_TRIANGLE}=require('../components/mathe/PartitionedTriangleSVG.tsx');
const area=points=>Math.abs(points.reduce((sum,p,i)=>{const q=points[(i+1)%points.length];return sum+p[0]*q[1]-q[0]*p[1]},0))/2;
const outlineArea=area(PARTITIONED_TRIANGLE.outline);
assert(PARTITIONED_TRIANGLE.regions.every(r=>Math.abs(area(r)-outlineArea/3)<1e-8),'Exactly three equal-area regions, not corner circles');
assert.deepEqual(PARTITIONED_TRIANGLE.midpoints,[[84,106],[188,106],[136,196]]);
assert.deepEqual(PARTITIONED_TRIANGLE.junction,[136,136]);
assert.deepEqual(PARTITIONED_TRIANGLE.innerCenters,[[136,76],[96,168],[176,168]],'Top, bottom-left, bottom-right inner values');
assert.deepEqual(PARTITIONED_TRIANGLE.outerBoxes,[[12,84],[114,210],[216,84]],'Exterior sums 0=top+left, 1=left+right, 2=right+top');
const fixture=parseRechendreieckData({inner:[8,3,7],missing:['outer_0','outer_1','outer_2'],prefix:'a)'});
const cases=[fixture,parseRechendreieckData({inner:[2,3,4],missing:['inner_2','outer_0','outer_2'],prefix:'b)'}),parseRechendreieckData({inner:[1000,2000,3000],missing:['outer_0','outer_1','outer_2']})];
for(const data of cases)for(const isSolution of [false,true])for(const colorMode of ['color','bw']){
 const before=JSON.stringify(data);const h=render(React.createElement(RechendreieckItem,{data,isSolution,colorMode,graphicStyle:'partitioned'}));
 assert(h.includes('data-partitioned-triangle="true"'));assert.equal((h.match(/data-triangle-region=/g)||[]).length,3);assert.equal((h.match(/data-triangle-exterior=/g)||[]).length,3);assert(!/<circle|<image|<filter/.test(h));
 assert(!/obere Innenzahl|linke Außenzahl|Wortspeicher/.test(h),'Do not copy teaching-poster labels into every exercise');
 for(const [kind,values] of [['inner',data.inner],['outer',data.outer]])for(let i=0;i<3;i++){
  const key=kind+'_'+i,block=h.match(new RegExp('<g data-triangle-field="'+key+'"[\\s\\S]*?</g>'))?.[0];assert(block,key);
  const blank=!isSolution&&data.missing.includes(key);assert.equal(block.includes('data-answer-state="blank"'),blank);
  const text=block.match(/<text\b[^>]*>(.*?)<\/text>/)?.[1];assert.equal(text,blank?undefined:String(values[i]),key+' correct original value');
 }
 assert.equal(JSON.stringify(data),before,'Style cannot mutate mathematics');
}
const {WorksheetGraphicStyleProvider,useTaskGraphicStyle}=require('../components/WorksheetGraphicStyle.tsx');
function DefaultStyleProbe(){const {style}=useTaskGraphicStyle('default-test','Rechendreiecke');return React.createElement('span',{'data-default-style':style})}
for(const tree of [React.createElement(DefaultStyleProbe),React.createElement(WorksheetGraphicStyleProvider,null,React.createElement(DefaultStyleProbe))])assert(render(tree).includes('data-default-style="partitioned"'),'New triangle default works both standalone and inside the editor');
console.log('PASS triangle-only third style, image-matching equal partitions, correct exterior side mapping, exact values/blanks/solutions and unchanged other menus');
