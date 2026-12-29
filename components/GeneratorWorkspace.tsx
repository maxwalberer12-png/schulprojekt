'use client'
import { useEffect, useRef, useState } from 'react'
import { WorksheetToolsPortal } from './WorksheetToolsPortal'

export function BlankWorksheet() {
  const ref = useRef<HTMLDivElement>(null)
  const [scale, setScale] = useState(0)
  const [toolsOpen, setToolsOpen] = useState(true)
  useEffect(() => {
    const media = window.matchMedia('(max-width: 767px)')
    const update = () => setToolsOpen(!media.matches)
    update()
    media.addEventListener('change', update)
    return () => media.removeEventListener('change', update)
  }, [])
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const observer = new ResizeObserver(() => setScale(Math.max(0, Math.min(1, (el.clientWidth - 32) / 794, (el.clientHeight - 32) / 1122))))
    observer.observe(el)
    return () => observer.disconnect()
  }, [])
  return <div className="worksheet-preview-layout flex-1 min-h-0 border border-gray-200 rounded-2xl overflow-hidden">
    <WorksheetToolsPortal><details className="worksheet-actions no-print" data-worksheet-actions-rail open={toolsOpen} onToggle={event => setToolsOpen(event.currentTarget.open)}><summary>Werkzeuge</summary><p className="p-3 text-xs text-gray-500">Nach dem Generieren: Kopieren, Ansicht, Zoom und Drucken.</p></details></WorksheetToolsPortal>
    <div ref={ref} className="blank-worksheet flex-1 min-h-0 flex items-center justify-center bg-stone-50 p-6">
    <div aria-label="Leeres DIN-A4-Blatt" data-blank-a4 style={{width: 794 * scale, height: 1122 * scale}} className="bg-white shadow-lg shrink-0 rounded-[2px] border border-stone-200/80 flex items-center justify-center p-8">
      {scale > 0.25 && (
        <div className="text-center max-w-[260px] select-none pointer-events-none space-y-2">
          <p className="font-serif text-base text-stone-400">Dein DIN-A4-Blatt</p>
          <p className="text-xs text-stone-400/90 leading-relaxed">
            Wähle links Aufgabentypen aus — die Vorschau entsteht hier automatisch in Druckqualität.
          </p>
        </div>
      )}
    </div>
  </div></div>
}

export function GeneratorWorkspaceStyles() {
  useEffect(() => {
    const workspace = document.querySelector('.generator-workspace')
    if (!workspace) return
    let surface: HTMLElement | null = null
    let frame = 0
    let x = 0, y = 0, trailX = 0, trailY = 0, targetX = 0, targetY = 0
    let previousTime = 0
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
    const reset = () => {
      cancelAnimationFrame(frame)
      frame = 0
      previousTime = 0
      for (const name of ['--canvas-x', '--canvas-y', '--canvas-trail-x', '--canvas-trail-y']) surface?.style.removeProperty(name)
      surface = null
    }
    const animate = (time: number) => {
      if (!surface || motion.matches) { reset(); return }
      const elapsed = previousTime ? Math.min(48, time - previousTime) : 16
      previousTime = time
      const follow = 1 - Math.exp(-elapsed / 38)
      const linger = 1 - Math.exp(-elapsed / 115)
      x += (targetX - x) * follow
      y += (targetY - y) * follow
      trailX += (x - trailX) * linger
      trailY += (y - trailY) * linger
      const distance = Math.hypot(x - trailX, y - trailY)
      if (distance > 36) {
        trailX = x + (trailX - x) * 36 / distance
        trailY = y + (trailY - y) * 36 / distance
      }
      surface.style.setProperty('--canvas-x', `${x}px`)
      surface.style.setProperty('--canvas-y', `${y}px`)
      surface.style.setProperty('--canvas-trail-x', `${trailX}px`)
      surface.style.setProperty('--canvas-trail-y', `${trailY}px`)
      const unsettled = Math.hypot(targetX - x, targetY - y) + Math.hypot(x - trailX, y - trailY) > .1
      frame = unsettled ? requestAnimationFrame(animate) : 0
      if (!frame) previousTime = 0
    }
    const move = (event: Event) => {
      const pointer = event as PointerEvent
      if (pointer.pointerType === 'touch' || motion.matches) { reset(); return }
      const target = (pointer.target as Element).closest<HTMLElement>('.blank-worksheet, .worksheet-viewport')
      const entering = surface !== target
      if (entering) reset()
      if (!target) return
      surface = target
      const rect = target.getBoundingClientRect()
      targetX = pointer.clientX - rect.left
      targetY = pointer.clientY - rect.top
      if (entering) { x = trailX = targetX; y = trailY = targetY }
      if (!frame) frame = requestAnimationFrame(animate)
    }
    workspace.addEventListener('pointermove', move)
    workspace.addEventListener('pointerleave', reset)
    return () => {
      cancelAnimationFrame(frame)
      reset()
      workspace.removeEventListener('pointermove', move)
      workspace.removeEventListener('pointerleave', reset)
    }
  }, [])
  return <style jsx global>{`
    @media screen {
      main:has(.generator-workspace) { padding: 0 !important; overflow: hidden !important; min-height: 0; }
      .generator-workspace { height: calc(100dvh - 51px); position: relative; overflow-x: hidden; display: flex; flex-direction: column; min-height: 0; }
      .generator-workspace > .no-print:not(.worksheet-page-footer) { display: none; }
      .worksheet-page-footer{flex-shrink:0;display:flex;align-items:center;gap:6px;flex-wrap:wrap;padding:6px 12px;border-top:1px solid color-mix(in srgb,var(--dashboard-border,#d1d5db) 65%,transparent);background:var(--dashboard-panel,#ffffff);margin-top:0;min-width:0}
      .worksheet-page-footer nav{display:flex;gap:2px;overflow-x:auto;min-width:0;max-width:100%}
      .worksheet-page-footer button{flex-shrink:0;min-height:28px;padding:3px 9px;font-size:11.5px;border:1px solid transparent;border-radius:6px;background:transparent;color:var(--dashboard-muted-foreground,#6b7280);cursor:pointer;transition:background-color .15s,color .15s,border-color .15s}
      .worksheet-page-footer button:hover:not(:disabled){background:var(--dashboard-panel,#f5f5f4);color:var(--dashboard-foreground,#111827)}
      .worksheet-page-footer button:disabled{opacity:.4;cursor:not-allowed}
      .worksheet-page-footer button[aria-pressed=true]{border-bottom-color:currentColor;border-radius:0;font-weight:600;color:var(--dashboard-foreground,#111827)}
      .worksheet-page-footer span{font-size:11px;color:var(--dashboard-muted-foreground,#6b7280)}
      [data-document-page-active=true]{outline:2px solid #60a5fa;outline-offset:3px}
      .generator-workspace .generator-columns { flex: 1; min-height: 0; position: relative; display: grid; grid-template-columns: minmax(280px, 340px) minmax(0, 1fr); gap: 0; }
      .generator-settings { grid-column: auto !important; overflow: auto; overscroll-behavior: contain; min-height: 0; }
      .generator-output { grid-column: auto !important; min-height: 0; min-width: 0; display: flex; }
      .generator-output > div { flex: 1; min-height: 0 !important; }
      .generator-output > div > .no-print:first-child { display: none; }
      .generator-workspace .generator-columns { column-gap: 0; }
      .generator-settings > div, .generator-output > div, .generator-output .worksheet-preview-layout { border-radius: 0; border: 0; box-shadow: none; }
      .generator-settings { border-right: 1px solid var(--dashboard-border, #e4e4e7); }
      .generator-workspace :is(.blank-worksheet, .worksheet-viewport) {
        --canvas-glow: #a88c641c;
        --canvas-trail: #a88c640d;
        --canvas-dot: #8d79622b;
        background-color: var(--dashboard-muted, #eee5d6);
        background-image: radial-gradient(ellipse 70px 55px at var(--canvas-x, -999px) var(--canvas-y, -999px), var(--canvas-glow), transparent 100%), radial-gradient(ellipse 85px 60px at var(--canvas-trail-x, -999px) var(--canvas-trail-y, -999px), var(--canvas-trail), transparent 100%), radial-gradient(circle, var(--canvas-dot) .8px, transparent 1px);
        background-size: auto, auto, 20px 20px;
        background-attachment: local;
        box-shadow: inset 0 1px 14px #00000006;
      }
      [data-dashboard-theme="dark"] .generator-workspace :is(.blank-worksheet, .worksheet-viewport) { --canvas-glow: #6d9bd11a; --canvas-trail: #6d9bd10c; --canvas-dot: #a5bdd51c; background-color: #101b2b; }
      @media (prefers-reduced-motion: reduce) {
        .generator-workspace :is(.blank-worksheet, .worksheet-viewport) { --canvas-x: -999px !important; --canvas-y: -999px !important; --canvas-trail-x: -999px !important; --canvas-trail-y: -999px !important; }
      }
      .worksheet-viewport { position: relative; }
      .worksheet-preview-layout { display: grid !important; grid-template-columns: minmax(0, 1fr) 240px; grid-template-rows: minmax(0, 1fr); position: relative; }
            .worksheet-actions { grid-column: 2; grid-row: 1; min-height: 0; overflow: auto; border-left: 1px solid var(--dashboard-border, #e4e4e7); background: var(--dashboard-panel, white); }
            .worksheet-preview-header { background: var(--dashboard-panel, white); }
      .worksheet-preview-header .worksheet-font-control { width: 100%; }
      .worksheet-preview-header .worksheet-toolbar > label { width: auto; }
      .worksheet-preview-header .preview-extras { position: static; }
      .worksheet-actions > summary { padding: 12px; font-size: 12px; font-weight: 600; cursor: pointer; }
      .worksheet-actions > .no-print.bg-white { padding: 12px; border: 0; flex-direction: column; align-items: stretch; box-shadow: none; }
      .worksheet-actions [role="group"] { flex-wrap: wrap; }
      .worksheet-actions .preview-extras { position: static; max-width: 100%; }
      .worksheet-preview-layout > .worksheet-viewport, .worksheet-preview-layout > .blank-worksheet { grid-column: 1; grid-row: 1; min-width: 0; }
      .generator-workspace :focus-visible { outline: 2px solid #2563eb; outline-offset: 2px; }
      .preview-extras { position: absolute; top: 4px; right: 8px; z-index: 5; max-width: 95%; background: white; border: 1px solid #e4e4e7; border-radius: 6px; padding: 4px; font-size: 12px; }
      .preview-extras[open] { max-height: 90%; overflow: auto; }
      :is(#arbeitsblatt-print-area, [data-worksheet-print-area]) { position: relative; }
      :is(#arbeitsblatt-print-area, [data-worksheet-print-area]) .arbeitsblatt-page[data-screen-hidden="true"] { position: absolute !important; top: 0; left: 0; visibility: hidden; pointer-events: none; }
      .worksheet-advanced { position: absolute; top: 0; right: 0; bottom: 0; width: min(360px, 92vw); z-index: 35; min-height: 0; overflow: auto; padding: 14px; border-left: 1px solid var(--dashboard-border, #e4e4e7); background: var(--dashboard-panel, white); transition: transform .2s ease, opacity .18s ease; }
      .worksheet-advanced[data-drawer-open="false"] { transform: translateX(100%); opacity: 0; pointer-events: none; }
      .worksheet-advanced[data-drawer-open="true"] { transform: translateX(0); opacity: 1; pointer-events: auto; box-shadow: -12px 0 32px rgba(15, 23, 42, 0.12); }

      .generator-workspace:has(#worksheet-tools-slot) .worksheet-preview-layout { grid-template-columns: minmax(0, 1fr); }
      #worksheet-tools-slot .worksheet-actions { position: static; width: auto; max-height: none; overflow: visible; border: 0; box-shadow: none; }
      #worksheet-tools-slot { margin-bottom: 12px; }
      .worksheet-actions .worksheet-toolbar { padding: 8px; gap: 12px; }
      .worksheet-actions .worksheet-toolbar > div { min-width: 0; max-width: 100%; flex-wrap: wrap; }
      @media (max-width: 767px) {
        .worksheet-preview-layout > .worksheet-viewport, .worksheet-preview-layout > .blank-worksheet { grid-column: 1; }

        .worksheet-preview-layout { grid-template-columns: minmax(0, 1fr); }
        .worksheet-actions { grid-column: auto; grid-row: auto; position: absolute; left: 0; top: 0; z-index: 20; width: min(240px, 85%); max-height: 100%; box-shadow: 0 2px 8px #0002; }
        .generator-workspace .generator-columns { grid-template-columns: minmax(0, 1fr); grid-template-rows: minmax(150px, 35%) minmax(0, 1fr); }
        .generator-output .worksheet-actions > .no-print.bg-white { padding: 8px; gap: 8px; max-height: none; flex-shrink: 0; }
      }
    }
    @media print {
      .generator-workspace, .generator-columns, .generator-output, .generator-output > div, .worksheet-preview-layout, .worksheet-viewport { height: auto !important; overflow: visible !important; display: block !important; }
    }
  `}</style>
}
