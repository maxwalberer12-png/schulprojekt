'use client'

import { Check, Plus, Minus } from 'lucide-react'
import { DEUTSCH_KEY_TO_LABEL_MAP } from '@/lib/curriculum/deutsch/deutsch'
import { HSU_LABELS } from '@/lib/curriculum/sachunterricht/hsu'
import { LOCAL_TYPE_LABELS } from '@/lib/generators/englisch/localLanguageGenerator'
import { getGrade1TaskIllustration } from '@/lib/mathe/grade1IllustrationCatalog'
import { rowDensityChoices, taskDensityValue, rowDensityRestriction } from '@/lib/taskRowDensity'
import { DEUTSCH_NIVEAU_OPTIONS, normalizeDeutschNiveau, type DeutschNiveau } from '@/lib/deutschDifferentiation'
import './task-type-cards.css'

const LABEL_TO_KEY: Record<string, string> = {}
for (const [k, label] of Object.entries(DEUTSCH_KEY_TO_LABEL_MAP)) LABEL_TO_KEY[label] = k
for (const [k, label] of Object.entries(HSU_LABELS)) LABEL_TO_KEY[label] = k
for (const [k, label] of Object.entries(LOCAL_TYPE_LABELS)) LABEL_TO_KEY[label] = k

function resolveCanonicalKey(labelOrKey: string): string {
  return LABEL_TO_KEY[labelOrKey] || labelOrKey
}

function SubjectCardThumbnail({ typeLabel }: { typeLabel: string }) {
  const key = resolveCanonicalKey(typeLabel)
  const spec = getGrade1TaskIllustration(key)
  const bg = spec?.softBg || '#f8fafc'
  const accent = spec?.accent || '#334155'
  const src = spec?.src || '/illustrations/moss/25-buch.png'
  const alt = spec?.alt || typeLabel
  const badge = spec?.badgeLabel || typeLabel.replace(/\s*\([^)]*\)/g, '').slice(0, 22)

  return (
    <span
      className="task-type-card-preview"
      aria-hidden="true"
      style={{
        background: bg,
        borderColor: `${accent}33`,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 6,
        padding: '10px 8px',
      }}
    >
      <img
        src={src}
        alt={alt}
        className="w-14 h-14 object-contain drop-shadow-xs select-none pointer-events-none"
        loading="lazy"
      />
      <span
        className="text-[11px] font-semibold px-2 py-0.5 rounded-full truncate max-w-[92%]"
        style={{
          color: accent,
          backgroundColor: '#ffffffd9',
          border: `1px solid ${accent}33`,
        }}
      >
        {badge}
      </span>
    </span>
  )
}

export function SubjectTaskTypeCards({
  types,
  activeTypes,
  counts,
  densities,
  onDensity,
  maximum,
  onToggle,
  onAdjust,
  onCount,
  showDeutschNiveau = false,
  cardLevels = {},
  onCardLevel,
}: {
  types: string[]
  activeTypes: string[]
  counts: Record<string, number>
  densities: Record<string, number>
  onDensity: (type: string, value: string) => void
  maximum: (type: string) => number
  onToggle: (type: string) => void
  onAdjust: (type: string, delta: number) => void
  onCount: (type: string, count: number) => void
  showDeutschNiveau?: boolean
  cardLevels?: Record<string, DeutschNiveau>
  onCardLevel?: (type: string, level: DeutschNiveau) => void
}) {
  return (
    <div className="task-type-cards" lang="de" data-task-type-cards>
      {types.map((type) => {
        const active = activeTypes.includes(type)
        const max = maximum(type)
        const count = Math.min(counts[type] ?? 3, max)
        const shortLabel = type.replace(/\s*\([^)]*\)/g, '')

        return (
          <div
            key={type}
            className="task-type-card"
            data-task-type-card={type}
            data-selected={active}
          >
            <button
              type="button"
              className="task-type-card-select"
              aria-label={`${type} ${active ? 'abwählen' : 'auswählen'}`}
              aria-pressed={active}
              onClick={() => onToggle(type)}
              title={active ? 'Klicken zum Abwählen' : type}
            >
              <SubjectCardThumbnail typeLabel={type} />
              <span className="task-type-card-heading">
                <span>{shortLabel}</span>
                <span className="task-type-card-check">
                  {active ? <Check size={13} /> : <Plus size={13} />}
                </span>
              </span>
            </button>

            {active ? (
              <div className="task-type-card-count">
                <span>Anzahl</span>
                <div className="task-type-card-stepper">
                  <button
                    type="button"
                    aria-label={`Weniger ${type}`}
                    title="1 Aufgabe weniger (Min: 1)"
                    disabled={count <= 1}
                    onClick={() => onAdjust(type, -1)}
                  >
                    <Minus size={13} />
                  </button>
                  <input
                    type="number"
                    min={1}
                    max={max}
                    step={1}
                    value={count}
                    aria-label={`Anzahl ${type}`}
                    onChange={(event) => {
                      const value = Number(event.target.value)
                      if (Number.isInteger(value) && value >= 1) {
                        onCount(type, Math.min(value, max))
                      }
                    }}
                  />
                  <button
                    type="button"
                    aria-label={`Mehr ${type}`}
                    title={`1 Aufgabe mehr (Max: ${max})`}
                    disabled={count >= max}
                    onClick={() => onAdjust(type, 1)}
                  >
                    <Plus size={13} />
                  </button>
                </div>
                {showDeutschNiveau && onCardLevel && (
                  <div className="w-full pt-1 space-y-1" data-card-deutsch-niveau={type}>
                    <span className="block text-[11px] font-medium text-slate-600">Niveau</span>
                    <div className="grid grid-cols-4 gap-1">
                      {DEUTSCH_NIVEAU_OPTIONS.map((opt) => {
                        const current = normalizeDeutschNiveau(cardLevels[type])
                        const selected = current === opt.value
                        const compact = opt.value === 'all' ? 'Alle' : opt.value
                        return (
                          <button
                            key={opt.value}
                            type="button"
                            aria-pressed={selected}
                            title={opt.description}
                            onClick={() => onCardLevel(type, opt.value)}
                            className={`px-1 py-1 rounded text-[10.5px] font-semibold border transition-colors cursor-pointer ${
                              selected
                                ? 'bg-blue-600 text-white border-blue-600'
                                : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-100'
                            }`}
                          >
                            {compact}
                          </button>
                        )
                      })}
                    </div>
                  </div>
                )}
                {rowDensityRestriction(type) ? (
                  <span className="task-density-restriction">{rowDensityRestriction(type)}</span>
                ) : (
                  <label style={{ display: 'grid', gap: 3 }}>
                    Aufgaben pro Zeile
                    <select
                      aria-label={`Aufgaben pro Zeile: ${type}`}
                      value={taskDensityValue(densities, type) ?? 'auto'}
                      onChange={(event) => onDensity(type, event.target.value)}
                    >
                      <option value="auto">Auto</option>
                      {rowDensityChoices(type).map((cols) => (
                        <option key={cols} value={cols}>
                          {cols}
                        </option>
                      ))}
                    </select>
                  </label>
                )}
              </div>
            ) : (
              <div className="task-type-card-hint">Zum Blatt hinzufügen</div>
            )}
          </div>
        )
      })}
    </div>
  )
}
