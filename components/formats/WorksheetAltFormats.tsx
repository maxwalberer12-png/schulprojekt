'use client'

import React, { useEffect, useRef, useState } from 'react'
import { useModalFocusTrap } from '@/lib/useModalFocusTrap'
import type { GeneratedTask } from '@/types/tools'
import {
  extractCardPairsFromTasks,
  mirrorDuplexGridPage,
  type FlashcardPair,
} from '@/lib/worksheetFormats'

export interface A5HalfSheetViewProps {
  title: string
  subtitle?: string
  tasks: GeneratedTask[]
  showSolutions?: boolean
  tripletSymbol?: string
  footerText?: string
  renderTask?: (task: GeneratedTask, showSolution: boolean) => React.ReactNode
}

export function A5HalfSheetView({
  title,
  subtitle,
  tasks,
  showSolutions = false,
  tripletSymbol,
  footerText,
  renderTask,
}: A5HalfSheetViewProps) {
  const items = extractCardPairsFromTasks(tasks, 6)
  const visibleTasks = tasks.filter(t => !/\(Fortsetzung\)/i.test(t.title || '')).slice(0, 2)

  const renderHalf = (copyIndex: number) => (
    <section
      key={`a5-half-${copyIndex}`}
      data-a5-half={copyIndex + 1}
      aria-label={`${title} – DIN-A5-Hälfte ${copyIndex + 1}`}
      className="flex h-[520px] flex-col justify-between overflow-hidden bg-white px-7 py-4 text-black"
    >
      <div className="min-h-0 flex-1 overflow-hidden">
        <header className="mb-2.5 flex items-start justify-between gap-4 border-b-2 border-black pb-1.5">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              {tripletSymbol ? (
                <span
                  aria-label={`Variante ${tripletSymbol}`}
                  title={`Variante ${tripletSymbol}`}
                  className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-black text-sm font-bold leading-none"
                >
                  {tripletSymbol}
                </span>
              ) : null}
              <h2 className="truncate text-base font-bold tracking-tight text-black">{title}</h2>
            </div>
            {subtitle ? <p className="mt-0.5 text-[11px] text-neutral-700">{subtitle}</p> : null}
          </div>
          <div className="shrink-0 text-right text-[11px] font-medium text-black">
            <div className="whitespace-nowrap">Name: ___________________</div>
            <div className="mt-0.5 whitespace-nowrap">Datum: __________</div>
          </div>
        </header>

        {renderTask && visibleTasks.length > 0 ? (
          <div
            data-a5-rendered-tasks="true"
            className="origin-top-left space-y-2"
            style={{ transform: 'scale(0.82)', width: '122%' }}
          >
            {visibleTasks.map((task, idx) => (
              <div key={`a5-t-${copyIndex}-${task.id || idx}`} className="space-y-1">
                <div className="text-xs font-bold text-black">
                  {idx + 1}. {task.title}
                </div>
                {task.instruction ? (
                  <p className="text-[11px] italic text-neutral-700">{task.instruction}</p>
                ) : null}
                {renderTask(task, showSolutions)}
              </div>
            ))}
          </div>
        ) : items.length > 0 ? (
          <ol className="grid grid-cols-2 gap-x-5 gap-y-2.5 text-sm">
            {items.map(card => (
              <li
                key={`h${copyIndex}-c${card.number}`}
                className="flex items-start gap-2 border border-neutral-400 px-2.5 py-2"
              >
                <span className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center border border-black text-[11px] font-bold">
                  {card.number}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="text-[10px] font-semibold uppercase tracking-wide text-neutral-600">
                    {card.title}
                  </div>
                  <div className="mt-0.5 font-medium leading-snug text-black">{card.prompt}</div>
                  {showSolutions ? (
                    <div className="mt-1 border-t border-dashed border-neutral-500 pt-1 text-xs font-bold text-black">
                      Lösung: {card.answer}
                    </div>
                  ) : (
                    <div
                      aria-hidden="true"
                      className="mt-3 border-b border-dotted border-neutral-500"
                    />
                  )}
                </div>
              </li>
            ))}
          </ol>
        ) : (
          <p className="border border-dashed border-black p-3 text-sm text-black">
            Keine Aufgaben für diese Ansicht vorhanden.
          </p>
        )}
      </div>

      <footer className="mt-3 flex items-center justify-between border-t border-neutral-400 pt-1.5 text-[10px] text-neutral-700">
        <span>{footerText || 'DIN A5 · Kompaktausgabe fürs Heft'}</span>
        <span>{showSolutions ? 'Lösungsblatt' : 'Schülerblatt'}</span>
      </footer>
    </section>
  )

  return (
    <article
      data-print-format="a5_half"
      className="arbeitsblatt-page mx-auto flex min-h-[1122px] w-full max-w-[794px] flex-col justify-between bg-white text-black shadow-sm print:shadow-none"
    >
      {renderHalf(0)}

      <div
        role="separator"
        aria-label="Schnittlinie in der Mitte"
        data-cut-line="a5"
        className="flex items-center justify-center border-y-2 border-dashed border-black bg-white px-4 py-1.5 text-[11px] font-semibold tracking-wide text-black"
      >
        ✂ Hier in der Mitte trennen – 2× DIN A5 fürs Heft
      </div>

      {renderHalf(1)}
    </article>
  )
}

export interface A6FlashcardsViewProps {
  title: string
  tasks: GeneratedTask[]
  includeDuplexBack?: boolean
  tripletSymbol?: string
}

function chunkIntoFours<T>(items: T[]): T[][] {
  const pages: T[][] = []
  for (let i = 0; i < items.length; i += 4) {
    pages.push(items.slice(i, i + 4))
  }
  return pages
}

export function A6FlashcardsView({
  title,
  tasks,
  includeDuplexBack = true,
  tripletSymbol,
}: A6FlashcardsViewProps) {
  const cards = extractCardPairsFromTasks(tasks, 8)
  const pages = chunkIntoFours(cards)

  const renderCardSlot = (
    card: FlashcardPair | null,
    side: 'front' | 'back',
    slotKey: string
  ) => {
    if (!card) {
      return (
        <div
          key={slotKey}
          aria-hidden="true"
          className="relative flex min-h-[500px] flex-col justify-between border-2 border-dashed border-neutral-400 bg-white p-6"
        >
          <span className="text-[10px] uppercase tracking-wider text-neutral-400">
            Freikarte
          </span>
        </div>
      )
    }

    const isBack = side === 'back'
    return (
      <article
        key={slotKey}
        data-card-number={card.number}
        data-card-side={side}
        className="relative flex min-h-[500px] flex-col justify-between border-2 border-dashed border-black bg-white p-6 text-black"
      >
        {/* Schnittmarken in den Ecken */}
        <span aria-hidden="true" className="pointer-events-none absolute left-1 top-0.5 text-[10px] leading-none text-black">
          +
        </span>
        <span aria-hidden="true" className="pointer-events-none absolute right-1 top-0.5 text-[10px] leading-none text-black">
          +
        </span>
        <span aria-hidden="true" className="pointer-events-none absolute bottom-0.5 left-1 text-[10px] leading-none text-black">
          +
        </span>
        <span aria-hidden="true" className="pointer-events-none absolute bottom-0.5 right-1 text-[10px] leading-none text-black">
          +
        </span>

        <header className="flex items-center justify-between gap-2 border-b-2 border-black pb-2">
          <div className="flex items-center gap-2">
            <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center border-2 border-black text-sm font-bold">
              {card.number}
            </span>
            {tripletSymbol ? (
              <span
                aria-label={`Variante ${tripletSymbol}`}
                title={`Variante ${tripletSymbol}`}
                className="text-sm font-bold"
              >
                {tripletSymbol}
              </span>
            ) : null}
          </div>
          <span className="text-[11px] font-semibold uppercase tracking-wide text-black">
            {isBack ? 'Rückseite · Lösung · Duplexdruck lange Kante' : 'Vorderseite · Aufgabe'}
          </span>
        </header>

        <div className="my-auto py-6 text-center">
          <div className="mb-2 text-xs font-semibold uppercase tracking-wider text-neutral-700">
            {card.title}
          </div>
          {isBack ? (
            <div className="rounded border-2 border-black px-4 py-5 text-2xl font-bold leading-snug text-black">
              {card.answer}
            </div>
          ) : (
            <div className="text-2xl font-semibold leading-snug text-black">{card.prompt}</div>
          )}
        </div>

        <footer className="flex items-center justify-between border-t border-neutral-500 pt-2 text-[10px] text-neutral-700">
          <span className="truncate">{title}</span>
          <span className="shrink-0">Karte {card.number} · DIN A6</span>
        </footer>
      </article>
    )
  }

  if (pages.length === 0) {
    return (
      <div
        data-print-format="a6_cards"
        className="arbeitsblatt-page mx-auto w-full max-w-[794px] border border-dashed border-black bg-white p-8 text-center text-sm text-black"
      >
        Keine Karteikarten-Aufgaben vorhanden.
      </div>
    )
  }

  return (
    <div data-print-format="a6_cards" className="space-y-6 print:space-y-0">
      {pages.map((pageCards, pageIndex) => {
        const frontSlots: (FlashcardPair | null)[] = [
          pageCards[0] ?? null,
          pageCards[1] ?? null,
          pageCards[2] ?? null,
          pageCards[3] ?? null,
        ]
        const backSlots = mirrorDuplexGridPage(pageCards)

        return (
          <React.Fragment key={`a6-sheet-${pageIndex}`}>
            <section
              data-a6-page={`front-${pageIndex + 1}`}
              aria-label={`${title} – Karteikarten Seite ${pageIndex + 1} Vorderseite`}
              className={`arbeitsblatt-page mx-auto w-full max-w-[794px] bg-white p-6 text-black shadow-sm print:shadow-none ${
                pageIndex > 0 ? 'print-page-break' : ''
              }`}
            >
              <div className="mb-2 flex items-center justify-between text-[11px] font-semibold text-black">
                <span>✂ 4× DIN A6 · Vorderseite (Blatt {pageIndex + 1})</span>
                <span>{title}</span>
              </div>
              <div className="grid grid-cols-2 gap-4">
                {frontSlots.map((card, slotIdx) =>
                  renderCardSlot(card, 'front', `f-${pageIndex}-${slotIdx}`)
                )}
              </div>
            </section>

            {includeDuplexBack ? (
              <section
                data-a6-page={`back-${pageIndex + 1}`}
                aria-label={`${title} – Karteikarten Seite ${pageIndex + 1} Rückseite (gespiegelt für Duplexdruck)`}
                className="arbeitsblatt-page print-page-break mx-auto w-full max-w-[794px] bg-white p-6 text-black shadow-sm print:shadow-none"
              >
                <div className="mb-2 flex items-center justify-between text-[11px] font-semibold text-black">
                  <span>↺ Rückseite · Lösung · Duplexdruck lange Kante (Blatt {pageIndex + 1})</span>
                  <span>{title}</span>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  {backSlots.map((card, slotIdx) =>
                    renderCardSlot(card, 'back', `b-${pageIndex}-${slotIdx}`)
                  )}
                </div>
              </section>
            ) : null}
          </React.Fragment>
        )
      })}
    </div>
  )
}

export interface SmartboardPresenterProps {
  open: boolean
  onClose: () => void
  title: string
  tasks: GeneratedTask[]
  renderTask?: (task: GeneratedTask, showSolution: boolean) => React.ReactNode
}

const FONT_SCALE_CLASSES = ['text-2xl', 'text-3xl', 'text-4xl', 'text-5xl'] as const
const BOARD_SCALE_FACTORS = [0.95, 1.15, 1.32, 1.48] as const

export function SmartboardPresenter({ open, onClose, title, tasks, renderTask }: SmartboardPresenterProps) {
  const realTasks = tasks.filter(t => !/\(Fortsetzung\)/i.test(t.title || ''))
  const useRealRenderer = Boolean(renderTask && realTasks.length > 0)
  const slides = extractCardPairsFromTasks(tasks, 24)
  const [currentIndex, setCurrentIndex] = useState(0)
  const [showSolution, setShowSolution] = useState(false)
  const [fontScaleIndex, setFontScaleIndex] = useState(1)

  const total = useRealRenderer ? realTasks.length : slides.length
  const safeIndex = total > 0 ? Math.min(currentIndex, total - 1) : 0
  const activeSlide = !useRealRenderer && total > 0 ? slides[safeIndex] : null
  const activeTask = useRealRenderer && total > 0 ? realTasks[safeIndex] : null
  const modalRef = useRef<HTMLDivElement | null>(null)
  useModalFocusTrap(open, modalRef, onClose)

  useEffect(() => {
    if (!open) return
    setShowSolution(false)
    setCurrentIndex(prev => (total > 0 ? Math.min(prev, total - 1) : 0))
  }, [open, total])

  useEffect(() => {
    if (!open) return

    const handleKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null
      const tag = target?.tagName?.toLowerCase()
      const isInteractive = tag === 'button' || tag === 'a' || tag === 'input' || tag === 'select' || tag === 'textarea'
      if (event.key === 'Escape') {
        event.preventDefault()
        onClose()
      } else if (event.key === 'ArrowLeft') {
        event.preventDefault()
        setShowSolution(false)
        setCurrentIndex(prev => Math.max(0, prev - 1))
      } else if (event.key === 'ArrowRight') {
        event.preventDefault()
        setShowSolution(false)
        setCurrentIndex(prev => Math.min(Math.max(0, total - 1), prev + 1))
      } else if ((event.key === ' ' || event.code === 'Space') && !isInteractive) {
        event.preventDefault()
        setShowSolution(prev => !prev)
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [open, onClose, total])

  if (!open) return null

  const fontSizeClass = FONT_SCALE_CLASSES[fontScaleIndex] ?? 'text-3xl'

  const goPrev = () => {
    setShowSolution(false)
    setCurrentIndex(prev => Math.max(0, prev - 1))
  }

  const goNext = () => {
    setShowSolution(false)
    setCurrentIndex(prev => Math.min(Math.max(0, total - 1), prev + 1))
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Smartboard-Präsentation: ${title}`}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black p-4 text-white"
    >
      <div ref={modalRef} className="flex aspect-video w-full max-w-[1440px] flex-col justify-between border-2 border-white bg-white p-6 text-black">
        <header className="flex items-center justify-between gap-4 border-b-2 border-black pb-3">
          <div className="min-w-0">
            <h2 className="truncate text-xl font-bold text-black">{title}</h2>
            <p className="text-sm font-medium text-neutral-700" aria-live="polite">
              {total > 0 ? `Aufgabe ${safeIndex + 1} von ${total}` : 'Keine Aufgaben vorhanden'}
            </p>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={() => setFontScaleIndex(prev => Math.max(0, prev - 1))}
              disabled={fontScaleIndex <= 0}
              aria-label="Schrift verkleinern"
              className="border-2 border-black bg-white px-3 py-1.5 text-sm font-bold text-black disabled:opacity-40"
            >
              A−
            </button>
            <button
              type="button"
              onClick={() =>
                setFontScaleIndex(prev => Math.min(FONT_SCALE_CLASSES.length - 1, prev + 1))
              }
              disabled={fontScaleIndex >= FONT_SCALE_CLASSES.length - 1}
              aria-label="Schrift vergrößern"
              className="border-2 border-black bg-white px-3 py-1.5 text-sm font-bold text-black disabled:opacity-40"
            >
              A+
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Präsentation schließen"
              className="border-2 border-black bg-black px-4 py-1.5 text-sm font-bold text-white"
            >
              Schließen (Esc)
            </button>
          </div>
        </header>

        <div
          aria-live="polite"
          className="flex flex-1 flex-col items-center justify-center gap-5 overflow-y-auto px-6 py-4 text-center"
        >
          {activeTask && renderTask ? (
            <div className="flex w-full max-w-5xl flex-col items-center gap-3">
              <div className="border border-black px-3 py-1 text-xs font-bold uppercase tracking-wider text-black">
                {activeTask.title || `Aufgabe ${safeIndex + 1}`}
              </div>
              {activeTask.instruction ? (
                <p className="max-w-3xl text-lg italic text-neutral-800">{activeTask.instruction}</p>
              ) : null}
              <div
                data-presenter-solution={showSolution ? 'visible' : 'hidden'}
                data-presenter-rich="true"
                className="w-full origin-top rounded-lg border-2 border-neutral-300 bg-white p-5 text-left"
                style={{
                  transform: `scale(${BOARD_SCALE_FACTORS[fontScaleIndex] ?? 1.15})`,
                  transformOrigin: 'top center',
                  maxWidth: `${Math.round(100 / (BOARD_SCALE_FACTORS[fontScaleIndex] ?? 1.15))}%`,
                }}
              >
                {renderTask(activeTask, showSolution)}
              </div>
            </div>
          ) : activeSlide ? (
            <>
              <div className="border border-black px-3 py-1 text-xs font-bold uppercase tracking-wider text-black">
                {activeSlide.title}
              </div>
              <p className={`${fontSizeClass} max-w-4xl font-bold leading-snug text-black`}>
                {activeSlide.prompt}
              </p>

              {showSolution ? (
                <div
                  data-presenter-solution="visible"
                  className="mt-2 w-full max-w-3xl border-4 border-black bg-neutral-100 px-6 py-4"
                >
                  <div className="mb-1 text-xs font-bold uppercase tracking-wider text-neutral-700">
                    Lösung
                  </div>
                  <p className={`${fontSizeClass} font-bold text-black`}>{activeSlide.answer}</p>
                </div>
              ) : (
                <div
                  data-presenter-solution="hidden"
                  className="mt-2 border-2 border-dashed border-neutral-500 px-6 py-3 text-sm font-medium text-neutral-700"
                >
                  Lösung ist verborgen (Leertaste oder Button zum Aufdecken)
                </div>
              )}
            </>
          ) : (
            <p className="text-2xl font-medium text-black">
              Für diese Präsentation wurden keine Aufgaben gefunden.
            </p>
          )}
        </div>

        <footer className="flex flex-wrap items-center justify-between gap-3 border-t-2 border-black pt-3">
          <button
            type="button"
            onClick={goPrev}
            disabled={safeIndex <= 0}
            className="border-2 border-black bg-white px-5 py-2.5 text-base font-bold text-black disabled:opacity-40"
          >
            ← Zurück
          </button>

          <button
            type="button"
            onClick={() => setShowSolution(prev => !prev)}
            disabled={!activeSlide && !activeTask}
            aria-pressed={showSolution}
            className="border-2 border-black bg-black px-8 py-3 text-lg font-bold text-white disabled:opacity-40"
          >
            {showSolution ? 'Lösung verbergen' : 'Lösung aufdecken'}
          </button>

          <button
            type="button"
            onClick={goNext}
            disabled={safeIndex >= total - 1}
            className="border-2 border-black bg-white px-5 py-2.5 text-base font-bold text-black disabled:opacity-40"
          >
            Weiter →
          </button>
        </footer>
      </div>
    </div>
  )
}
