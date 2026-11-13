require('./task_graphic_style.test.cjs');
const assert=require('node:assert/strict');
const React=require('react'),{renderToStaticMarkup:render}=require('react-dom/server');
const {TASK_GRAPHIC_STYLES,taskGraphicStyleChoices,resolveTaskGraphicStyle}=require('../lib/taskGraphicStyle.ts');
const expected=[{value:'classic',label:'Normal gezeichnet'},{value:'illustrated',label:'Illustriert'}];
assert.deepEqual(TASK_GRAPHIC_STYLES,expected,'Only two public styles');
for(const type of ['rechenhaeuser','zahlenmauern','zahlenmauern_k3','rechendreiecke','schuettelboxen','zwanzigerfeld']){
 assert.deepEqual(taskGraphicStyleChoices(type),type==='rechendreiecke'?[...expected,{value:'partitioned',label:'Dreigeteilt'}]:expected);
 assert.equal(resolveTaskGraphicStyle('classic',type),'classic');
 assert.equal(resolveTaskGraphicStyle('illustrated',type),type==='rechenhaeuser'?'illustrated':'storybook','Unified choice selects the correct family artwork');
 for(const old of ['handdrawn','friendly','wooden','cards','blocks'])assert.equal(resolveTaskGraphicStyle(old,type),'classic','Retired variants fall back to normal');
}
const {WorksheetGraphicStyleProvider,WorksheetGraphicStyleControl,TaskTypeGraphicStyleControl}=require('../components/WorksheetGraphicStyle.tsx');
const values=h=>[...h.matchAll(/<option value="([^"]+)"/g)].map(m=>m[1]);
assert.deepEqual(values(render(React.createElement(WorksheetGraphicStyleProvider,null,React.createElement(WorksheetGraphicStyleControl)))),['classic','illustrated']);
for(const type of ['Rechenhäuser','Zahlenmauern','Rechendreiecke','Schüttelboxen (Zahlzerlegung)','Punktefeld'])assert.deepEqual(values(render(React.createElement(WorksheetGraphicStyleProvider,null,React.createElement(TaskTypeGraphicStyleControl,{type})))),type==='Rechendreiecke'?['inherit','classic','illustrated','partitioned']:['inherit','classic','illustrated']);
console.log('PASS two shared base styles plus triangle-only Dreigeteilt, correct family routing, retired-style fallback and explicit inheritance');
