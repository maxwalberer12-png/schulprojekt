'use client'
import { useEffect, useRef, useState } from 'react'

export function BlankWorksheet() {
  const ref = useRef<HTMLDivElement>(null)
  const [scale, setScale] = useState(0)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const observer = new ResizeObserver(() => setScale(Math.max(0, Math.min(1, (el.clientWidth - 32) / 794, (el.clientHeight - 32) / 1122))))
    observer.observe(el)
    return () => observer.disconnect()
  }, [])
  return <div ref={ref} className="blank-worksheet flex-1 min-h-0 flex items-center justify-center bg-stone-50 p-4">
    <div aria-label="Leeres DIN-A4-Blatt" data-blank-a4 style={{width: 794 * scale, height: 1122 * scale}} className="bg-white shadow-lg shrink-0" />
  </div>
}

export function GeneratorWorkspaceStyles() {
  return <style jsx global>{`
    @media screen {
      main:has(.generator-workspace) { padding: 12px !important; overflow: hidden !important; min-height: 0; }
      .generator-workspace { height: calc(100dvh - 89px); display: flex; flex-direction: column; min-height: 0; }
      .generator-workspace > .no-print { display: none; }
      .generator-workspace .generator-columns { flex: 1; min-height: 0; display: grid; grid-template-columns: minmax(280px, 340px) minmax(0, 1fr); gap: 12px; }
      .generator-settings { grid-column: auto !important; overflow: auto; overscroll-behavior: contain; min-height: 0; }
      .generator-output { grid-column: auto !important; min-height: 0; min-width: 0; display: flex; }
      .generator-output > div { flex: 1; min-height: 0 !important; }
      .generator-output > div > .no-print:first-child { display: none; }
      .worksheet-viewport { position: relative; }
      .generator-workspace :focus-visible { outline: 2px solid #2563eb; outline-offset: 2px; }
      .preview-extras { position: absolute; top: 4px; right: 8px; z-index: 5; max-width: 95%; background: white; border: 1px solid #e4e4e7; border-radius: 6px; padding: 4px; font-size: 12px; }
      .preview-extras[open] { max-height: 90%; overflow: auto; }
      #arbeitsblatt-print-area { position: relative; }
      #arbeitsblatt-print-area .arbeitsblatt-page[data-screen-hidden="true"] { position: absolute !important; top: 0; left: 0; visibility: hidden; pointer-events: none; }
      @media (max-width: 767px) {
        .generator-workspace .generator-columns { grid-template-columns: minmax(0, 1fr); grid-template-rows: minmax(150px, 35%) minmax(0, 1fr); }
        .generator-output .no-print.bg-white { padding: 4px; gap: 4px; max-height: 116px; overflow: auto; flex-shrink: 0; }
      }
    }
    @media print {
      .generator-workspace, .generator-columns, .generator-output, .generator-output > div, .worksheet-viewport { height: auto !important; overflow: visible !important; display: block !important; }
    }
  `}</style>
}
