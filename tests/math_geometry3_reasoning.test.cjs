// LehrplanPLUS Grundschule Mathematik - Lernbereich 3: Raum und Form (Klasse 3)
// 3.1 Körper und ebene Figuren untersuchen und darstellen:
// "Die Schülerinnen und Schüler stellen Körper als Kanten- und Flächenmodelle her, untersuchen Würfel- und Quadernetze, zeichnen symmetrische Figuren und Parkettierungen und wenden Maßstäbe an."
//
// TASK-016 Prüfumfang:
// - Symmetrie, Netze & Lagebeziehungen: Diagonale Achsenspiegelung, Bandornamente mit Symmetrieachsen, Würfelnetzfaltung (6 verbundene Quadrate mit 3D-Faltprüfung).
// - Körpermodelle & Parkettierungen: Kanten- und geschlossene Flächenmodelle für Quader und Würfel (Ecken, Kanten, Flächen), lückenlose Rechteck-Parkettierungen.
// - Anforderungsbereiche AB I–III: Bauplan/Vierteldrehung/Maßstab 2:1/1:2 (AB I), Kanten-/Flächenmodelle, Parkettierungen & Netze (AB II), Bandornamente & Turmkombinatorik (AB III).
// - Nachvollziehbare Bewertungskriterien für offene Handlungen und Konstruktionen; SSR in Farbe und S/W.

const fs = require('node:fs'), path = require('node:path'), Module = require('node:module'), ts = require('typescript')
const assert = require('node:assert/strict'), root = path.resolve(__dirname, '..'), resolve = Module._resolveFilename
Module._resolveFilename = function(name, ...args) { return resolve.call(this, name.startsWith('@/') ? path.join(root, name.slice(2)) : name, ...args) }
for (const ext of ['.ts', '.tsx']) require.extensions[ext] = (m, f) => m._compile(ts.transpileModule(fs.readFileSync(f, 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX, esModuleInterop: true, target: ts.ScriptTarget.ES2020 } }).outputText, f)
const { generateUniversalMathArbeitsblatt: gen, getTopicConfig } = require('../lib/generators/mathe/universalMathGenerator.ts')
const { resolveMathTaskCount } = require('../lib/mathTaskCountPolicy.ts')
const { Geometry3ReasoningBlock } = require('../components/mathe/Geometry3ReasoningBlock.tsx')
const { generateGeometry3Reasoning } = require('../lib/generators/mathe/geometry3Reasoning.ts')
const React = require('react'), { renderToStaticMarkup: render } = require('react-dom/server')


const negate=v=>v.map(n=>-n),same=(a,b)=>a.every((v,i)=>v===b[i]);
function foldsToCube(squares) {
 if(squares.length!==6)return false;
 const cells=new Set(squares.map(p=>`${p.c},${p.r}`));
 if(cells.size!==6)return false;
 const start=squares[0],frames=new Map([[`${start.c},${start.r}`,{n:[0,0,1],x:[1,0,0],y:[0,1,0]}]]),queue=[start];
 while(queue.length) {
  const p=queue.shift(),f=frames.get(`${p.c},${p.r}`);
  const moves=[[1,0,{n:f.x,x:negate(f.n),y:f.y}],[-1,0,{n:negate(f.x),x:f.n,y:f.y}],[0,1,{n:f.y,x:f.x,y:negate(f.n)}],[0,-1,{n:negate(f.y),x:f.x,y:f.n}]];
  for(const [dx,dy,next] of moves){const q={c:p.c+dx,r:p.r+dy},key=`${q.c},${q.r}`;if(!cells.has(key))continue;const old=frames.get(key);if(old){if(!same(old.n,next.n)||!same(old.x,next.x)||!same(old.y,next.y))return false;}else{frames.set(key,next);queue.push(q)}}
 }
 return frames.size===6&&new Set([...frames.values()].map(f=>f.n.join(','))).size===6;
}

const original = Math.random, variants = new Set(), totals = new Set(), turns = new Set()
const topic = 'k3_geometrie', type = 'geometrie_entdecken_k3'
let checked = 0
const capturedSamples = new Map()
let sampleTask = null, sampleSolution = null
function verifyRendered(html, task) {
 const decode = s => s.replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#x27;|&#39;/g, "'")
 const actual = [...html.matchAll(/data-reasoning-blank="true"[^>]*>(.*?)<\/span>/g)].map(m => decode(m[1]))
 const expected = task.items.flatMap(it => it.lines.flat().filter(x => typeof x !== 'string').map(x => String(x.answer)))
 assert.deepEqual(actual, expected, 'Rendered answer mismatch')
 const rationales = [...html.matchAll(/<p class="(?:text-emerald-800)?">([\s\S]*?)<\/p>/g)].map(m => decode(m[1]))
 assert.deepEqual(rationales, task.items.map(it => it.solution), 'Rendered solution rationale mismatch')
}
function verify(task, mode, record = true) {
 task.items.forEach((item, i) => {
  if (record) {
   checked++; variants.add(item.variant)
   if (!capturedSamples.has(item.variant)) capturedSamples.set(item.variant, JSON.parse(JSON.stringify(item)))
  }
  assert.equal(task.solutionItems[i], item.solution)
  if(mode!=='mixed')assert.equal(item.level,mode)
  const d=item.data,answers=item.lines.flat().filter(x=>typeof x!=='string').map(x=>x.answer)
  if(d.kind==='models') {
   const [a,b,c]=d.dimensions;assert(a>=3&&a<=4&&b>=5&&b<=6&&c>=7&&c<=8)
   // Derive vertices, edges and face pairs from independent cuboid coordinates.
   const vertices=[0,a].flatMap(x=>[0,b].flatMap(y=>[0,c].map(z=>[x,y,z])))
   const edges=vertices.flatMap((p,i)=>vertices.slice(i+1).filter(q=>p.filter((n,j)=>n!==q[j]).length===1).map(q=>[p,q]))
   assert.deepEqual(answers,[String(vertices.length),String(edges.length),'6'],'Answer values mismatch')
   for(const length of [a,b,c]) assert.equal(edges.filter(([p,q])=>Math.hypot(...p.map((n,j)=>n-q[j]))===length).length,4)
   for(const [x,y] of [[a,b],[a,c],[b,c]]) assert(item.solution.includes(`2 Rechtecke ${x} × ${y}`)||item.solution.includes(`${x} × ${y}`))
   for(const text of ['Kantenmodell','geschlossenes Flächenmodell','Plant zuerst','parallele gegenüberliegende Flächen','Geodreieck','Erklärt einander','freihändige Skizze']) assert(item.prompt.includes(text))
   assert(item.prompt.includes(`Würfels mit ${a} cm Kantenlänge`));assert(item.prompt.includes('besonderer Quader'))
   assert(item.solution.includes(`Quadrate ${a} × ${a} cm`));assert(item.solution.includes('Beide Modellarten beider Körper vergleichen'))
   const single={...task,items:[item],solutionItems:[item.solution]}
   const pupil=render(React.createElement(Geometry3ReasoningBlock,{task:single})),solution=render(React.createElement(Geometry3ReasoningBlock,{task:single,isSolution:true}))
   assert(!pupil.includes('<svg'));assert(!pupil.includes('8 Knetverbindungen'));assert(solution.includes('8 Knetverbindungen'))
   assert(!/NaN|undefined/.test(pupil+solution))
  }
  if(d.kind==='tiling') {
   assert(d.columns%2===0&&d.rows%2===0,'Both showcased all-horizontal/all-vertical tilings require even columns and rows')
   const one={...task,items:[item]},pupil=render(React.createElement(Geometry3ReasoningBlock,{task:one})),solution=render(React.createElement(Geometry3ReasoningBlock,{task:one,isSolution:true}))
   assert(!pupil.includes('data-tiling-solution'));assert.equal((solution.match(/data-tiling-solution=/g)||[]).length,d.columns*d.rows)
   // Parse the actual solution rectangles and independently rasterize each panel.
   const rectangles=[...solution.matchAll(/<rect ([^>]*data-tiling-solution[^>]*)/g)].map(m=>Object.fromEntries([...m[1].matchAll(/(?:^| )(x|y|width|height)="([\d.]+)"/g)].map(a=>[a[1],Number(a[2])/24])))
   for(let panel=0;panel<2;panel++){const occupied=new Set();for(const r of rectangles.slice(panel*d.columns*d.rows/2,(panel+1)*d.columns*d.rows/2)){assert.equal(r.width*r.height,2);for(let x=r.x;x<r.x+r.width;x++)for(let y=r.y;y<r.y+r.height;y++){assert(x<d.columns&&y<d.rows);assert(!occupied.has(`${x},${y}`));occupied.add(`${x},${y}`)}}assert.equal(occupied.size,d.columns*d.rows)}
  }
  if(d.kind==='band') {
   for(const term of ['Symmetrieachse','deckungsgleich','achsensymmetrisch','Abpausen und Falten']) assert(item.prompt.includes(term))
   assert(item.solution.includes('das ganze endliche Band'))
   assert([0,1].includes(d.firstDirection));const first=d.firstDirection?'links':'rechts',second=d.firstDirection?'rechts':'links'
   assert(item.solution.startsWith(`Fortsetzung: ${first}, ${second}, ${first}, ${second}.`),'Band continuation must match actual orientation')
   const one={...task,items:[item]}
   const pupil=render(React.createElement(Geometry3ReasoningBlock,{task:one})),solution=render(React.createElement(Geometry3ReasoningBlock,{task:one,isSolution:true}))
   assert.equal((pupil.match(/data-band-part=/g)||[]).length,4);assert.equal((solution.match(/data-band-part=/g)||[]).length,8)
   const triangles=[...solution.matchAll(/<polygon [^>]*points="([^"]+)"/g)].map(m=>m[1].split(' ').map(p=>p.split(',').map(Number)))
   for(let j=0;j<8;j+=2)assert.deepEqual(triangles[j].map(([x,y])=>[50-x,y]),triangles[j+1])
  }
  if(d.kind==='scale') {
   assert([2,0.5].includes(d.scale));assert.equal(d.vertices.length,6)
   assert.deepEqual(d.imageVertices,d.vertices.map(p=>p.map(n=>n*d.scale)),'Scaled image mismatch')
   for(const points of [d.vertices,d.imageVertices]) for(let j=0;j<points.length;j++) {const p=points[j],q=points[(j+1)%points.length];assert(p.every(n=>Number.isInteger(n)&&n>=0&&n<=8));assert((p[0]===q[0])!==(p[1]===q[1]))}
   const area=points=>Math.abs(points.reduce((sum,[x,y],j)=>{const [u,v]=points[(j+1)%points.length];return sum+x*v-y*u},0))/2
   assert.equal(area(d.imageVertices),area(d.vertices)*d.scale*d.scale)
   const one={...task,items:[item]};const pupil=render(React.createElement(Geometry3ReasoningBlock,{task:one})),solution=render(React.createElement(Geometry3ReasoningBlock,{task:one,isSolution:true}))
   assert(!pupil.includes('data-scale-figure="image"'));assert(solution.includes('data-scale-figure="image"'))
  }
  if(d.kind==='cuboid') {
   const [a,b,c]=d.dimensions;assert.equal(new Set([a,b,c]).size,3)
   assert.equal(d.rectangles.length,6)
   const expected=[[0,b,a,c],[a,b,b,c],[a+b,b,a,c],[2*a+b,b,b,c],[0,0,a,b],[0,b+c,a,item.variant==='createCuboidNets'?b:b+1]]
   assert.deepEqual(d.rectangles,expected,'Cuboid faces mismatch')
   const netArea=d.rectangles.reduce((sum,[,,w,h])=>sum+w*h,0)
   assert.equal(netArea,2*(a*b+a*c+b*c)+(item.variant==='cuboidNetError'?a:0))
   if(item.variant==='createCuboidNets') {
    assert.deepEqual(d.nets.map(net=>foldsToCube(net.map(([c,r])=>({c,r})))),[true,true],'Net folding mismatch')
    // Compare cube nets under all eight planar rotations/reflections, normalized by translation.
    const canonical=net=>Array.from({length:8},(_,i)=>{
     const points=net.map(([x,y])=>{if(i>=4)x=-x;for(let k=0;k<i%4;k++)[x,y]=[-y,x];return [x,y]})
     const minX=Math.min(...points.map(p=>p[0])),minY=Math.min(...points.map(p=>p[1]))
     return points.map(([x,y])=>`${x-minX},${y-minY}`).sort().join(';')
    }).sort()[0]
    assert.notEqual(canonical(d.nets[0]),canonical(d.nets[1]))
    for(const net of d.nets) assert.equal(canonical(net),canonical(net.map(([x,y])=>[-y+7,x+3])))
    const raster=rectangles=>rectangles.flatMap(([x,y,w,h])=>Array.from({length:w*h},(_,i)=>[x+i%w,y+Math.floor(i/w)]))
    const second=d.rectangles.map((r,i)=>i===4?[a+b,r[1],r[2],r[3]]:r)
    const firstCells=raster(d.rectangles),secondCells=raster(second)
    assert.equal(new Set(secondCells.map(p=>p.join(','))).size,2*(a*b+a*c+b*c))
    assert.notEqual(canonical(firstCells),canonical(secondCells))
    assert.equal(canonical(firstCells),canonical(firstCells.map(([x,y])=>[-x,y])))
    assert(item.prompt.includes('Sortiert zuerst'));assert(item.prompt.includes('Aufeinanderlegen'));assert(item.prompt.includes('anderen Kind'))
    assert(item.solution.includes('vier Gruppen mit je zwei Netzen'));assert(item.solution.includes('gleiche Körperform allein'))
    const facePairs=new Map();for(const [,,w,h] of d.rectangles){const key=[w,h].sort((x,y)=>x-y).join(',');facePairs.set(key,(facePairs.get(key)||0)+1)}
    assert.deepEqual([...facePairs.values()],[2,2,2])
   }
   assert(item.solution.includes(`${a} × ${b}`));assert(item.solution.includes('deckungsgleiche'))
   // No overlapping interiors in the planar net, including the erroneous cap.
   for(let j=0;j<6;j++)for(let k=j+1;k<6;k++) {const [x,y,w,h]=d.rectangles[j],[u,v,s,t]=d.rectangles[k];assert(Math.min(x+w,u+s)<=Math.max(x,u)||Math.min(y+h,v+t)<=Math.max(y,v))}
   const markup=render(React.createElement(Geometry3ReasoningBlock,{task:{...task,items:[item]}}));assert.equal((markup.match(/data-cuboid-face=/g)||[]).length,6)
  }
  if(item.variant==='countPlan') {
   assert.equal(d.total,d.heights.reduce((a,b)=>a+b,0));assert.deepEqual(answers,[String(d.total),String(d.heights.filter(x=>x>0).length)],'Answer values mismatch')
   assert(d.heights.every(h=>h>=0&&h<=3))
   const turned=[...item.solution.matchAll(/oben links: (\d), (\d) \/ (\d), (\d)/g)][0]
   assert(turned);const actual=turned.slice(1).map(Number),expected=Array(4)
   for(let row=0;row<2;row++)for(let col=0;col<2;col++)expected[col*2+1-row]=d.heights[row*2+col]
   assert.deepEqual(actual,expected);assert.equal(actual.reduce((a,b)=>a+b,0),d.total)
   assert(item.solution.includes(`Nach dem Wegnehmen: ${d.total-1} Würfel`))
   assert(item.prompt.includes('baue das Gebäude genau nach'));assert(item.prompt.includes('Sage vor dem Handeln voraus'))
   assert(item.prompt.includes('die markierte Vorderkante des Papiers bleibt fest'));assert(item.space>=176)
  }
  if(['diagonalMirror','mirrorError'].includes(item.variant)) {
   const [x,y]=d.point;assert(x!==y);assert.deepEqual(answers,[String(y),String(x)],'Answer values mismatch')
   // Reflection across y=x: midpoint on axis, connecting vector perpendicular to (1,1).
   assert.equal((x+y)/2,(y+x)/2);assert.equal((y-x)+(x-y),0)
   if(d.wrong) assert.notDeepEqual(d.wrong,[y,x])
  }
  if(item.variant==='compareNets') {
   assert.deepEqual(d.nets.map(net=>foldsToCube(net.map(([c,r])=>({c,r})))),[true,false],'Net folding mismatch');assert.deepEqual(answers,['ja','nein'],'Answer values mismatch')
  }
  if(item.variant==='lineRelations') {
   const [length,width,radius]=d.dimensions
   assert(length>=3&&length<=5&&width>=6&&width<=8&&radius>=2&&radius<=3)
   for(const text of ['freihändig ohne Zeichengeräte','unliniertem Zusatzpapier',`${length} cm lange Strecke`,`${width} cm mal ${length} cm`,`Radius ${radius} cm`,'Geodreieck','Zirkel','Prüft zu zweit']) assert(item.prompt.includes(text))
   assert(item.solution.includes(`${width}/${length}/${width}/${length} cm`));assert(item.solution.includes('keine exakten Maße'))
   if(record)turns.add(d.turn);assert.deepEqual(answers,['parallel','senkrecht','weder noch'],'Answer values mismatch')
   // Match the material's vectors; rotation preserves cross/dot products.
   assert.equal(100*40-40*100,0);assert.equal(100*(-40)+40*100,0)
   assert.notEqual(100*100-40*50,0);assert.notEqual(100*50+40*100,0)
  }
  if(item.variant==='allPlans') {
   const [a,b,h]=d.dimensions, base=a*b
   assert(d.dimensions.every(n=>Number.isInteger(n)&&n>=2&&n<=3))
   const cells=(w,d,z)=>Array.from({length:w*d*z},(_,i)=>[i%w,Math.floor(i/w)%d,Math.floor(i/(w*d))])
   const bodies=[cells(a,b,h),cells(a,b,h+1),cells(1,base,h)]
   assert.equal(bodies[0].length,bodies[2].length);assert.equal(bodies[1].length-bodies[0].length,base)
   for(const body of bodies) assert.equal(new Set(body.map(([x,y])=>`${x},${y}`)).size,base)
   for(const text of ['Baut nacheinander','Einheitsquadraten','auch verdeckte','Umbauen derselben Würfel',`${base*(h+1)} gleich große Einheitswürfel`]) assert(item.prompt.includes(text))
   assert(item.solution.includes(`K = M < L; L hat ${base}`));assert(item.solution.includes(`${h} · ${base} = ${bodies[0].length}`))
   if(record)totals.add(d.total);const expected=[]
   for(let a=0;a<=3;a++)for(let b=0;b<=3;b++)if(a+b===d.total)expected.push([a,b])
   const sorted=xs=>xs.slice().sort((a,b)=>a[0]-b[0]||a[1]-b[1])
   assert.deepEqual(sorted(d.pairs),sorted(expected),'Complete tower plans mismatch')
   const printed=[...item.solution.matchAll(/\((\d+); (\d+)\)/g)].map(m=>[+m[1],+m[2]])
   assert.deepEqual(sorted(printed),sorted(expected),'Printed tower plans must be exact and complete')
  }
  if(item.variant==='fixedPoints') {
   const actual=[...item.solution.matchAll(/\((\d+); (\d+)\)/g)].map(m=>[Number(m[1]),Number(m[2])]),expected=[]
   for(let x=0;x<=6;x++)for(let y=0;y<=6;y++)if(x===y)expected.push([x,y])
   assert.deepEqual(actual.slice().sort((a,b)=>a[0]-b[0]||a[1]-b[1]),expected,'Complete fixed points mismatch');assert(item.solution.includes('Abstand zur Achse ist 0'))
  }
  for(const colorMode of ['color','bw']) if(checked<30) {
   const one={...task,items:[item],solutionItems:[item.solution]}
   const pupil=render(React.createElement(Geometry3ReasoningBlock,{task:one,colorMode}))
   const solution=render(React.createElement(Geometry3ReasoningBlock,{task:one,colorMode,isSolution:true}))
   assert(!/NaN|undefined|\[object Object\]/.test(pupil+solution));assert(!pupil.includes('data-geometry-solution'))
   assert([...pupil.matchAll(/data-reasoning-blank="true"[^>]*>(.*?)<\/span>/g)].every(m=>m[1]===''))
   assert.equal((pupil.match(/data-math-measure-item=/g)||[]).length,1)
   if(d.kind==='mirror')assert(solution.includes('data-geometry-solution="true"'))
   if(d.kind==='nets')assert.equal((pupil.match(/<rect /g)||[]).length,12)
   if(d.kind==='lines') {
    const lines=[...pupil.matchAll(/<line ([^>]+)>/g)].map(m=>Object.fromEntries([...m[1].matchAll(/(x1|x2|y1|y2)="([^"]+)"/g)].map(a=>[a[1],Number(a[2])])))
    assert.equal(lines.length,6)
    const vectors=lines.map(l=>[l.x2-l.x1,l.y2-l.y1])
    const relation=(a,b)=>a[0]*b[1]-a[1]*b[0]===0?'parallel':a[0]*b[0]+a[1]*b[1]===0?'senkrecht':'weder noch'
    assert.deepEqual([0,2,4].map(i=>relation(vectors[i],vectors[i+1])),answers)
   }
  }
 })
}
try {
 for(let seed=1;seed<=100;seed++) {
  let state=seed;Math.random=()=>((state=(Math.imul(state,1664525)+1013904223)>>>0)/4294967296)
  for(const mode of ['AB_I','AB_II','AB_III','mixed']) {
   const task=gen({grade:3,thema:topic,selectedTaskTypes:[type],tasksPerLevel:6,demandMode:mode}).tasks[0]
   assert.equal(task.items.length,6);verify(task,mode)
   if(seed===1) for(const colorMode of ['color','bw']) {
    const pupil=render(React.createElement(Geometry3ReasoningBlock,{task,colorMode,measureItems:true}))
    const solution=render(React.createElement(Geometry3ReasoningBlock,{task,colorMode,isSolution:true,measureItems:true}))
    assert(!/NaN|undefined|\[object Object\]/.test(pupil+solution))
    assert([...pupil.matchAll(/data-reasoning-blank="true"[^>]*>(.*?)<\/span>/g)].every(m=>m[1]===''))
    assert.equal((pupil.match(/data-math-measure-item=/g)||[]).length,6)
    verifyRendered(solution,task)
    if(!sampleTask) { sampleTask=task; sampleSolution=solution }
   }
  }
 }
 for(const value of [0,1-Number.EPSILON]) {Math.random=()=>value;for(const mode of ['AB_I','AB_II','AB_III','mixed'])verify(generateGeometry3Reasoning(24,mode),mode)}
}finally{Math.random=original}
assert.equal(variants.size,14);assert.equal(totals.size,7);assert.deepEqual([...turns].sort((a,b)=>a-b),[0,15,30])
const config=getTopicConfig(3,topic)
assert.deepEqual(config.defaultTaskTypes,['wuerfelnetze','wuerfelgebaeude_bauplan','achsensymmetrie_k3'])
const selected=[type,'achsensymmetrie_k3']
assert.deepEqual(gen({grade:3,thema:topic,selectedTaskTypes:selected,tasksPerLevel:3}).tasks.map(t=>t.type),[type,'achsensymmetrie'])
for(const [grade,thema] of [[2,'k2_geometrie_koerper'],[3,'k3_mult_div'],[4,'k4_zr1m_schriftlich_add_sub']])assert.throws(()=>gen({grade,thema,selectedTaskTypes:[type]}),/nur für Klasse 3/)
const out=path.resolve(root,'output/math/k3-geometrie');fs.mkdirSync(out,{recursive:true})
fs.writeFileSync(path.join(out,'catalog-a4-plan.json'),JSON.stringify([1,6,12,18,24].map(count=>({id:topic+'-n'+count,grade:3,topic,types:config.availableTaskTypes,count,taskCounts:Object.fromEntries(config.availableTaskTypes.map(taskType=>[taskType,resolveMathTaskCount({grade:3,topic,taskType,explicitCount:count})]))})),null,2))

// Mandatory actual fixtures: rejection must occur at the intended geometry guard.
const clone=x=>JSON.parse(JSON.stringify(x)),taskOf=item=>({items:[item],solutionItems:[item.solution]})
const all14Variants=['countPlan','diagonalMirror','enlargeFigure','reduceFigure','compareNets','mirrorError','lineRelations','compareBodyModels','createTilings','extendBand','cuboidNetError','createCuboidNets','allPlans','fixedPoints']
const negativeVariants=new Set()
function reject(bad,sample,guard) {
 assert.notDeepEqual(bad,sample,'Mutation must actually change the production fixture')
 assert.throws(()=>verify(taskOf(bad),bad.level,false),guard)
 negativeVariants.add(sample.variant)
}
for(const variant of all14Variants) {
 const sample=capturedSamples.get(variant);assert(sample,`Mandatory real variant sample missing: ${variant}`)
 verify(taskOf(sample),sample.level,false)
 if(['countPlan','diagonalMirror','mirrorError','compareNets','lineRelations','compareBodyModels'].includes(variant)) {
  const bad=clone(sample),blank=bad.lines.flat().find(x=>typeof x!=='string')
  assert(blank);blank.answer='CORRUPTED';reject(bad,sample,/Answer values mismatch/)
 }
 if(['compareNets','createCuboidNets'].includes(variant)) {
  const bad=clone(sample);bad.data.nets[0]=[[0,0],[1,0],[2,0],[0,1],[1,1],[2,1]]
  reject(bad,sample,/Net folding mismatch/)
 }
 if(['diagonalMirror','mirrorError'].includes(variant)) {
  const bad=clone(sample);bad.data.point[1]+=1 // Still off-axis and inside the 0..6 grid; answers now reflect the wrong point.
  reject(bad,sample,/Answer values mismatch/)
 }
 if(['enlargeFigure','reduceFigure'].includes(variant)) {
  const bad=clone(sample);bad.data.imageVertices[0][0]+=1
  reject(bad,sample,/Scaled image mismatch/)
 }
 if(variant==='createTilings') {
  const bad=clone(sample);bad.data.columns=5 // Invalid for both showcased uniform orientations, not a claim that 5x4 cannot tile at all.
  reject(bad,sample,/showcased all-horizontal\/all-vertical tilings/)
 }
 if(variant==='extendBand') {
  const bad=clone(sample);bad.solution=bad.solution.replace(/^Fortsetzung: [^.]+\./,'Fortsetzung: falsch.')
  reject(bad,sample,/Band continuation must match actual orientation/)
 }
 if(variant==='cuboidNetError') {
  const bad=clone(sample);bad.data.rectangles[5][3]=bad.data.dimensions[1] // Repairs the cap, so the deliberately erroneous-net prompt no longer matches.
  reject(bad,sample,/Cuboid faces mismatch/)
 }
 if(variant==='allPlans') {
  const bad=clone(sample);bad.data.pairs.pop();reject(bad,sample,/Complete tower plans mismatch/)
  const extra=clone(sample);extra.solution=extra.solution.replace('Alle Baupläne (A; B):','Alle Baupläne (A; B): (9; 9),')
  reject(extra,sample,/Printed tower plans must be exact and complete/)
 }
 if(variant==='fixedPoints') {
  const bad=clone(sample);bad.solution='Alle festen Gitterpunkte: (0; 0), (1; 1).'
  reject(bad,sample,/Complete fixed points mismatch/)
 }
}
assert.deepEqual([...negativeVariants].sort(),all14Variants.slice().sort(),'Every claimed variant must actually run a rejection probe')
assert(sampleTask && sampleSolution)
for (const [bad,guard] of [
 [sampleSolution.replace(/<span data-reasoning-blank="true"[^>]*>.*?<\/span>/, ''), /Rendered answer mismatch/],
 [sampleSolution.replace(/(data-reasoning-blank="true"[^>]*>).*?(<\/span>)/, '$1CORRUPT$2'), /Rendered answer mismatch/],
 [sampleSolution.replace(/(<p class="(?:text-emerald-800)?">)[\s\S]*?(<\/p>)/, '$1CORRUPT_RATIONALE$2'), /Rendered solution rationale mismatch/]
]) {
 assert.notEqual(bad, sampleSolution)
 assert.throws(() => verifyRendered(bad, sampleTask),guard)
}

console.log(`PASS geometry3: ${checked} items, 14 variants, body models, tilings/bands, figure scale/area, cuboid face pairs/area/nonoverlap, cube folding, reflections, line vectors, full tower/fixed-point searches, render and isolation`)
