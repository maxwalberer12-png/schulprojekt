require('./task_graphic_style.test.cjs');
const assert=require('node:assert/strict');
const {supportsTaskGraphicStyle,taskGraphicStyleChoices}=require('../lib/taskGraphicStyle.ts');
for(const type of ['rechenhaeuser','zahlenmauern','zahlenmauern_k3','rechendreiecke','schuettelboxen','zwanzigerfeld','Rechenhäuser','Schüttelboxen (Zahlzerlegung)','uhrzeit_zeichnen','kopfrechnen','geld_zaehlen','strichliste_ablesen','sachaufgaben','zahlenraetsel']) assert(supportsTaskGraphicStyle(type),type);
for(const type of ['zahlenstrahl','laengen_messen','achsensymmetrie'])assert(!supportsTaskGraphicStyle(type),type);
assert(taskGraphicStyleChoices('Rechenhäuser').some(s=>s.value==='illustrated'));
assert(taskGraphicStyleChoices('rechendreiecke').some(s=>s.value==='illustrated'));
const React=require('react'),{renderToStaticMarkup:render}=require('react-dom/server');
const {RechendreieckItem}=require('../components/mathe/items/RechenformateItems.tsx');
const {TwentyFrameSVG,ShakeBoxSVG}=require('../components/mathe/items/AnschauungItems.tsx');
for(const [Component,props] of [[RechendreieckItem,{data:{inner:[2,3,4],outer:[5,7,6],missing:['outer_0'],prefix:'a)'}}],[TwentyFrameSVG,{num1:4,num2:3}],[ShakeBoxSVG,{total:7,leftCount:4,rightCount:3}]])for(const isSolution of [false,true])for(const colorMode of ['color','bw']){
 const base=render(React.createElement(Component,{...props,isSolution,colorMode,graphicStyle:'classic'}));
 for(const graphicStyle of ['handdrawn','friendly']){
  const changed=render(React.createElement(Component,{...props,isSolution,colorMode,graphicStyle}));
  assert.notEqual(changed,base,Component.name+' changes real geometry');
  assert.deepEqual([...changed.matchAll(/<text\b[^>]*>(.*?)<\/text>/g)].map(m=>m[1]),[...base.matchAll(/<text\b[^>]*>(.*?)<\/text>/g)].map(m=>m[1]));
  assert.deepEqual([...changed.matchAll(/<circle[^>]+>/g)].map(m=>m[0]),[...base.matchAll(/<circle[^>]+>/g)].map(m=>m[0]),'Counting dots and corner circles stay exact');
  assert.equal(changed.match(/viewBox="([^"]*)"/)[1],base.match(/viewBox="([^"]*)"/)[1]);
 }
}
for(const type of ['zahlenmauern','zahlenmauern_k3','rechendreiecke','schuettelboxen','zwanzigerfeld'])assert.deepEqual(taskGraphicStyleChoices(type).map(s=>s.value),type==='rechendreiecke'?['classic','illustrated','partitioned']:['classic','illustrated'],'Two base styles plus triangle-only partitioned exception');
const {ArithmeticRect}=require('../components/mathe/ArithmeticStyleShapes.tsx');
for(const graphicStyle of ['blocks','cards','wooden']){
 assert(!render(React.createElement(ArithmeticRect,{x:2,y:2,width:80,height:28,fill:'white',graphicStyle})).includes('stroke='),'Opaque backing must not acquire a solid outline behind a dashed answer field');
 const props={x:2,y:2,width:80,height:28,fill:'white',stroke:'#111',strokeWidth:1.5};
 assert.notEqual(render(React.createElement(ArithmeticRect,{...props,graphicStyle})),render(React.createElement(ArithmeticRect,props)));
}
console.log('PASS supported families, family-specific illustrated variants and exact counting/number invariance');
