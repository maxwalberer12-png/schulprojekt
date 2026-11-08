import {localRandom,shuffleLocal} from '../localRandom'
import {Cell,PuzzleLanguage,normalizePuzzleWords,puzzleSize} from './puzzleContract'
export interface CrosswordEntry{id:string;number:number;clue:string;direction:'across'|'down';start:Cell;length:number}
export interface CrosswordAnswer{entryId:string;word:string;coordinates:Cell[]}
export interface CrosswordResult{id:string;size:number;language:PuzzleLanguage;grid:(string|null)[][];entries:CrosswordEntry[];solution:{id:string;answers:CrosswordAnswer[]}}
export interface CrosswordOptions{words:{word:string;clue:string}[];size?:number;language?:PuzzleLanguage;seed?:number;maxNodes?:number}
export function generateKreuzwort({words:input,size=14,language='en-GB',seed=0,maxNodes=6000}:CrosswordOptions):CrosswordResult{
 puzzleSize(size);const words=normalizePuzzleWords(input.map(w=>w.word),language)
 if(input.some(w=>!w.clue?.trim()))throw new Error('Kreuzwort: jeder Hinweis muss vorhanden sein')
 if(words.some(w=>w.length>size))throw new Error('Kreuzwort: Wort länger als Gitter')
 if(!Number.isInteger(maxNodes)||maxNodes<1||maxNodes>20000)throw new Error('Kreuzwort: ungültiges Suchbudget')
 const random=localRandom(seed),id=`crossword-${seed}`,grid=Array.from({length:size},()=>Array<string|null>(size).fill(null)),owners=Array.from({length:size},()=>Array.from({length:size},()=>({across:false,down:false})))
 type Placement={index:number;direction:'across'|'down';start:Cell;coordinates:Cell[];crossings:number}
 const placed:Placement[]=[];let nodes=0
 function candidates(index:number):Placement[]{const result:Placement[]=[],word=words[index]
  for(const direction of ['across','down'] as const)for(let row=0;row<size;row++)for(let col=0;col<size;col++){
   const dr=direction==='down'?1:0,dc=1-dr,coordinates=Array.from(word).map((_,i)=>({row:row+dr*i,col:col+dc*i}))
   if(grid[row-dr]?.[col-dc]||grid[row+dr*word.length]?.[col+dc*word.length])continue
   let crossings=0;const valid=coordinates.every((c,i)=>{if(c.row>=size||c.col>=size)return false;const char=grid[c.row][c.col];if(char){crossings++;return char===word[i]&&!owners[c.row][c.col][direction]}return !grid[c.row-dc]?.[c.col-dr]&&!grid[c.row+dc]?.[c.col+dr]})
   if(valid&&(!placed.length||crossings>0))result.push({index,direction,start:{row,col},coordinates,crossings})
  }
  return shuffleLocal(result,random).sort((a,b)=>b.crossings-a.crossings||(Math.abs(a.start.row-size/2)+Math.abs(a.start.col-size/2))-(Math.abs(b.start.row-size/2)+Math.abs(b.start.col-size/2)))
 }
 function search():boolean{
  if(++nodes>maxNodes)return false
  if(placed.length===words.length)return true
  const remaining=words.map((_,i)=>i).filter(i=>!placed.some(p=>p.index===i)).sort((a,b)=>words[b].length-words[a].length)
  const options=remaining.map(i=>({i,candidates:candidates(i)})).filter(x=>x.candidates.length)
  // A connected fill-in crossword may add any currently reachable word; a disconnected remainder is a failure.
  for(const option of options)for(const p of option.candidates){
   const added=p.coordinates.filter(c=>!grid[c.row][c.col]);p.coordinates.forEach((c,i)=>{grid[c.row][c.col]=words[p.index][i];owners[c.row][c.col][p.direction]=true});placed.push(p)
   if(search())return true
   placed.pop();p.coordinates.forEach(c=>{owners[c.row][c.col][p.direction]=false});added.forEach(c=>{grid[c.row][c.col]=null});if(nodes>maxNodes)return false
  }
  return false
 }
 if(!search())throw new Error('Kreuzwort: keine zusammenhängende Lösung innerhalb des begrenzten Suchbudgets; Wortmenge oder Größe ändern')
 const starts=Array.from(new Set(placed.map(p=>p.start.row*size+p.start.col))).sort((a,b)=>a-b)
 const entries=placed.map(p=>({id:`${id}-e${p.index}`,number:starts.indexOf(p.start.row*size+p.start.col)+1,clue:input[p.index].clue.trim(),direction:p.direction,start:p.start,length:words[p.index].length})).sort((a,b)=>a.number-b.number||(a.direction==='across'?-1:1))
 return {id,size,language,grid,entries,solution:{id,answers:entries.map(e=>{const p=placed.find(p=>`${id}-e${p.index}`===e.id)!;return {entryId:e.id,word:words[p.index],coordinates:p.coordinates}})}}
}
