import type { GeneratedTask } from '@/types/tools'
import type { NumberLine20Item, OrientationInvestigation } from '@/lib/generators/mathe/orientierungAnforderungsbereiche'

const box = <span className="inline-block w-8 h-8 border border-dashed border-slate-500 align-middle" />
type Props = { task: GeneratedTask; isSolution?: boolean; colorMode?: 'color' | 'bw' }

export function NumberLine20Block({ task, isSolution = false, colorMode = 'color', compact = false }: Props & { compact?: boolean }) {
  return <div className="space-y-4 text-base">{(task.items as NumberLine20Item[]).map((item, index) => <div key={index}
    className={compact ? 'flex items-center gap-2 break-inside-avoid' : 'break-inside-avoid'} data-number-line-20="true">
    <p className={compact ? 'order-last whitespace-nowrap' : undefined}>{item.prefix || `${String.fromCharCode(97 + index)})`} Zahl: {isSolution ? <span className={colorMode === 'bw' ? '' : 'text-emerald-800'}>{item.target}</span> : box}</p>
    <svg viewBox="0 0 640 90" className={compact ? 'min-w-0 flex-1' : 'w-full'} role="img" aria-label="Zahlenstrahl mit Einerstrichen und einem Ablesepfeil">
      <line x1="20" y1="45" x2="630" y2="45" stroke="currentColor" strokeWidth="2" />
      <path d="M 623 40 L 630 45 L 623 50" fill="none" stroke="currentColor" strokeWidth="2" />
      {Array.from({ length: 21 }, (_, n) => <g key={n}>
        <line x1={20 + 30 * n} x2={20 + 30 * n} y1={n % 5 ? 40 : 35} y2={n % 5 ? 50 : 55} stroke="currentColor" strokeWidth="2" />
        {n % 5 === 0 && (n !== item.target || isSolution) && <text x={20 + 30 * n} y="77" textAnchor="middle" fontSize="19" fill="currentColor">{n}</text>}
      </g>)}
      <path d={`M ${20 + 30 * item.target} 7 V 29 m -5 -5 l 5 5 l 5 -5`} fill="none" stroke="currentColor" strokeWidth="3" />
    </svg>
  </div>)}</div>
}

export function OrientationInvestigationBlock({ task, isSolution = false, colorMode = 'color' }: Props) {
  return <div className="space-y-4 text-base">{(task.items as OrientationInvestigation[]).map((item, index) => <div key={index} className="space-y-2 break-inside-avoid" data-demand-level={item.level} data-demand-variant={item.variant} data-math-measure-item={item.prefix || `${String.fromCharCode(97 + index)})`}>
    <p className="font-semibold">{item.prefix || `${String.fromCharCode(97 + index)})`} {item.level.replace('_', ' ')}</p>
    {item.variant === 'sequence' && <>
      <p>Zähle in {Math.abs(item.step!) === 1 ? 'Einerschritten' : 'Zweierschritten'} {item.step! > 0 ? 'vorwärts' : 'rückwärts'}. Ergänze.</p>
      <div className="flex gap-3 flex-wrap items-center">{item.numbers.map((n, i) => <span key={i} className="text-xl">{isSolution || i < 2 ? n : box}</span>)}</div>
    </>}
    {item.variant === 'order' && <>
      <p>Ordne die Zahlen von klein nach groß: {item.numbers.join(', ')}.</p>
      {!isSolution && <p className="text-xl">{box} &lt; {box} &lt; {box} &lt; {box}</p>}
    </>}
    {item.variant === 'ordinal' && <>
      <p>An welcher Stelle steht das ausgefüllte Zeichen? Zähle von links.</p>
      <svg viewBox={`0 0 ${item.total! * 28 + 8} 40`} className="w-full h-12" role="img" aria-label="Zeichenreihe mit einem ausgefüllten Zeichen">
        {Array.from({ length: item.total! }, (_, n) => <circle key={n} cx={18 + n * 28} cy="20" r="9" stroke="currentColor" strokeWidth="2" fill={n + 1 === item.position ? 'currentColor' : 'none'} />)}
      </svg>
      {!isSolution && <p>Es steht an der {box}. Stelle.</p>}
    </>}
    {item.variant === 'between' && <p>Finde alle ganzen Zahlen, die größer als {item.lower} und kleiner als {item.upper} sind. Ordne sie. Warum fehlt keine?</p>}
    {item.variant === 'estimateQuantity' && <>
      <p>Decke zuerst das rechte Bild ab. Schätze die Anzahl der Punkte links, ohne einzeln zu zählen. Notiere deine Schätzung. Decke dann auf: Beide Bilder enthalten gleich viele Punkte. Bestimme rechts die genaue Anzahl mit den Fünfergruppen und Zehnerreihen. Erkläre, wie du die Anzahl schnell erkennst. Vergleiche deine Schätzung mit der genauen Anzahl.</p>
      <svg role="img" aria-label="Links verteilte Punkte, rechts dieselbe Anzahl im strukturierten Zwanzigerfeld" width="510" height="165" viewBox="0 0 510 165">
        <text x="8" y="18" fontSize="15" fill="black">Links: zuerst schätzen</text><text x="240" y="18" fontSize="15" fill="black">Rechts: 5er- und 10er-Struktur</text>
        {Array.from({length:item.total!},(_,i)=>{const cell=i*7%20;return <circle key={i} data-quantity-dot="scattered" cx={20+(cell%5)*36+(i%2)*5} cy={44+Math.floor(cell/5)*30} r="7" fill="black"/>})}
        {Array.from({length:20},(_,i)=><circle key={i} data-quantity-dot={i<item.total!?'structured':undefined} cx={250+i%10*25} cy={60+Math.floor(i/10)*50} r="8" fill={i<item.total!?'black':'white'} stroke="black"/>)}
        <line x1="362" x2="362" y1="40" y2="130" stroke="black" strokeWidth="2"/>
      </svg>
      {!isSolution && <p>Geschätzt: {box} Punkte. Genau: {box} Punkte.</p>}
    </>}
    {item.variant === 'meanings' && <>
      <p>Dieselbe Zahl hat verschiedene Bedeutungen. Erkläre jede Angabe: Was verrät dir die Zahl hier?</p>
      <p>{item.total} Äpfel · Beim Zählen bis {item.total} · {item.total}. Platz · {item.total} cm · Buslinie {item.total}</p>
      <p>Ordne zu: Anzahl, Zahl beim Zählen, Position, Länge oder Kennzeichnung. Erkläre besonders den Unterschied zwischen der Buslinie und der Anzahl der Äpfel. Finde noch ein eigenes Beispiel aus deinem Alltag. Du darfst deine Antworten erzählen.</p>
    </>}
    {item.variant === 'parity' && <>
      <p>Lege {item.total} Plättchen in Zweiergruppen oder zeichne sie. Bleibt eines übrig? Ist {item.total} gerade oder ungerade? Begründe.</p>
    </>}
    {item.variant === 'claim' && <>
      <p>Behauptung: Wenn ich bei einer {item.startParity ? 'ungeraden' : 'geraden'} Zahl starte und immer 2 weiterzähle, erreiche ich nur {item.claimedParity ? 'ungerade' : 'gerade'} Zahlen.</p>
      <p>Stimmt das immer? Wähle zwei verschiedene passende Startzahlen. Zähle jeweils zweimal um 2 weiter. Bleibe zwischen 0 und 20. Begründe deine Regel.</p>
      {!isSolution && <div className="space-y-2 text-xl"><p>{box} → {box} → {box}</p><p>{box} → {box} → {box}</p></div>}
    </>}
    {isSolution && item.variant !== 'sequence' && <p className={colorMode === 'bw' ? '' : 'text-emerald-800'}>{String(task.solutionItems?.[index] || '')}</p>}
    {!isSolution && item.level !== 'AB_I' && <div aria-label="Platz zum Zeichnen oder Begründen" className={`${item.variant === 'claim' ? 'h-32' : 'h-24'} border-b border-dashed border-slate-400`} />}
  </div>)}</div>
}
