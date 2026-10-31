import type { GeneratedTask } from '@/types/tools'
import type { NoCarryInvestigation } from '@/lib/generators/mathe/ohneUebergangAnforderungsbereiche'
const box = <span className="inline-block w-8 h-8 border border-dashed border-slate-500 align-middle" />
export function NoCarryInvestigationBlock({ task, isSolution = false, colorMode = 'color' }: { task: GeneratedTask; isSolution?: boolean; colorMode?: 'color' | 'bw' }) {
  return <div className="space-y-4 text-base">{(task.items as NoCarryInvestigation[]).map((item, index) => <div key={index} className="space-y-2 break-inside-avoid" data-demand-level={item.level} data-demand-variant={item.variant}>
    <p className="font-semibold">{item.prefix || `${String.fromCharCode(97 + index)})`} {item.level.replace('_', ' ')}</p>
    {item.variant === 'routine' && <><p>Ergänze die fehlende Zahl.</p><p className="text-xl">{!isSolution && item.missing === 'a' ? box : item.a} {item.operation} {!isSolution && item.missing === 'b' ? box : item.b} = {!isSolution && item.missing === 'result' ? box : item.result}</p></>}
    {item.variant === 'analogy' && <>
      <p>Nutze die kleine Aufgabe für die große. Warum hilft sie dir? Erkläre oder zeichne.</p>
      <p className="text-xl">{item.smallA} {item.operation} {item.b} = {item.smallResult}</p>
      <p className="text-xl">{item.a} {item.operation} {item.b} = {isSolution ? item.result : box}</p>
    </>}
    {item.variant === 'error' && <>
      <p>Die Rechnung ist falsch. Verbessere sie. Zeige mit Material, einer Zeichnung oder einer Probe, warum deine Lösung stimmt.</p>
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
    {isSolution && item.variant !== 'routine' && <p className={colorMode === 'bw' ? '' : 'text-emerald-800'}>{String(task.solutionItems?.[index] || '')}</p>}
    {!isSolution && item.variant !== 'routine' && <div aria-label="Platz zum Zeichnen oder Begründen" className={`${item.variant === 'claim' ? 'h-32' : 'h-24'} border-b border-dashed border-slate-400`} />}
  </div>)}</div>
}
