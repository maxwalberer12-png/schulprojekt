'use client'

import {useEffect, useId, useLayoutEffect, useRef, useState, type SelectHTMLAttributes} from 'react'
import {createPortal} from 'react-dom'
import {Check, ChevronDown} from 'lucide-react'

const useClientLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect

type Entry = {value: string; label: string; group: string}
interface AppSelectProps extends SelectHTMLAttributes<HTMLSelectElement> { popupWidth?: number }
type Position = {left: number; top?: number; bottom?: number; width: number; maxHeight: number; position: 'absolute' | 'fixed'}

/** Styled listbox with the existing native select's controlled value/change contract. */
export function AppSelect({popupWidth = 450, ...props}: AppSelectProps) {
  const select = useRef<HTMLSelectElement>(null)
  const trigger = useRef<HTMLButtonElement>(null)
  const menu = useRef<HTMLDivElement>(null)
  const generatedId = useId()
  const id = props.id || generatedId
  const accessibleLabel = props['aria-label'] || 'Lehrplan-Thema'
  const [open, setOpen] = useState(false)
  const [entries, setEntries] = useState<Entry[]>([])
  const [label, setLabel] = useState('')
  const [active, setActive] = useState(0)
  const [position, setPosition] = useState<Position>({left: 0, top: 0, width: 0, maxHeight: 400, position: 'fixed'})
  const [theme, setTheme] = useState('light')
  const search = useRef({text: '', time: 0})
  useEffect(() => {
    const options = Array.from(select.current?.options ?? [])
    setEntries(options.filter(o => !o.disabled).map(o => ({value: o.value, label: o.text, group: o.parentElement?.tagName === 'OPTGROUP' ? (o.parentElement as HTMLOptGroupElement).label.replace(/─/g, '').trim().toLocaleLowerCase('de') : ''})))
    setLabel(options.find(o => o.value === String(props.value ?? ''))?.text ?? options[0]?.text ?? '')
  }, [props.children, props.value])
  const close = () => {setOpen(false); trigger.current?.focus({preventScroll: true})}
  const choose = (index: number) => {
    const option = entries[index]
    if (!option || !select.current) return
    select.current.value = option.value
    select.current.dispatchEvent(new Event('change', {bubbles: true}))
    close()
  }
  useClientLayoutEffect(() => {
    if (!open) return
    const update = () => {
      const r = trigger.current!.getBoundingClientRect()
      // Body portals are behind/inert beneath a native modal. Stay in its top layer.
      const dialog = trigger.current!.closest('dialog')
      const d = dialog?.getBoundingClientRect()
      const inset = dialog?.clientLeft || 0
      const originX = d ? d.left + inset : 0
      const originY = d ? d.top + inset : 0
      const leftEdge = d ? originX + 8 : 8
      const rightEdge = d ? d.right - inset - 8 : innerWidth - 8
      const topEdge = d ? originY + 8 : 8
      const bottomEdge = d ? d.bottom - inset - 8 : innerHeight - 8
      const below = Math.max(0, bottomEdge - r.bottom - 6)
      const above = Math.max(0, r.top - topEdge - 6)
      const down = below >= Math.min(400, above)
      const width = Math.min(Math.max(r.width, popupWidth), rightEdge - leftEdge)
      setPosition({left: Math.max(leftEdge, Math.min(r.left, rightEdge - width)) - originX,
        top: down ? r.bottom + 6 - originY : undefined,
        bottom: down ? undefined : (d ? d.bottom - inset : innerHeight) - r.top + 6,
        width, maxHeight: Math.min(400, down ? below : above), position: dialog ? 'absolute' : 'fixed'})
      setTheme(trigger.current?.closest('[data-dashboard-theme]')?.getAttribute('data-dashboard-theme') ?? 'light')
    }
    update()
    const outside = (e: PointerEvent) => {if (!menu.current?.contains(e.target as Node) && !trigger.current?.contains(e.target as Node)) setOpen(false)}
    const scroll = (e: Event) => {if (!menu.current?.contains(e.target as Node)) update()}
    document.addEventListener('pointerdown', outside)
    window.addEventListener('resize', update)
    window.addEventListener('scroll', scroll, true)
    return () => {document.removeEventListener('pointerdown', outside);window.removeEventListener('resize', update);window.removeEventListener('scroll', scroll, true)}
  }, [open, popupWidth])
  useEffect(() => {if (open) {if (active === 0 && menu.current) menu.current.scrollTop = 0; else menu.current?.querySelector(`[data-index="${active}"]`)?.scrollIntoView({block: 'nearest'})}}, [active, open, position])
  useEffect(() => {if (props.disabled) setOpen(false)}, [props.disabled])
  const show = () => {setActive(Math.max(0, entries.findIndex(e => e.value === String(props.value))));setOpen(true)}
  return <>
    <select {...props} id={id} ref={select} tabIndex={-1} aria-hidden="true" className="topic-native-value" />
    <button ref={trigger} id={`${id}-trigger`} type="button" data-app-select-trigger data-topic-trigger={accessibleLabel === 'Lehrplan-Thema' || undefined} disabled={props.disabled}
      className="topic-trigger" role="combobox" aria-label={accessibleLabel} aria-haspopup="listbox" aria-expanded={open}
      aria-controls={open ? `${id}-menu` : undefined} aria-activedescendant={open ? `${id}-option-${active}` : undefined}
      onClick={() => open ? setOpen(false) : show()}
      onKeyDown={e => {
        if (e.key === 'Escape' && open) {e.preventDefault();e.stopPropagation();close();return}
        if (e.key === 'Tab') {setOpen(false);return}
        if (['ArrowDown', 'ArrowUp', 'Home', 'End', 'Enter', ' '].includes(e.key)) {
          e.preventDefault()
          if (!open) {show();return}
          if (e.key === 'Enter' || e.key === ' ') {choose(active);return}
          setActive(i => e.key === 'Home' ? 0 : e.key === 'End' ? entries.length - 1 : Math.max(0, Math.min(entries.length - 1, i + (e.key === 'ArrowDown' ? 1 : -1))))
        } else if (e.key.length === 1 && !e.ctrlKey && !e.metaKey) {
          const now = Date.now(); search.current = {text: (now - search.current.time < 650 ? search.current.text : '') + e.key.toLocaleLowerCase('de'), time: now}
          const i = entries.findIndex(x => x.label.toLocaleLowerCase('de').startsWith(search.current.text));if (i >= 0) {if (!open) setOpen(true);setActive(i)}
        }
      }}><span>{label}</span><ChevronDown size={15} aria-hidden="true" /></button>
    {open && createPortal(<div ref={menu} data-dashboard-theme={theme} className="topic-menu" id={`${id}-menu`} role="listbox" aria-label={accessibleLabel} style={position}>
      {entries.map((entry, i) => <div key={entry.value}>
        {entry.group && (i === 0 || entries[i - 1].group !== entry.group) && <div className="topic-group">{entry.group}</div>}
        <div id={`${id}-option-${i}`} role="option" aria-selected={entry.value === String(props.value)} data-index={i} data-active={i === active} className="topic-option" onPointerMove={() => setActive(i)} onMouseDown={e => e.preventDefault()} onClick={() => choose(i)}>
          <span>{entry.label}</span>{entry.value === String(props.value) && <Check size={14} aria-hidden="true" />}
        </div>
      </div>)}
    </div>, trigger.current?.closest('dialog') ?? document.body)}
  </>
}
