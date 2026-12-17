'use client'
import { useEffect, useId, useMemo, useRef, useState, type CSSProperties, type PointerEvent as ReactPointerEvent } from 'react'
import { AppSelect } from '@/components/AppSelect'
import { Trash2 } from 'lucide-react'
import { useWorksheetHistory, useWorksheetHistoryParticipant } from './WorksheetHistory'
import { constrainIllustration, illustrationDimensions, illustrationPageKeys, illustrationResizeCursor, ILLUSTRATION_LIBRARY, ILLUSTRATION_RESIZE_HANDLES, resizeIllustration, scaleIllustration, type IllustrationAsset, type IllustrationResizeHandle, type PlacedIllustration } from '@/lib/illustrationLibrary'

export function useWorksheetIllustrations(owners: string[]) {
  const key = JSON.stringify(owners)
  const pageKeys = useMemo(() => illustrationPageKeys(JSON.parse(key)), [key])
  const previousKeys = useRef(pageKeys)
  const sequence = useRef(0)
  const [items, setItems] = useState<PlacedIllustration[]>([])
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const undoHistory = useWorksheetHistory()
  useWorksheetHistoryParticipant('library-illustrations', { items, sequence: sequence.current }, saved => {
    sequence.current = saved.sequence
    setItems(saved.items)
    setSelectedId(saved.items[saved.items.length - 1]?.id || null)
  })
  // Preserve decorations when automatic continuation pages become explicit page drafts.
  useEffect(() => {
    const previous = previousKeys.current
    if (undoHistory?.history.restoring) { previousKeys.current = pageKeys; return }
    if (JSON.stringify(previous) === JSON.stringify(pageKeys)) return
    setItems(current => current.flatMap(item => {
      if (pageKeys.includes(item.page)) return [item]
      const index = previous.indexOf(item.page)
      const owner = item.page.split(':')[0]
      const wasContinuation = previous.filter(k => k.split(':')[0] === owner).length > 1
      if (wasContinuation && pageKeys.length >= previous.length && index >= 0 && pageKeys[index]) return [{ ...item, page: pageKeys[index] }]
      return []
    }))
    previousKeys.current = pageKeys
  }, [pageKeys])
  const selected = items.find(item => item.id === selectedId)
  const add = (asset: IllustrationAsset, pageIndex: number) => {
    const page = pageKeys[pageIndex]
    if (!page) return
    const id = `library-image-${++sequence.current}`
    const offset = items.filter(item => item.page === page).length * 18 % 90
    setItems(current => [...current, { id, assetId: asset.id, page, x: 580 - offset, y: 860 - offset, size: 150 }])
    setSelectedId(id)
  }
  const update = (id: string, change: Partial<Pick<PlacedIllustration, 'x' | 'y' | 'size' | 'rotation'>>) => setItems(current => current.map(item => item.id === id ? constrainIllustration({ ...(change.size !== undefined ? scaleIllustration(item, change.size) : item), ...change }) : item))
  const resize = (id: string, base: PlacedIllustration, dx: number, dy: number, handle: IllustrationResizeHandle = 'se') => setItems(current => current.map(item => item.id === id ? resizeIllustration(base, dx, dy, handle) : item))
  const remove = (id: string) => { setItems(current => current.filter(item => item.id !== id)); setSelectedId(null) }
  return { items, pageKeys, selected, selectedId, select: setSelectedId, add, update, resize, remove }
}

type Controller = ReturnType<typeof useWorksheetIllustrations>
export function IllustrationLibrary({ controller, pageIndex }: { controller: Controller; pageIndex: number }) {
  useEffect(() => {
    if (controller.selected && controller.selected.page !== controller.pageKeys[pageIndex]) controller.select(null)
  }, [pageIndex, controller.selected?.page, controller.pageKeys.join('|')])
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('Alle')
  const [expanded, setExpanded] = useState(false)
  const dialogRef = useRef<HTMLDialogElement>(null)
  const openButtonRef = useRef<HTMLButtonElement>(null)
  const headingId = useId()
  useEffect(() => {
    if (!expanded) return
    const dialog = dialogRef.current!
    const overflow = document.body.style.overflow
    dialog.showModal()
    document.body.style.overflow = 'hidden'
    dialog.querySelector<HTMLInputElement>('input[type="search"]')?.focus()
    return () => {
      if (dialog.open) dialog.close()
      document.body.style.overflow = overflow
      openButtonRef.current?.focus({ preventScroll: true })
    }
  }, [expanded])
  const normalize = (s: string) => s.toLocaleLowerCase('de').normalize('NFD').replace(/[\u0300-\u036f]/g, '')
  const assets = ILLUSTRATION_LIBRARY.filter(asset => (category === 'Alle' || asset.category === category) && normalize([asset.title, ...asset.tags].join(' ')).includes(normalize(query.trim())))
  const categories = Array.from(new Set(ILLUSTRATION_LIBRARY.map(asset => asset.category)))
  const groups = categories.map(title => ({ title, assets: assets.filter(asset => asset.category === title) })).filter(group => group.assets.length > 0)
  const selectedDimensions = controller.selected ? illustrationDimensions(controller.selected) : null
  const renderFilters = (large: boolean) => <div className={large ? 'worksheet-illustration-browser__filters' : 'space-y-3'}>
    <input type="search" aria-label="Illustrationen suchen" placeholder="Motiv, Pfeil oder Symbol suchen …" value={query} onChange={event => setQuery(event.target.value)} className="w-full rounded-md border border-gray-300 p-2 text-xs" />
    <div className="illustration-category-control">
      <AppSelect aria-label="Illustrationskategorie" popupWidth={280} value={category} onChange={event => setCategory(event.target.value)}>
        {['Alle', ...categories].map(value => <option key={value} value={value}>{value} ({ILLUSTRATION_LIBRARY.filter(asset => value === 'Alle' || asset.category === value).length})</option>)}
      </AppSelect>
    </div>
  </div>
  const renderGroups = (large: boolean) => <div className="space-y-4">
    {groups.map(group => <section key={group.title} data-illustration-category={group.title} aria-label={group.title}>
      <h3 className={`mb-2 flex items-center justify-between font-semibold text-gray-700 ${large ? 'text-sm' : 'text-xs'}`}><span>{group.title}</span><span className="font-normal text-gray-500">{group.assets.length}</span></h3>
      <div className={large ? 'worksheet-illustration-browser__grid' : 'grid grid-cols-2 gap-2'} data-illustration-browser-grid={large || undefined}>
        {group.assets.map(asset => <button key={asset.id} type="button" data-library-asset={asset.id} aria-label={`${asset.title} auf Seite ${pageIndex + 1} einfügen`} onClick={() => { controller.add(asset, pageIndex); if (large) setExpanded(false) }} className={large ? 'worksheet-illustration-browser__card' : 'rounded-lg border border-gray-200 p-1 text-left hover:border-blue-400 focus-visible:outline-blue-500'}>
          <img src={asset.src.replace(/\.(png|svg)$/, '-thumb.webp')} alt="" loading="lazy" className={large ? undefined : 'w-full aspect-square object-contain rounded bg-white'} />
          <span className={large ? undefined : 'block px-1 py-1 text-[11px] text-gray-700'}>{asset.title}</span>
        </button>)}
      </div>
    </section>)}
  </div>
  return <details data-illustration-library className="m-3 rounded-lg border border-gray-200 bg-white">
    <summary className="p-3 text-xs font-semibold cursor-pointer">Illustrationsbibliothek</summary>
    <div className="p-3 pt-0 space-y-3">
      <p className="text-xs text-gray-600">Motiv oder Pfeil auswählen und auf Seite {pageIndex + 1} einfügen. Frei verschieben, an den vier Ecken proportional skalieren, an den Seiten Breite oder Höhe ändern und mit dem runden Griff drehen.</p>
      <button ref={openButtonRef} type="button" data-open-illustration-browser aria-haspopup="dialog" aria-expanded={expanded} onClick={() => setExpanded(true)} className="w-full rounded-md border border-gray-300 px-3 py-2 text-xs font-semibold text-gray-700 hover:border-blue-400">Bibliothek groß öffnen ↗</button>
      {!expanded && renderFilters(false)}
      {controller.selected && <div className="border-t border-gray-200 pt-2 space-y-2">
        <label className="block text-xs text-gray-700">Größe · {Math.round(selectedDimensions!.width)} × {Math.round(selectedDimensions!.height)} px
          <input type="range" aria-label="Illustrationsgröße" min={Math.ceil(48 * Math.max(selectedDimensions!.width, selectedDimensions!.height) / Math.min(selectedDimensions!.width, selectedDimensions!.height))} max="500" value={controller.selected.size} onChange={event => controller.update(controller.selected!.id, { size: Number(event.target.value) })} className="block w-full" />
        </label>
        <label className="block text-xs text-gray-700">Drehung · {Math.round(controller.selected.rotation || 0)}°
          <input type="range" aria-label="Illustrationsdrehung" min="-180" max="180" value={Math.round(controller.selected.rotation || 0)} onChange={event => controller.update(controller.selected!.id, { rotation: Number(event.target.value) })} className="block w-full" />
        </label>
        <div className="grid grid-cols-3 gap-1">
          <button type="button" aria-label="15 Grad nach links drehen" onClick={() => controller.update(controller.selected!.id, { rotation: (controller.selected!.rotation || 0) - 15 })} className="rounded-md border border-gray-300 py-1 text-xs">↺ 15°</button>
          <button type="button" aria-label="Drehung zurücksetzen" onClick={() => controller.update(controller.selected!.id, { rotation: 0 })} className="rounded-md border border-gray-300 py-1 text-xs">0°</button>
          <button type="button" aria-label="15 Grad nach rechts drehen" onClick={() => controller.update(controller.selected!.id, { rotation: (controller.selected!.rotation || 0) + 15 })} className="rounded-md border border-gray-300 py-1 text-xs">↻ 15°</button>
        </div>
        <button type="button" aria-label="Ausgewählte Illustration entfernen" onClick={() => controller.remove(controller.selected!.id)} className="w-full rounded-md border border-gray-300 py-2 text-xs text-gray-700">Bild entfernen</button>
      </div>}
      {!expanded && renderGroups(false)}
      {!expanded && !assets.length && <p role="status" className="text-xs text-gray-500">Kein passendes Motiv gefunden.</p>}
      <p className="text-[11px] text-gray-500">Freie Platzierung kann Aufgaben überdecken. Pfeiltasten verschieben, R dreht um 15° (Umschalt+R zurück). Am Drehgriff rastet Umschalt in 15°-Schritten ein. Illustrationen &amp; Vektorsymbole · lokal gespeichert.</p>
    </div>
    <dialog ref={dialogRef} data-illustration-browser className="worksheet-illustration-browser no-print" aria-labelledby={headingId}
      onCancel={event => { event.preventDefault(); setExpanded(false) }} onClose={() => setExpanded(false)}
      onClick={event => {
        if (event.target !== event.currentTarget) return
        const r = event.currentTarget.getBoundingClientRect()
        if (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom) setExpanded(false)
      }}>
      {expanded && <>
        <header className="worksheet-illustration-browser__header">
          <div><h2 id={headingId}>Illustrationsbibliothek</h2><p>{assets.length} von {ILLUSTRATION_LIBRARY.length} Motiven · Einfügen auf Seite {pageIndex + 1}</p></div>
          <button type="button" data-close-illustration-browser className="worksheet-illustration-browser__close" onClick={() => setExpanded(false)} aria-label="Große Illustrationsbibliothek schließen">Schließen ×</button>
        </header>
        <div className="worksheet-illustration-browser__body">
          {renderFilters(true)}
          <div className="worksheet-illustration-browser__results">
            {renderGroups(true)}
            {!assets.length && <p role="status" className="worksheet-illustration-browser__empty">Kein passendes Motiv gefunden. Ändere den Suchbegriff oder die Kategorie.</p>}
          </div>
        </div>
      </>}
    </dialog>
  </details>
}

export function WorksheetIllustrationLayer({ controller, pageIndex, colorMode, editable = true }: { controller: Controller; pageIndex: number; colorMode: 'color' | 'bw'; editable?: boolean }) {
  type Mode = 'move' | 'resize' | 'rotate'
  const drag = useRef<{ id: string; pointerId: number; clientX: number; clientY: number; item: PlacedIllustration; scale: number; mode: Mode; handle: IllustrationResizeHandle; cx: number; cy: number; startAngle: number } | null>(null)
  const begin = (event: ReactPointerEvent<HTMLElement>, item: PlacedIllustration, mode: Mode = 'move', handle: IllustrationResizeHandle = 'se') => {
    if (!editable || event.button !== 0) return
    event.preventDefault(); event.stopPropagation()
    const page = event.currentTarget.closest('.arbeitsblatt-page') as HTMLElement
    const scale = page.getBoundingClientRect().width / 794
    controller.select(item.id)
    const box = event.currentTarget.closest<HTMLElement>('[data-placed-illustration]')!
    box.focus({ preventScroll: true })
    event.currentTarget.setPointerCapture(event.pointerId)
    const r = box.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2
    drag.current = { id: item.id, pointerId: event.pointerId, clientX: event.clientX, clientY: event.clientY, item, scale, mode, handle, cx, cy, startAngle: Math.atan2(event.clientY - cy, event.clientX - cx) }
  }
  const move = (event: ReactPointerEvent<HTMLElement>) => {
    const d = drag.current
    if (!d || d.pointerId !== event.pointerId) return
    event.stopPropagation()
    const dx = (event.clientX - d.clientX) / d.scale, dy = (event.clientY - d.clientY) / d.scale
    if (d.mode === 'resize') controller.resize(d.id, d.item, dx, dy, d.handle)
    else if (d.mode === 'rotate') {
      let rotation = (d.item.rotation || 0) + (Math.atan2(event.clientY - d.cy, event.clientX - d.cx) - d.startAngle) * 180 / Math.PI
      if (event.shiftKey) rotation = Math.round(rotation / 15) * 15
      controller.update(d.id, { rotation })
    } else controller.update(d.id, { x: d.item.x + dx, y: d.item.y + dy })
  }
  const end = (event: ReactPointerEvent<HTMLElement>) => {
    if (drag.current?.pointerId !== event.pointerId) return
    event.stopPropagation(); drag.current = null
    if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId)
  }
  return <div className="worksheet-illustration-layer" data-worksheet-decoration="true" style={{ position: 'absolute', inset: 0, pointerEvents: 'none', zIndex: 4 }}>
    {controller.items.filter(item => item.page === controller.pageKeys[pageIndex]).map(item => {
      const asset = ILLUSTRATION_LIBRARY.find(asset => asset.id === item.assetId)!
      const dimensions = illustrationDimensions(item)
      return <div key={item.id} data-placed-illustration={item.id} data-asset-id={asset.id} data-rotation={item.rotation || 0} data-selected={editable && controller.selectedId === item.id ? 'true' : undefined}
        className="worksheet-illustration" role={editable ? 'group' : undefined} aria-label={editable ? `${asset.title} · Verschieben mit Pfeiltasten` : undefined} tabIndex={editable ? 0 : undefined}
        style={{ '--illustration-x': `${item.x}px`, '--illustration-y': `${item.y}px`, position: 'absolute', left: item.x, top: item.y, width: dimensions.width, height: dimensions.height, transform: item.rotation ? `rotate(${item.rotation}deg)` : undefined, transformOrigin: 'center', pointerEvents: editable ? 'auto' : 'none', touchAction: 'none', cursor: editable ? 'move' : undefined } as CSSProperties}
        onPointerDown={event => begin(event, item)} onPointerMove={move} onPointerUp={end} onPointerCancel={end} onLostPointerCapture={() => { drag.current = null }}
        onFocus={() => editable && controller.select(item.id)} onClick={event => event.stopPropagation()}
        onKeyDown={event => {
          if (!editable) return
          controller.select(item.id)
          const step = event.shiftKey ? 10 : 2
          const delta: Record<string, [number, number]> = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] }
          if (delta[event.key]) { event.preventDefault(); event.stopPropagation(); controller.update(item.id, { x: item.x + delta[event.key][0], y: item.y + delta[event.key][1] }) }
          if (event.key === 'r' || event.key === 'R') { event.preventDefault(); event.stopPropagation(); controller.update(item.id, { rotation: (item.rotation || 0) + (event.shiftKey ? -15 : 15) }) }
          if (event.key === 'Delete' || event.key === 'Backspace') { event.preventDefault(); event.stopPropagation(); controller.remove(item.id) }
        }}>
        <img src={asset.src} alt={asset.title} draggable={false} style={{ display: 'block', width: '100%', height: '100%', objectFit: dimensions.width === dimensions.height ? 'contain' : 'fill', userSelect: 'none', filter: colorMode === 'bw' ? 'grayscale(1)' : undefined }} />
        {editable && controller.selectedId === item.id && <button type="button" aria-label={`${asset.title} drehen`} title="Ziehen zum Drehen (Umschalt: 15°-Schritte)" className="worksheet-image-rotate no-print" onPointerDown={event => begin(event, item, 'rotate')} onPointerMove={move} onPointerUp={end} onPointerCancel={end} onKeyDown={event => { if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(event.key)) { event.preventDefault(); event.stopPropagation(); controller.update(item.id, { rotation: (item.rotation || 0) + (event.key === 'ArrowLeft' || event.key === 'ArrowDown' ? -1 : 1) * (event.shiftKey ? 15 : 5) }) } }} onClick={event => event.stopPropagation()} style={{ position: 'absolute', top: -32, left: '50%', marginLeft: -12, width: 24, height: 24, background: '#fff', border: '2px solid #2563eb', borderRadius: '50%', cursor: 'grab', touchAction: 'none', fontSize: 15, lineHeight: '20px', color: '#2563eb', padding: 0 }}>↻</button>}
        {editable && controller.selectedId === item.id && <button type="button" aria-label={`${asset.title} entfernen`} title="Bild entfernen" className="worksheet-image-delete no-print"
          onPointerDown={event => { event.preventDefault(); event.stopPropagation() }}
          onClick={event => { event.stopPropagation(); controller.remove(item.id) }}
          style={{ position: 'absolute', top: -32, left: 'calc(50% + 20px)', width: 24, height: 24, padding: 3, background: '#fff', border: '1px solid #c9cdd3', borderRadius: 4, color: '#a13d35', cursor: 'pointer', touchAction: 'manipulation', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Trash2 size={15} aria-hidden="true" /></button>}
        {editable && controller.selectedId === item.id && ILLUSTRATION_RESIZE_HANDLES.map(grip => <button key={grip.handle} type="button" data-resize-handle={grip.handle}
          aria-label={`${asset.title} ${grip.x && grip.y ? 'proportional skalieren' : grip.x ? 'Breite ändern' : 'Höhe ändern'} · ${grip.label}`}
          title={`${grip.label}: ${grip.x && grip.y ? 'proportional skalieren' : grip.x ? 'Breite ändern' : 'Höhe ändern'} (auch mit Pfeiltasten)`}
          className="worksheet-image-resize no-print" onPointerDown={event => begin(event, item, 'resize', grip.handle)} onPointerMove={move} onPointerUp={end} onPointerCancel={end} onClick={event => event.stopPropagation()}
          onKeyDown={event => {
            const step = event.shiftKey ? 10 : 2
            const delta: Record<string, [number, number]> = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] }
            if (delta[event.key]) { event.preventDefault(); event.stopPropagation(); controller.resize(item.id, item, ...delta[event.key], grip.handle) }
          }}
          style={{ position: 'absolute', left: `${(grip.x + 1) * 50}%`, top: `${(grip.y + 1) * 50}%`, transform: 'translate(-50%, -50%)', width: 16, height: 16, padding: 0, background: '#fff', border: '2px solid #2563eb', borderRadius: 3, cursor: illustrationResizeCursor(grip.handle, item.rotation), touchAction: 'none' }} />)}
      </div>
    })}
    <style jsx global>{`
      @media screen { .worksheet-illustration[data-selected="true"] { outline: 1px solid #2563eb; outline-offset: 2px; } }
      @media print {
        .worksheet-illustration { outline: none !important; }
        .worksheet-image-resize, .worksheet-image-rotate, .worksheet-image-delete { display: none !important; }
        .worksheet-illustration-layer { inset: auto !important; left: 0 !important; top: 0 !important; width: 703px !important; height: 1040px !important; }
        .worksheet-illustration { left: calc(var(--illustration-x) - 45.5px) !important; top: calc(var(--illustration-y) - 38px) !important; }
      }
    `}</style>
  </div>
}
