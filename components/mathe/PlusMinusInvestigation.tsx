import type { GeneratedTask } from '@/types/tools'
import type { PlusMinusInvestigation } from '@/lib/generators/mathe/plusminusAnforderungsbereiche'

const box = <span className="inline-block w-8 h-8 border border-dashed border-slate-500 align-middle" />

export function PlusMinusInvestigationBlock({ task, isSolution = false, colorMode = 'color' }: {
  task: GeneratedTask; isSolution?: boolean; colorMode?: 'color' | 'bw'
}) {
  return <div className="space-y-4 text-base">
    {(task.items as PlusMinusInvestigation[]).map((item, index) => <div key={index} className="space-y-2 break-inside-avoid" data-demand-level={item.level} data-demand-variant={item.variant}>
      <p className="font-semibold">{item.prefix || `${String.fromCharCode(97 + index)})`} {item.level.replace('_', ' ')}</p>
      {item.variant === 'routine' && <>
        <p>Ergänze die fehlende Zahl.</p>
        <p className="text-xl">{!isSolution && item.missing === 'a' ? box : item.a} {item.operation} {!isSolution && item.missing === 'b' ? box : item.b} = {!isSolution && item.missing === 'result' ? box : item.result}</p>
      </>}
      {item.variant === 'inverse' && <>
        <p>Nutze die Plusaufgabe für die Minusaufgabe. Warum passen die Aufgaben zusammen? Erkläre oder zeichne.</p>
        <p className="text-xl">{item.a} + {item.b} = {item.result}</p>
        <p className="text-xl">{item.result} − {item.a} = {isSolution ? item.b : box}</p>
      </>}
      {item.variant === 'error' && <>
        <p>Diese Rechnung ist falsch. Verbessere sie. Zeige mit einer Zeichnung, mit Plättchen oder einer Probe, warum deine Lösung stimmt.</p>
        <p className="text-xl">{item.a} {item.operation} {item.b} = <span className={isSolution ? 'line-through' : ''}>{item.wrongResult}</span></p>
        {!isSolution && <p className="text-xl">Richtig: {item.a} {item.operation} {item.b} = {box}</p>}
      </>}
      {item.variant === 'compare' && <>
        <p>Zwei Wege für {item.a} + {item.b}:</p>
        <p>Weg 1: {item.a} + 1 = {item.a + 1}; danach {item.a + 1} + {item.b - 1} = {item.result}.</p>
        <p>Weg 2: Zahlen vertauschen: {item.b} + {item.a} = {item.result}.</p>
        <p>Warum führen beide Wege zum selben Ergebnis? Welcher Weg hilft dir mehr? Begründe oder zeichne.</p>
      </>}
      {item.variant === 'claim' && <>
        <p>Behauptung: Wenn ich bei einer {item.operation === '+' ? 'Plusaufgabe' : 'Minusaufgabe'} beide Zahlen um {item.change} vergrößere, {item.claimedChange === 0 ? 'bleibt das Ergebnis gleich' : `wird das Ergebnis um ${item.claimedChange} größer`}.</p>
        <p>Stimmt das immer? Prüfe mit zwei eigenen Beispielen. Bleibe mit allen Zahlen und Ergebnissen zwischen 0 und 10. Begründe deine Regel.</p>
        {!isSolution && <div className="grid grid-cols-2 gap-3">
          {[1, 2].map(n => <div key={n} className="space-y-2">
            <p>Beispiel {n}: vorher</p><p className="text-xl whitespace-nowrap">{box} {item.operation} {box} = {box}</p>
            <p>Beide Zahlen um {item.change} größer:</p><p className="text-xl whitespace-nowrap">{box} {item.operation} {box} = {box}</p>
          </div>)}
        </div>}
      </>}
      {isSolution && item.variant !== 'routine' ? <p className={colorMode === 'bw' ? 'text-black' : 'text-emerald-800'}>{String(task.solutionItems?.[index] || '')}</p>
        : !isSolution && item.variant !== 'routine' && <div aria-label="Platz zum Zeichnen oder Begründen" className={`${item.variant === 'claim' ? 'h-32' : 'h-24'} border-b border-dashed border-slate-400`} />}
    </div>)}
  </div>
}
