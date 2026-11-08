export type PuzzleLanguage='de'|'en-GB'
export interface Cell{row:number;col:number}
export const DIRECTIONS={E:[0,1],S:[1,0],SE:[1,1],NE:[-1,1],W:[0,-1],N:[-1,0],NW:[-1,-1],SW:[1,-1]} as const
export type Direction=keyof typeof DIRECTIONS
export function normalizePuzzleWords(words:readonly string[],language:PuzzleLanguage):string[]{
 if(language!=='de'&&language!=='en-GB')throw new Error('Alphabet: unbekannte Sprache')
 if(!Array.isArray(words)||!words.length||words.length>20)throw new Error('Wortmenge muss 1–20 Einträge haben')
 const result=words.map(w=>String(w).normalize('NFC').trim().toUpperCase())
 if(result.some(w=>w.length<2||!(language==='de'?/^[A-ZÄÖÜ]+$/:/^[A-Z]+$/).test(w)))throw new Error('Wort enthält unzulässige Alphabet-Zeichen oder ist zu kurz')
 if(new Set(result).size!==result.length)throw new Error('Wort doppelt nach Normalisierung')
 return result
}
export function puzzleSize(size:number){if(!Number.isInteger(size)||size<4||size>20)throw new Error('Rätselgröße muss 4–20 sein');return size}
