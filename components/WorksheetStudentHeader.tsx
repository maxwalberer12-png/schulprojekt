export function WorksheetStudentHeader({ show = true, showNotenraster = false }: { show?: boolean; showNotenraster?: boolean }) {
  if (!show && !showNotenraster) return null
  return <div data-student-identity-line={show ? 'true' : undefined} className="border-b border-black py-1 mb-2 font-sans text-xs text-gray-900">
    <div className="flex justify-between items-baseline gap-4 sm:gap-6">
      {show && <>
        <div className="flex items-baseline flex-1">
          <span className="font-semibold text-gray-950 mr-1.5">Name:</span>
          <div className="flex-1 border-b border-dotted border-gray-500 h-3.5" />
        </div>
        <div className="flex items-baseline w-28 sm:w-32">
          <span className="font-semibold text-gray-950 mr-1.5">Datum:</span>
          <div className="flex-1 border-b border-dotted border-gray-500 h-3.5" />
        </div>
        <div className="flex items-baseline w-20 sm:w-24">
          <span className="font-semibold text-gray-950 mr-1.5">Klasse:</span>
          <div className="flex-1 border-b border-dotted border-gray-500 h-3.5" />
        </div>
      </>}
      {showNotenraster && <div className="border border-gray-500 rounded px-1.5 py-0.5 text-right text-[10px] leading-tight flex-shrink-0">
        <div>Punkte: ___ / ___ P.</div>
        <div className="font-bold border-t border-gray-300 mt-0.5 pt-0.5">Note: ____</div>
      </div>}
    </div>
  </div>
}
