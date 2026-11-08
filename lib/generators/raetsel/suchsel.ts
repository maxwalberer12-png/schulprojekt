import {localRandom,shuffleLocal} from '../localRandom'
import {Cell,Direction,DIRECTIONS,PuzzleLanguage,normalizePuzzleWords,puzzleSize} from './puzzleContract'
export interface SuchselPlacement{wordId:string;start:Cell;direction:Direction;coordinates:Cell[]}
export interface SuchselResult{id:string;size:number;language:PuzzleLanguage;directions:Direction[];grid:string[][];words:{id:string;word:string}[];solution:{id:string;placements:SuchselPlacement[]}}
export interface SuchselOptions{words:string[];size?:number;language?:PuzzleLanguage;directions?:Direction[];seed?:number;maxNodes?:number}
export function generateSuchsel({words:input,size=10,language='en-GB',directions=['E','S'],seed=0,maxNodes=15000}:SuchselOptions):SuchselResult{
 puzzleSize(size);const normalized=normalizePuzzleWords(input,language)
 if(normalized.some(w=>w.length>size))throw new Error('Suchsel: Wort länger als das Gitter')
 if(!directions.length||new Set(directions).size!==directions.length||directions.some(d=>!DIRECTIONS[d]))throw new Error('Suchsel: ungültige Richtung')
 if(!Number.isInteger(maxNodes)||maxNodes<1||maxNodes>50000)throw new Error('Suchsel: Suchbudget ungültig')
 const random=localRandom(seed),id=`suchsel-${seed}`,words=normalized.map((word,i)=>({id:`${id}-w${i}`,word})),grid=Array.from({length:size},()=>Array<string>(size).fill('')),placements:SuchselPlacement[]=[],order=words.map((_,i)=>i).sort((a,b)=>words[b].word.length-words[a].word.length)
 let nodes=0
 function place(depth:number):boolean{
  if(++nodes>maxNodes)return false
  if(depth===order.length)return true
  const word=words[order[depth]],candidates:{start:Cell;direction:Direction;coordinates:Cell[]}[]=[]
  for(let row=0;row<size;row++)for(let col=0;col<size;col++)for(const direction of directions){const [dr,dc]=DIRECTIONS[direction],coordinates=Array.from(word.word).map((_,i)=>({row:row+dr*i,col:col+dc*i}));if(coordinates.every((c,i)=>c.row>=0&&c.row<size&&c.col>=0&&c.col<size&&(!grid[c.row][c.col]||grid[c.row][c.col]===word.word[i])))candidates.push({start:{row,col},direction,coordinates})}
  for(const candidate of shuffleLocal(candidates,random).sort((a,b)=>b.coordinates.filter(c=>!!grid[c.row][c.col]).length-a.coordinates.filter(c=>!!grid[c.row][c.col]).length)){
   const added=candidate.coordinates.filter(c=>!grid[c.row][c.col]);candidate.coordinates.forEach((c,i)=>{grid[c.row][c.col]=word.word[i]});placements.push({wordId:word.id,...candidate})
   if(place(depth+1))return true
   placements.pop();added.forEach(c=>{grid[c.row][c.col]=''});if(nodes>maxNodes)break
  }
  return false
 }
 if(!place(0))throw new Error('Suchsel: keine Platzierung innerhalb des begrenzten Suchbudgets; Wortmenge oder Größe ändern')
 const alphabet='ABCDEFGHIJKLMNOPQRSTUVWXYZ'+(language==='de'?'ÄÖÜ':'')
 for(let attempt=0;attempt<40;attempt++){
  const filled=grid.map(r=>r.map(c=>c||alphabet[Math.floor(random()*alphabet.length)]))
  const unambiguous=words.every(w=>{const found=new Set<string>();for(let row=0;row<size;row++)for(let col=0;col<size;col++)for(const d of directions){const [dr,dc]=DIRECTIONS[d];if(Array.from(w.word).every((c,i)=>filled[row+dr*i]?.[col+dc*i]===c))found.add(Array.from(w.word).map((_,i)=>`${row+dr*i},${col+dc*i}`).sort().join(';'))}return found.size===1})
  if(unambiguous)return {id,size,language,directions:[...directions],grid:filled,words,solution:{id,placements:words.map(w=>placements.find(p=>p.wordId===w.id)!)}}
 }
 throw new Error('Suchsel: kein eindeutiges Füllgitter im begrenzten Suchbudget; Seed/Wortmenge ändern')
}
