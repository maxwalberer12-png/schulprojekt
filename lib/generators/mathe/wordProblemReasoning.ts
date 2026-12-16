import type { GeneratedTask } from '@/types/tools'
import type { MathDemandMode } from './zerlegungAnforderungsbereiche'
import type { ReasoningItem } from './doubleHalfReasoning'

export const WORD_PROBLEM_REASONING = 'sachaufgaben_entdecken'
export interface WordProblemData { a: number; b: number; total: number }
const blank = (answer: string | number, width = 48) => ({ answer: String(answer), width, height: 40 })

export function generateWordProblemReasoning(count: number, mode: MathDemandMode): GeneratedTask {
  const levels = ['AB_I', 'AB_II', 'AB_III'] as const, counters = { AB_I: 0, AB_II: 0, AB_III: 0 }
  const items: ReasoningItem<WordProblemData>[] = []
  for (let i = 0; i < Math.max(1, Math.min(24, Math.floor(count) || 1)); i++) {
    const level = mode === 'mixed' ? levels[i % 3] : mode, slot = counters[level]++
    const a = 3 + Math.floor(Math.random() * 7), b = 2 + Math.floor(Math.random() * (a - 2)), total = a + b
    const item: ReasoningItem<WordProblemData> = { prefix: `${String.fromCharCode(97 + i)})`, level, variant: '', prompt: '', lines: [], solution: '', space: level === 'AB_I' ? 0 : 128, data: { a, b, total } }
    if (level === 'AB_I') {
      const addition = slot % 2 === 0
      item.variant = addition ? 'join' : 'remove'
      item.prompt = addition ? `In einer Kiste liegen ${a} Bälle. Es kommen ${b} Bälle dazu. Wie viele Bälle sind es dann?` : `In einer Kiste liegen ${total} Bälle. ${a} Bälle werden herausgenommen. Wie viele Bälle bleiben übrig?`
      item.lines = [['Ergebnis:', blank(addition ? total : b), !addition && b === 1 ? 'Ball.' : 'Bälle.']]
      item.solution = addition ? `${a} + ${b} = ${total}. Es sind dann ${total} Bälle.` : `${total} − ${a} = ${b}. Es bleiben ${b} ${b === 1 ? 'Ball' : 'Bälle'} übrig.`
    } else if (level === 'AB_II' && slot % 2 === 0) {
      item.variant = 'compareStories'
      item.prompt = `Geschichte 1: ${a} Bälle liegen in einer Kiste, ${b} kommen dazu. Geschichte 2: ${a} Bälle liegen in einer Kiste, ${b} werden herausgenommen. Notiere für jede Geschichte eine passende Rechnung. Tausche dich mit einem Partnerkind aus: Warum braucht ihr trotz gleicher Zahlen verschiedene Rechenzeichen?`
      item.lines = [['Geschichte 1:', blank(`${a} + ${b} = ${total}`, 320)], ['Geschichte 2:', blank(`${a} − ${b} = ${a - b}`, 320)]]
      item.solution = `Geschichte 1: ${a} + ${b} = ${total}. Geschichte 2: ${a} − ${b} = ${a - b}. Dazulegen vergrößert die Anzahl (+), Herausnehmen verkleinert sie (−). Partneraustausch: Gemeinsam erklären, dass die Handlung (Dazutun vs. Wegnehmen) das Rechenzeichen bestimmt, nicht die Zahlen allein. Passende Zeichnungen oder mündliche Erklärungen gelten.`
    } else if (level === 'AB_II') {
      item.variant = 'storyError'
      item.prompt = `In einer Kiste liegen ${total} Bälle. ${a} Bälle werden herausgenommen. Jemand rechnet ${total} + ${a}. Erkläre den Fehler und notiere eine passende Rechnung. Prüfe deine Antwort mit Plättchen oder einer Zeichnung.`
      item.lines = [['Richtige Rechnung:', blank(`${total} − ${a} = ${b}`, 320)]]
      item.solution = `Richtig: ${total} − ${a} = ${b}. Die Anzahl wird kleiner, weil Bälle herausgenommen werden. Die falsche Plusaufgabe legt weitere Bälle dazu und passt deshalb nicht. Probe durch Wegnehmen oder ${b} + ${a} = ${total}. Andere passende Darstellungen gelten.`
    } else if (slot % 2 === 0) {
      item.variant = 'ownQuestions'; item.space = 208
      item.prompt = `In einer Kiste liegen ${a} rote und ${b} blaue Bälle. Erfinde zwei verschiedene Fragen, die du mit diesen Angaben beantworten kannst. Schreibe oder zeichne die Antworten und passende Rechnungen. Erkläre, welche Angaben du für jede Frage brauchst.`
      item.lines = []
      item.solution = `Mögliche Fragen: Wie viele Bälle sind es insgesamt? ${a} + ${b} = ${total}. Wie viele rote Bälle sind es mehr als blaue? ${a} − ${b} = ${a - b}. Beide Anzahlen werden benötigt. Andere zwei verschiedene, mit den Angaben beantwortbare Fragen mit passenden Antworten, Rechnungen oder Zeichnungen gelten. Nicht auf diese Beispiele festlegen; Erklärung darf mündlich erfolgen.`
    } else {
      item.variant = 'missingInformation'; item.space = 160
      item.prompt = `In einer Kiste liegen ${a} rote und ${b} blaue Bälle. Frage: Wie viel kosten alle Bälle zusammen? Kannst du das sicher berechnen? Erkläre. Ergänze selbst eine fehlende Angabe so, dass du rechnen kannst. Bleibe mit dem Ergebnis bis 20.`
      item.lines = []
      item.solution = `Die Anzahlen verraten keine Preise. Daher ist der Gesamtpreis nicht eindeutig berechenbar. Ein möglicher Zusatz: Jeder Ball kostet 1 €. Dann ${a} + ${b} = ${total}, also ${total} €. Andere vollständige, plausible Preisangaben mit passender Rechnung und Ergebnis bis 20 gelten. Fehlende Preise nicht stillschweigend erfinden; den eigenen Zusatz ausdrücklich nennen. Zeichnung oder mündliche Erklärung ist zulässig.`
    }
    items.push(item)
  }
  return { id: 1, type: WORD_PROBLEM_REASONING, title: `Sachaufgaben untersuchen · ${mode === 'mixed' ? 'AB I–III gemischt' : mode.replace('_', ' ')}`, instruction: 'Lies oder lass dir vorlesen. Nutze Plättchen oder Zeichnungen. Du darfst deine Erklärung erzählen.', items, solutionItems: items.map(item => item.solution) }
}

const scenes = [
  ['Auf dem Hof spielen', 'Kinder', 'kommen dazu', 'gehen rein'],
  ['Auf dem Ast sitzen', 'Vögel', 'fliegen dazu', 'fliegen weg'],
  ['Im Bus sitzen', 'Kinder', 'steigen ein', 'steigen aus'],
  ['Im Teich schwimmen', 'Enten', 'schwimmen dazu', 'schwimmen weg'],
  ['Auf der Wiese stehen', 'Schafe', 'kommen dazu', 'laufen weg'],
  ['Auf der Bank sitzen', 'Kinder', 'setzen sich dazu', 'stehen auf'],
] as const

export function generateStoryPlan(levels: Exclude<MathDemandMode,'mixed'>[]): GeneratedTask {
  const offset = Math.floor(Math.random()*scenes.length)
  const slots = { AB_I: 0, AB_II: 0, AB_III: 0 }
  const items = levels.map((level,i) => {
    const slot = slots[level]++
    const [where, noun, more, less] = scenes[(offset+i)%scenes.length]
    const a = 5 + Math.floor(Math.random()*8)
    const b = 2 + Math.floor(Math.random()*Math.min(a-3,7))
    const total = a+b
    const common = {prefix:String.fromCharCode(97+i)+')', level, plannedDemandLevel:level, data:{a,b,total}}
    if(level==='AB_I'){
      const add = slot%2===0
      const result = add ? total : a
      const equation = add ? `${a} + ${b} = ${total}` : `${total} − ${b} = ${a}`
      return {...common,variant:add?'join':'remove',space:0,
        prompt:`${where} ${add?a:total} ${noun}. ${b} ${add?more:less}. Wie viele ${noun} sind jetzt da?`,
        lines:[['Rechnung',blank(equation,208),'Jetzt sind es',blank(result),noun+'.']],
        solution:`${equation}. Jetzt sind es ${result} ${noun}.`}
    }
    if(level==='AB_II'){
      if(slot%2===0) return {...common,variant:'missingStart',space:64,
        prompt:`${where} einige ${noun}. ${b} ${more}. Jetzt sind es ${total}. Wie viele waren vorher da? Rechne. Du kannst auch zeichnen.`,
        lines:[['Rechnung',blank(`${total} − ${b} = ${a}`,208),'Vorher waren es',blank(a),noun+'.']],
        solution:`Probe: ${a} + ${b} = ${total}. Auch Ergänzen ist richtig.`}
      return {...common,variant:'storyError',space:64,
        prompt:`${where} ${a} ${noun}. ${b} ${less}. Kim rechnet ${a} + ${b}. Streiche das falsche Zeichen durch. Rechne richtig.`,
        lines:[['Rechnung',blank(`${a} − ${b} = ${a-b}`,208),'Es bleiben',blank(a-b),noun+'.']],
        solution:`Es werden weniger. Deshalb passt Minus.`}
    }
    if(slot%2===0) return {...common,variant:'ownQuestions',space:176,
      prompt:`Im Korb sind ${a} Äpfel und ${b} Birnen. Stelle zwei verschiedene Rechenfragen. Erzähle sie. Zeichne oder rechne.`,
      lines:[],solution:`Beispiele: Wie viele Früchte sind es? ${a} + ${b} = ${total}. Wie viele Äpfel sind es mehr? ${a} − ${b} = ${a-b}. Andere passende Fragen und Lösungen gelten auch.`}
    return {...common,variant:'invent',space:176,
      prompt:`Erfinde zu ${total} − ${b} eine Geschichte. Zeichne sie. Was passiert mit den ${b}? Erzähle und rechne.`,
      lines:[],solution:`Beispiel: ${where} ${total} ${noun}. ${b} ${less}. Es bleiben ${a} ${noun}. ${total} − ${b} = ${a}. Andere passende Geschichten gelten auch.`}
  })
  return {id:1,type:'sachaufgaben',title:'Rechengeschichten bis 20',instruction:'Lies oder lass dir vorlesen. Markiere die Zahlen.',items,solutionItems:items.map(x=>x.solution)}
}
