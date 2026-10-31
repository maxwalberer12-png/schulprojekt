import { useEffect, useId, useRef, useState } from 'react'
import { normalizeWorkGridRows } from '@/lib/mathWorkGrid'

export function MathWorkGrid({ rows }: { rows: number }) {
  const id = `work-grid-${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`, count = normalizeWorkGridRows(rows), cell = 5 * 96 / 25.4
  const container = useRef<HTMLDivElement>(null)
  const [columns, setColumns] = useState(0)
  useEffect(() => {
    const element = container.current
    if (!element) return
    const measure = () => setColumns(Math.max(1, Math.floor(element.clientWidth / cell)))
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(element)
    return () => observer.disconnect()
  }, [cell, count])
  if (!count) return null
  return <div ref={container} style={{ width: '100%', marginTop: '3mm' }}><svg role="img" aria-label={`Rechenkästchen: ${count} Zeilen, 5 mm Kästchengröße`} data-work-grid-rows={count} data-work-grid-cell-mm="5" width={columns ? `${columns * 5}mm` : '100%'} height={`${count * 5}mm`} style={{ display: 'block', flexShrink: 0 }}>
    <defs><pattern id={id} width={cell} height={cell} patternUnits="userSpaceOnUse"><path d={`M ${cell} 0 H 0 V ${cell}`} fill="none" stroke="#777" strokeWidth="0.7" /></pattern></defs>
    <rect width="100%" height="100%" fill={`url(#${id})`} stroke="#777" strokeWidth="0.7" />
  </svg></div>
}
