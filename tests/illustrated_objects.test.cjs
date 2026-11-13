require('./task_graphic_style.test.cjs');
const assert=require('node:assert/strict');
const React=require('react'),{renderToStaticMarkup:render}=require('react-dom/server');
const {taskGraphicStyleChoices}=require('../lib/taskGraphicStyle.ts');
const {RechendreieckItem,ZahlenmauerSVG}=require('../components/mathe/items/RechenformateItems.tsx');
const {TwentyFrameSVG,ShakeBoxSVG}=require('../components/mathe/items/AnschauungItems.tsx');
for(const type of ['rechendreiecke','zahlenmauern','zahlenmauern_k3','zwanzigerfeld','schuettelboxen'])assert(taskGraphicStyleChoices(type).some(s=>s.value==='illustrated'),type+' offers a genuinely illustrated object');
assert(!taskGraphicStyleChoices('rechenhaeuser').some(s=>s.value==='storybook'),'Accepted illustrated house stays separate');
const fixtures=[
 ['triangle',RechendreieckItem,{data:{inner:[2,3,4],outer:[5,7,6],missing:['inner_0','outer_1'],solutions:{inner:[2,3,4],outer:[5,7,6]},prefix:'a)'}}],
 ['wall',ZahlenmauerSVG,{data:{rows:3,layers:[[2,3,1],[5,4],[9]],missing:[{row:0,col:1},{row:2,col:0}],prefix:'a)'}}],
 ['points',TwentyFrameSVG,{num1:4,num2:3}],
 ['points',TwentyFrameSVG,{isTenFrame:true,num1:6,num2:0}],
 ['shake',ShakeBoxSVG,{total:8,leftCount:3,rightCount:5}],
];
const tallLayers=[Array.from({length:6},(_,i)=>i+1)];
while(tallLayers.at(-1).length>1)tallLayers.push(tallLayers.at(-1).slice(1).map((n,i)=>n+tallLayers.at(-1)[i]));
fixtures.push(['wall',ZahlenmauerSVG,{data:{rows:6,layers:tallLayers,missing:[{row:5,col:0}],prefix:'b)'}}]);
const texts=h=>[...h.matchAll(/<text\b[^>]*>(.*?)<\/text>/g)].map(m=>m[1]);
const circles=h=>[...h.matchAll(/<circle\b[^>]*>/g)].map(m=>m[0]);
for(const [family,C,props] of fixtures)for(const isSolution of [false,true])for(const colorMode of ['color','bw']){
 const classic=render(React.createElement(C,{...props,isSolution,colorMode,graphicStyle:'classic'}));
 const illustrated=render(React.createElement(C,{...props,isSolution,colorMode,graphicStyle:'storybook'}));
 assert(illustrated.includes(`data-illustrated-object="${family}"`),family+' renders its illustrated scene');
 assert(illustrated.includes('data-instructional-core="true"'));
 assert.deepEqual(texts(illustrated),texts(classic),'All mathematical numbers/answers exactly preserved');
 assert.deepEqual(circles(illustrated),circles(classic),'No decorative dots can be mistaken for countable objects');
 assert(!/<image|<filter/.test(illustrated));
 assert((illustrated.match(/data-illustration-detail=/g)||[]).length>=4,'More than rounding: recognizable illustration details');
}
console.log('PASS four illustrated families, correct options, exact pupil/solution numbers and countable dots, distinct detailed vector scenes');
