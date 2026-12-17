'use client'

import { createContext, useContext, type CSSProperties, type ReactNode } from 'react'
import { useTaskGraphicStyle } from '../WorksheetGraphicStyle'
import {
  getGrade1TaskIllustration,
  matchContextIllustration,
  resolveGrade1IllustratedType,
} from '@/lib/mathe/grade1IllustrationCatalog'
import { rowDensityTypeKey } from '@/lib/taskRowDensity'

const InsideIllustratedSection = createContext(false)

export function mossImgStyle(colorMode: 'color' | 'bw', size: number): CSSProperties {
  return {
    width: size,
    height: size,
    objectFit: 'contain',
    display: 'block',
    flexShrink: 0,
    filter: colorMode === 'bw' ? 'grayscale(1) contrast(1.12)' : undefined,
  }
}

/**
 * Small crisp MOSS-Image motif used inside illustrated Grade-1 cards
 * (e.g. story-matched fruit/animal icon, Zwerg/Riese, calendar sun).
 * Purely decorative/contextual: never introduces countable dots or alters math.
 */
export function IllustratedInlineMotif({
  src,
  alt,
  colorMode = 'color',
  size = 28,
}: {
  src: string
  alt: string
  colorMode?: 'color' | 'bw'
  size?: number
}) {
  return (
    <img
      src={src}
      alt={alt}
      width={size}
      height={size}
      data-moss-inline-motif={alt}
      style={mossImgStyle(colorMode, size)}
    />
  )
}

/**
 * Wraps any supported Grade-1 task block with a calm German primary-school
 * textbook illustration frame when Objektstil === 'illustrated'.
 * When style === 'classic', returns children completely untouched.
 */
export function IllustratedTaskSection({
  type,
  styleKey,
  colorMode = 'color',
  sampleText = '',
  children,
}: {
  type: string
  styleKey?: string
  colorMode?: 'color' | 'bw'
  sampleText?: string
  children: ReactNode
}) {
  const inside = useContext(InsideIllustratedSection)
  const key = resolveGrade1IllustratedType(rowDensityTypeKey(type))
  const { style } = useTaskGraphicStyle(styleKey || '', key || rowDensityTypeKey(type))
  const isIllustrated = !inside && style === 'illustrated' && Boolean(key)

  if (!isIllustrated || !key) return <>{children}</>

  const spec = getGrade1TaskIllustration(key)
  if (!spec) return <>{children}</>

  const contextHit = key === 'sachaufgaben' && sampleText ? matchContextIllustration(sampleText) : undefined
  const primarySrc = contextHit?.src || spec.src
  const primaryAlt = contextHit?.alt || spec.alt
  const bw = colorMode === 'bw'

  return (
    <div
      data-illustrated-task-frame={key}
      data-illustrated-motif={spec.id}
      style={{
        border: bw ? '1.25px solid #475569' : `1.5px solid ${spec.accent}44`,
        backgroundColor: bw ? '#ffffff' : `${spec.softBg}80`,
        borderRadius: 12,
        padding: '8px 10px',
      }}
    >
      <div
        data-illustrated-task-banner={key}
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 10,
          marginBottom: 8,
          paddingBottom: 6,
          borderBottom: bw ? '1px dashed #94a3b8' : `1px dashed ${spec.accent}40`,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, minWidth: 0 }}>
          <img
            src={primarySrc}
            alt={primaryAlt}
            width={34}
            height={34}
            data-moss-illustration={spec.id}
            style={mossImgStyle(colorMode, 34)}
          />
          <span
            style={{
              fontSize: 11,
              fontWeight: 700,
              letterSpacing: '0.02em',
              color: bw ? '#1e293b' : spec.accent,
            }}
          >
            {spec.badgeLabel}
          </span>
        </div>
        {spec.secondarySrc && (
          <img
            src={spec.secondarySrc}
            alt={spec.secondaryAlt || ''}
            width={30}
            height={30}
            data-moss-illustration-secondary="true"
            style={mossImgStyle(colorMode, 30)}
          />
        )}
      </div>
      <InsideIllustratedSection.Provider value={true}>
        {children}
      </InsideIllustratedSection.Provider>
    </div>
  )
}
