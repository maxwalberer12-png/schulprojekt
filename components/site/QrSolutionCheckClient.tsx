'use client'

import { useEffect, useState } from 'react'
import { decodeQrSolutionPayload, type QrSolutionPayload } from '@/lib/qrSvg'

type ViewState =
  | { status: 'empty' }
  | { status: 'invalid' }
  | { status: 'ready'; payload: QrSolutionPayload }

function readHashState(hash: string): ViewState {
  const trimmed = hash.trim()
  if (!trimmed || trimmed === '#') {
    return { status: 'empty' }
  }
  const decoded = decodeQrSolutionPayload(trimmed)
  if (!decoded) {
    return { status: 'invalid' }
  }
  return { status: 'ready', payload: decoded }
}

const STYLES = `
.qr-check-card {
  transition: border-color 160ms ease, background-color 160ms ease, box-shadow 160ms ease;
  -webkit-tap-highlight-color: transparent;
}
.qr-check-card:focus-visible,
.qr-check-btn:focus-visible {
  outline: 3px solid #b83724;
  outline-offset: 2px;
}
.qr-check-progress-fill {
  transition: width 240ms ease;
}
`

export function QrSolutionCheckClient() {
  const [state, setState] = useState<ViewState>({ status: 'empty' })
  const [revealed, setRevealed] = useState<Record<number, boolean>>({})

  useEffect(() => {
    const syncFromHash = () => {
      setState(readHashState(window.location.hash))
      setRevealed({})
    }
    syncFromHash()
    window.addEventListener('hashchange', syncFromHash)
    return () => {
      window.removeEventListener('hashchange', syncFromHash)
    }
  }, [])

  const items = state.status === 'ready' ? state.payload.items : []
  const totalCount = items.length
  const revealedCount = items.reduce((sum, _, idx) => sum + (revealed[idx] ? 1 : 0), 0)
  const allRevealed = totalCount > 0 && revealedCount === totalCount
  const progressPct = totalCount > 0 ? Math.round((revealedCount / totalCount) * 100) : 0

  const toggleItem = (idx: number) => {
    setRevealed((prev) => ({
      ...prev,
      [idx]: !prev[idx],
    }))
  }

  const toggleAll = () => {
    if (allRevealed) {
      setRevealed({})
      return
    }
    const next: Record<number, boolean> = {}
    items.forEach((_, idx) => {
      next[idx] = true
    })
    setRevealed(next)
  }

  return (
    <div className="mx-auto w-full max-w-2xl px-4 py-6 sm:px-6 sm:py-10">
      <style dangerouslySetInnerHTML={{ __html: STYLES }} />

      {state.status === 'ready' ? (
        <section aria-label="Selbstkontrolle">
          <div className="mb-4 inline-flex max-w-full flex-wrap items-center gap-2 rounded-full border border-[#b7d6c0] bg-[#eef7f0] px-3.5 py-1.5 text-xs font-semibold text-[#184d2a]">
            <span aria-hidden="true">✓</span>
            <span>100 % lokal auf diesem Gerät · Keine Anmeldung · Keine Speicherung</span>
          </div>

          <h1 className="break-words text-2xl font-bold leading-tight tracking-tight text-[#14161a] sm:text-3xl">
            {state.payload.title || 'Lösungen kontrollieren'}
          </h1>

          <p className="mt-2 text-sm text-[#4a453f] sm:text-base">
            Tippe auf eine Aufgabe, um die Lösung aufzudecken oder wieder zu verbergen.
          </p>

          <div className="mt-6 rounded-2xl border border-[#dcd7cd] bg-[#faf8f4] p-4 shadow-sm sm:p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-sm font-semibold text-[#14161a] sm:text-base" aria-live="polite">
                {revealedCount} von {totalCount} Aufgaben kontrolliert
              </p>
              <button
                type="button"
                onClick={toggleAll}
                className="qr-check-btn min-h-[48px] rounded-xl border border-[#14161a] bg-[#14161a] px-4 py-2.5 text-sm font-semibold text-[#faf8f4] active:scale-[0.99]"
              >
                {allRevealed ? 'Alle verbergen' : 'Alle aufdecken'}
              </button>
            </div>

            <div
              className="mt-3 h-3 w-full overflow-hidden rounded-full bg-[#e4dfd5]"
              role="progressbar"
              aria-valuemin={0}
              aria-valuemax={totalCount}
              aria-valuenow={revealedCount}
              aria-label="Kontrollfortschritt"
            >
              <div
                className="qr-check-progress-fill h-full rounded-full bg-[#1f6f3b]"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>

          <ul className="mt-5 space-y-3" aria-label="Aufgabenlösungen">
            {items.map((item, idx) => {
              const isOpen = Boolean(revealed[idx])
              return (
                <li key={`${item.n}-${idx}`}>
                  <button
                    type="button"
                    onClick={() => toggleItem(idx)}
                    aria-expanded={isOpen}
                    className={
                      isOpen
                        ? 'qr-check-card flex min-h-[60px] w-full flex-col rounded-2xl border-2 border-[#1f6f3b] bg-[#f4fbf6] px-4 py-3.5 text-left shadow-sm sm:px-5'
                        : 'qr-check-card flex min-h-[60px] w-full flex-col rounded-2xl border-2 border-[#c5bfb3] bg-[#ffffff] px-4 py-3.5 text-left shadow-sm hover:border-[#14161a] sm:px-5'
                    }
                  >
                    <div className="flex w-full items-center justify-between gap-3">
                      <span className="min-w-0 flex-1 break-words text-base font-bold text-[#14161a] sm:text-lg">
                        {isOpen ? `Aufgabe ${item.n}` : `Aufgabe ${item.n} kontrollieren`}
                        {item.label ? (
                          <span className="ml-2 font-medium text-[#54504a]">({item.label})</span>
                        ) : null}
                      </span>
                      <span
                        className={
                          isOpen
                            ? 'shrink-0 rounded-full bg-[#1f6f3b] px-3 py-1 text-xs font-bold text-white'
                            : 'shrink-0 rounded-full bg-[#ebe6dc] px-3 py-1 text-xs font-bold text-[#14161a]'
                        }
                      >
                        {isOpen ? 'Verbergen' : 'Aufdecken'}
                      </span>
                    </div>

                    {isOpen ? (
                      <div className="mt-3 w-full border-t border-[#cde6d4] pt-3">
                        <ul className="flex flex-wrap gap-2">
                          {item.answers.map((answer, aIdx) => (
                            <li
                              key={`${idx}-${aIdx}`}
                              className="max-w-full break-words rounded-lg border border-[#b7d6c0] bg-white px-3 py-1.5 text-base font-semibold text-[#14161a] sm:text-lg"
                            >
                              {answer}
                            </li>
                          ))}
                        </ul>
                      </div>
                    ) : null}
                  </button>
                </li>
              )
            })}
          </ul>

          <div className="mt-8 border-t border-[#dcd7cd] pt-5 text-center">
            <a
              href="/dashboard/tool/aufgaben-differenziert"
              className="qr-check-btn inline-flex min-h-[48px] items-center justify-center rounded-xl border border-[#c5bfb3] bg-[#faf8f4] px-5 py-2.5 text-sm font-semibold text-[#14161a] hover:border-[#14161a]"
            >
              Eigenes Arbeitsblatt erstellen
            </a>
          </div>
        </section>
      ) : (
        <section
          aria-label="Hinweis zum QR-Code"
          className="rounded-2xl border border-[#dcd7cd] bg-[#faf8f4] p-6 text-center shadow-sm sm:p-8"
        >
          <p className="mx-auto mb-4 inline-flex items-center gap-2 rounded-full border border-[#b7d6c0] bg-[#eef7f0] px-3.5 py-1.5 text-xs font-semibold text-[#184d2a]">
            <span aria-hidden="true">✓</span>
            <span>100 % lokal auf diesem Gerät · Keine Speicherung</span>
          </p>

          <h1 className="break-words text-2xl font-bold leading-tight tracking-tight text-[#14161a] sm:text-3xl">
            Scanne den QR-Code auf deinem Arbeitsblatt
          </h1>

          <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-[#4a453f] sm:text-base">
            {state.status === 'invalid'
              ? 'Dieser QR-Link konnte leider nicht gelesen werden. Bitte scanne den QR-Code auf deinem Arbeitsblatt noch einmal.'
              : 'Richte die Kamera deines Tablets oder Smartphones auf den QR-Code unten auf dem Blatt. Die Lösungen werden direkt hier ohne Anmeldung angezeigt.'}
          </p>

          <div className="mt-6 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <a
              href="/dashboard/tool/aufgaben-differenziert"
              className="qr-check-btn inline-flex min-h-[48px] w-full items-center justify-center rounded-xl bg-[#14161a] px-5 py-3 text-sm font-semibold text-[#faf8f4] hover:bg-[#2a2d33] sm:w-auto"
            >
              Zum Arbeitsblatt-Generator
            </a>
          </div>
        </section>
      )}
    </div>
  )
}
