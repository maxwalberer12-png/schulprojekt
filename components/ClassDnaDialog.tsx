'use client'

import { useEffect, useId, useState } from 'react'
import {
  Accessibility,
  Check,
  Languages,
  Printer,
  SlidersHorizontal,
  Type,
  X,
} from 'lucide-react'
import { REGIONAL_PROFILES, getRegionalProfile, type RegionId } from '@/lib/regionalProfile'
import {
  INCLUSION_MODE_META,
  PARENT_FOOTER_ENTRIES,
  type ParentFooterEntry,
} from '@/lib/inclusionAndParents'
import {
  saveClassDna,
  type InclusionMode,
  type ParentFooterLang,
  type TeacherClassDna,
  type WorksheetFontChoice,
} from '@/lib/teacherProfile'

export interface ClassDnaDialogProps {
  open: boolean
  onClose: () => void
  value: TeacherClassDna
  onSave: (next: TeacherClassDna) => void
}

const GRADE_OPTIONS: Array<1 | 2 | 3 | 4> = [1, 2, 3, 4]

const FONT_OPTIONS: Array<{ id: WorksheetFontChoice; label: string; hint: string }> = [
  { id: 'standard', label: 'Standard', hint: 'Ausgewogene Grundschul-Druckschrift' },
  { id: 'andika', label: 'Andika', hint: 'Klare Buchstabenformen für Leseanfänger' },
  { id: 'nunito', label: 'Nunito', hint: 'Weiche, freundliche Rundungen' },
  { id: 'lexend', label: 'Lexend', hint: 'Optimiert für flüssiges Lesen & LRS' },
  { id: 'atkinson', label: 'Atkinson Hyperlegible', hint: 'Hohe Unterscheidbarkeit ähnlicher Zeichen' },
]

const INCLUSION_MODES: InclusionMode[] = ['none', 'lrs', 'large_print']

const PARENT_FOOTER_LIST: ParentFooterEntry[] = [
  PARENT_FOOTER_ENTRIES.de,
  PARENT_FOOTER_ENTRIES.tr,
  PARENT_FOOTER_ENTRIES.ar,
  PARENT_FOOTER_ENTRIES.uk,
  PARENT_FOOTER_ENTRIES.ru,
  PARENT_FOOTER_ENTRIES.pl,
  PARENT_FOOTER_ENTRIES.en,
]

export default function ClassDnaDialog({ open, onClose, value, onSave }: ClassDnaDialogProps) {
  const titleId = useId()
  const regionSelectId = useId()
  const classLabelId = useId()
  const fontSelectId = useId()
  const selfCheckId = useId()
  const parentLangId = useId()

  const [draft, setDraft] = useState<TeacherClassDna>(value)

  useEffect(() => {
    if (open) {
      setDraft({ ...value })
    }
  }, [open, value])

  useEffect(() => {
    if (!open) return
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        onClose()
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [open, onClose])

  if (!open) return null

  const activeRegion = getRegionalProfile(draft.region)
  const activeParentEntry =
    draft.parentFooterLang === 'none' ? null : PARENT_FOOTER_ENTRIES[draft.parentFooterLang]

  const updateDraft = <K extends keyof TeacherClassDna>(key: K, nextValue: TeacherClassDna[K]) => {
    setDraft((prev) => ({ ...prev, [key]: nextValue }))
  }

  const handleSave = () => {
    const cleaned: TeacherClassDna = {
      ...draft,
      classLabel: draft.classLabel.slice(0, 24),
    }
    const persisted = saveClassDna(cleaned)
    onSave(persisted)
    onClose()
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/45 p-4 print:hidden"
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-xl border border-stone-300 bg-white text-stone-900 shadow-xl"
      >
        <div className="flex items-start justify-between gap-4 border-b border-stone-200 bg-stone-50 px-5 py-4">
          <div className="flex items-start gap-3">
            <span className="mt-0.5 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-stone-300 bg-white text-stone-700">
              <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
            </span>
            <div>
              <h2 id={titleId} className="text-base font-semibold tracking-tight text-stone-900">
                Klassen-DNA einrichten
              </h2>
              <p className="mt-0.5 text-xs leading-relaxed text-stone-600">
                Persönliche Voreinstellungen für Region, Schrift, Druckbild und Inklusion auf diesem Gerät.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Dialog schließen"
            className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-lg border border-transparent text-stone-600 transition-colors hover:border-stone-300 hover:bg-white hover:text-stone-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stone-700 focus-visible:ring-offset-2"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="flex-1 space-y-5 overflow-y-auto px-5 py-5">
          {/* Region */}
          <section className="space-y-2">
            <label
              htmlFor={regionSelectId}
              className="block text-sm font-medium text-stone-800"
            >
              Bundesland / Region
            </label>
            <select
              id={regionSelectId}
              value={draft.region}
              onChange={(event) => updateDraft('region', event.target.value as RegionId)}
              className="min-h-[40px] w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm text-stone-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stone-700 focus-visible:ring-offset-1"
            >
              {REGIONAL_PROFILES.map((profile) => (
                <option key={profile.id} value={profile.id}>
                  {profile.label} ({profile.shortLabel}) – {profile.curriculumLabel} · {profile.examLabel}
                </option>
              ))}
            </select>
            <div className="flex flex-wrap gap-x-4 gap-y-1 rounded-lg border border-stone-200 bg-stone-50 px-3 py-2 text-xs text-stone-700">
              <span>
                <span className="font-medium text-stone-900">Lehrplan:</span>{' '}
                {activeRegion.curriculumLabel}
              </span>
              <span>
                <span className="font-medium text-stone-900">Leistungsnachweis:</span>{' '}
                {activeRegion.examLabel}
              </span>
              <span>
                <span className="font-medium text-stone-900">Notenskala:</span>{' '}
                {activeRegion.gradeDirection}
              </span>
            </div>
          </section>

          {/* Jahrgangsstufe & Klassenbezeichnung */}
          <section className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <span className="block text-sm font-medium text-stone-800">
                Standard-Jahrgangsstufe
              </span>
              <div className="grid grid-cols-4 gap-2" role="group" aria-label="Standard-Jahrgangsstufe">
                {GRADE_OPTIONS.map((grade) => {
                  const selected = draft.defaultGrade === grade
                  return (
                    <button
                      key={grade}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => updateDraft('defaultGrade', grade)}
                      className={`inline-flex min-h-[40px] items-center justify-center rounded-lg border text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stone-700 focus-visible:ring-offset-1 ${
                        selected
                          ? 'border-stone-900 bg-stone-900 text-white'
                          : 'border-stone-300 bg-white text-stone-800 hover:bg-stone-50'
                      }`}
                    >
                      {grade}. Kl.
                    </button>
                  )
                })}
              </div>
            </div>

            <div className="space-y-2">
              <label
                htmlFor={classLabelId}
                className="block text-sm font-medium text-stone-800"
              >
                Klassenbezeichnung <span className="font-normal text-stone-500">(optional)</span>
              </label>
              <input
                id={classLabelId}
                type="text"
                maxLength={24}
                value={draft.classLabel}
                onChange={(event) => updateDraft('classLabel', event.target.value)}
                placeholder="z. B. 2b"
                className="min-h-[40px] w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm text-stone-900 placeholder:text-stone-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stone-700 focus-visible:ring-offset-1"
              />
            </div>
          </section>

          {/* Schrift & Druckmodus */}
          <section className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <label
                htmlFor={fontSelectId}
                className="inline-flex items-center gap-1.5 text-sm font-medium text-stone-800"
              >
                <Type className="h-4 w-4 text-stone-600" aria-hidden="true" />
                Bevorzugte Grundschulschrift
              </label>
              <select
                id={fontSelectId}
                value={draft.defaultFont}
                onChange={(event) =>
                  updateDraft('defaultFont', event.target.value as WorksheetFontChoice)
                }
                className="min-h-[40px] w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm text-stone-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stone-700 focus-visible:ring-offset-1"
              >
                {FONT_OPTIONS.map((font) => (
                  <option key={font.id} value={font.id}>
                    {font.label}
                  </option>
                ))}
              </select>
              <p className="text-xs text-stone-500">
                {FONT_OPTIONS.find((font) => font.id === draft.defaultFont)?.hint}
              </p>
            </div>

            <div className="space-y-2">
              <span className="inline-flex items-center gap-1.5 text-sm font-medium text-stone-800">
                <Printer className="h-4 w-4 text-stone-600" aria-hidden="true" />
                Standard-Druckmodus
              </span>
              <div className="grid grid-cols-2 gap-2" role="group" aria-label="Standard-Druckmodus">
                <button
                  type="button"
                  aria-pressed={draft.defaultColorMode === 'bw'}
                  onClick={() => updateDraft('defaultColorMode', 'bw')}
                  className={`inline-flex min-h-[40px] items-center justify-center rounded-lg border px-3 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stone-700 focus-visible:ring-offset-1 ${
                    draft.defaultColorMode === 'bw'
                      ? 'border-stone-900 bg-stone-900 text-white'
                      : 'border-stone-300 bg-white text-stone-800 hover:bg-stone-50'
                  }`}
                >
                  S/W kopierfest
                </button>
                <button
                  type="button"
                  aria-pressed={draft.defaultColorMode === 'color'}
                  onClick={() => updateDraft('defaultColorMode', 'color')}
                  className={`inline-flex min-h-[40px] items-center justify-center rounded-lg border px-3 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stone-700 focus-visible:ring-offset-1 ${
                    draft.defaultColorMode === 'color'
                      ? 'border-stone-900 bg-stone-900 text-white'
                      : 'border-stone-300 bg-white text-stone-800 hover:bg-stone-50'
                  }`}
                >
                  Farbig
                </button>
              </div>
            </div>
          </section>

          {/* Barrierefreiheit / Inklusion */}
          <section className="space-y-2">
            <span className="inline-flex items-center gap-1.5 text-sm font-medium text-stone-800">
              <Accessibility className="h-4 w-4 text-stone-600" aria-hidden="true" />
              Barrierefreiheit / Inklusion
            </span>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-3" role="radiogroup" aria-label="Barrierefreiheit und Inklusion">
              {INCLUSION_MODES.map((mode) => {
                const meta = INCLUSION_MODE_META[mode]
                const selected = draft.inclusionMode === mode
                return (
                  <button
                    key={mode}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    onClick={() => updateDraft('inclusionMode', mode)}
                    className={`flex min-h-[40px] flex-col items-start rounded-lg border p-3 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stone-700 focus-visible:ring-offset-1 ${
                      selected
                        ? 'border-stone-900 bg-stone-100 text-stone-900'
                        : 'border-stone-300 bg-white text-stone-800 hover:bg-stone-50'
                    }`}
                  >
                    <span className="flex w-full items-center justify-between gap-2 text-sm font-medium">
                      <span>{meta.label}</span>
                      {selected && <Check className="h-4 w-4 shrink-0 text-stone-900" aria-hidden="true" />}
                    </span>
                    <span className="mt-1 text-xs leading-snug text-stone-600">
                      {meta.description}
                    </span>
                  </button>
                )
              })}
            </div>
          </section>

          {/* Kinder-Einschätzungsleiste */}
          <section className="rounded-lg border border-stone-200 bg-stone-50 p-3.5">
            <label
              htmlFor={selfCheckId}
              className="flex cursor-pointer items-start gap-3"
            >
              <input
                id={selfCheckId}
                type="checkbox"
                checked={draft.showSelfCheckSmiley}
                onChange={(event) => updateDraft('showSelfCheckSmiley', event.target.checked)}
                className="mt-0.5 h-5 w-5 shrink-0 rounded border-stone-400 text-stone-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stone-700 focus-visible:ring-offset-1"
              />
              <span className="space-y-0.5">
                <span className="block text-sm font-medium text-stone-900">
                  Kinder-Einschätzungsleiste unten am Blatt („So ging es mir“)
                </span>
                <span className="block text-xs leading-relaxed text-stone-600">
                  Ergänzt eine dezente Rückmeldezeile am Seitenende, in der Schülerinnen und Schüler ihren eigenen Eindruck ankreuzen können.
                </span>
              </span>
            </label>
          </section>

          {/* Mehrsprachige Eltern-Brücke */}
          <section className="space-y-2">
            <label
              htmlFor={parentLangId}
              className="inline-flex items-center gap-1.5 text-sm font-medium text-stone-800"
            >
              <Languages className="h-4 w-4 text-stone-600" aria-hidden="true" />
              Mehrsprachige Eltern-Brücke
            </label>
            <select
              id={parentLangId}
              value={draft.parentFooterLang}
              onChange={(event) =>
                updateDraft('parentFooterLang', event.target.value as ParentFooterLang)
              }
              className="min-h-[40px] w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm text-stone-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stone-700 focus-visible:ring-offset-1"
            >
              <option value="none">Keine Eltern-Fußzeile</option>
              {PARENT_FOOTER_LIST.map((entry) => (
                <option key={entry.lang} value={entry.lang}>
                  {entry.label} ({entry.nativeLabel})
                </option>
              ))}
            </select>
            {activeParentEntry && (
              <div className="rounded-lg border border-stone-200 bg-stone-50 px-3.5 py-2.5">
                <p className="mb-1 text-[11px] font-medium uppercase tracking-wide text-stone-500">
                  Vorschau ({activeParentEntry.label} · {activeParentEntry.dir.toUpperCase()})
                </p>
                <p
                  dir={activeParentEntry.dir}
                  lang={activeParentEntry.lang}
                  className="text-xs leading-relaxed text-stone-800"
                >
                  {activeParentEntry.text}
                </p>
              </div>
            )}
          </section>
        </div>

        <div className="flex flex-wrap items-center justify-end gap-2.5 border-t border-stone-200 bg-stone-50 px-5 py-3.5">
          <button
            type="button"
            onClick={onClose}
            className="inline-flex min-h-[40px] items-center justify-center rounded-lg border border-stone-300 bg-white px-4 text-sm font-medium text-stone-800 transition-colors hover:bg-stone-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stone-700 focus-visible:ring-offset-1"
          >
            Abbrechen
          </button>
          <button
            type="button"
            onClick={handleSave}
            className="inline-flex min-h-[40px] items-center justify-center gap-2 rounded-lg border border-stone-900 bg-stone-900 px-4 text-sm font-medium text-white transition-colors hover:bg-stone-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stone-700 focus-visible:ring-offset-2"
          >
            <Check className="h-4 w-4" aria-hidden="true" />
            Klassen-DNA speichern
          </button>
        </div>
      </div>
    </div>
  )
}
