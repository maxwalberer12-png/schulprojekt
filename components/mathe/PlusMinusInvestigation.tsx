import type { GeneratedTask } from '@/types/tools'
import type { PlusMinusInvestigation } from '@/lib/generators/mathe/plusminusAnforderungsbereiche'
import { balancedDemandSpans } from '@/lib/mathTaskDemandPlan'

const box = <span className="inline-block w-8 h-8 border border-dashed border-slate-500 align-middle" />
const inlineReasoning = <div role="group" aria-label="Platz zum Zeichnen oder Begründen"
  className="min-h-10 min-w-32 flex-1 border-b border-dashed border-slate-400" />

function CounterClaim({ item, solution }: { item: PlusMinusInvestigation; solution: boolean }) {
  const plus = item.operation === '+'
  const change = item.change!
  const claim = item.claimedChange!
  const example = item.examples![0]
  return <>
    <p><strong>{item.prefix} </strong>{plus
      ? <>Lege zwei Gruppen. Lege zu jeder Gruppe {change} Plättchen dazu.</>
      : <>Lege Plättchen und nimm einige weg. Lege beim zweiten Versuch {change} mehr hin und nimm auch {change} mehr weg.</>}</p>
    <p>{item.discoverRule ? 'Wie ändert sich das Ergebnis? Finde eine Regel und zeig, warum sie immer gilt.'
      : <>Mia sagt: „{claim === 0 ? 'Es bleiben gleich viele Plättchen.' : `Jetzt sind es ${claim} mehr.`}“ Stimmt das immer? Zeig, warum.</>}</p>
    {!solution && <p className="text-sm">Bleib bei höchstens 10 Plättchen. Zeichne oder schreibe.</p>}
    <div className="grid grid-cols-2 gap-3">
      {[
        ['Vorher', example.a, example.b, example.result],
        ['Nachher', example.changedA, example.changedB, example.changedResult],
      ].map(([label, a, b, result]) => <div key={label}>
        <p className="text-sm font-semibold">{label}</p>
        <div className="min-h-12 rounded border border-slate-400 px-2 py-1">
          {solution && <p>{a} {plus ? '+' : '−'} {b} = {result}</p>}
        </div>
      </div>)}
    </div>
    {solution
      ? <p>{!item.discoverRule && <strong>{claim === item.actualChange ? 'Mia hat recht.' : 'Mia irrt sich.'} </strong>}{plus
        ? `Zu beiden Gruppen kommen je ${change} dazu. Zusammen sind es immer ${item.actualChange} mehr.`
        : `Es kommen ${change} dazu, und genau so viele werden zusätzlich weggenommen. Deshalb bleiben gleich viele übrig.`}</p>
      : <div aria-label="Platz für die Begründung" className="h-8 border-b border-dashed border-slate-400" />}
  </>
}

export function PlusMinusInvestigationBlock({ task, isSolution = false, colorMode = 'color', planned = false }: {
  task: GeneratedTask; isSolution?: boolean; colorMode?: 'color' | 'bw'; planned?: boolean
}) {
  const items = task.items as PlusMinusInvestigation[]
  const spans = planned ? balancedDemandSpans(task.type || 'kopfrechnen', items, task.rowDensity) : []
  return <div data-self-managed-grid={planned ? 'true' : undefined} className={planned ? 'grid gap-2 text-base' : 'space-y-4 text-base'}
    style={planned ? { gridTemplateColumns: 'repeat(12, minmax(0, 1fr))' } : undefined}>
    {items.map((item, index) => <div key={index}
      style={planned ? { gridColumn: `span ${spans[index]}` } : undefined}
      className={planned ? (item.variant === 'routine' ? 'flex items-center gap-2 break-inside-avoid' : 'min-w-0 space-y-1 break-inside-avoid') : 'space-y-2 break-inside-avoid'}
      data-math-measure-item={planned ? item.prefix : undefined} data-demand-level={item.level} data-demand-variant={item.variant}>
      {(!planned || item.variant === 'routine') &&
        <p className="font-semibold">{item.prefix || `${String.fromCharCode(97 + index)})`} {!planned && item.level.replace('_', ' ')}</p>}
      {item.variant === 'routine' && <>
        {!planned && <p>Ergänze die fehlende Zahl.</p>}
        <p className="text-xl">{!isSolution && item.missing === 'a' ? box : item.a} {item.operation} {!isSolution && item.missing === 'b' ? box : item.b} = {!isSolution && item.missing === 'result' ? box : item.result}</p>
      </>}
      {item.variant === 'inverse' && <>
        <p>{planned && <strong>{item.prefix} </strong>}Rechne zurück. Zeige mit Pfeilen, wo die Zahlen wieder vorkommen.</p>
        <div className={planned ? 'flex flex-wrap items-center gap-x-8 gap-y-1' : 'space-y-2'}>
        <p className="text-xl">{item.a} + {item.b} = {item.result}</p>
        <p className="text-xl">{item.result} − {item.a} = {isSolution ? item.b : box}</p>
        {planned && !isSolution && inlineReasoning}
        </div>
      </>}
      {item.variant === 'neighbor' && <>
        <p><strong>{item.prefix} </strong>Nutze die erste Rechnung. Was ändert sich am Ergebnis? Erkläre oder zeichne.</p>
        <div className="flex flex-wrap items-center gap-x-8 gap-y-1">
          <p className="text-xl">{item.a} {item.operation} {item.b} = {item.result}</p>
          <p className="text-xl">{item.a} {item.operation} {item.b + 1} = {isSolution ? item.result + (item.operation === '-' ? -1 : 1) : box}</p>
          {!isSolution && inlineReasoning}
        </div>
      </>}
      {item.variant === 'error' && <>
        <p>{planned && <strong>{item.prefix} </strong>}Verbessere die falsche Rechnung. Zeige mit einer Zeichnung, mit Plättchen oder einer Probe, warum deine Lösung stimmt.</p>
        <div className={planned ? 'flex flex-wrap items-center gap-x-8 gap-y-1' : 'space-y-2'}>
        <p className="text-xl">{item.a} {item.operation} {item.b} = <span className={isSolution ? 'line-through' : ''}>{item.wrongResult}</span></p>
        {!isSolution && <p className="text-xl">Richtig: {item.a} {item.operation} {item.b} = {box}</p>}
        {planned && !isSolution && inlineReasoning}
        </div>
      </>}
      {item.variant === 'compare' && <>
        <p>{planned && <strong>{item.prefix} </strong>}Zwei Wege für {item.a} + {item.b}:</p>
        <p>Weg 1: {item.a} + 1 = {item.a + 1}; danach {item.a + 1} + {item.b - 1} = {item.result}.</p>
        <p>Weg 2: Zahlen vertauschen: {item.b} + {item.a} = {item.result}.</p>
        <p>Warum führen beide Wege zum selben Ergebnis? Welcher Weg hilft dir mehr? Begründe oder zeichne.</p>
      </>}
      {item.variant === 'claim' && planned && <CounterClaim item={item} solution={isSolution} />}
      {item.variant === 'claim' && !planned && <>
        <p>Behauptung: Wenn ich bei einer {item.operation === '+' ? 'Plusaufgabe' : 'Minusaufgabe'} beide Zahlen um {item.change} vergrößere, {item.claimedChange === 0 ? 'bleibt das Ergebnis gleich' : `wird das Ergebnis um ${item.claimedChange} größer`}.</p>
        <p>Stimmt das immer? Prüfe mit zwei eigenen Beispielen. Bleibe mit allen Zahlen und Ergebnissen zwischen 0 und 10. Begründe deine Regel.</p>
        {!isSolution && <div className="grid grid-cols-2 gap-3">
          {[1, 2].map(n => <div key={n} className="space-y-2">
            <p>Beispiel {n}: vorher</p><p className="text-xl whitespace-nowrap">{box} {item.operation} {box} = {box}</p>
            <p>Beide Zahlen um {item.change} größer:</p><p className="text-xl whitespace-nowrap">{box} {item.operation} {box} = {box}</p>
          </div>)}
        </div>}
      </>}
      {planned && item.variant === 'claim' ? null : isSolution && item.variant !== 'routine' ? <p className={colorMode === 'bw' ? 'text-black' : 'text-emerald-800'}>{String(task.solutionItems?.[index] || '')}</p>
        : !isSolution && item.variant !== 'routine' && !(planned && (item.variant === 'inverse' || item.variant === 'error' || item.variant === 'neighbor')) &&
          <div aria-label="Platz zum Zeichnen oder Begründen" className={`${planned ? 'h-10' : (item.variant === 'claim' ? 'h-32' : 'h-24')} border-b border-dashed border-slate-400`} />}
    </div>)}
  </div>
}
