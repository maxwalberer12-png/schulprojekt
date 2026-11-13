// Load the project's real TS/React SSR harness and retain existing style regressions.
require('./task_graphic_style.test.cjs');
const assert=require('node:assert/strict');
const React=require('react'),{renderToStaticMarkup:render}=require('react-dom/server');
const {RechenhausItem,ZahlenmauerSVG}=require('../components/mathe/items/RechenformateItems.tsx');
const texts=h=>[...h.matchAll(/<text\b[^>]*>(.*?)<\/text>/g)].map(m=>m[1]);
for(const count of [1,3,6,10])for(const isSolution of [false,true])for(const colorMode of ['color','bw']){
 const data={roof:1000,prefix:'b)',systematic:true,floors:Array.from({length:count},(_,i)=>({left:991-i,right:9+i,missing:i%2?'left':'right'}))};
 const base=render(React.createElement(RechenhausItem,{data,isSolution,colorMode}));
 const h=render(React.createElement(RechenhausItem,{data,isSolution,colorMode,graphicStyle:'illustrated'}));
 assert(h.includes('data-illustrated-house="true"'),'Illustrated house must be a distinct dynamic house, not the old outline');
 for(const detail of ['roof','chimney','door','shutters'])assert(h.includes(`data-house-detail="${detail}"`),detail);
 assert.deepEqual(texts(h),texts(base),'Preserve roof, operand order, hidden answers and solutions exactly');
 assert.equal((h.match(/data-house-window="/g)||[]).length,count*2,'Exactly two mathematical windows per floor');
 assert.equal((h.match(/data-house-answer="blank"/g)||[]).length,isSolution?0:count);
 assert(h.includes('Links wird es immer 1 mehr.'));
 assert.equal(h.includes('Rechts wird es immer 1 weniger.'),isSolution);
 assert(!/<image|<filter/.test(h),'Real vector illustration, never bitmap/filter');
 assert(h.includes('b)'));
 if(colorMode==='bw')assert(!/#[0-9a-f]{6}/gi.test(h.replace(/#([0-9a-f])\1([0-9a-f])\2([0-9a-f])\3/gi,'')), 'BW must use grayscale paint');
}
const wall={rows:3,layers:[[2,3,1],[5,4],[9]],missing:[{row:2,col:0}]};
assert.equal(render(React.createElement(ZahlenmauerSVG,{data:wall,graphicStyle:'illustrated'})),render(React.createElement(ZahlenmauerSVG,{data:wall,graphicStyle:'classic'})),'House-only style must not alter walls');
console.log('PASS illustrated houses: dynamic floors/operands/blanks/solutions, systematic text, prefix, vector artwork and unrelated-wall isolation');
