import type { GeneratedTask } from '@/types/tools'
import type { NoCarryInvestigation } from '@/lib/generators/mathe/ohneUebergangAnforderungsbereiche'
const box = <span className="inline-block w-8 h-8 border border-dashed border-slate-500 align-middle" />
export function NoCarryInvestigationBlock({ task, isSolution = false, colorMode = 'color' }: { task: GeneratedTask; isSolution?: boolean; colorMode?: 'color' | 'bw' }) {
  const items = task.items as NoCarryInvestigation[]
  const planned = items[0]?.noCarryPlan
  return <div className={planned ? 'grid grid-cols-4 gap-2 text-base' : 'space-y-4 text-base'}>{items.map((item, index) => <div key={index}
    className={planned ? (item.level === 'AB_I' ? 'flex items-start gap-1 break-inside-avoid' : 'col-span-2 min-w-0 space-y-1 break-inside-avoid') : 'space-y-2 break-inside-avoid'}
    data-math-measure-item={planned ? item.prefix : undefined} data-demand-level={item.level} data-demand-variant={item.variant}>
    <p className="font-semibold">{item.prefix || `${String.fromCharCode(97 + index)})`} {!planned && item.level.replace('_', ' ')}</p>
    {item.variant === 'routine' && <>{!planned && <p>Ergänze die fehlende Zahl.</p>}<p className={planned ? 'text-lg whitespace-nowrap' : 'text-xl'}>{!isSolution && item.missing === 'a' ? box : item.a} {item.operation} {!isSolution && item.missing === 'b' ? box : item.b} = {!isSolution && item.missing === 'result' ? box : item.result}</p></>}
    {item.variant === 'pair' && <div className="space-y-1 text-lg whitespace-nowrap">
      <p>{item.smallA} {item.operation} {item.b} = {isSolution ? item.smallResult : box}</p>
      <p>{item.a} {item.operation} {item.b} = {isSolution ? item.result : box}</p>
    </div>}
    {item.variant === 'allPairs' && <>
      <p>Finde alle Plusaufgaben mit dem Ergebnis {item.result}. Die erste Zahl ist mindestens 10. Auch 0 ist erlaubt. Warum fehlt keine Aufgabe?</p>
      {!isSolution && <div className="grid grid-cols-2 gap-2">{item.examples?.map((_, i) =>
        <p key={i} className="text-lg whitespace-nowrap">{box} + {box} = {item.result}</p>)}</div>}
    </>}
    {item.variant === 'analogy' && <>
      <p>Nutze die kleine Aufgabe für die große. Warum hilft sie dir? Erkläre oder zeichne.</p>
      <p className="text-xl">{item.smallA} {item.operation} {item.b} = {item.smallResult}</p>
      <p className="text-xl">{item.a} {item.operation} {item.b} = {isSolution ? item.result : box}</p>
    </>}
    {item.variant === 'error' && <>
      <p>Streiche das falsche Ergebnis durch. Rechne richtig. Prüfe mit Plättchen.</p>
      <p className="text-xl">{item.a} {item.operation} {item.b} = <span className={isSolution ? 'line-through' : ''}>{item.wrongResult}</span></p>
      {!isSolution && <p className="text-xl">Richtig: {item.a} {item.operation} {item.b} = {box}</p>}
    </>}
    {item.variant === 'ways' && <>
      <p>Zwei Wege für {item.a} + {item.b}:</p>
      <p>Weg 1: {item.smallA} + {item.b} = {item.smallResult}; dann 10 + {item.smallResult} = {item.result}.</p>
      <p>Weg 2: {item.a} + 1 = {item.a + 1}; dann {item.a + 1} + {item.b - 1} = {item.result}.</p>
      <p>Warum führen beide Wege zum selben Ergebnis? Welcher hilft dir mehr? Begründe.</p>
    </>}
    {item.variant === 'claim' && <>
      <p>Behauptung: Ich vergrößere bei einer {item.operation === '+' ? 'Plusaufgabe' : 'Minusaufgabe'} die erste Zahl um 10 und lasse die zweite gleich. Dann {item.claimedDelta ? 'wird das Ergebnis um 10 größer' : 'bleibt das Ergebnis gleich'}.</p>
      <p>Stimmt das immer? Prüfe mit zwei eigenen Aufgabenpaaren. Nutze für die kleine Aufgabe Zahlen und Ergebnisse von 0 bis 9. Bleibe bei der großen ohne Zehnerübergang bis 20. Begründe deine Regel.</p>
      {!isSolution && <div className="grid grid-cols-2 gap-3">{[1, 2].map(n => <div key={n} className="space-y-2"><p>Beispiel {n}: klein</p><p className="text-xl whitespace-nowrap">{box} {item.operation} {box} = {box}</p><p>Erste Zahl um 10 größer:</p><p className="text-xl whitespace-nowrap">{box} {item.operation} {box} = {box}</p></div>)}</div>}
    </>}
    {isSolution && item.level !== 'AB_I' && <p className={colorMode === 'bw' ? '' : 'text-emerald-800'}>{String(task.solutionItems?.[index] || '').replace(/^[a-z]\)\s*/, '')}</p>}
    {!isSolution && item.level !== 'AB_I' && <div aria-label="Platz zum Zeichnen oder Begründen" className={`${item.variant === 'claim' ? 'h-32' : 'h-24'} border-b border-dashed border-slate-400`} />}
  </div>)}</div>
}
