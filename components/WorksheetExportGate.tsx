'use client'
import { useEffect, useId, useRef, useState } from 'react'
import { getSiteAuthClient } from '@/lib/site/browserAuth'
import { canExportWorksheet, WORKSHEET_EXPORT_LOGIN_EVENT } from '@/lib/worksheetExportAccess'

/** Best-effort browser print gate, not DRM for content already visible on screen. */
export function WorksheetExportGate() {
  const [requested, setRequested] = useState(false)
  const dialog = useRef<HTMLDialogElement>(null)
  const titleId = useId()
  const descriptionId = useId()
  useEffect(() => {
    let active = true, revision = 0
    const root = document.documentElement
    root.dataset.worksheetExportAllowed = 'false'
    const verify = async () => {
      const current = ++revision
      root.dataset.worksheetExportAllowed = 'false'
      const allowed = await canExportWorksheet()
      if (active && current === revision) {
        root.dataset.worksheetExportAllowed = String(allowed)
        if (allowed) setRequested(false)
      }
    }
    void verify()
    const client = getSiteAuthClient()
    const subscription = client?.auth.onAuthStateChange(() => {
      root.dataset.worksheetExportAllowed = 'false'
      // Do not await Supabase calls inside its auth-state callback.
      setTimeout(() => { if (active) void verify() }, 0)
    }).data.subscription
    const focus = () => { void verify() }
    const request = () => setRequested(true)
    window.addEventListener('focus', focus)
    window.addEventListener(WORKSHEET_EXPORT_LOGIN_EVENT, request)
    return () => {
      active = false
      subscription?.unsubscribe()
      window.removeEventListener('focus', focus)
      window.removeEventListener(WORKSHEET_EXPORT_LOGIN_EVENT, request)
      delete root.dataset.worksheetExportAllowed
    }
  }, [])
  useEffect(() => {
    if (!requested || !dialog.current) return
    const modal = dialog.current
    const previousFocus = document.activeElement as HTMLElement | null
    const overflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    modal.showModal()
    return () => {
      if (modal.open) modal.close()
      document.body.style.overflow = overflow
      previousFocus?.focus({ preventScroll: true })
    }
  }, [requested])
  return <>
    <dialog ref={dialog} data-worksheet-export-login className="worksheet-export-login no-print" aria-labelledby={titleId} aria-describedby={descriptionId}
      onCancel={() => setRequested(false)} onClose={() => setRequested(false)}
      onClick={event => { if (event.target === event.currentTarget) { const r = event.currentTarget.getBoundingClientRect(); if (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom) setRequested(false) } }}>
      <p className="worksheet-export-eyebrow">Dein Arbeitsblatt bleibt geöffnet</p>
      <h2 id={titleId}>Drucken, PDF und Word mit Anmeldung</h2>
      <p id={descriptionId}>Du kannst den Generator ohne Konto ausprobieren und dein Arbeitsblatt bearbeiten. Zum Drucken, Speichern als PDF oder Word-Export musst du angemeldet sein.</p>
      <p>Die Anmeldung öffnet sich in einem neuen Tab. Kehre danach zu diesem Arbeitsblatt zurück und starte den Export erneut.</p>
      <div className="worksheet-export-actions">
        <a data-export-login-link href="/login?next=%2Fdashboard%2Ftool%2Faufgaben-differenziert" target="_blank" rel="noopener noreferrer">Anmelden ↗</a>
        <button type="button" data-export-continue onClick={() => setRequested(false)}>Weiter bearbeiten</button>
      </div>
    </dialog>
    <style dangerouslySetInnerHTML={{ __html: `
      @media screen {
        .worksheet-export-login { width: min(460px, calc(100vw - 32px)); max-height: calc(100dvh - 32px); overflow: auto; box-sizing: border-box; padding: 24px; border: 1px solid var(--dashboard-border, #ded7cb); border-radius: 14px; background: var(--dashboard-panel, #faf6ee); color: #273142; box-shadow: 0 20px 70px #0004; }
        [data-dashboard-theme="dark"] .worksheet-export-login { color: #e5edf8; }
        .worksheet-export-login::backdrop { background: #10182780; }
        .worksheet-export-login h2 { margin: 6px 0 14px; font-size: 21px; font-weight: 650; line-height: 1.25; }
        .worksheet-export-login p { font-size: 13px; line-height: 1.6; margin: 10px 0; }
        .worksheet-export-login .worksheet-export-eyebrow { font-size: 11px; opacity: .7; margin-top: 0; }
        .worksheet-export-actions { display: flex; flex-wrap: wrap; gap: 10px; margin-top: 22px; }
        .worksheet-export-actions :is(a, button) { display: inline-flex; align-items: center; padding: 9px 13px; min-height: 38px; border-radius: 7px; font-size: 13px; font-weight: 600; cursor: pointer; }
        .worksheet-export-actions a { background: #2563eb; color: #fff; text-decoration: none; }
        .worksheet-export-actions button { border: 1px solid var(--dashboard-border, #ded7cb); color: inherit; background: transparent; }
        .worksheet-export-actions :focus-visible { outline: 2px solid #6096d7; outline-offset: 3px; }
      }
      @media print {
        .worksheet-export-login { display: none !important; }
        html:not([data-worksheet-export-allowed="true"]) body > [data-dashboard-theme][data-dashboard-theme] { display: none !important; }
        html:not([data-worksheet-export-allowed="true"]) body::before {
          content: "Zum Drucken oder Speichern als PDF bitte zuerst anmelden.";
          display: block !important; color: #000; font: 16px sans-serif;
        }
      }
    ` }} />
  </>
}
