import type { GeneratedTask } from '@/types/tools'
import type { MathDemandMode } from './zerlegungAnforderungsbereiche'
import type { ReasoningItem, ReasoningSegment } from './doubleHalfReasoning'
export const CARRY_REASONING = 'zehneruebergang_entdecken'
export interface CarryFact { a: number; b: number; op: '+' | '-'; result: number; first: number; rest: number }
export interface CarryData { fact: CarryFact; examples?: CarryFact[]; useWhole?: boolean; wrong?: number; choices?: number[]; correct?: number }
export function carryFacts(op: '+' | '-'): CarryFact[] {
  const facts: CarryFact[] = []
  for (let a = op === '+' ? 1 : 11; a <= (op === '+' ? 9 : 18); a++) for (let b = 1; b <= 9; b++) {
    const result = op === '+' ? a + b : a - b, first = op === '+' ? 10 - a : a - 10, rest = b - first
    if (rest > 0 && (op === '+' ? result > 10 && result <= 20 : result >= 0 && result < 10)) facts.push({ a, b, op, result, first, rest })
  }
  return facts
}
const rand = (max: number) => Math.floor(Math.random() * (max + 1))
const blank = (n: number | string): ReasoningSegment => ({ answer: String(n) })
export function generateCarryReasoning(count: number, mode: MathDemandMode, plan?: Level[]): GeneratedTask {
  const items: ReasoningItem<CarryData>[] = [], levels = ['AB_I', 'AB_II', 'AB_III'] as const, counters = { AB_I: 0, AB_II: 0, AB_III: 0 }
  for (let i = 0; i < Math.max(1, Math.min(24, Math.floor(count) || 1)); i++) {
    const level = plan?.[i] ?? (mode === 'mixed' ? levels[i % 3] : mode), slot = counters[level]++
    const op = (plan ? i : level === 'AB_II' ? Math.floor(slot / 3) : slot) % 2 ? '-' : '+', pool = carryFacts(op)
    const available = plan ? pool.filter(f => !items.some(x=>x.data.fact.op===op && x.data.fact.a===f.a && x.data.fact.b===f.b)) : pool
    const f = available[rand(available.length - 1)]
    const item: ReasoningItem<CarryData> = { prefix: `${String.fromCharCode(97 + i)})`, level, variant: 'routine', prompt: '', lines: [], solution: '', space: level === 'AB_I' ? 0 : 96, data: { fact: f } }
    if (level === 'AB_I') {
      item.prompt = 'Rechne zuerst bis zur 10 und dann mit dem Rest weiter. Ergänze die Zerlegung und die Rechnung.'
      item.lines = [[`${f.a} ${op} ${f.b} =`, blank(f.result)], [`${f.b} =`, blank(f.first), '+', blank(f.rest)], [`${f.a} ${op}`, blank(f.first), '= 10'], [`10 ${op}`, blank(f.rest), '=', blank(f.result)]]
      item.solution = `${f.b} wird in ${f.first} und ${f.rest} zerlegt. ${f.a} ${op} ${f.first} = 10; 10 ${op} ${f.rest} = ${f.result}.`
    } else if (level === 'AB_II' && slot % 3 === 0) {
      item.variant = 'compare'
      item.prompt = 'Vergleiche die zwei Wege. Warum führen sie zum selben Ergebnis? Welcher hilft dir mehr? Begründe oder zeichne.'
      item.lines = [[`Aufgabe: ${f.a} ${op} ${f.b}`], [`Weg 1: ${f.a} ${op} ${f.first} = 10; dann 10 ${op} ${f.rest} = ${f.result}.`], [op === '+' ? `Weg 2: 10 + ${f.b} = ${10 + f.b}; dann ${10 + f.b} − ${f.first} = ${f.result}.` : `Weg 2: Ergänzen: ${f.b} + ${f.result} = ${f.a}; also ${f.a} − ${f.b} = ${f.result}.`]]
      item.solution = op === '+' ? `Beide Wege ergeben ${f.result}. Weg 1 zerlegt den zweiten Summanden. Weg 2 rechnet zunächst mit ${f.first} zu viel und nimmt diese ${f.first} wieder weg. Eine begründete persönliche Wahl ist zulässig.` : `Beide Wege ergeben ${f.result}. Weg 1 zerlegt die wegzunehmende Zahl. Weg 2 bestimmt, wie viel von ${f.b} bis ${f.a} fehlt. Die persönliche Wahl und passende Material-/Zeichen-Erklärungen sind offen.`
    } else if (level === 'AB_II' && slot % 3 === 1) {
      const wrong = op === '+' ? 10 + f.b : 10 - f.b
      item.variant = 'error'; item.data.wrong = wrong
      item.prompt = 'In diesem Rechenweg steckt ein Fehler. Finde ihn, verbessere den zweiten Schritt und erkläre, was schon gerechnet wurde.'
      item.lines = [[`Fehlerhafter Weg: ${f.a} ${op} ${f.first} = 10; dann 10 ${op} ${f.b} = ${wrong}.`], [`Richtig weiter: 10 ${op}`, blank(f.rest), '=', blank(f.result)]]
      item.solution = `Im ersten Schritt wurden ${f.first} bereits ${op === '+' ? 'hinzugerechnet' : 'weggenommen'}. Von ${f.b} bleiben ${f.rest}. Nur mit diesem Rest wird weitergerechnet: 10 ${op} ${f.rest} = ${f.result}. Der gezeigte zweite Schritt verwendet einen Teil doppelt.`
    } else if (level === 'AB_II') {
      const choices = [f.first, 0, f.first + 1]
      for (let j = choices.length - 1; j > 0; j--) { const k = rand(j); [choices[j], choices[k]] = [choices[k], choices[j]] }
      const correct = choices.indexOf(f.first)
      item.variant = 'choose'; item.data.choices = choices; item.data.correct = correct
      item.prompt = `Welche Zerlegung hilft bei ${f.a} ${op} ${f.b}, im ersten Schritt genau zur 10 zu kommen? Wähle und begründe. Warum passen die anderen ersten Schritte nicht?`
      item.lines = [...choices.map((v, j) => [`${String.fromCharCode(65 + j)}: ${f.b} = ${v} + ${f.b - v}`]), ['Passende Zerlegung:', blank(String.fromCharCode(65 + correct))]]
      item.solution = `Zerlegung ${String.fromCharCode(65 + correct)}: ${f.b} = ${f.first} + ${f.rest}, denn ${f.a} ${op} ${f.first} = 10. Die anderen ersten Teile führen zu ${op === '+' ? f.a : f.a} und ${op === '+' ? 11 : 9}, nicht zur 10. Zeichnungen und mündliche Begründungen gelten ebenfalls.`
    } else {
      const first = pool.splice(rand(pool.length - 1), 1)[0], second = pool[rand(pool.length - 1)], useWhole = !!rand(1)
      item.variant = 'claim'; item.space = 128; item.data.examples = [first, second]; item.data.useWhole = useWhole
      item.prompt = `Behauptung: Wenn ich ${op === '+' ? 'bei Plus' : 'bei Minus'} zuerst bis zur 10 rechne, muss ich danach ${useWhole ? 'noch einmal mit der ganzen zweiten Zahl' : 'nur mit dem übrig gebliebenen Teil der zweiten Zahl'} weiterrechnen. Stimmt das immer? Wähle zwei eigene ${op === '+' ? 'Plusaufgaben mit einstelligen Zahlen und Ergebnis über 10' : 'Minusaufgaben: Startzahl 11–18, zweite Zahl einstellig und Ergebnis unter 10'}. Bleibe bis 20. Prüfe und begründe deine Regel.`
      item.lines = [first, second].flatMap((e, j) => [[`Beispiel ${j + 1}:`, blank(e.a), op, blank(e.b), '=', blank(e.result)], ['Bis zur 10 brauche ich:', blank(e.first), '; Rest:', blank(e.rest)]])
      item.solution = `Die Behauptung ist ${useWhole ? 'falsch' : 'richtig'}. Der erste Teil der zweiten Zahl wurde schon verwendet. Würde man die ganze zweite Zahl nochmals verwenden, würde dieser Teil doppelt gerechnet. Beispiele: ${[first, second].map(e => `${e.a} ${op} ${e.b} = ${e.result}; ${e.b} = ${e.first} + ${e.rest}`).join(' | ')}. Andere zulässige Beispiele und Zeichnungen/Materialhandlungen gelten. Zwei Beispiele allein ersetzen die Begründung nicht.`
    }
    if (plan && item.variant === 'routine') item.prompt = 'Zerlege die zweite Zahl. Rechne zuerst bis 10.'
    if (plan && item.variant === 'compare') item.prompt = 'Markiere deinen Lieblingsweg. Zeige, warum beide Wege passen.'
    if (plan && item.variant === 'error') item.prompt = `Rechne ${f.a} ${op} ${f.b}. Streiche den Fehler durch. Rechne richtig weiter.`
    items.push(item)
  }
  return { id: 1, type: CARRY_REASONING, title: `Zehnerübergang untersuchen · ${mode === 'mixed' ? 'AB I–III gemischt' : mode.replace('_', ' ')}`, instruction: 'Nutze Rechenwege und begründe. Du darfst zeichnen, Material nutzen oder deine Erklärung erzählen.', items, solutionItems: items.map(x => x.solution) }
}

type Level = Exclude<MathDemandMode, 'mixed'>

function family(level: Level, a: number, b: number) {
  const sum = a + b
  const lines = [[a,'+',b,sum],[b,'+',a,sum],[sum,'−',a,b],[sum,'−',b,a]] as const
  if (level === 'AB_I') return {
    prompt: 'Ergänze die vier Rechnungen.',
    lines: lines.map(([x,op,y,z])=>[x+' '+op+' '+y+' =',blank(z)]),
    solution: lines.map(([x,op,y,z])=>x+' '+op+' '+y+' = '+z).join(', '),
  }
  if (level === 'AB_II') return {
    prompt: 'Nutze die Plusaufgabe. Warum gehören beide Minusaufgaben dazu?',
    lines: [[a+' + '+b+' = '+sum],[sum+' − '+a+' =',blank(b)],[sum+' − '+b+' =',blank(a)]],
    solution: sum+' besteht aus '+a+' und '+b+'. Nimmst du einen Teil weg, bleibt der andere.',
  }
  const target = Math.min(sum,15)
  const pairs = Array.from({length:9},(_,i)=>i+1).filter(x=>x<target-x && target-x<=9)
  return {
    prompt: 'Finde alle Paare mit der Summe '+target+'. Nimm zwei verschiedene Zahlen von 1 bis 9. Beginne mit der kleineren. Rechne auch zurück. Fehlt noch ein Paar?',
    lines: pairs.map(x=>[blank(x),'+',blank(target-x),'= '+target,'und',target+' −',blank(x),'=',blank(target-x)]),
    solution: 'Die kleinere Zahl geht von '+pairs[0]+' bis '+pairs[pairs.length-1]+'. Davor wäre die andere Zahl zweistellig. Danach wären beide gleich oder vertauscht.',
  }
}

function diagram(wall: boolean, level: Level, index: number) {
  const build = (a:number,b:number,c:number) => [a,b,c,a+b,b+c,wall ? a+2*b+c : a+c]
  const a = 5 + index%4, b = 6 - index%4, c = 1 + Math.floor(index/4)%3
  const first = wall ? build(a-1,1,b-1) : build(a,b,c)
  if (level === 'AB_I') return {
    diagrams:[first.map((v,i)=>i<3?v:null)], answers:[first], prompt:'', reason:'',
  }
  if (level === 'AB_II') {
    const next = build(first[0]+1,first[1],first[2])
    return {
      prompt: wall ? 'Unten links kommt 1 dazu. Ergänze die Mauer. Warum wächst die Spitze um 1?' :
        'Oben kommt 1 dazu. Ergänze die Seiten. Welche beiden Summen wachsen? Warum?',
      diagrams:[first,next.map((v,i)=>i<3?v:null)], answers:[first,next],
      reason: wall ? 'Nur der linke Stein darüber wächst um 1. Deshalb wächst die Spitze um 1.' :
        'Die obere Zahl gehört zur linken und zur rechten Seite. Beide Summen wachsen um 1. Unten bleibt alles gleich.',
    }
  }
  if (wall) {
    const roof = 12 + index%4
    const answers = Array.from({length:19-roof},(_,i)=>build(roof-10+i,1,8-i))
    return {
      prompt:'Finde alle Mauern mit Spitze '+roof+' und unten in der Mitte 1. Beide Steine darüber sind kleiner als 10. Vertauschte Mauern zählen extra. Begründe.',
      diagrams:[[null,1,null,null,null,roof]], examples:answers.length, answers,
      reason:'Die Mitte zählt zweimal. Außen bleiben zusammen '+(roof-2)+'. Jede Außenzahl ist höchstens 8. Links geht also jede Zahl von '+(roof-10)+' bis 8.',
    }
  }
  const top = 7 + index%3, low = 11-top
  return {
    prompt:'Oben steht '+top+'. Finde zwei verschiedene Dreiecke mit einstelligen Eckzahlen. Nur links und rechts soll die Summe über 10 liegen. Wie wählst du die unteren Zahlen?',
    diagrams:[[top,null,null,null,null,null]], examples:2, answers:[build(top,low,low),build(top,low,low+1)],
    reason:'Beide unteren Zahlen müssen mindestens '+low+' sein. Zusammen dürfen sie höchstens 10 ergeben. Andere passende Dreiecke gelten auch.',
  }
}

export function generateCarryPlan(type: string, levels: Level[]): GeneratedTask {
  const start = rand(11)
  if (type === 'zahlenmauern' || type === 'rechendreiecke') {
    const wall = type === 'zahlenmauern'
    const entries = levels.map((level,i)=>diagram(wall,level,start+i))
    return {id:1,type,title:wall?'Zahlenmauern':'Rechendreiecke',
      instruction:wall?'Addiere benachbarte Steine. Schreibe die Summe darüber.':'Addiere die beiden Eckzahlen jeder Seite.',
      items:entries.map(({reason:_reason,...entry},i)=>({...entry,prefix:String.fromCharCode(97+i)+')',plannedDemandLevel:levels[i]})),
      solutionItems:entries.map(entry=>entry.reason || entry.answers[0].slice(3).join(', '))}
  }
  if (type !== 'zehnerstopp' && type !== 'aufgabenfamilien') throw new Error('Unbekannte Karte zum Zehnerübergang')
  const base = generateCarryReasoning(levels.length,'mixed',levels)
  const pairs = carryFacts('+').filter(f=>f.a<f.b)
  const items = (base.items as ReasoningItem<CarryData>[]).map((item,i)=>{
    const level = levels[i], f = pairs[(start+i)%pairs.length]
    const content = type==='zehnerstopp' ? item : {
      ...family(level,f.a,f.b), prefix:item.prefix, level, variant:'family', space:level==='AB_I'?0:96,
    }
    return {...content,plannedDemandLevel:level,carryPlan:true}
  })
  let instruction = 'Nutze Plus und Minus.'
  if (type === 'zehnerstopp') {
    instruction = 'Rechne über die 10.'
    if (levels.includes('AB_I')) {
      const facts = (base.items as ReasoningItem<CarryData>[]).map(x=>x.data.fact)
      const op = facts[levels.indexOf('AB_I')].op
      const example = carryFacts(op).find(e=>!facts.some(f=>f.op===op && f.a===e.a && f.b===e.b))!
      const sign = op === '+' ? '+' : '−'
      instruction = `Beispiel für ${example.a} ${sign} ${example.b}  →  ${example.b} = ${example.first} + ${example.rest}  →  ${example.a} ${sign} ${example.first} = 10  →  10 ${sign} ${example.rest} = ${example.result}`
    }
  }
  return {id:1,type,title:type==='zehnerstopp'?'Zehnerstopp':'Aufgabenfamilien',
    instruction,items,solutionItems:items.map(x=>x.solution)}
}
