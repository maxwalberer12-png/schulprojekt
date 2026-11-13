import type { BasicTablesSettings } from '@/lib/generators/mathe/basicTimesTables'

export function BasicTablesControls({ settings, onChange, division }: {
  settings: BasicTablesSettings; onChange: (next: Partial<BasicTablesSettings>) => void; division: boolean
}) {
  return <fieldset data-basic-tables className="my-3 space-y-2 text-sm">
    <legend className="font-semibold">Reihen auswählen</legend>
    <div className="grid grid-cols-5 gap-1">
      {Array.from({ length: 10 }, (_, i) => i + 1).map(row => <button key={row} type="button" data-basic-row={row}
        aria-label={`${row}er-Reihe`} aria-pressed={settings.rows.includes(row)}
        className={`min-h-9 rounded border ${settings.rows.includes(row) ? 'bg-blue-100 border-blue-600' : 'bg-white'}`}
        onClick={() => onChange({ rows: settings.rows.includes(row) ? settings.rows.filter(n => n !== row) : [...settings.rows, row].sort((a, b) => a - b) })}>{row}</button>)}
    </div>
    <div className="flex flex-wrap gap-3">
      <button type="button" onClick={() => onChange({ rows: [1,2,3,4,5,6,7,8,9] })}>1–9</button>
      <button type="button" onClick={() => onChange({ rows: [1,2,3,4,5,6,7,8,9,10] })}>Alle</button>
      <button type="button" onClick={() => onChange({ rows: [] })}>Auswahl leeren</button>
    </div>
    {!settings.rows.length && <p role="status" className="text-amber-700">Bitte wähle mindestens eine Reihe aus.</p>}
    <label className="flex items-center justify-between gap-2">{division ? 'Quotienten' : 'Faktoren'}
      <select aria-label="Faktorbereich" value={settings.factorMax || 9} onChange={e => onChange({ factorMax: Number(e.target.value) as 9 | 10 })}>
        <option value="9">1–9</option><option value="10">1–10</option>
      </select>
    </label>
    <label className="flex items-center justify-between gap-2">Reihenfolge
      <select aria-label="Reihenfolge" value={settings.order || 'mixed'} onChange={e => onChange({ order: e.target.value as 'mixed' | 'ascending' })}>
        <option value="mixed">Gemischt</option><option value="ascending">Aufsteigend</option>
      </select>
    </label>
    {!division && <label className="flex gap-2 items-center"><input type="checkbox" checked={!!settings.swap} onChange={e => onChange({ swap: e.target.checked })} />Auch vertauschte Faktoren</label>}
    <p className="text-xs text-gray-600">{division ? 'Die Reihe bestimmt den Teiler. Nur positive Aufgaben ohne Rest.' : 'Die Reihe steht links. Der Faktorbereich gilt unabhängig von den Reihen.'}</p>
  </fieldset>
}
