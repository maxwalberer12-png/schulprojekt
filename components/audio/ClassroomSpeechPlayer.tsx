'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import {
  ChevronLeft,
  ChevronRight,
  Pause,
  Play,
  RotateCcw,
  Square,
  Volume2,
} from 'lucide-react'

export interface ClassroomSpeechPlayerProps {
  lang: 'en-GB' | 'de-DE'
  title?: string
  sentences: string[]
  compact?: boolean
}

const PAUSE_OPTIONS: number[] = [0, 2, 4, 6]
const SPEED_OPTIONS: number[] = [0.75, 1.0]

function scoreVoice(voice: SpeechSynthesisVoice, targetLang: 'en-GB' | 'de-DE'): number {
  const langLower = (voice.lang || '').toLowerCase()
  const nameLower = (voice.name || '').toLowerCase()
  const targetLower = targetLang.toLowerCase()
  const prefix = targetLower.slice(0, 2)

  let score = 0
  if (langLower === targetLower) score += 100
  else if (langLower.startsWith(`${prefix}-`) || langLower.startsWith(`${prefix}_`)) score += 60
  else if (langLower.startsWith(prefix)) score += 30
  else return -1

  if (voice.localService) score += 20
  if (
    nameLower.includes('natural') ||
    nameLower.includes('neural') ||
    nameLower.includes('enhanced') ||
    nameLower.includes('premium')
  ) {
    score += 25
  }
  if (nameLower.includes('google') || nameLower.includes('microsoft')) score += 10
  if (targetLang === 'en-GB' && nameLower.includes('uk')) score += 12
  if (targetLang === 'en-GB' && (nameLower.includes('libby') || nameLower.includes('daniel') || nameLower.includes('serena'))) {
    score += 8
  }
  if (targetLang === 'de-DE' && (nameLower.includes('anna') || nameLower.includes('petra') || nameLower.includes('katja') || nameLower.includes('conrad'))) {
    score += 8
  }
  return score
}

function selectBestVoice(
  voices: SpeechSynthesisVoice[],
  targetLang: 'en-GB' | 'de-DE'
): SpeechSynthesisVoice | null {
  let best: SpeechSynthesisVoice | null = null
  let bestScore = -1
  for (let i = 0; i < voices.length; i += 1) {
    const v = voices[i]
    const s = scoreVoice(v, targetLang)
    if (s > bestScore) {
      bestScore = s
      best = v
    }
  }
  return best
}

function formatSpeed(rate: number): string {
  return rate === 0.75 ? '0,75×' : '1,0×'
}

export function ClassroomSpeechPlayer({
  lang,
  title,
  sentences,
  compact = false,
}: ClassroomSpeechPlayerProps) {
  const cleanSentences = sentences.filter((s) => s.trim().length > 0)
  const total = cleanSentences.length

  const [supported, setSupported] = useState<boolean>(true)
  const [voiceName, setVoiceName] = useState<string>('')
  const [currentIndex, setCurrentIndex] = useState<number>(0)
  const [isPlaying, setIsPlaying] = useState<boolean>(false)
  const [isPaused, setIsPaused] = useState<boolean>(false)
  const [pauseSeconds, setPauseSeconds] = useState<number>(2)
  const [rate, setRate] = useState<number>(1.0)
  const [waitingPause, setWaitingPause] = useState<boolean>(false)

  const voiceRef = useRef<SpeechSynthesisVoice | null>(null)
  const pauseTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const isPlayingRef = useRef<boolean>(false)
  const rateRef = useRef<number>(rate)
  const pauseSecRef = useRef<number>(pauseSeconds)
  const sentencesRef = useRef<string[]>(cleanSentences)

  rateRef.current = rate
  pauseSecRef.current = pauseSeconds
  sentencesRef.current = cleanSentences

  const clearPauseTimer = useCallback(() => {
    if (pauseTimerRef.current !== null) {
      clearTimeout(pauseTimerRef.current)
      pauseTimerRef.current = null
    }
    setWaitingPause(false)
  }, [])

  const stopAll = useCallback(() => {
    isPlayingRef.current = false
    clearPauseTimer()
    setIsPlaying(false)
    setIsPaused(false)
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel()
      } catch {
        // ignore cancel errors in restricted browsers
      }
    }
  }, [clearPauseTimer])

  const loadVoices = useCallback(() => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return
    const voices = window.speechSynthesis.getVoices()
    if (!voices || voices.length === 0) return
    const best = selectBestVoice(voices, lang)
    voiceRef.current = best
    setVoiceName(best ? best.name : '')
  }, [lang])

  useEffect(() => {
    if (typeof window === 'undefined') return
    if (!('speechSynthesis' in window) || typeof SpeechSynthesisUtterance === 'undefined') {
      setSupported(false)
      return
    }
    setSupported(true)
    loadVoices()
    const synth = window.speechSynthesis
    const onVoicesChanged = () => loadVoices()
    if (typeof synth.addEventListener === 'function') {
      synth.addEventListener('voiceschanged', onVoicesChanged)
    } else {
      synth.onvoiceschanged = onVoicesChanged
    }
    return () => {
      stopAll()
      if (typeof synth.removeEventListener === 'function') {
        synth.removeEventListener('voiceschanged', onVoicesChanged)
      } else if (synth.onvoiceschanged === onVoicesChanged) {
        synth.onvoiceschanged = null
      }
    }
  }, [loadVoices, stopAll])

  const speakAt = useCallback(
    (index: number, singleOnly: boolean) => {
      if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
        setSupported(false)
        return
      }
      const list = sentencesRef.current
      if (index < 0 || index >= list.length) {
        stopAll()
        return
      }

      clearPauseTimer()
      try {
        window.speechSynthesis.cancel()
      } catch {
        // ignore
      }

      setCurrentIndex(index)
      setIsPlaying(true)
      setIsPaused(false)
      isPlayingRef.current = true

      const utterance = new SpeechSynthesisUtterance(list[index])
      utterance.lang = lang
      utterance.rate = rateRef.current
      if (voiceRef.current) {
        utterance.voice = voiceRef.current
      }

      utterance.onend = () => {
        if (!isPlayingRef.current) return
        if (singleOnly || index + 1 >= list.length) {
          isPlayingRef.current = false
          setIsPlaying(false)
          setIsPaused(false)
          return
        }
        const waitMs = pauseSecRef.current * 1000
        if (waitMs > 0) {
          setWaitingPause(true)
          pauseTimerRef.current = setTimeout(() => {
            pauseTimerRef.current = null
            setWaitingPause(false)
            if (isPlayingRef.current) {
              speakAt(index + 1, false)
            }
          }, waitMs)
        } else {
          speakAt(index + 1, false)
        }
      }

      utterance.onerror = () => {
        isPlayingRef.current = false
        clearPauseTimer()
        setIsPlaying(false)
        setIsPaused(false)
      }

      window.speechSynthesis.speak(utterance)
    },
    [clearPauseTimer, lang, stopAll]
  )

  const handlePlayPause = () => {
    if (!supported || total === 0) return
    if (isPlaying && !isPaused) {
      if (waitingPause) {
        clearPauseTimer()
        isPlayingRef.current = false
        setIsPaused(true)
        setIsPlaying(false)
        return
      }
      try {
        window.speechSynthesis.pause()
        setIsPaused(true)
      } catch {
        stopAll()
      }
      return
    }
    if (isPaused) {
      try {
        window.speechSynthesis.resume()
        isPlayingRef.current = true
        setIsPlaying(true)
        setIsPaused(false)
      } catch {
        speakAt(currentIndex, false)
      }
      return
    }
    speakAt(currentIndex, false)
  }

  const handleRepeatSentence = () => {
    if (!supported || total === 0) return
    speakAt(currentIndex, true)
  }

  const handlePrev = () => {
    const nextIdx = Math.max(0, currentIndex - 1)
    setCurrentIndex(nextIdx)
    if (isPlaying || isPaused) {
      speakAt(nextIdx, false)
    }
  }

  const handleNext = () => {
    const nextIdx = Math.min(total - 1, currentIndex + 1)
    setCurrentIndex(nextIdx)
    if (isPlaying || isPaused) {
      speakAt(nextIdx, false)
    }
  }

  const safeIndex = total === 0 ? 0 : Math.min(currentIndex, total - 1)
  const heading = title || (lang === 'en-GB' ? 'Vorleser (en-GB)' : 'Diktat- & Lese-Vorleser (de-DE)')

  return (
    <section
      aria-label={heading}
      className={`no-print rounded-xl border border-[#c5bfb3] bg-[#faf8f4] text-[#14161a] ${
        compact ? 'p-3.5' : 'p-5'
      }`}
    >
      <style
        dangerouslySetInnerHTML={{
          __html: `
            @media print {
              .csp-root { display: none !important; }
            }
          `,
        }}
      />
      <div className="csp-root space-y-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Volume2 className="h-4 w-4 text-[#14161a]" aria-hidden="true" />
            <span className="text-sm font-semibold">{heading}</span>
            <span className="rounded border border-[#dcd7cd] bg-white px-1.5 py-0.5 font-mono text-[11px] font-semibold text-[#54504a]">
              {lang}
            </span>
          </div>
          <span className="font-mono text-xs font-semibold text-[#54504a]">
            {total > 0 ? `Satz ${safeIndex + 1} von ${total}` : 'Keine Sätze'}
            {waitingPause ? ` · Pause (${pauseSeconds} s)` : ''}
          </span>
        </div>

        {!supported && (
          <div
            role="status"
            className="rounded-lg border border-[#d6b27a] bg-[#fff8ea] px-3 py-2 text-xs text-[#694815]"
          >
            Die Browser-Sprachausgabe (<code>speechSynthesis</code>) ist in diesem Browser nicht
            verfügbar. Bitte Sätze direkt selbst vorlesen oder einen modernen Browser (z. B.
            Chrome, Edge oder Safari) nutzen.
          </div>
        )}

        {/* Aktiver Satz */}
        {total > 0 && (
          <div
            aria-live="polite"
            className={`rounded-lg border border-[#dcd7cd] bg-white px-3.5 py-2.5 ${
              compact ? 'text-sm' : 'text-base'
            }`}
          >
            <p className="font-medium leading-relaxed text-[#14161a]">
              {cleanSentences[safeIndex]}
            </p>
          </div>
        )}

        {/* Satz-Übersicht (kompakt anklickbar) */}
        {total > 1 && !compact && (
          <ol className="space-y-1">
            {cleanSentences.map((sentence, idx) => {
              const active = idx === safeIndex
              return (
                <li key={`${idx}-${sentence.slice(0, 12)}`}>
                  <button
                    type="button"
                    onClick={() => speakAt(idx, false)}
                    disabled={!supported}
                    className={`flex w-full items-start gap-2 rounded-lg border px-3 py-1.5 text-left text-xs transition-colors sm:text-sm ${
                      active
                        ? 'border-[#14161a] bg-[#f1ede5] font-semibold text-[#14161a]'
                        : 'border-transparent bg-transparent text-[#54504a] hover:border-[#dcd7cd] hover:bg-white'
                    }`}
                  >
                    <span className="mt-0.5 font-mono text-[11px] font-semibold text-[#7a746c]">
                      {idx + 1}.
                    </span>
                    <span className="min-w-0 flex-1">{sentence}</span>
                  </button>
                </li>
              )
            })}
          </ol>
        )}

        {/* Steuerung */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handlePrev}
            disabled={!supported || safeIndex === 0}
            aria-label="Zurück"
            className="inline-flex items-center gap-1 rounded-lg border border-[#c5bfb3] bg-white px-2.5 py-2 text-xs font-semibold text-[#14161a] hover:border-[#14161a] disabled:cursor-not-allowed disabled:opacity-45"
          >
            <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Zurück</span>
          </button>

          <button
            type="button"
            onClick={handlePlayPause}
            disabled={!supported || total === 0}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#14161a] px-3.5 py-2 text-xs font-semibold text-[#faf8f4] hover:bg-[#2a2e35] disabled:cursor-not-allowed disabled:opacity-45"
          >
            {isPlaying && !isPaused ? (
              <>
                <Pause className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Pause</span>
              </>
            ) : (
              <>
                <Play className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{isPaused ? 'Weiterlesen' : 'Abspielen'}</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handleRepeatSentence}
            disabled={!supported || total === 0}
            className="inline-flex items-center gap-1 rounded-lg border border-[#c5bfb3] bg-white px-2.5 py-2 text-xs font-semibold text-[#14161a] hover:border-[#14161a] disabled:cursor-not-allowed disabled:opacity-45"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Satz wiederholen</span>
          </button>

          <button
            type="button"
            onClick={handleNext}
            disabled={!supported || safeIndex >= total - 1}
            aria-label="Weiter"
            className="inline-flex items-center gap-1 rounded-lg border border-[#c5bfb3] bg-white px-2.5 py-2 text-xs font-semibold text-[#14161a] hover:border-[#14161a] disabled:cursor-not-allowed disabled:opacity-45"
          >
            <span>Weiter</span>
            <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={stopAll}
            disabled={!supported || (!isPlaying && !isPaused && !waitingPause)}
            aria-label="Stopp"
            className="inline-flex items-center gap-1 rounded-lg border border-[#c5bfb3] bg-white px-2.5 py-2 text-xs font-semibold text-[#14161a] hover:border-[#14161a] disabled:cursor-not-allowed disabled:opacity-45"
          >
            <Square className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Stopp</span>
          </button>
        </div>

        {/* Pause & Tempo */}
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-[#e6e1d7] pt-3 text-xs">
          <div className="flex items-center gap-1.5" role="group" aria-label="Pause zwischen Sätzen">
            <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.08em] text-[#7a746c]">
              Pause
            </span>
            {PAUSE_OPTIONS.map((sec) => {
              const active = pauseSeconds === sec
              return (
                <button
                  key={sec}
                  type="button"
                  onClick={() => setPauseSeconds(sec)}
                  aria-pressed={active}
                  className={`rounded-md border px-2 py-1 font-mono text-[11px] font-semibold transition-colors ${
                    active
                      ? 'border-[#14161a] bg-[#14161a] text-[#faf8f4]'
                      : 'border-[#dcd7cd] bg-white text-[#14161a] hover:border-[#14161a]'
                  }`}
                >
                  {sec} s
                </button>
              )
            })}
          </div>

          <div className="flex items-center gap-1.5" role="group" aria-label="Sprechtempo">
            <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.08em] text-[#7a746c]">
              Tempo
            </span>
            {SPEED_OPTIONS.map((spd) => {
              const active = rate === spd
              return (
                <button
                  key={spd}
                  type="button"
                  onClick={() => setRate(spd)}
                  aria-pressed={active}
                  className={`rounded-md border px-2 py-1 font-mono text-[11px] font-semibold transition-colors ${
                    active
                      ? 'border-[#14161a] bg-[#14161a] text-[#faf8f4]'
                      : 'border-[#dcd7cd] bg-white text-[#14161a] hover:border-[#14161a]'
                  }`}
                >
                  {formatSpeed(spd)}
                </button>
              )
            })}
          </div>

          {voiceName && (
            <span className="truncate font-mono text-[11px] text-[#7a746c]" title={voiceName}>
              Stimme: {voiceName}
            </span>
          )}
        </div>
      </div>
    </section>
  )
}
