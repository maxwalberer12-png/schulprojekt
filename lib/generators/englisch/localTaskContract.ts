import type {GeneratedTask} from '../../../types/tools'
import type {MatchingItem,MatchingSolution,MatchingTask,EnglishSentenceItem,EnglishSentenceSolution,EnglishSentenceTask,EnglishReadingItem,EnglishReadingSolution,EnglishReadingTask,EnglishDialogueItem,EnglishDialogueSolution,EnglishDialogueTask,EnglishListeningItem,EnglishListeningSolution,EnglishListeningTask} from '../../curriculum/englisch/englisch'
import type {PuzzleTask,SuchselTask,KreuzwortTask} from '../raetsel/puzzleTasks'
import type {Cell,Direction} from '../raetsel/puzzleContract'
import {DIRECTIONS} from '../raetsel/puzzleContract'
import type {SuchselPlacement} from '../raetsel/suchsel'
import type {CrosswordEntry,CrosswordAnswer} from '../raetsel/kreuzwort'
export type MatchingViewTask=Pick<MatchingTask,'id'|'type'|'title'|'instruction'|'items'|'solutionItems'> & {workGridItemOffset?:number}
export type SentenceViewTask=Pick<EnglishSentenceTask,'id'|'type'|'title'|'instruction'|'items'|'solutionItems'> & {deutschNiveau?:GeneratedTask['deutschNiveau']}
export type ReadingViewTask=Pick<EnglishReadingTask,'id'|'type'|'title'|'instruction'|'items'|'solutionItems'>
export type DialogueViewTask=Pick<EnglishDialogueTask,'id'|'type'|'title'|'instruction'|'items'|'solutionItems'> & Pick<GeneratedTask,'dialogueWordBank'>
export type ListeningViewTask=Pick<EnglishListeningTask,'id'|'type'|'title'|'instruction'|'items'|'solutionItems'>
export type LocalRenderableTask=MatchingViewTask|SentenceViewTask|ReadingViewTask|DialogueViewTask|ListeningViewTask|PuzzleTask
export function isLocalLanguageType(type:unknown):type is LocalRenderableTask['type']{return type==='english_matching'||type==='english_sentences'||type==='english_reading'||type==='english_dialogue'||type==='english_listening'||type==='raetsel_suchsel'||type==='raetsel_kreuzwort'}
const record=(v:unknown):v is Record<string,unknown>=>typeof v==='object'&&v!==null
const text=(v:unknown):v is string=>typeof v==='string'&&v.length>0
const integer=(v:unknown):v is number=>typeof v==='number'&&Number.isInteger(v)&&v>=0
const array=<T,>(v:unknown,g:(a:unknown)=>a is T):v is T[]=>Array.isArray(v)&&v.every(g)
const cell=(v:unknown):v is Cell=>record(v)&&integer(v.row)&&integer(v.col)
const direction=(v:unknown):v is Direction=>typeof v==='string'&&Object.prototype.hasOwnProperty.call(DIRECTIONS,v)
const language=(v:unknown)=>v==='de'||v==='en-GB'
const matchingItem=(v:unknown):v is MatchingItem=>record(v)&&text(v.id)&&array(v.left,(a):a is MatchingItem['left'][number]=>record(a)&&text(a.id)&&text(a.word))&&array(v.right,(a):a is MatchingItem['right'][number]=>record(a)&&text(a.id)&&text(a.meaning))
const matchingSolution=(v:unknown):v is MatchingSolution=>record(v)&&text(v.id)&&array(v.answers,(a):a is MatchingSolution['answers'][number]=>record(a)&&text(a.wordId)&&text(a.meaningId))
const puzzleBase=(v:unknown):v is Record<string,unknown>=>record(v)&&text(v.id)&&integer(v.size)&&v.size>=4&&v.size<=20&&language(v.language)&&Array.isArray(v.grid)&&v.grid.length===v.size&&v.grid.every((r:unknown)=>Array.isArray(r)&&r.length===v.size)
const suchselItem=(v:unknown):v is SuchselTask['items'][number]=>puzzleBase(v)&&array(v.grid,(r):r is string[]=>array(r,(c):c is string=>typeof c==='string'&&/^[A-ZÄÖÜ]$/.test(c)))&&array(v.directions,direction)&&array(v.words,(w):w is SuchselTask['items'][number]['words'][number]=>record(w)&&text(w.id)&&text(w.word))
const placement=(v:unknown):v is SuchselPlacement=>record(v)&&text(v.wordId)&&cell(v.start)&&direction(v.direction)&&array(v.coordinates,cell)
const suchselSolution=(v:unknown):v is SuchselTask['solutionItems'][number]=>record(v)&&text(v.id)&&array(v.placements,placement)
const entry=(v:unknown):v is CrosswordEntry=>record(v)&&text(v.id)&&integer(v.number)&&v.number>0&&text(v.clue)&&(v.direction==='across'||v.direction==='down')&&cell(v.start)&&integer(v.length)&&v.length>0
const answer=(v:unknown):v is CrosswordAnswer=>record(v)&&text(v.entryId)&&text(v.word)&&array(v.coordinates,cell)
const crosswordItem=(v:unknown):v is KreuzwortTask['items'][number]=>puzzleBase(v)&&array(v.grid,(r):r is (string|null)[]=>array(r,(c):c is string|null=>c===null||typeof c==='string'&&/^[A-ZÄÖÜ]$/.test(c)))&&array(v.entries,entry)
const crosswordSolution=(v:unknown):v is KreuzwortTask['solutionItems'][number]=>record(v)&&text(v.id)&&array(v.answers,answer)
const sentenceItem=(v:unknown):v is EnglishSentenceItem=>record(v)&&text(v.id)&&typeof v.before==='string'&&typeof v.after==='string'&&text(v.hintDe)
const sentenceSolution=(v:unknown):v is EnglishSentenceSolution=>record(v)&&text(v.id)&&text(v.answer)
const readingItem=(v:unknown):v is EnglishReadingItem=>record(v)&&text(v.id)&&text(v.statement)
const readingSolution=(v:unknown):v is EnglishReadingSolution=>record(v)&&text(v.id)&&typeof v.isTrue==='boolean'
const dialogueItem=(v:unknown):v is EnglishDialogueItem=>record(v)&&text(v.id)&&text(v.situation)&&array(v.lines,(a):a is EnglishDialogueItem['lines'][number]=>record(a)&&text(a.speaker)&&text(a.text))
const dialogueSolution=(v:unknown):v is EnglishDialogueSolution=>record(v)&&text(v.id)&&text(v.answer)
const listeningItem=(v:unknown):v is EnglishListeningItem=>record(v)&&text(v.id)&&text(v.question)&&array(v.options,text)&&v.options.length===3
const listeningSolution=(v:unknown):v is EnglishListeningSolution=>record(v)&&text(v.id)&&integer(v.correctIndex)&&v.correctIndex<3&&text(v.script)
/** One validated boundary from legacy unknown[] tasks to explicit render contracts. */
export function toLocalRenderableTask(task:GeneratedTask):LocalRenderableTask|null{
 if(!isLocalLanguageType(task.type))return null
 const base={id:String(task.id),title:task.title,instruction:task.instruction,...(typeof task.workGridItemOffset==='number'?{workGridItemOffset:task.workGridItemOffset}:{})},items=task.items,solutions=task.solutionItems??[]
 if(task.type==='english_matching'&&items.every(matchingItem)&&solutions.every(matchingSolution))return {...base,type:'english_matching',items,solutionItems:solutions}
 if(task.type==='english_sentences'&&items.every(sentenceItem)&&solutions.every(sentenceSolution))return {...base,type:'english_sentences',items,solutionItems:solutions,deutschNiveau:task.deutschNiveau}
 if(task.type==='english_reading'&&items.every(readingItem)&&solutions.every(readingSolution))return {...base,type:'english_reading',items,solutionItems:solutions}
 if(task.type==='english_dialogue'&&items.every(dialogueItem)&&solutions.every(dialogueSolution))return {...base,type:'english_dialogue',items,solutionItems:solutions,dialogueWordBank:array(task.dialogueWordBank,text)?task.dialogueWordBank:undefined}
 if(task.type==='english_listening'&&items.every(listeningItem)&&solutions.every(listeningSolution))return {...base,type:'english_listening',items,solutionItems:solutions}
 if(task.type==='raetsel_suchsel'&&items.every(suchselItem)&&solutions.every(suchselSolution))return {...base,type:'raetsel_suchsel',items,solutionItems:solutions}
 if(task.type==='raetsel_kreuzwort'&&items.every(crosswordItem)&&solutions.every(crosswordSolution))return {...base,type:'raetsel_kreuzwort',items,solutionItems:solutions}
 throw new Error('Invalid local language/puzzle task payload')
}
