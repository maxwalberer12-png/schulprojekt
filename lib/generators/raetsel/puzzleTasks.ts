import type {SuchselResult} from './suchsel'
import type {CrosswordResult} from './kreuzwort'
export interface SuchselTask{id:string;type:'raetsel_suchsel';title:string;instruction:string;items:Omit<SuchselResult,'solution'>[];solutionItems:SuchselResult['solution'][]}
export interface KreuzwortTask{id:string;type:'raetsel_kreuzwort';title:string;instruction:string;items:Omit<CrosswordResult,'solution'>[];solutionItems:CrosswordResult['solution'][]}
export type PuzzleTask=SuchselTask|KreuzwortTask
