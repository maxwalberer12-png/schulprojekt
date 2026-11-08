import assert from 'node:assert/strict'
/** Independent scan of the printed grid; never imports a placement engine. */
export function findExpectedMarks({grid,words,directions}){const result=new Set();for(const word of words){const paths=new Map();for(let r=0;r<grid.length;r++)for(let c=0;c<grid[r].length;c++)for(const [dr,dc]of directions){const path=Array.from(word,(_,i)=>[r+dr*i,c+dc*i]);if(path.every(([a,b],i)=>grid[a]?.[b]===word[i]))paths.set(path.map(c=>c.join(',')).sort().join(';'),path)}assert.equal(paths.size,1,'Exactly one printed occurrence required: '+word);for(const c of paths.values().next().value)result.add(c.join(','))}return result}
/** Executed in the real app DOM; only records rendered content/geometry. */
export function collectLocalPdfEvidence(mode){
 const area=document.querySelector('#arbeitsblatt-print-area'),scale=Number(area.dataset.previewScale)
 return [...area.querySelectorAll('.arbeitsblatt-page')].filter(p=>mode==='both'||p.dataset.mathView===mode).map(page=>{
  const origin=page.getBoundingClientRect(),box=e=>{const r=e.getBoundingClientRect();return [(r.left-origin.left)/scale*.75,(r.top-origin.top)/scale*.75,(r.right-origin.left)/scale*.75,(r.bottom-origin.top)/scale*.75]}
  return [...page.querySelectorAll('.task-block')].flatMap(block=>[...block.querySelectorAll('[data-local-exercise]')].map(exercise=>{
   const type=block.dataset.taskType,view=page.dataset.mathView,id=exercise.dataset.localExercise
   if(type==='english_matching'){
    const rows=[...exercise.querySelectorAll('span[lang="en-GB"]')].map(e=>e.parentElement).filter(e=>e.style.minHeight)
    const choices=rows.map(r=>r.lastElementChild.textContent.replace(/^[A-Z]\.\s*/,''))
    return {id,type,view,choices,rows:rows.map(r=>({word:r.children[0].textContent,box:box(r.children[1])}))}
   }
   const svg=exercise.querySelector('svg'),groups=[...svg.querySelectorAll('g')].filter(g=>g.firstElementChild?.tagName.toLowerCase()==='rect'),rects=groups.map(g=>g.firstElementChild),size=Math.sqrt(rects.length),x0=Number(rects[0].getAttribute('x')),y0=Number(rects[0].getAttribute('y')),width=Number(rects[0].getAttribute('width'))
   const cells=groups.map(g=>{const r=g.firstElementChild,row=Math.round((Number(r.getAttribute('y'))-y0)/width),col=Math.round((Number(r.getAttribute('x'))-x0)/width),texts=[...g.querySelectorAll('text')];return {row,col,active:r.getAttribute('fill')==='white',box:box(r),letter:texts.find(t=>t.getAttribute('font-size')==='18')?.textContent||'',number:Number(texts.find(t=>t.getAttribute('font-size')==='10')?.textContent||0),marked:!!g.querySelector('[data-puzzle-mark]')}})
   if(type==='raetsel_suchsel'){
    const labels={rechts:[0,1],abwärts:[1,0],'rechts abwärts':[1,1],'rechts aufwärts':[-1,1],links:[0,-1],aufwärts:[-1,0],'links aufwärts':[-1,-1],'links abwärts':[1,-1]},words=exercise.querySelector('p span[lang]').textContent.split(' · '),directions=exercise.querySelector('p').textContent.replace(/^Richtungen: /,'').replace(/\.$/,'').split(', ').map(d=>labels[d]),grid=Array.from({length:size},()=>Array(size).fill(''))
    cells.forEach(c=>{grid[c.row][c.col]=c.letter});return {id,type,view,size,cells,words,directions,grid}
   }
   const entries=[...svg.nextElementSibling.children].flatMap((column,i)=>[...column.querySelectorAll(':scope>div')].map(e=>{const m=e.textContent.match(/^(\d+)\.\s*(.*?)\s*\((\d+)\)$/);return {number:Number(m[1]),clue:m[2],length:Number(m[3]),direction:i===0?'across':'down'}}))
   return {id,type,view,size,cells,entries}
  }))
 })
}
