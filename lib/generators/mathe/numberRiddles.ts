import type { GeneratedTask } from '@/types/tools'
import type { MathDemandMode } from '@/lib/curriculum/mathe/mathDemand'
import type { ReasoningItem } from './doubleHalfReasoning'

export const NUMBER_RIDDLES = 'zahlenraetsel'
export interface RiddleData {
  kind: 'chain' | 'inverse' | 'conditions' | 'square' | 'own' | 'place'
  digits?: number[]
  start?: number; steps?: { op: '+' | '-' | '·' | ':'; value: number }[]
  result?: number; lower?: number; upper?: number; divisor?: number; remainder?: number
  answer?: number; max: number
}
const rand = (min: number, max: number) => min + Math.floor(Math.random() * (max - min + 1))
const fmt = (n: number) => n.toLocaleString('de-DE')

export function generateNumberRiddles(count: number, mode: MathDemandMode, grade: number, max: number): GeneratedTask {
  if (![1,2,3,4].includes(grade) || ![10,20,100,1000,1000000].includes(max)) throw new Error('Ungültiger Zahlenraum für Zahlenrätsel.')
  const items: ReasoningItem<RiddleData>[] = [], levels = ['AB_I','AB_II','AB_III'] as const
  const counters = { AB_I: 0, AB_II: 0, AB_III: 0 }
  for (let i=0;i<Math.max(1,Math.min(24,Math.floor(count)||1));i++) {
    const level = mode === 'mixed' ? levels[i%3] : mode, slot = counters[level]++
    const item: ReasoningItem<RiddleData> = { prefix: `${String.fromCharCode(97+i)})`, level, variant: '', prompt: '', lines: [], solution: '', space: level === 'AB_I' ? 64 : 144, data: { kind:'chain', max } }
    if (level === 'AB_III') {
      const target = rand(1,max)
      item.variant='ownRiddle';item.data={kind:'own',answer:target,max};item.space=208
      item.prompt=`Erfinde ein Zahlenrätsel mit der Lösung ${fmt(target)} im Zahlenraum 0 bis ${fmt(max)}. Verwende mindestens zwei Hinweise oder Rechenschritte. Schreibe Rätsel und Lösung getrennt auf. Lass ein anderes Kind lösen. Prüft: Passt die Lösung zu jedem Hinweis? Gibt es eine zweite Lösung? Verbessere dein Rätsel so, dass nur die gesuchte Zahl passt, und begründe das.${grade===1 ? ' Du darfst zeichnen oder dein Rätsel diktieren.' : ''}`
      item.solution=`Individuelles Rätsel. Alle Zahlen und Zwischenergebnisse liegen zwischen 0 und ${fmt(max)}. Zielzahl ${fmt(target)} erfüllt jeden Hinweis. Bei Rechenketten muss jeder Schritt stimmen; bei Zahlenbedingungen alle möglichen Zahlen prüfen oder eine eindeutige Eingrenzung begründen. Mindestens zwei Hinweise/Schritte, getrennte Lösung und Partnerprüfung. Andere eindeutige Rätsel gelten; mehrdeutige Rätsel nach der Prüfung verbessern.`
    } else if (grade===4 && level==='AB_II' && slot%4===3) {
      const digits=Array.from({length:6},(_,j)=>rand(j===0?1:0,9)), answer=Number(digits.join(''))
      const names=['Hunderttausender','Zehntausender','Tausender','Hunderter','Zehner','Einer']
      item.variant='placeRiddle';item.data={kind:'place',digits,answer,max}
      item.prompt=`Meine Zahl hat sechs Stellen. Ihre Ziffern haben folgende Beziehungen: Die Hunderttausenderziffer ist ${digits[0]}. ${digits.slice(1).map((digit,j)=>`Die ${names[j+1]}ziffer ist ${Math.abs(digit-digits[j])} ${digit>=digits[j]?'größer':'kleiner'} als die ${names[j]}ziffer.`).join(' ')} Welche Zahl ist es? Notiere die Ziffern in einer Stellenwerttafel und prüfe jeden Hinweis.`
      item.lines=[['Gesuchte Zahl:',{answer:fmt(answer),width:112,height:36}]]
      item.solution=`${fmt(answer)}. Stellenwerttafel HT | ZT | T | H | Z | E: ${digits.join(' | ')}. ${digits.slice(1).map((digit,j)=>`${digits[j]} ${digit>=digits[j]?'+':'−'} ${Math.abs(digit-digits[j])} = ${digit}`).join('; ')}. Die erste Ziffer und jede folgende Ziffer sind eindeutig festgelegt; alle Ziffern liegen zwischen 0 und 9.`
    } else if (level === 'AB_II' && slot%3!==0) {
      if (grade>=3 && slot%3===2) {
        const root=rand(3,10), answer=root*root-1, divisor=root-1, lower=Math.max(0,answer-divisor+1),upper=answer+divisor-1
        item.variant='squareConditions';item.data={kind:'square',answer,divisor,lower,upper,max}
        item.prompt=`Gesucht ist eine ganze Zahl von ${lower} bis ${upper}, einschließlich der Grenzen. Sie gehört zur ${divisor}er-Reihe. Addierst du 1, erhältst du eine Quadratzahl (eine Zahl mal sich selbst). Welche Zahl passt? Prüfe beide Hinweise und erkläre, warum keine zweite Zahl im Bereich passt.`
        item.solution=`${answer}: ${answer} = ${divisor} · ${root+1}; ${answer} + 1 = ${root*root} = ${root} · ${root}. Die Vielfachen von ${divisor} im Bereich prüfen. Die benachbarten Quadratzahlen ${(root-1)**2} und ${(root+1)**2} liegen außerhalb des um 1 erhöhten Bereichs ${lower+1} bis ${upper+1}; daher ist die Lösung eindeutig.`
      } else {
        const divisor=grade===1 ? 2 : rand(2,10), remainder=grade===1 ? rand(0,1) : 0
        const answer=rand(1,Math.floor((max-remainder)/divisor))*divisor+remainder
        const lower=Math.max(0,answer-rand(0,divisor-1)),upper=Math.min(max,lower+divisor-1)
        item.variant='numberConditions';item.data={kind:'conditions',answer,divisor,remainder,lower,upper,max}
        item.prompt=`Gesucht ist eine ganze Zahl von ${fmt(lower)} bis ${fmt(upper)}, einschließlich der Grenzen. ${grade===1 ? `Die Zahl ist ${remainder ? 'ungerade (beim Bilden von Zweierpaaren bleibt 1 übrig)' : 'gerade (du kannst restlos Zweierpaare bilden)'}.` : `Sie gehört zur ${divisor}er-Reihe, ist also ohne Rest durch ${divisor} teilbar.`} Welche Zahl passt? Prüfe alle Zahlen im Bereich und begründe, warum es genau eine Lösung gibt.`
        item.solution=`Nur ${fmt(answer)} passt. ${grade===1 ? `${fmt(answer)} = 2 · ${Math.floor(answer/2)}${remainder ? ' + 1' : ''}. Zweierpaare zeichnen ist eine passende Begründung.` : `${fmt(answer)} : ${divisor} = ${fmt(answer/divisor)} ohne Rest.`} Der Bereich enthält höchstens ${divisor} aufeinanderfolgende ganze Zahlen; davon hat nur diese Zahl den verlangten Rest ${remainder}. Vollständiges Prüfen aller Zahlen im Bereich gilt ebenfalls.`
      }
      item.lines=[['Gesuchte Zahl:',{answer:fmt(item.data.answer!),width:112,height:36}]]
    } else {
      const inverse=level==='AB_II', halve=grade===1 && slot%2===1
      const start=grade===1 ? (halve?2:1)*rand(1,Math.floor(max/2)) : 2*rand(1,Math.floor(max/(grade===2?20:50)))
      const factor=grade===1 ? 2 : rand(2,5), add=rand(1,grade===1?4:20)
      const steps: NonNullable<RiddleData['steps']> = grade===1
        ? halve ? [{op:':',value:2},{op:'-',value:rand(1,start/2)}] : [{op:'·',value:2},{op:'-',value:rand(1,start)}]
        : [{op:'·',value:factor},{op:':',value:2},{op:'+',value:add}]
      if(grade>=3) steps.splice(2,0,{op:'·',value:rand(2,5)})
      let result=start
      const calculations=steps.map(({op,value})=>{const before=result;result=op==='+'?result+value:op==='-'?result-value:op==='·'?result*value:result/value;return grade===1 && (op===':'||op==='·') ? `${op===':'?'Die Hälfte':'Das Doppelte'} von ${before} ist ${result}` : `${fmt(before)} ${op} ${value} = ${fmt(result)}`})
      const words=steps.map(({op,value},j)=>grade===1 && j===0 ? (halve?'Halbiere.':'Verdopple.') : op==='+'?`Addiere ${value}.`:op==='-'?`Ziehe ${value} ab.`:op==='·'?`Multipliziere mit ${value}.`:`Teile durch ${value}.`).join(' ')
      item.variant=inverse?'backwards':'wordChain';item.data={kind:inverse?'inverse':'chain',start,steps,result,max}
      item.prompt=inverse?`Ich denke mir eine ganze Zahl. ${words} Am Ende erhalte ich ${fmt(result)}. Welche Zahl habe ich mir gedacht? Rechne rückwärts und prüfe vorwärts.`:`Beginne mit ${fmt(start)}. ${words} Rechne Schritt für Schritt mit dem jeweiligen Ergebnis weiter. Welche Zahl erhältst du? Notiere auch die Zwischenergebnisse.`
      item.lines=[[inverse?'Anfangszahl:':'Ergebnis:',{answer:fmt(inverse?start:result),width:112,height:36}]]
      const reverse=steps.slice().reverse().map(({op,value})=>grade===1 && (op==='·'||op===':') ? (op==='·'?'halbieren':'verdoppeln') : `${op==='+'?'−':op==='-'?'+':op==='·'?':':'·'} ${value}`).join(', dann ')
      item.solution=`${inverse?`Rückwärts bei ${fmt(result)} beginnen: ${reverse}. Anfangszahl ${fmt(start)}. Vorwärtsprobe: `:''}${calculations.join('; ')}. ${inverse?'Jeder Schritt ist umkehrbar, deshalb ist die Anfangszahl eindeutig.':'Die Schritte in der angegebenen Reihenfolge ausführen.'}`
    }
    items.push(item)
  }
  return {id:1,type:NUMBER_RIDDLES,title:`Zahlenrätsel · Klasse ${grade} · ${mode==='mixed'?'AB I–III gemischt':mode.replace('_',' ')}`,instruction:`Rechne und prüfe genau. Zahlenraum: 0 bis ${fmt(max)}. Nutze die freien Flächen für deine Schritte und Begründungen.`,items,solutionItems:items.map(item=>item.solution)}
}

type RiddleLevel = Exclude<MathDemandMode,'mixed'>
export function generateFirstGradePuzzlePlan(type: 'zahlenraetsel' | 'kopfrechnen', levels: RiddleLevel[], max: number): GeneratedTask {
  const mental = type === 'kopfrechnen'
  const field = (answer: number) => ({answer:String(answer),width:44,height:36})
  const offset = rand(0,max-1)
  const counters = { AB_I:0, AB_II:0, AB_III:0 }
  const items = levels.map((level,i)=>{
    const slot = counters[level]++
    const prefix = String.fromCharCode(97+i)+')'
    const common = {prefix,level,plannedDemandLevel:level,puzzlePlan:true,space:0}
    const target = 1+(offset+slot)%max
    if(level==='AB_III'){
      if(mental){
        const sum = max-((offset+slot)%4)
        const pairs = Array.from({length:Math.floor(sum/2)+1},(_,x)=>[x,sum-x])
        return {...common,variant:'pairs',prompt:`Finde alle Plusaufgaben mit dem Ergebnis ${sum}. Auch 0 zählt. Schreibe die kleinere Zahl zuerst. Gleiche Zahlen sind erlaubt. Warum fehlt keine Aufgabe?`,
          lines:pairs.map(([a,b])=>[field(a),'+',field(b),'= '+sum]),space:64,
          solution:`Die erste Zahl geht von 0 bis ${Math.floor(sum/2)}. Danach würden sich die Paare nur umdrehen.`}
      }
      const step = target===max ? -1 : 1
      return {...common,variant:'own',prompt:`Meine Zahl ist ${target}. Erfinde zwei Tipps. Nur diese Zahl soll passen. Zeichne oder schreibe. Lass ein anderes Kind raten. Warum passt nur eine Zahl?`,
        lines:[],space:144,solution:`Beispiel: Meine Zahl ist ${target%2?'ungerade':'gerade'}. Sie ist der ${step===1?'Vorgänger':'Nachfolger'} von ${target+step}. Nur ${target} passt. Andere eindeutige Tipps gelten auch.`}
    }
    const subtract = (slot+offset)%2===1
    const a = 1+((offset+Math.floor(slot/2))%(max-1))
    const b = rand(1,max-a)
    const start = subtract ? a+b : a
    const middle = subtract ? a : a+b
    const sign = subtract ? '−' : '+'
    const inverse = level==='AB_II'
    if(mental){
      return {...common,variant:inverse?'missing':'calculate',
        prompt:inverse?'Welche Zahl fehlt? Prüfe mit der Umkehraufgabe.':'',
        lines:inverse?[[field(start),sign+' '+b+' = '+middle],[String(middle),subtract?'+':'−',String(b),'=',field(start)]]:[[start+' '+sign+' '+b+' =',field(middle)]],
        solution:`${start} ${sign} ${b} = ${middle}`}
    }
    if(inverse && slot%2===1){
      const other = target===max ? target-1 : target+1
      const low = Math.min(target,other)
      return {...common,variant:'choose',prompt:`Welche Zahl ist ${target%2?'ungerade':'gerade'}? Kreise ein. Zeichne Zweierpaare.`,
        lines:[[low+'     oder     '+(low+1)]],space:88,
        solution:`${target} passt. ${Math.floor(target/2)} Paare, ${target%2?'ein Punkt bleibt übrig':'kein Punkt bleibt übrig'}.`}
    }
    const c = rand(1,subtract?max-middle:middle)
    const end = subtract?middle+c:middle-c
    const second = subtract?'+':'−'
    return {...common,variant:inverse?'backwards':'chain',prompt:inverse?'Welche Zahl stand am Anfang? Rechne zurück.':'',
      lines:[[inverse?field(start):String(start),'→ '+sign+' '+b+' →',field(middle),'→ '+second+' '+c+' →',inverse?String(end):field(end)]],
      solution:`${start} ${sign} ${b} = ${middle}, ${middle} ${second} ${c} = ${end}`}
  })
  return {id:1,type,title:(mental?'Kopfrechnen':'Zahlenrätsel')+' bis '+max,
    instruction:mental?'Ergänze die fehlenden Zahlen.':`Folge den Pfeilen. Beispiel: 3 → + 2 → 5 → − 1 → 4`,
    items,solutionItems:items.map(x=>x.solution)}
}
