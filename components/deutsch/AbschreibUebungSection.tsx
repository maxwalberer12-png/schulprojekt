import React, { useEffect, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { AbschreibUebungItemData } from '@/lib/generators/deutsch/deutschGenerator1Klasse'
import { SilbenText } from './SilbenText'
import { GrundschulLineatur } from './GrundschulLineatur'
import { DeutschIcon } from './DeutschIcons'
import { ClassroomSpeechPlayer } from '../audio/ClassroomSpeechPlayer'

export interface AbschreibUebungSectionProps {
  items: unknown[]
  isSolution?: boolean
  isBwMode?: boolean
  silbenschriftAktiv?: boolean
  useLineatur?: boolean
  className?: string
  jahrgangsstufe?: 1 | 2 | 3 | 4
  extraZeilen?: number
  defaultWritingWidth?: number
}

function parseAbschreibItem(raw: unknown, index: number): AbschreibUebungItemData {
  if (typeof raw === 'object' && raw !== null) {
    const obj = raw as Record<string, unknown>
    const vorlageSatz = typeof obj.vorlageSatz === 'string' ? obj.vorlageSatz : 'Das Lama ist da.'
    const silben = Array.isArray(obj.silben) && obj.silben.length > 0
      ? (obj.silben as string[])
      : vorlageSatz.split(' ')
    const woerterAnzahl = typeof obj.woerterAnzahl === 'number'
      ? obj.woerterAnzahl
      : vorlageSatz.split(' ').length
    const tipp = typeof obj.tipp === 'string'
      ? obj.tipp
      : 'Achte auf den großen Satzanfang und den Punkt am Ende!'
    const iconKey = typeof obj.iconKey === 'string' ? obj.iconKey : 'lama'

    return {
      id: String(obj.id || `abschreiben-${index + 1}`),
      vorlageSatz,
      silben,
      woerterAnzahl,
      tipp,
      iconKey,
    }
  }

  return {
    id: `abschreiben-${index + 1}`,
    vorlageSatz: 'Das Lama ist da.',
    silben: ['Das', 'La', 'ma', 'ist', 'da.'],
    woerterAnzahl: 4,
    tipp: 'Achte auf den großen Satzanfang und den Punkt am Ende!',
    iconKey: 'lama',
  }
}

const FONT_FAMILY = "'Century Gothic', 'Tw Cen MT', 'Nunito', 'Segoe UI', -apple-system, BlinkMacSystemFont, sans-serif"
let measurementCanvas: HTMLCanvasElement | undefined

function getLineaturHeight(jahrgangsstufe: number): number {
  return jahrgangsstufe === 1 ? 48 : jahrgangsstufe === 2 ? 30 : jahrgangsstufe === 3 ? 22 : 24
}

function getFontSize(jahrgangsstufe: number, height: number): number {
  if (jahrgangsstufe >= 3) {
    return Math.max(13, Math.round(height * 0.72))
  }
  const bandHeight = Math.floor(height / 3)
  // Plan more generously than the printed example (1.8 × band height): handwriting needs room.
  return Math.max(18, Math.round(bandHeight * 2.15))
}

// Deterministische Schriftmetrik (identisch SSR und Client-Initialisierung)
// Canvas-Messung erfolgt nur post-mount bei Resize / Media / Font-Load
function estimateTextWidth(text: string, fontSize: number, letterSpacingEm: number = 0.06): number {
  const trackingPx = letterSpacingEm * fontSize
  const avgCharWidth = fontSize * 0.494 + trackingPx
  return text.length * avgCharWidth
}

export function measureTextWidth(text: string, fontSize: number, letterSpacingEm: number = 0.06): number {
  if (typeof document !== 'undefined') {
    measurementCanvas ??= document.createElement('canvas')
    const ctx = measurementCanvas.getContext('2d')
    if (ctx) {
      ctx.font = `700 ${fontSize}px ${FONT_FAMILY}`
      if ('letterSpacing' in ctx) {
        ctx.letterSpacing = `${letterSpacingEm * fontSize}px`
      }
      const metrics = ctx.measureText(text)
      let w = metrics.width
      if (!('letterSpacing' in ctx) && text.length > 1) {
        w += (text.length - 1) * (letterSpacingEm * fontSize)
      }
      return w
    }
  }
  return estimateTextWidth(text, fontSize, letterSpacingEm)
}

export function wrapSentenceToLines(sentence: string, maxWidth: number, fontSize: number, useCanvas: boolean = false): string[] {
  const trimmed = sentence.trim()
  if (!trimmed) return ['']

  const measureFn = useCanvas ? measureTextWidth : estimateTextWidth
  const safeWidth = Math.max(80, maxWidth - 48)
  const words = trimmed.split(/\s+/)
  const lines: string[] = []
  let currentLine = ''

  for (const word of words) {
    const testLine = currentLine ? `${currentLine} ${word}` : word
    if (measureFn(testLine, fontSize) <= safeWidth) {
      currentLine = testLine
    } else {
      if (currentLine) {
        lines.push(currentLine)
      }
      currentLine = word
    }
  }

  if (currentLine) {
    lines.push(currentLine)
  }

  return lines.length > 0 ? lines : [trimmed]
}

/**
 * AbschreibUebungSection:
 * Druckfertiges, kompaktes Schulbuch-Layout für 'Sätze sauber abschreiben'.
 * Nummeriert mit a), b), SilbenText mit echten Wort-Leerzeichen (Fix gegen Zusammenkleben),
 * ungerahmte Grundschullineatur (kein grauer Kasten darum herum).
 */
export const AbschreibUebungSection: React.FC<AbschreibUebungSectionProps> = ({
  items,
  isSolution = false,
  isBwMode = false,
  silbenschriftAktiv = true,
  useLineatur = true,
  className = '',
  jahrgangsstufe = 1,
  extraZeilen = 0,
  defaultWritingWidth,
}) => {
  const parsedItems = items.map((raw, idx) => parseAbschreibItem(raw, idx))
  const containerRef = useRef<HTMLDivElement>(null)
  // Initialer Standard: A4 Satzspiegel ca. 718px, nutzbare Schreibbreite ca. 697px (oder übergebene defaultWritingWidth)
  const initialWidth = typeof defaultWritingWidth === 'number' && Number.isFinite(defaultWritingWidth) && defaultWritingWidth > 0
    ? defaultWritingWidth : 697
  const [writingWidth, setWritingWidth] = useState<number>(initialWidth)
  const [isMounted, setIsMounted] = useState<boolean>(false)

  const updateMetrics = () => {
    if (!containerRef.current) return
    const lineaturSvg = containerRef.current.querySelector('svg.grundschul-lineatur') as SVGElement | null
    const parentCol = lineaturSvg ? (lineaturSvg.parentElement as HTMLElement | null) : null
    const width = parentCol && parentCol.clientWidth > 0
      ? parentCol.clientWidth
      : containerRef.current.clientWidth - (jahrgangsstufe <= 2 ? 21 : 0)
    if (width > 0 && Math.abs(width - writingWidth) > 2) {
      setWritingWidth(width)
    }
  }

  useEffect(() => {
    if (typeof window === 'undefined') return
    setIsMounted(true)
    updateMetrics()
  }, [jahrgangsstufe, parsedItems.length, useLineatur])

  useEffect(() => {
    if (typeof window === 'undefined') return

    let observer: ResizeObserver | null = null
    if (typeof ResizeObserver !== 'undefined' && containerRef.current) {
      observer = new ResizeObserver(() => {
        updateMetrics()
      })
      observer.observe(containerRef.current)
    }

    const handleBeforePrint = () => {
      flushSync(() => {
        updateMetrics()
      })
    }
    const handleAfterPrint = () => {
      flushSync(() => {
        updateMetrics()
      })
    }

    window.addEventListener('resize', updateMetrics)
    window.addEventListener('beforeprint', handleBeforePrint)
    window.addEventListener('afterprint', handleAfterPrint)

    if (typeof document !== 'undefined' && document.fonts?.ready) {
      document.fonts.ready.then(() => {
        updateMetrics()
      }).catch(() => {})
    }

    return () => {
      if (observer) observer.disconnect()
      window.removeEventListener('resize', updateMetrics)
      window.removeEventListener('beforeprint', handleBeforePrint)
      window.removeEventListener('afterprint', handleAfterPrint)
    }
  }, [writingWidth, jahrgangsstufe, parsedItems.length, useLineatur])

  if (parsedItems.length === 0) return null

  const height = getLineaturHeight(jahrgangsstufe)
  const fontSize = getFontSize(jahrgangsstufe, height)
  const effectiveWidth = writingWidth
  const additionalLines = Number.isFinite(extraZeilen) ? Math.max(0, Math.floor(extraZeilen)) : 0

  const writingLine = (text: string, key: string) => useLineatur ? (
    <GrundschulLineatur
      key={key}
      height={height}
      solutionText={text}
      isSolution={isSolution}
      jahrgangsstufe={jahrgangsstufe}
      showHouse={jahrgangsstufe <= 2}
      isBwMode={isBwMode}
    />
  ) : (
    <div
      key={key}
      data-writing-line="true"
      style={{ minHeight: height, fontFamily: FONT_FAMILY, fontSize, fontWeight: 700,
        letterSpacing: '0.06em', overflowWrap: 'anywhere', color: isBwMode ? '#111111' : '#16a34a' }}
    >
      {isSolution ? text : null}
    </div>
  )

  return (
    <div ref={containerRef} className={`w-full py-1.5 ${isBwMode ? '[&_*]:!text-black [&_*]:!decoration-neutral-600' : ''} ${className}`.trim()}>
      {isSolution && parsedItems.length > 0 && (
        <div className="mb-3 max-w-3xl mx-auto">
          <ClassroomSpeechPlayer
            lang="de-DE"
            title="Diktat / Vorlesen (de-DE)"
            sentences={parsedItems.map(item => item.vorlageSatz)}
            compact
          />
        </div>
      )}
      <div className="grid grid-cols-1 gap-3 max-w-3xl mx-auto w-full">
        {parsedItems.map((item, idx) => {
          const letter = `${String.fromCharCode(97 + idx)})`
          const lines = wrapSentenceToLines(item.vorlageSatz, effectiveWidth, fontSize, isMounted)
          const measure = isMounted ? measureTextWidth : estimateTextWidth
          const hasOverflow = lines.some(line => measure(line, fontSize) > Math.max(80, effectiveWidth - 48))

          return (
            <div
              key={item.id || idx}
              data-writing-overflow={hasOverflow ? 'true' : undefined}
              className="py-1 px-1 break-inside-avoid print:break-inside-avoid select-none"
            >
              {/* Header: Buchstabe a), b) + Icon */}
              <div className="flex items-center justify-between pb-0.5 mb-1 border-b border-slate-100" style={isBwMode ? { borderColor: '#dddddd' } : undefined}>
                <span className="font-bold text-slate-800 text-sm">
                  {letter}
                </span>
                {item.iconKey && (
                  <div className="flex-shrink-0" style={isBwMode ? { filter: 'grayscale(1)' } : undefined}>
                    <DeutschIcon
                      name={item.iconKey}
                      colorMode={isBwMode ? 'bw' : 'color'}
                      size={24}
                    />
                  </div>
                )}
              </div>

              {/* Vorlage: SilbenText frei auf dem Blatt (OHNE innere Box) */}
              <div className="text-base sm:text-lg font-bold text-slate-900 leading-snug my-1 break-words" style={{ overflowWrap: 'anywhere' }}>
                {hasOverflow ? item.vorlageSatz : <SilbenText
                  text={item.vorlageSatz}
                  silbenschriftAktiv={silbenschriftAktiv}
                  isBwMode={isBwMode}
                  size="base"
                />}
              </div>

              {/* Ungerahmte Grundschullineatur */}
              {hasOverflow && (
                <div role="status" className="text-sm text-black" style={{ overflowWrap: 'anywhere' }}>
                  Dieses Wort passt nicht auf eine Schreibzeile. Nutze ein breiteres Blatt oder eine zusätzliche Schreibseite.
                  {isSolution && <p data-overflow-solution="true">{item.vorlageSatz}</p>}
                </div>
              )}
              <div className="mt-1.5 flex flex-col gap-1.5">
                {lines.map((lineText, lineIdx) => writingLine(hasOverflow ? '' : lineText, `line-${lineIdx}`))}
                {Array.from({ length: additionalLines }, (_, lineIdx) => writingLine('', `extra-line-${lineIdx}`))}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

export default AbschreibUebungSection
