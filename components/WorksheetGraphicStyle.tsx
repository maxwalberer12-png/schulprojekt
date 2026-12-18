'use client'
import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import type { TaskGraphicStyle } from './mathe/ArithmeticStyleShapes'
import { TASK_GRAPHIC_STYLES, supportsTaskGraphicStyle, taskGraphicStyleChoices, resolveTaskGraphicStyle, normalizeTaskGraphicStyle } from '@/lib/taskGraphicStyle'
import { rowDensityTypeKey } from '@/lib/taskRowDensity'
import { AppSelect } from './AppSelect'
import { useWorksheetHistoryParticipant } from './WorksheetHistory'

const styles = TASK_GRAPHIC_STYLES
const defaultTypeStyles: Record<string, TaskGraphicStyle> = { rechendreiecke: 'partitioned' }
const valid = (value: string): value is TaskGraphicStyle => styles.some(s => s.value === value)
const GraphicContext = createContext<{ typeStyles?: Record<string, TaskGraphicStyle>; setTypeStyle?: (type: string, value: string) => void; style: TaskGraphicStyle; overrides: Record<string, TaskGraphicStyle>; change?: (key: string, value: string) => void; setStyle?: (style: TaskGraphicStyle) => void }>({ style: 'classic', typeStyles: defaultTypeStyles, overrides: {} })

/** The shared document preview stays mounted across page drafts and topic edits.
 * Its display state is deliberately outside all generation effects and caches. */
export function WorksheetGraphicStyleProvider({ children }: { children: ReactNode }) {
  const parent = useContext(GraphicContext)
  const [style, setStyle] = useState<TaskGraphicStyle>('classic')
  const [typeStyles, setTypeStyles] = useState<Record<string, TaskGraphicStyle>>(() => ({ ...defaultTypeStyles }))
  const setTypeStyle = (type: string, value: string) => setTypeStyles(old => {
    const next = { ...old }, key = rowDensityTypeKey(type)
    if (taskGraphicStyleChoices(type).some(s => s.value === value)) next[key] = value as TaskGraphicStyle
    else delete next[key]
    return next
  })
  const [overrides, setOverrides] = useState<Record<string, TaskGraphicStyle>>({})
  const change = (key: string, value: string) => setOverrides(old => {
    const next = { ...old }
    if (valid(value) || value === 'partitioned') next[key] = value
    else delete next[key]
    return next
  })
  useWorksheetHistoryParticipant('graphic-styles', { style, typeStyles, overrides }, saved => {
    setStyle(saved.style); setTypeStyles(saved.typeStyles); setOverrides(saved.overrides)
  }, !parent.change)
  if (parent.change) return <>{children}</>
  return <GraphicContext.Provider value={{ style, overrides, change, setStyle, typeStyles, setTypeStyle }}>{children}</GraphicContext.Provider>
}
/** Thumbnails share appearance, but never contain printable/editor controls. */
export function WorksheetGraphicStylePreview({ children }: { children: ReactNode }) {
  const context = useContext(GraphicContext)
  return <GraphicContext.Provider value={{ ...context, change: undefined }}>{children}</GraphicContext.Provider>
}
export function useWorksheetSheetGraphicStyle() {
  const { style, setStyle } = useContext(GraphicContext)
  return { style, setStyle }
}
export function WorksheetGraphicStyleControl() {
  const context = useContext(GraphicContext)
  return <label className="block w-full text-xs text-gray-700">Objektstil
    <select aria-label="Objektstil des Arbeitsblatts" className="mt-1 w-full rounded-lg border border-gray-300 bg-white px-2 py-2 text-xs text-gray-900" value={normalizeTaskGraphicStyle(context.style)} onChange={e => valid(e.target.value) && context.setStyle?.(e.target.value)}>
      {styles.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
    </select>
    <span className="block mt-1 text-[11px] text-gray-500">Normal gezeichnet oder illustriert. Karten und einzelne Aufgaben können vom Blattstil abweichen.</span>
  </label>
}
export function useTaskGraphicStyle(key: string, type = '') {
  const context = useContext(GraphicContext)
  return { style: resolveTaskGraphicStyle(context.overrides[key] || context.typeStyles?.[rowDensityTypeKey(type)] || context.style, type), override: context.overrides[key] ? normalizeTaskGraphicStyle(context.overrides[key]) : 'inherit', change: context.change }
}
export function TaskTypeGraphicStyleControl({ type }: { type: string }) {
  const context = useContext(GraphicContext)
  if (!supportsTaskGraphicStyle(type) || !context.setTypeStyle) return null
  return <label className="task-graphic-style-control" style={{ display: 'grid', gap: 3 }} title={taskGraphicStyleChoices(type).find(s => s.value === (context.typeStyles?.[rowDensityTypeKey(type)] ? normalizeTaskGraphicStyle(context.typeStyles[rowDensityTypeKey(type)]) : 'inherit'))?.label || 'Vom Blatt übernehmen'}>Objektstil
    <AppSelect popupWidth={280} aria-label={`Objektstil: ${type}`} value={context.typeStyles?.[rowDensityTypeKey(type)] ? normalizeTaskGraphicStyle(context.typeStyles[rowDensityTypeKey(type)]) : 'inherit'} onChange={e => context.setTypeStyle?.(type, e.target.value)}>
      <option value="inherit">Vom Blatt übernehmen</option>
      {taskGraphicStyleChoices(type).map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
    </AppSelect>
  </label>
}

export function TaskGraphicStyleControl({ styleKey, label, illustratedHouse = false, type = illustratedHouse ? 'rechenhaeuser' : 'zahlenmauern' }: { styleKey: string; label: string; illustratedHouse?: boolean; type?: string }) {
  const { override, change } = useTaskGraphicStyle(styleKey)
  const [open, setOpen] = useState(false)
  const trigger = useRef<HTMLDetailsElement>(null)
  const dialog = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    if (open && dialog.current && !dialog.current.open) dialog.current.showModal()
  }, [open])
  const close = () => {
    setOpen(false)
    if (trigger.current) {
      trigger.current.open = false
      trigger.current.querySelector('summary')?.focus()
    }
  }
  if (!change) return null
  return <details ref={trigger} data-graphic-style-control className="no-print" style={{ position: 'absolute', top: 0, right: 0, zIndex: 3, color: '#334155', fontSize: 11 }}
    onToggle={e => setOpen(e.currentTarget.open)} onPointerDown={e => e.stopPropagation()} onClick={e => e.stopPropagation()}>
    <summary aria-label={`Objektstil ändern: ${label}`} title="Nur diese Aufgabe gestalten" style={{ cursor: 'pointer', border: '1px solid #cbd5e1', borderRadius: 4, padding: '2px 5px', background: '#fff' }}>Stil</summary>
    {open && typeof document !== 'undefined' && createPortal(<dialog ref={dialog} data-graphic-style-dialog data-graphic-style-control className="no-print" aria-label={`Objektstil: ${label}`}
      style={{ width: 300, maxWidth: 'calc(100vw - 32px)', padding: 16, border: '1px solid #cbd5e1', borderRadius: 10, color: '#334155', background: '#fff', fontSize: 14, colorScheme: 'light', boxSizing: 'border-box' }}
      onCancel={e => { e.preventDefault(); close() }} onClose={close} onKeyDown={e => e.stopPropagation()}
      onClick={e => { e.stopPropagation(); if (e.target === e.currentTarget) { const r = e.currentTarget.getBoundingClientRect(); if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) close() } }}>
      <p style={{ margin: '0 0 10px', fontWeight: 600 }}>{label}</p>
      <label>Nur diese Aufgabe
        <select autoFocus className="no-print" aria-label={`Objektstil: ${label}`} value={override} style={{ display: 'block', width: '100%', marginTop: 6, padding: 8, fontSize: 14, color: '#334155', background: '#fff', border: '1px solid #cbd5e1', borderRadius: 4 }} onChange={e => change(styleKey, e.target.value)}>
          <option value="inherit">Vom Karten-/Blattstil übernehmen</option>
          {taskGraphicStyleChoices(type).map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
        </select>
      </label>
      <button type="button" data-graphic-style-close onClick={close} style={{ marginTop: 14, padding: '6px 12px', border: '1px solid #cbd5e1', borderRadius: 4, color: '#334155', background: '#fff' }}>Schließen</button>
    </dialog>, document.body)}
  </details>
}
