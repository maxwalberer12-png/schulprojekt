'use client'
import { useEffect, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'

/** Keep the document owner mounted; only its screen controls leave the canvas. */
export function WorksheetHeaderPortal({ children, view, onView, onPrint, onExportDocx, isExportingDocx, printDisabled }: {
  children: ReactNode; view: 'student' | 'solution'; onView: (view: 'student' | 'solution') => void
  onPrint: () => void; onExportDocx?: () => void; isExportingDocx?: boolean; printDisabled: boolean
}) {
  const [target, setTarget] = useState<HTMLElement | null>(null)
  useEffect(() => { setTarget(document.getElementById('dashboard-worksheet-controls')) }, [])
  useEffect(() => {
    if (!target) return
    target.dataset.active = 'true'
    return () => { delete target.dataset.active }
  }, [target])
  useEffect(() => {
    const close = (event: Event) => {
      const menu = target?.querySelector('details')
      if (menu?.open && !menu.contains(event.target as Node)) menu.open = false
    }
    const escape = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return
      const menu = target?.querySelector('details')
      if (menu?.open) { menu.open = false; menu.querySelector('summary')?.focus() }
    }
    document.addEventListener('pointerdown', close)
    document.addEventListener('keydown', escape)
    return () => { document.removeEventListener('pointerdown', close); document.removeEventListener('keydown', escape) }
  }, [target])
  if (!target) return <div className="worksheet-header-fallback no-print">{children}</div>
  return createPortal(<div className="global-worksheet-controls no-print" aria-label="Arbeitsblatt-Steuerung">
    <select className="global-worksheet-view" aria-label="Arbeitsblattansicht" value={view} onChange={event => onView(event.target.value as 'student' | 'solution')}>
      <option value="student">Schülerblatt</option><option value="solution">Lösungsblatt</option>
    </select>
    <details className="global-worksheet-menu">
      <summary title="Schrift, Farbe, Zoom und weitere Blatteinstellungen">Blattoptionen</summary>
      <div className="global-worksheet-popover" aria-label="Blatteinstellungen">{children}</div>
    </details>
    {onExportDocx && (
      <button type="button" data-export-docx className="global-worksheet-docx" onClick={onExportDocx} disabled={printDisabled || isExportingDocx} title="Als bearbeitbares Word-Dokument (.docx) herunterladen">
        {isExportingDocx ? 'Word …' : 'Word (.docx)'}
      </button>
    )}
    <button type="button" className="global-worksheet-print" onClick={onPrint} disabled={printDisabled} title="Arbeitsblatt drucken oder als PDF speichern">Drucken / PDF</button>
  </div>, target)
}
