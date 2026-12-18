export type WorksheetIdentityFields = Record<'name' | 'klasse' | 'datum', { visible: boolean; text: string }>

export function WorksheetStudentHeader({ show = true, showNotenraster = false, totalPoints, fields }: { show?: boolean; showNotenraster?: boolean; totalPoints?: number; fields?: WorksheetIdentityFields }) {
  if (!show && !showNotenraster) return null
  return <div data-student-identity-line={show ? 'true' : undefined} className="border-b border-black py-1 mb-2 font-sans text-xs text-gray-900">
    <div className="flex justify-between items-baseline gap-4 sm:gap-6">
      {show && (['name', 'datum', 'klasse'] as const).map(key => {
        const field = fields?.[key] ?? { visible: true, text: '' }
        if (!field.visible) return null
        return <div key={key} data-identity-field={key} className={`flex items-baseline min-w-0 ${key === 'name' ? 'flex-1' : key === 'datum' ? 'w-28 sm:w-32' : 'w-20 sm:w-24'}`}>
          <span className="font-semibold text-gray-950 mr-1.5">{{ name: 'Name', datum: 'Datum', klasse: 'Klasse' }[key]}:</span>
          {field.text ? <span className="break-words min-w-0 whitespace-pre-wrap">{field.text}</span> : <div className="flex-1 border-b border-dotted border-gray-500 h-3.5" />}
        </div>
      })}
      {showNotenraster && <div data-probearbeit-box="true" className="border border-gray-700 rounded px-2 py-0.5 text-right text-[10px] leading-tight flex-shrink-0 bg-white">
        <div className="font-semibold">Punkte: ___ / {totalPoints && totalPoints > 0 ? totalPoints : '___'} P.</div>
        <div className="font-bold border-t border-gray-300 mt-0.5 pt-0.5">Note: ____ · Unterschrift: __________</div>
      </div>}
    </div>
  </div>
}
