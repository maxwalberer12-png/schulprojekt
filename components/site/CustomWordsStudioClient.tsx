'use client'

import { useMemo, useState } from 'react'
import { usePathname } from 'next/navigation'
import {
  CheckSquare,
  Contrast,
  FileText,
  Palette,
  Printer,
  Radio,
  Shuffle,
  Sparkles,
} from 'lucide-react'
import {
  CUSTOM_STUDIO_PRESETS,
  autoSelectClozeIndices,
  buildClozeWordBank,
  buildCustomSuchsel,
  buildDerangedRightColumn,
  buildLiveQuizFromCustomStudio,
  parseCustomGermanWords,
  parseVocabPairs,
  tokenizeClozeText,
  type CustomOutputKind,
  type CustomStudioMode,
} from '@/lib/customWordsStudio'
import { LIVEROOM_TRANSFER_KEY } from '@/lib/liveRoom/worksheetToQuiz'
import { GrundschulLineatur } from '@/components/deutsch/GrundschulLineatur'

const GRADES: (1 | 2 | 3 | 4)[] = [1, 2, 3, 4]

const PRINT_STYLES = `
@media print {
  @page {
    size: A4 portrait;
    margin: 11mm 12mm;
  }
  .site-root::before,
  .site-header,
  .page-intro,
  .closing,
  .site-footer,
  .skip,
  .no-print {
    display: none !important;
  }
  #eigene-woerter-print-area,
  #eigene-woerter-print-area * {
    visibility: visible !important;
  }
  #eigene-woerter-print-area {
    display: block !important;
    position: static !important;
    width: 100% !important;
    margin: 0 !important;
    padding: 0 !important;
    border: 0 !important;
    box-shadow: none !important;
    background: #ffffff !important;
  }
  #eigene-woerter-print-area header {
    display: block !important;
  }
}
`

function renderSyllableWord(syllables: string[], isBwMode: boolean) {
  if (syllables.length <= 1) return <span>{syllables.join('')}</span>
  return (
    <span className="font-semibold tracking-wide">
      {syllables.map((syl, idx) => (
        <span
          key={idx}
          className={
            isBwMode
              ? idx % 2 === 1
                ? 'underline decoration-dotted decoration-1 underline-offset-4'
                : ''
              : idx % 2 === 0
                ? 'text-[#1d3c6a]'
                : 'text-[#b83724]'
          }
        >
          {syl}
        </span>
      ))}
    </span>
  )
}

export function CustomWordsStudioClient() {
  const pathname = usePathname()
  const inAtelier = Boolean(pathname?.startsWith('/dashboard'))

  const initialPreset = CUSTOM_STUDIO_PRESETS[0]
  const [mode, setMode] = useState<CustomStudioMode>(initialPreset.mode)
  const [grade, setGrade] = useState<1 | 2 | 3 | 4>(initialPreset.grade)
  const [title, setTitle] = useState<string>('Lernwörter-Training')
  const [draftsByMode, setDraftsByMode] = useState<Record<CustomStudioMode, string>>(() => ({
    words_de: CUSTOM_STUDIO_PRESETS.find(p => p.mode === 'words_de')?.rawInput || '',
    vocab_pairs: CUSTOM_STUDIO_PRESETS.find(p => p.mode === 'vocab_pairs')?.rawInput || '',
    cloze_text: CUSTOM_STUDIO_PRESETS.find(p => p.mode === 'cloze_text')?.rawInput || '',
  }))
  const rawInput = draftsByMode[mode]
  const setRawInput = (next: string) => {
    setDraftsByMode(prev => ({ ...prev, [mode]: next }))
  }
  const [outputKind, setOutputKind] = useState<CustomOutputKind>('lineatur_copy')
  const [viewMode, setViewMode] = useState<'student' | 'solution'>('student')
  const [colorMode, setColorMode] = useState<'color' | 'bw'>('bw')
  const [seed, setSeed] = useState<number>(1)
  const [selectedGaps, setSelectedGaps] = useState<number[] | null>(null)
  const [quizNotice, setQuizNotice] = useState<string | null>(null)

  const isSolution = viewMode === 'solution'
  const isBwMode = colorMode === 'bw'

  const germanEntries = useMemo(
    () => (mode === 'words_de' ? parseCustomGermanWords(rawInput, seed) : []),
    [mode, rawInput, seed]
  )

  const vocabPairs = useMemo(
    () => (mode === 'vocab_pairs' ? parseVocabPairs(rawInput) : []),
    [mode, rawInput]
  )

  const derangedRight = useMemo(
    () => (mode === 'vocab_pairs' ? buildDerangedRightColumn(vocabPairs, seed) : []),
    [mode, vocabPairs, seed]
  )

  const clozeTokens = useMemo(
    () => (mode === 'cloze_text' ? tokenizeClozeText(rawInput) : []),
    [mode, rawInput]
  )

  const effectiveGaps = useMemo(() => {
    if (mode !== 'cloze_text') return []
    if (selectedGaps === null) return autoSelectClozeIndices(clozeTokens, 8)
    const validSet = new Set(clozeTokens.filter(t => t.isWord).map(t => t.index))
    return selectedGaps.filter(idx => validSet.has(idx))
  }, [mode, clozeTokens, selectedGaps])

  const clozeWordBank = useMemo(
    () => (mode === 'cloze_text' ? buildClozeWordBank(clozeTokens, effectiveGaps) : []),
    [mode, clozeTokens, effectiveGaps]
  )

  const suchselOutput = useMemo(() => {
    if (outputKind !== 'suchsel') return null
    if (mode === 'words_de') {
      return buildCustomSuchsel(germanEntries.map(e => e.word), 'de', seed)
    }
    if (mode === 'vocab_pairs') {
      return buildCustomSuchsel(vocabPairs.map(p => p.left), 'en-GB', seed)
    }
    return null
  }, [outputKind, mode, germanEntries, vocabPairs, seed])

  const suchselHighlightSet = useMemo(() => {
    const set = new Set<string>()
    if (!suchselOutput?.result || !isSolution) return set
    for (const pl of suchselOutput.result.solution.placements) {
      for (const c of pl.coordinates) {
        set.add(`${c.row},${c.col}`)
      }
    }
    return set
  }, [suchselOutput, isSolution])

  const switchMode = (nextMode: CustomStudioMode) => {
    setMode(nextMode)
    setQuizNotice(null)
    setTitle(
      nextMode === 'words_de'
        ? 'Lernwörter-Training'
        : nextMode === 'vocab_pairs'
          ? 'Vokabel-Training'
          : 'Mein Lückentext'
    )
    if (nextMode === 'words_de') setOutputKind('lineatur_copy')
    else if (nextMode === 'vocab_pairs') setOutputKind('matching')
    else setOutputKind('cloze')
    setSelectedGaps(null)
  }

  const toggleClozeGap = (index: number) => {
    setSelectedGaps(prev => {
      const base = prev !== null ? prev : effectiveGaps
      return base.includes(index) ? base.filter(i => i !== index) : [...base, index]
    })
  }

  const handleStartLiveQuiz = () => {
    const deck = buildLiveQuizFromCustomStudio({
      mode,
      title,
      grade,
      rawInput,
      gapIndices: effectiveGaps,
      seed,
    })
    if (!deck) {
      setQuizNotice('Bitte gib zuerst genügend Wörter, Vokabeln oder Lücken ein.')
      return
    }
    try {
      sessionStorage.setItem(LIVEROOM_TRANSFER_KEY, JSON.stringify(deck))
    } catch {
      // Ignore unavailable storage
    }
    window.location.href = inAtelier
      ? '/dashboard/werkzeug/lernraum?from=editor'
      : '/lernraum?from=editor'
  }

  const outputOptions: Array<[CustomOutputKind, string]> =
    mode === 'words_de'
      ? [
          ['lineatur_copy', 'Abschreiben (Lineatur)'],
          ['syllables', 'Silben schwingen'],
          ['word_scramble', 'Buchstabensalat'],
          ['suchsel', 'Suchsel-Rätsel'],
        ]
      : mode === 'vocab_pairs'
        ? [
            ['matching', 'Zuordnen (Matching)'],
            ['vocab_write', 'Vokabeln schreiben'],
            ['suchsel', 'Suchsel-Rätsel'],
          ]
        : [['cloze', 'Lückentext + Wortspeicher']]

  return (
    <div className="mx-auto w-full max-w-6xl space-y-6 pb-12 print:space-y-0 print:pb-0">
      <style dangerouslySetInnerHTML={{ __html: PRINT_STYLES }} />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[380px_1fr] print:block">
        {/* ── LINKE EINGABE-SPALTE ── */}
        <section
          aria-label="Eigene Inhalte eingeben"
          className="no-print h-fit rounded-2xl border border-[#dfdad0] bg-[#faf8f4] p-4 shadow-sm space-y-4"
        >
          {/* Modus-Auswahl */}
          <div className="grid grid-cols-3 gap-1 rounded-xl border border-[#dfdad0] bg-[#ece7dd] p-1">
            {([
              ['words_de', 'Lernwörter'],
              ['vocab_pairs', 'Vokabeln'],
              ['cloze_text', 'Eigener Text'],
            ] as const).map(([m, label]) => (
              <button
                key={m}
                type="button"
                data-custom-mode={m}
                aria-pressed={mode === m}
                onClick={() => switchMode(m)}
                className={`min-h-[38px] rounded-lg px-2 text-xs font-semibold transition-all ${
                  mode === m
                    ? 'bg-white text-[#14161a] shadow-sm border border-[#c5bfb3]'
                    : 'text-[#54504a] hover:text-[#14161a]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          {/* Praxis-Presets */}
          <div className="flex flex-wrap gap-1.5">
            {CUSTOM_STUDIO_PRESETS.map(p => (
              <button
                key={p.id}
                type="button"
                onClick={() => {
                  const defaultForMode =
                    CUSTOM_STUDIO_PRESETS.find(x => x.mode === p.mode)?.rawInput || ''
                  const current = draftsByMode[p.mode]
                  if (
                    current.trim() &&
                    current !== defaultForMode &&
                    current !== p.rawInput &&
                    !window.confirm('Deine eigenen Eingaben durch dieses Beispiel ersetzen?')
                  ) {
                    return
                  }
                  setMode(p.mode)
                  setGrade(p.grade)
                  setDraftsByMode(prev => ({ ...prev, [p.mode]: p.rawInput }))
                  setSelectedGaps(null)
                  setOutputKind(
                    p.mode === 'words_de'
                      ? 'lineatur_copy'
                      : p.mode === 'vocab_pairs'
                        ? 'matching'
                        : 'cloze'
                  )
                  setTitle(p.label)
                }}
                className="rounded-full border border-[#c5bfb3] bg-white px-2.5 py-1 text-[11px] font-semibold text-[#54504a] hover:border-[#14161a] hover:text-[#14161a]"
              >
                {p.label}
              </button>
            ))}
          </div>

          <label className="block space-y-1 text-xs font-semibold text-[#54504a]">
            <span>Überschrift auf dem Blatt</span>
            <input
              type="text"
              value={title}
              onChange={e => setTitle(e.target.value)}
              className="w-full min-h-[38px] rounded-xl border border-[#c5bfb3] bg-white px-3 text-sm font-normal text-[#14161a]"
            />
          </label>

          {/* Eingabefeld */}
          <label className="block space-y-1 text-xs font-semibold text-[#54504a]">
            <span>
              {mode === 'words_de'
                ? 'Deine Lernwörter (1 pro Zeile; optional mit · für Silben)'
                : mode === 'vocab_pairs'
                  ? 'Vokabelpaare (Format: rabbit = Kaninchen)'
                  : 'Dein Lesetext oder Diktattext'}
            </span>
            <textarea
              rows={mode === 'cloze_text' ? 5 : 7}
              data-custom-words-input="true"
              value={rawInput}
              onChange={e => setRawInput(e.target.value)}
              className="w-full rounded-xl border border-[#c5bfb3] bg-white p-3 font-mono text-xs leading-relaxed text-[#14161a]"
            />
          </label>

          {/* Klickbare Lückenauswahl im Textmodus */}
          {mode === 'cloze_text' && clozeTokens.length > 0 && (
            <div className="space-y-2 rounded-xl border border-[#dfdad0] bg-white p-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-semibold text-[#54504a]">
                  Wörter anklicken für Lücken ({effectiveGaps.length})
                </span>
                <button
                  type="button"
                  onClick={() => setSelectedGaps(autoSelectClozeIndices(clozeTokens, 8))}
                  className="text-[11px] font-semibold text-[#1d3c6a] hover:underline"
                >
                  Automatisch
                </button>
              </div>
              <div className="flex flex-wrap gap-1 text-xs leading-relaxed">
                {clozeTokens.map(tok =>
                  tok.isWord ? (
                    <button
                      key={tok.index}
                      type="button"
                      onClick={() => toggleClozeGap(tok.index)}
                      aria-pressed={effectiveGaps.includes(tok.index)}
                      className={`rounded px-1.5 py-0.5 transition-colors ${
                        effectiveGaps.includes(tok.index)
                          ? 'bg-[#b83724] text-white font-semibold'
                          : 'bg-[#f4f1ea] text-[#14161a] hover:bg-[#ece7dd]'
                      }`}
                    >
                      {tok.text}
                    </button>
                  ) : null
                )}
              </div>
            </div>
          )}

          {/* Klasse / Lineatur & Format */}
          <div className="grid grid-cols-2 gap-2.5">
            <label className="space-y-1 text-xs font-semibold text-[#54504a]">
              <span>Klasse / Lineatur</span>
              <select
                value={grade}
                onChange={e => setGrade(Number(e.target.value) as 1 | 2 | 3 | 4)}
                className="w-full min-h-[38px] rounded-xl border border-[#c5bfb3] bg-white px-2.5 text-xs font-normal text-[#14161a]"
              >
                {GRADES.map(g => (
                  <option key={g} value={g}>
                    Klasse {g} (Lineatur {g})
                  </option>
                ))}
              </select>
            </label>

            <label className="space-y-1 text-xs font-semibold text-[#54504a]">
              <span>Aufgabenformat</span>
              <select
                data-custom-output-select="true"
                value={outputKind}
                onChange={e => setOutputKind(e.target.value as CustomOutputKind)}
                className="w-full min-h-[38px] rounded-xl border border-[#c5bfb3] bg-white px-2.5 text-xs font-normal text-[#14161a]"
              >
                {outputOptions.map(([k, label]) => (
                  <option key={k} value={k}>
                    {label}
                  </option>
                ))}
              </select>
            </label>
          </div>

          {/* Ansicht & Farbe */}
          <div className="flex flex-wrap gap-2">
            <div className="flex flex-1 rounded-xl border border-[#dfdad0] bg-[#ece7dd] p-0.5">
              <button
                type="button"
                aria-pressed={!isSolution}
                onClick={() => setViewMode('student')}
                className={`flex-1 min-h-[36px] inline-flex items-center justify-center gap-1 rounded-lg text-xs font-semibold ${
                  !isSolution ? 'bg-white text-[#14161a] shadow-sm' : 'text-[#54504a]'
                }`}
              >
                <FileText className="w-3.5 h-3.5" aria-hidden="true" />
                Schüler
              </button>
              <button
                type="button"
                aria-pressed={isSolution}
                onClick={() => setViewMode('solution')}
                className={`flex-1 min-h-[36px] inline-flex items-center justify-center gap-1 rounded-lg text-xs font-semibold ${
                  isSolution ? 'bg-white text-[#14161a] shadow-sm' : 'text-[#54504a]'
                }`}
              >
                <CheckSquare className="w-3.5 h-3.5" aria-hidden="true" />
                Lösung
              </button>
            </div>

            <div className="flex rounded-xl border border-[#dfdad0] bg-[#ece7dd] p-0.5">
              <button
                type="button"
                aria-label="Farbig"
                aria-pressed={!isBwMode}
                onClick={() => setColorMode('color')}
                className={`min-h-[36px] px-2.5 rounded-lg ${
                  !isBwMode ? 'bg-white text-[#1d3c6a] shadow-sm' : 'text-[#54504a]'
                }`}
              >
                <Palette className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
              <button
                type="button"
                aria-label="Schwarz-Weiß"
                aria-pressed={isBwMode}
                onClick={() => setColorMode('bw')}
                className={`min-h-[36px] px-2.5 rounded-lg ${
                  isBwMode ? 'bg-white text-[#14161a] shadow-sm' : 'text-[#54504a]'
                }`}
              >
                <Contrast className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* Aktionen */}
          <div className="space-y-2 pt-1">
            <button
              type="button"
              data-custom-print-btn="true"
              onClick={() => window.print()}
              className="min-h-[44px] w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#14161a] px-4 text-xs font-bold text-[#faf8f4] hover:bg-[#262a33]"
            >
              <Printer className="w-4 h-4" aria-hidden="true" />
              <span>{isSolution ? 'Lösungsblatt drucken / PDF' : 'Schülerblatt drucken / PDF'}</span>
            </button>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setSeed(s => s + 1)}
                className="min-h-[38px] inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#c5bfb3] bg-white px-3 text-xs font-semibold text-[#14161a] hover:bg-[#ece7dd]"
              >
                <Shuffle className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Neu mischen</span>
              </button>
              <button
                type="button"
                data-custom-start-quiz="true"
                onClick={handleStartLiveQuiz}
                className="min-h-[38px] inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#c5bfb3] bg-white px-3 text-xs font-semibold text-[#14161a] hover:bg-[#ece7dd]"
              >
                <Radio className="w-3.5 h-3.5 text-[#b83724]" aria-hidden="true" />
                <span>Als Live-Quiz</span>
              </button>
            </div>

            {quizNotice && (
              <p className="text-xs text-[#b83724]" role="status">
                {quizNotice}
              </p>
            )}
          </div>
        </section>

        {/* ── RECHTS: DRUCKFERTIGE DIN-A4-VORSCHAU ── */}
        <article
          id="eigene-woerter-print-area"
          data-custom-preview="true"
          className="arbeitsblatt-page atelier-paper mx-auto w-full max-w-[794px] rounded-xl border border-[#c5bfb3] bg-white p-6 text-[#14161a] shadow-sm sm:p-8 print:rounded-none print:border-0 print:p-0 print:shadow-none"
        >
          <header className="border-b-2 border-[#14161a] pb-3.5">
            <div className="flex flex-wrap items-baseline justify-between gap-2 text-xs text-[#54504a] print:text-black">
              <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em]">
                {mode === 'words_de'
                  ? `Deutsch · Klasse ${grade} · Lineatur ${grade}`
                  : mode === 'vocab_pairs'
                    ? `Vokabeln · Klasse ${grade}`
                    : `Lesetext / Lückentext · Klasse ${grade}`}
                {isSolution ? ' · LÖSUNGSBLATT' : ''}
              </span>
              {!isSolution && (
                <span>Name: ___________________ &nbsp; Datum: __________</span>
              )}
            </div>
            <h2 className="mt-1 font-serif text-2xl font-normal text-[#14161a] print:text-black">
              {title || 'Mein Arbeitsblatt'}
            </h2>
          </header>

          {/* 1. Abschreiben in echter Grundschullineatur */}
          {mode === 'words_de' && outputKind === 'lineatur_copy' && (
            <section className="mt-5 space-y-4">
              <p className="text-sm font-medium">
                1. Lies jedes Lernwort genau. Schreibe es ordentlich in die Schreibzeile.
              </p>
              <div className="space-y-4">
                {germanEntries.map((entry, idx) => (
                  <div key={entry.id} className="task-block space-y-1.5">
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="text-base">
                        <strong className="mr-2 font-mono text-xs text-[#54504a] print:text-black">
                          {idx + 1}.
                        </strong>
                        {renderSyllableWord(entry.syllables, isBwMode)}
                      </span>
                      <span className="text-xs text-[#54504a] print:text-black">
                        {entry.syllables.join(' · ')}
                      </span>
                    </div>
                    <GrundschulLineatur
                      jahrgangsstufe={grade}
                      isBwMode={isBwMode}
                      isSolution={isSolution}
                      solutionText={isSolution ? entry.word : undefined}
                      height={grade <= 2 ? 42 : 28}
                    />
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* 2. Silben schwingen */}
          {mode === 'words_de' && outputKind === 'syllables' && (
            <section className="mt-5 space-y-4">
              <p className="text-sm font-medium">
                1. Schwinge jedes Wort in Silben. Trage die Anzahl der Silben in das Kästchen ein und schreibe das Wort sauber ab.
              </p>
              <div className="space-y-4">
                {germanEntries.map((entry, idx) => (
                  <div key={entry.id} className="task-block rounded-lg border border-[#dcd7cd] p-3 space-y-2 print:border-[#333333]">
                    <div className="flex items-center justify-between gap-3">
                      <div className="text-lg font-semibold">
                        <span className="mr-2 font-mono text-xs text-[#54504a] print:text-black">
                          {idx + 1}.
                        </span>
                        {isSolution ? renderSyllableWord(entry.syllables, isBwMode) : entry.word}
                        {isSolution && (
                          <span className="ml-3 text-sm font-normal text-[#54504a] print:text-black">
                            ({entry.syllables.join(' · ')})
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-2 text-xs">
                        <span>Silben:</span>
                        <span className="inline-flex h-8 w-8 items-center justify-center rounded border border-dashed border-[#14161a] font-mono text-sm font-bold">
                          {isSolution ? entry.syllables.length : ''}
                        </span>
                      </div>
                    </div>
                    <GrundschulLineatur
                      jahrgangsstufe={grade}
                      isBwMode={isBwMode}
                      isSolution={isSolution}
                      solutionText={isSolution ? entry.syllables.join(' · ') : undefined}
                      height={grade <= 2 ? 38 : 26}
                    />
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* 3. Buchstabensalat & Königsbuchstaben */}
          {mode === 'words_de' && outputKind === 'word_scramble' && (
            <section className="mt-5 space-y-5">
              <p className="text-sm font-medium">
                1. Ordne die Buchstaben und schreibe das richtige Lernwort auf die Linie.
              </p>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {germanEntries.map((entry, idx) => (
                  <div
                    key={entry.id}
                    className="task-block rounded-lg border border-[#dcd7cd] p-3 space-y-2 print:border-[#333333]"
                  >
                    <div className="flex items-center justify-between text-xs text-[#54504a] print:text-black">
                      <span className="font-mono font-bold">Aufgabe {idx + 1}</span>
                      <span className="font-mono tracking-widest text-sm font-bold text-[#14161a] print:text-black">
                        {entry.scrambled}
                      </span>
                    </div>
                    <GrundschulLineatur
                      jahrgangsstufe={grade}
                      isBwMode={isBwMode}
                      isSolution={isSolution}
                      solutionText={isSolution ? entry.word : undefined}
                      height={grade <= 2 ? 36 : 26}
                    />
                  </div>
                ))}
              </div>
              <div className="rounded-lg border border-[#14161a] bg-[#faf8f4] p-3 text-xs print:bg-white">
                <strong className="mr-2 uppercase tracking-wider">Wortspeicher:</strong>
                {germanEntries
                  .map(e => e.word)
                  .sort((a, b) => a.localeCompare(b, 'de'))
                  .join('  ·  ')}
              </div>
            </section>
          )}

          {/* 4. Suchsel-Rätsel */}
          {outputKind === 'suchsel' && (
            <section className="mt-5 space-y-4">
              <p className="text-sm font-medium">
                1. Finde alle Wörter im Buchstabengitter (waagerecht → und senkrecht ↓) und markiere sie sauber.
              </p>
              {suchselOutput?.error ? (
                <div className="rounded-xl border border-[#b83724] bg-[#fdf2f0] p-4 text-sm text-[#8f291a]">
                  {suchselOutput.error}
                </div>
              ) : suchselOutput?.result ? (
                <>
                  <div className="flex justify-center overflow-x-auto">
                    <table
                      data-custom-suchsel-grid="true"
                      className="border-collapse border-2 border-[#14161a]"
                    >
                      <tbody>
                        {suchselOutput.result.grid.map((row, rIdx) => (
                          <tr key={rIdx}>
                            {row.map((letter, cIdx) => {
                              const active = suchselHighlightSet.has(`${rIdx},${cIdx}`)
                              return (
                                <td
                                  key={cIdx}
                                  className={`h-8 w-8 border border-[#999999] text-center font-mono text-sm font-bold ${
                                    active
                                      ? isBwMode
                                        ? 'bg-[#e5e7eb] text-black outline outline-2 outline-black -outline-offset-2'
                                        : 'bg-[#dbeafe] text-[#1d3c6a] outline outline-2 outline-[#1d3c6a] -outline-offset-2'
                                      : 'bg-white text-[#14161a]'
                                  }`}
                                >
                                  {letter}
                                </td>
                              )
                            })}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  <div className="rounded-lg border border-[#14161a] bg-[#faf8f4] p-3 text-xs print:bg-white">
                    <strong className="mr-2 uppercase tracking-wider">Gesuchte Wörter:</strong>
                    <span className="font-mono font-semibold">
                      {suchselOutput.result.words.map(w => w.word).join('  ·  ')}
                    </span>
                  </div>
                  {suchselOutput.skippedWords.length > 0 && (
                    <p className="no-print text-[11px] text-[#5f5a53]">
                      Hinweis: Folgende Einträge konnten nicht im Suchsel platziert werden:{' '}
                      <strong>{suchselOutput.skippedWords.join(', ')}</strong>
                    </p>
                  )}
                </>
              ) : null}
            </section>
          )}

          {/* 5. Vokabel-Matching */}
          {mode === 'vocab_pairs' && outputKind === 'matching' && (
            <section className="mt-5 space-y-4">
              <p className="text-sm font-medium">
                1. Ordne jedes Wort der passenden Übersetzung zu. Schreibe den richtigen Buchstaben in das Kästchen.
              </p>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <ul className="space-y-2">
                  {vocabPairs.map((pair, idx) => {
                    const matchLetter =
                      derangedRight.find(r => r.pairId === pair.id)?.letter || ''
                    return (
                      <li
                        key={pair.id}
                        className="flex items-center justify-between gap-2 rounded-lg border border-[#dcd7cd] px-3 py-2 text-sm print:border-[#333333]"
                      >
                        <span>
                          <strong className="mr-2 font-mono text-xs text-[#54504a] print:text-black">
                            {idx + 1}.
                          </strong>
                          <strong>{pair.left}</strong>
                        </span>
                        <span className="inline-flex h-8 w-8 items-center justify-center rounded border border-dashed border-[#14161a] font-mono text-sm font-bold">
                          {isSolution ? matchLetter : ''}
                        </span>
                      </li>
                    )
                  })}
                </ul>
                <ul className="space-y-2">
                  {derangedRight.map(entry => (
                    <li
                      key={entry.letter}
                      className="flex items-center gap-2 rounded-lg border border-[#dcd7cd] bg-[#faf8f4] px-3 py-2 text-sm print:border-[#333333] print:bg-white"
                    >
                      <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-[#14161a] font-mono text-xs font-bold">
                        {entry.letter}
                      </span>
                      <span>{entry.text}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </section>
          )}

          {/* 6. Vokabeln schreiben */}
          {mode === 'vocab_pairs' && outputKind === 'vocab_write' && (
            <section className="mt-5 space-y-4">
              <p className="text-sm font-medium">
                1. Schreibe das passende Wort ordentlich in das Kästchen.
              </p>
              <div className="space-y-3">
                {vocabPairs.map((pair, idx) => (
                  <div
                    key={pair.id}
                    className="flex items-center justify-between gap-3 border-b border-dotted border-[#c5bfb3] pb-2.5 text-sm print:border-[#555555]"
                  >
                    <span>
                      <strong className="mr-2 font-mono text-xs text-[#54504a] print:text-black">
                        {idx + 1}.
                      </strong>
                      {pair.right}
                    </span>
                    <span className="inline-flex min-h-[34px] min-w-[190px] items-center justify-center rounded border border-dashed border-[#14161a] px-3 font-semibold">
                      {isSolution ? pair.left : ''}
                    </span>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* 7. Eigener Lückentext + Wortspeicher */}
          {mode === 'cloze_text' && (
            <section className="mt-5 space-y-5">
              <p className="text-sm font-medium">
                1. Lies den Text aufmerksam. Setze die Wörter aus dem Wortspeicher an die passende Stelle ein.
              </p>

              <div className="rounded-lg border border-[#14161a] bg-[#faf8f4] p-3 text-sm print:bg-white">
                <strong className="mr-2 font-mono text-[11px] uppercase tracking-wider">
                  Wortspeicher:
                </strong>
                <span className="font-semibold">{clozeWordBank.join('  ·  ')}</span>
              </div>

              <div className="text-base leading-[2.4] text-[#14161a] print:text-black">
                {clozeTokens.map(tok =>
                  tok.isWord && effectiveGaps.includes(tok.index) ? (
                    <span
                      key={tok.index}
                      className={`mx-0.5 inline-flex min-h-[28px] min-w-[92px] items-center justify-center rounded-[4px] border border-dashed border-[#14161a] px-2 align-middle font-semibold ${
                        isSolution ? (isBwMode ? 'bg-[#e5e7eb]' : 'bg-[#eef7f0] text-[#184d2a]') : 'bg-[#faf8f4] print:bg-white'
                      }`}
                    >
                      {isSolution ? tok.text : ''}
                    </span>
                  ) : (
                    <span key={tok.index}>{tok.text}</span>
                  )
                )}
              </div>

              <div className="no-print flex items-center gap-2 rounded-lg border border-[#dfdad0] bg-[#faf8f4] px-3 py-2 text-xs text-[#54504a]">
                <Sparkles className="h-3.5 w-3.5 text-[#1d3c6a]" aria-hidden="true" />
                <span>
                  Tipp: Klicke links einzelne Wörter an, um genau deine eigenen Lücken festzulegen.
                </span>
              </div>
            </section>
          )}
        </article>
      </div>
    </div>
  )
}
