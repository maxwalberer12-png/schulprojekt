export type WorksheetIdentityFields = Record<'name' | 'klasse' | 'datum', { visible: boolean; text: string }>

export function WorksheetStudentHeader({ show = true, showNotenraster = false, totalPoints, probearbeitGroup, fields }: { show?: boolean; showNotenraster?: boolean; totalPoints?: number; probearbeitGroup?: 'A' | 'B'; fields?: WorksheetIdentityFields }) {
  if (!show && !showNotenraster) return null

  if (showNotenraster) {
    const nameText = fields?.name?.text?.trim()
    const datumText = fields?.datum?.text?.trim()
    const klasseText = fields?.klasse?.text?.trim()
    const maxPts = totalPoints && totalPoints > 0 ? String(totalPoints) : '___'

    return (
      <div
        data-student-identity-line="true"
        data-probearbeit-box="true"
        data-probearbeit-group={probearbeitGroup || 'A'}
        className="mb-3 rounded-lg border-[1.5px] border-gray-900 bg-white font-sans text-[12px] text-gray-900 overflow-hidden"
      >
        <div className="grid grid-cols-12">
          <div className="col-span-7 px-3 py-2 space-y-2">
            <div data-identity-field="name" className="flex items-baseline gap-1.5">
              <span className="font-bold text-gray-950 shrink-0">Name:</span>
              {nameText ? (
                <span className="break-words min-w-0 font-medium">{nameText}</span>
              ) : (
                <div className="flex-1 border-b border-gray-600 h-3.5" />
              )}
              {probearbeitGroup && (
                <span
                  data-probearbeit-group-badge={probearbeitGroup}
                  className="ml-1 shrink-0 rounded border border-gray-900 px-1.5 py-0.5 text-[10px] font-bold tracking-wide text-gray-950 uppercase"
                >
                  Gruppe {probearbeitGroup}
                </span>
              )}
            </div>
            <div className="flex items-baseline gap-4">
              <div data-identity-field="datum" className="flex items-baseline gap-1.5 flex-1">
                <span className="font-bold text-gray-950 shrink-0">Datum:</span>
                {datumText ? (
                  <span className="break-words min-w-0">{datumText}</span>
                ) : (
                  <div className="flex-1 border-b border-gray-600 h-3.5" />
                )}
              </div>
              <div data-identity-field="klasse" className="flex items-baseline gap-1.5 w-24 shrink-0">
                <span className="font-bold text-gray-950 shrink-0">Klasse:</span>
                {klasseText ? (
                  <span className="break-words min-w-0">{klasseText}</span>
                ) : (
                  <div className="flex-1 border-b border-gray-600 h-3.5" />
                )}
              </div>
            </div>
          </div>

          <div className="col-span-5 border-l-[1.5px] border-gray-900 bg-gray-50/70 px-3 py-2 space-y-2">
            <div className="flex items-baseline justify-between gap-2">
              <div className="flex items-baseline gap-1">
                <span className="font-bold text-gray-950">Punkte:</span>
                <span className="inline-block w-9 border-b border-gray-700" />
                <span className="font-semibold text-gray-900">/ {maxPts} P.</span>
              </div>
              <div className="flex items-baseline gap-1">
                <span className="font-bold text-gray-950">Note:</span>
                <span className="inline-block w-8 border-b border-gray-700" />
              </div>
            </div>
            <div className="flex items-baseline gap-1.5">
              <span className="font-semibold text-gray-800 shrink-0 text-[11px]">Unterschrift:</span>
              <div className="flex-1 border-b border-gray-600 h-3.5" />
            </div>
          </div>
        </div>
      </div>
    )
  }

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
    </div>
  </div>
}
