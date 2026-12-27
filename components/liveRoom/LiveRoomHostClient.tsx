'use client'

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { usePathname } from 'next/navigation'
import {
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  Copy,
  Maximize2,
  Minimize2,
  Play,
  Radio,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Star,
  Users,
} from 'lucide-react'
import {
  LIVEROOM_TRANSFER_KEY,
  buildCuratedStarterQuiz,
  encodeSelfPacedQuiz,
  type LiveQuizDeck,
  type LiveQuizSubject,
} from '@/lib/liveRoom/worksheetToQuiz'
import {
  ANSWER_SHAPES,
  calculateRoundScore,
  computeHardestQuestions,
  formatPinDisplay,
  generateRoomPin,
  isAllowedAnimalAvatar,
  makeAnonymousAvatar,
  type LiveRoomMode,
  type LiveRoomPhase,
  type LiveRoomPlayer,
  type LiveRoomPublicState,
} from '@/lib/liveRoom/liveRoomEngine'
import { createLiveRoomTransport, type LiveRoomTransport, type TransportKind } from '@/lib/liveRoom/realtimeTransport'
import { renderQrSvgMarkup } from '@/lib/qrSvg'

const SUBJECTS: LiveQuizSubject[] = [
  'Mathematik',
  'Deutsch',
  'Sachunterricht (HSU)',
  'Englisch',
]

const GRADES: (1 | 2 | 3 | 4)[] = [1, 2, 3, 4]

export function LiveRoomHostClient() {
  const pathname = usePathname()
  const inAtelier = Boolean(pathname?.startsWith('/dashboard'))
  const [subject, setSubject] = useState<LiveQuizSubject>('Mathematik')
  const [grade, setGrade] = useState<1 | 2 | 3 | 4>(2)
  const [deck, setDeck] = useState<LiveQuizDeck>(() =>
    buildCuratedStarterQuiz('Mathematik', 2, 1)
  )
  const [loadedFromEditor, setLoadedFromEditor] = useState(false)
  const [mode, setMode] = useState<LiveRoomMode>('coop')
  const [timerSeconds, setTimerSeconds] = useState<number>(30)
  const [accuracyFirst, setAccuracyFirst] = useState<boolean>(true)
  const [pin, setPin] = useState<string>('')
  const [roomReady, setRoomReady] = useState<boolean>(false)
  const [origin, setOrigin] = useState<string>('')
  const [phase, setPhase] = useState<LiveRoomPhase>('lobby')
  const [roundIndex, setRoundIndex] = useState<number>(0)
  const [players, setPlayers] = useState<LiveRoomPlayer[]>([])
  const [roundChoices, setRoundChoices] = useState<Record<string, 0 | 1 | 2 | 3>>({})
  const [roundStats, setRoundStats] = useState<Array<{ choiceCounts: [number, number, number, number] }>>([])
  const [timeLeft, setTimeLeft] = useState<number>(30)
  const [transportKind, setTransportKind] = useState<TransportKind>('local-demo')
  const [copiedLink, setCopiedLink] = useState(false)
  const [fullscreen, setFullscreen] = useState(false)

  const transportRef = useRef<LiveRoomTransport | null>(null)
  const hostIdRef = useRef<string>('')
  const [hostToken, setHostToken] = useState<string>('')
  const containerRef = useRef<HTMLDivElement | null>(null)
  const roundStartRef = useRef<number>(Date.now())

  // Client-only init: generate fresh random PIN + per-session hostId, read origin, load optional editor deck transfer
  useEffect(() => {
    const newHostId = `host-${Math.random().toString(36).slice(2, 10)}`
    hostIdRef.current = newHostId
    setHostToken(newHostId)
    setOrigin(window.location.origin)
    setPin(generateRoomPin())
    setRoomReady(true)
    try {
      const fromQuery = new URLSearchParams(window.location.search).get('from') === 'editor'
      if (fromQuery) {
        const raw = sessionStorage.getItem(LIVEROOM_TRANSFER_KEY)
        if (raw) {
          sessionStorage.removeItem(LIVEROOM_TRANSFER_KEY)
          const parsed = JSON.parse(raw) as LiveQuizDeck
          if (parsed && Array.isArray(parsed.questions) && parsed.questions.length > 0) {
            setDeck(parsed)
            setSubject(parsed.subject)
            setGrade(parsed.grade)
            setMode(parsed.grade <= 2 ? 'coop' : 'duel')
            setLoadedFromEditor(true)
          }
        }
      }
    } catch {
      // Ignore unavailable sessionStorage
    }
  }, [])

  const currentQuestion = deck.questions[roundIndex] || deck.questions[0]

  const choiceCounts = useMemo<[number, number, number, number]>(() => {
    const counts: [number, number, number, number] = [0, 0, 0, 0]
    Object.values(roundChoices).forEach(choice => {
      if (choice >= 0 && choice <= 3) counts[choice] += 1
    })
    return counts
  }, [roundChoices])

  const classStars = useMemo(
    () => players.reduce((sum, p) => sum + p.correctCount, 0),
    [players]
  )
  const classGoal = Math.max(5, Math.max(1, players.length) * Math.max(1, Math.ceil(deck.questions.length * 0.65)))

  const buildPublicState = useCallback(
    (overridePhase?: LiveRoomPhase): LiveRoomPublicState => {
      const activePhase = overridePhase || phase
      const showQ = activePhase === 'question' || activePhase === 'reveal'
      const showAnswer = activePhase === 'reveal'
      return {
        pin,
        mode,
        phase: activePhase,
        title: deck.title,
        roundIndex,
        totalRounds: deck.questions.length,
        questionPrompt: showQ ? currentQuestion.prompt : null,
        options: showQ ? currentQuestion.options : null,
        correctIndex: showAnswer ? currentQuestion.correctIndex : null,
        explanation: showAnswer ? currentQuestion.explanation : null,
        choiceCounts,
        answeredCount: Object.keys(roundChoices).length,
        playerCount: players.length,
        classStars,
        classGoal,
        timerSeconds,
        accuracyFirst,
      }
    },
    [
      pin,
      mode,
      phase,
      deck,
      roundIndex,
      currentQuestion,
      choiceCounts,
      roundChoices,
      players.length,
      classStars,
      classGoal,
      timerSeconds,
      accuracyFirst,
    ]
  )

  const stateRef = useRef<LiveRoomPublicState>(buildPublicState())
  stateRef.current = buildPublicState()
  const roundChoicesRef = useRef(roundChoices)
  roundChoicesRef.current = roundChoices
  const currentQuestionRef = useRef(currentQuestion)
  currentQuestionRef.current = currentQuestion
  const phaseRef = useRef(phase)
  phaseRef.current = phase
  const accuracyFirstRef = useRef(accuracyFirst)
  accuracyFirstRef.current = accuracyFirst
  const timerSecondsRef = useRef(timerSeconds)
  timerSecondsRef.current = timerSeconds

  // Connect transport for current PIN
  useEffect(() => {
    if (!pin) return
    const transport = createLiveRoomTransport(pin)
    transportRef.current = transport
    setTransportKind(transport.kind)

    const unsub = transport.subscribe(msg => {
      if (msg.type === 'join') {
        const rawPlayerId = String(msg.payload?.playerId || msg.senderId || '')
        if (!/^p-[a-z0-9]{4,16}$/.test(rawPlayerId)) return
        const rawAvatar = String(msg.payload?.avatar || '').trim()
        setPlayers(prev => {
          if (prev.length >= 40) return prev
          if (prev.some(p => p.playerId === rawPlayerId)) return prev
          const safeAvatar = isAllowedAnimalAvatar(rawAvatar)
            ? rawAvatar
            : makeAnonymousAvatar(prev.length)
          return [...prev, { playerId: rawPlayerId, avatar: safeAvatar, score: 0, correctCount: 0 }]
        })
        transport.send({
          type: 'state',
          pin,
          senderId: hostIdRef.current,
          payload: stateRef.current as unknown as Record<string, unknown>,
        })
      } else if (msg.type === 'answer') {
        if (phaseRef.current !== 'question') return
        const playerId = String(msg.payload?.playerId || msg.senderId || '')
        if (!/^p-[a-z0-9]{4,16}$/.test(playerId)) return
        const choiceRaw = Number(msg.payload?.choice)
        if (![0, 1, 2, 3].includes(choiceRaw)) return
        const choice = choiceRaw as 0 | 1 | 2 | 3
        if (roundChoicesRef.current[playerId] !== undefined) return
        setRoundChoices(prev => ({ ...prev, [playerId]: choice }))
        const isCorrect = choice === currentQuestionRef.current.correctIndex
        const elapsedMs = Math.max(0, Date.now() - roundStartRef.current)
        const elapsedRatio =
          timerSecondsRef.current > 0
            ? Math.min(1, elapsedMs / (timerSecondsRef.current * 1000))
            : 0
        const gained = calculateRoundScore({
          isCorrect,
          accuracyFirst: accuracyFirstRef.current,
          elapsedRatio,
        })
        setPlayers(prev =>
          prev.map(p =>
            p.playerId === playerId
              ? {
                  ...p,
                  score: p.score + gained,
                  correctCount: p.correctCount + (isCorrect ? 1 : 0),
                }
              : p
          )
        )
      }
    })

    return () => {
      unsub()
      transport.close()
      transportRef.current = null
    }
  }, [pin])

  // Broadcast latest state whenever key phase/round data changes
  useEffect(() => {
    if (!pin) return
    transportRef.current?.send({
      type: 'state',
      pin,
      senderId: hostIdRef.current,
      payload: buildPublicState() as unknown as Record<string, unknown>,
    })
  }, [pin, buildPublicState])

  // Optional calm countdown timer
  useEffect(() => {
    if (phase !== 'question' || timerSeconds <= 0) return
    const id = window.setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          window.clearInterval(id)
          return 0
        }
        return prev - 1
      })
    }, 1000)
    return () => window.clearInterval(id)
  }, [phase, timerSeconds, roundIndex])

  const startGame = () => {
    roundStartRef.current = Date.now()
    setRoundIndex(0)
    setRoundChoices({})
    setRoundStats([])
    setTimeLeft(timerSeconds)
    setPhase('question')
  }

  const revealRound = () => {
    setRoundStats(prev => {
      const copy = [...prev]
      copy[roundIndex] = { choiceCounts: [...choiceCounts] as [number, number, number, number] }
      return copy
    })
    setPhase('reveal')
  }

  const nextStep = () => {
    if (roundIndex + 1 >= deck.questions.length) {
      setPhase('podium')
      return
    }
    roundStartRef.current = Date.now()
    setRoundIndex(prev => prev + 1)
    setRoundChoices({})
    setTimeLeft(timerSeconds)
    setPhase('question')
  }

  const resetRoom = () => {
    const newHostId = `host-${Math.random().toString(36).slice(2, 10)}`
    hostIdRef.current = newHostId
    setHostToken(newHostId)
    setPhase('lobby')
    setRoundIndex(0)
    setRoundChoices({})
    setRoundStats([])
    setPlayers([])
    setPin(generateRoomPin())
  }

  const switchDeck = (nextSubject: LiveQuizSubject, nextGrade: 1 | 2 | 3 | 4) => {
    setSubject(nextSubject)
    setGrade(nextGrade)
    setDeck(buildCuratedStarterQuiz(nextSubject, nextGrade, 1))
    setLoadedFromEditor(false)
    setPhase('lobby')
    setRoundIndex(0)
    setRoundChoices({})
    setRoundStats([])
  }

  const joinUrl = pin
    ? `${origin}/lernraum/beitreten?pin=${pin}${hostToken ? `&h=${encodeURIComponent(hostToken)}` : ''}`
    : ''
  const selfPacedHash = useMemo(() => encodeSelfPacedQuiz(deck), [deck])
  const selfPacedUrl = `${origin}/lernraum/beitreten${selfPacedHash}`

  const joinQrMarkup = useMemo(() => {
    if (mode !== 'station' && !pin) return ''
    try {
      const target = mode === 'station' ? selfPacedUrl : joinUrl
      return renderQrSvgMarkup(target || `https://local.invalid/lernraum/beitreten?pin=${pin}`, {
        sizePx: 196,
        quietZone: 2,
        ariaLabel:
          mode === 'station'
            ? 'QR-Code für die Selbstlern-Station'
            : 'QR-Code zum Beitreten im Klassenraum Live',
      })
    } catch {
      return ''
    }
  }, [mode, selfPacedUrl, joinUrl, pin])

  const hardest = useMemo(
    () => computeHardestQuestions(deck.questions, roundStats, 2),
    [deck.questions, roundStats]
  )

  const podium = useMemo(
    () => [...players].sort((a, b) => b.score - a.score).slice(0, 3),
    [players]
  )

  const copyShareUrl = async (url: string) => {
    try {
      await navigator.clipboard.writeText(url)
      setCopiedLink(true)
      window.setTimeout(() => setCopiedLink(false), 2000)
    } catch {
      // Ignore clipboard failures
    }
  }

  const toggleFullscreen = async () => {
    try {
      if (!document.fullscreenElement && containerRef.current?.requestFullscreen) {
        await containerRef.current.requestFullscreen()
        setFullscreen(true)
      } else if (document.fullscreenElement && document.exitFullscreen) {
        await document.exitFullscreen()
        setFullscreen(false)
      }
    } catch {
      setFullscreen(false)
    }
  }

  const maxChoice = Math.max(1, ...choiceCounts)

  return (
    <div
      ref={containerRef}
      data-liveroom-host="true"
      className={`mx-auto w-full max-w-6xl pb-16 ${inAtelier ? '' : 'px-4 sm:px-6'}`}
    >
      {/* Status & Fullscreen Bar */}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#dcd7cd] bg-[#faf8f4] px-4 py-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#b7d6c0] bg-[#eef7f0] px-3 py-1 text-xs font-semibold text-[#184d2a]">
            <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Keine Schülerkonten · Nur Tier-Avatare</span>
          </span>
          <span
            data-transport-kind={transportKind}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#c5bfb3] bg-white px-3 py-1 text-xs font-semibold text-[#14161a]"
          >
            <Radio className="h-3.5 w-3.5 text-[#b83724]" aria-hidden="true" />
            <span>{transportKind === 'supabase-eu' ? 'Live-Sync EU' : 'Tafel- & Demo-Modus'}</span>
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={resetRoom}
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-[#c5bfb3] bg-white px-3 text-xs font-semibold text-[#14161a] hover:bg-[#ece7dd]"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Neue Runde</span>
          </button>
          <button
            type="button"
            onClick={toggleFullscreen}
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-[#c5bfb3] bg-white px-3 text-xs font-semibold text-[#14161a] hover:bg-[#ece7dd]"
          >
            {fullscreen ? <Minimize2 className="h-3.5 w-3.5" /> : <Maximize2 className="h-3.5 w-3.5" />}
            <span>{fullscreen ? 'Beenden' : 'Vollbild'}</span>
          </button>
        </div>
      </div>

      {/* ── PHASE 1: LOBBY & SETUP ── */}
      {phase === 'lobby' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1.15fr_0.85fr]">
          <section className="rounded-3xl border border-[#dcd7cd] bg-white p-6 shadow-sm space-y-5">
            {loadedFromEditor && (
              <div className="flex items-center gap-2 rounded-xl border border-[#1d3c6a]/25 bg-[#faf8f4] px-3 py-2 text-xs text-[#14161a]">
                <CheckCircle2 className="h-4 w-4 text-[#1d3c6a]" aria-hidden="true" />
                <span>Fragen wurden direkt aus deinem aktuellen Arbeitsblatt erstellt.</span>
              </div>
            )}

            <div>
              <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#54504a]">
                Quiz-Deck auswählen
              </p>
              <h2 className="mt-1 text-2xl font-bold text-[#14161a]">{deck.title}</h2>
              <p className="text-sm text-[#54504a]">
                {deck.questions.length} Fragen · {deck.subject} · {deck.grade}. Klasse
              </p>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <label className="space-y-1 text-xs font-semibold text-[#54504a]">
                <span>Fach</span>
                <select
                  value={subject}
                  onChange={e => switchDeck(e.target.value as LiveQuizSubject, grade)}
                  className="w-full min-h-[42px] rounded-xl border border-[#c5bfb3] bg-[#faf8f4] px-3 text-sm font-normal text-[#14161a]"
                >
                  {SUBJECTS.map(s => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </label>
              <label className="space-y-1 text-xs font-semibold text-[#54504a]">
                <span>Jahrgangsstufe</span>
                <select
                  value={grade}
                  onChange={e =>
                    switchDeck(subject, Number(e.target.value) as 1 | 2 | 3 | 4)
                  }
                  className="w-full min-h-[42px] rounded-xl border border-[#c5bfb3] bg-[#faf8f4] px-3 text-sm font-normal text-[#14161a]"
                >
                  {GRADES.map(g => (
                    <option key={g} value={g}>{g}. Klasse</option>
                  ))}
                </select>
              </label>
            </div>

            {/* 3 Grundschul-Spielmodi */}
            <div className="space-y-2">
              <p className="text-xs font-semibold text-[#14161a]">Spielmodus wählen</p>
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                {([
                  ['coop', 'Klassen-Mission', 'Gemeinsam Sterne sammeln (ideal für Kl. 1–2)'],
                  ['duel', 'Lern-Duell', 'Live-Quiz mit Symbolkarten & sanftem Podium'],
                  ['station', 'Selbstlern-Station', 'Ohne Server per QR-Link im eigenen Tempo'],
                ] as const).map(([m, title, desc]) => (
                  <button
                    key={m}
                    type="button"
                    data-liveroom-mode={m}
                    aria-pressed={mode === m}
                    onClick={() => setMode(m)}
                    className={`rounded-2xl border p-3.5 text-left transition-all ${
                      mode === m
                        ? 'border-[#14161a] bg-[#14161a] text-[#faf8f4] shadow-sm'
                        : 'border-[#dcd7cd] bg-[#faf8f4] text-[#14161a] hover:border-[#14161a]'
                    }`}
                  >
                    <p className="text-sm font-bold">{title}</p>
                    <p className={`mt-1 text-xs ${mode === m ? 'text-[#dcd7cd]' : 'text-[#54504a]'}`}>
                      {desc}
                    </p>
                  </button>
                ))}
              </div>
            </div>

            {mode !== 'station' && (
              <div className="flex flex-wrap items-center gap-4 border-t border-[#ece7dd] pt-4 text-xs">
                <label className="flex items-center gap-2 font-semibold text-[#14161a]">
                  <span>Bedenkzeit</span>
                  <select
                    value={timerSeconds}
                    onChange={e => setTimerSeconds(Number(e.target.value))}
                    className="rounded-lg border border-[#c5bfb3] bg-[#faf8f4] px-2 py-1.5"
                  >
                    <option value={15}>15 Sek.</option>
                    <option value={30}>30 Sek.</option>
                    <option value={0}>Ohne Zeitdruck</option>
                  </select>
                </label>
                <label className="inline-flex items-center gap-2 font-semibold text-[#14161a] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={accuracyFirst}
                    onChange={e => setAccuracyFirst(e.target.checked)}
                    className="h-4 w-4 accent-[#1d3c6a]"
                  />
                  <span>Genauigkeit vor Tempo (kein Rate-Druck)</span>
                </label>
              </div>
            )}

            {mode === 'station' ? (
              <div className="flex flex-wrap gap-2">
                <a
                  href={selfPacedUrl}
                  className="inline-flex min-h-[48px] items-center gap-2 rounded-2xl bg-[#14161a] px-6 text-sm font-semibold text-[#faf8f4] hover:bg-[#262a33]"
                >
                  <Play className="h-4 w-4" aria-hidden="true" />
                  <span>Selbstlern-Station hier starten</span>
                </a>
                <button
                  type="button"
                  onClick={() => copyShareUrl(selfPacedUrl)}
                  className="inline-flex min-h-[48px] items-center gap-2 rounded-2xl border border-[#c5bfb3] bg-white px-4 text-sm font-semibold text-[#14161a] hover:bg-[#ece7dd]"
                >
                  <Copy className="h-4 w-4" aria-hidden="true" />
                  <span>{copiedLink ? 'Link kopiert' : 'Station-Link kopieren'}</span>
                </button>
              </div>
            ) : (
              <button
                type="button"
                data-liveroom-start-btn="true"
                onClick={startGame}
                className="inline-flex min-h-[52px] w-full items-center justify-center gap-2 rounded-2xl bg-[#14161a] px-6 text-base font-bold text-[#faf8f4] hover:bg-[#262a33]"
              >
                <Play className="h-5 w-5" aria-hidden="true" />
                <span>Quiz-Runde starten ({deck.questions.length} Fragen)</span>
              </button>
            )}
          </section>

          {/* Rechts: Großer Raum-Code & QR-Code */}
          <section className="flex flex-col items-center justify-between rounded-3xl border border-[#dcd7cd] bg-[#faf8f4] p-6 text-center shadow-sm space-y-5">
            <div className="space-y-1">
              <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#54504a]">
                {mode === 'station' ? 'QR-Code für Tablets (offlinefähig)' : 'Mit Tablet beitreten unter /lernraum/beitreten'}
              </p>
              {mode !== 'station' && (
                <p
                  data-liveroom-pin={pin}
                  data-liveroom-ready={roomReady ? 'true' : 'false'}
                  className="font-mono text-4xl font-bold tracking-[0.12em] tabular-nums text-[#14161a] sm:text-5xl"
                >
                  {pin ? formatPinDisplay(pin) : '··· ···'}
                </p>
              )}
            </div>

            {mode !== 'station' && transportKind !== 'supabase-eu' && (
              <div
                role="note"
                className="w-full rounded-xl border border-amber-300 bg-amber-50 px-3 py-2 text-left text-[11.5px] leading-snug text-amber-950"
              >
                <strong>Vorschau-Modus (nur auf diesem Gerät):</strong> Externe Kinder-Tablets können sich hier nicht live verbinden. Nutze für Tablets ohne Live-Server bitte den Modus <strong>„Selbstlern-Station“</strong>.
              </div>
            )}

            {joinQrMarkup ? (
              <div
                data-qr-box="true"
                className="atelier-paper rounded-2xl border-2 border-[#14161a] bg-white p-3 shadow-sm"
                dangerouslySetInnerHTML={{ __html: joinQrMarkup }}
              />
            ) : mode === 'station' ? (
              <div className="w-full rounded-2xl border border-[#dcd7cd] bg-white p-4 text-xs text-[#54504a] space-y-2">
                <p>
                  Dieses Quiz ist zu umfangreich für einen einzelnen QR-Code. Teile stattdessen den direkten Link über das Button unten.
                </p>
              </div>
            ) : null}

            <div className="w-full space-y-2 border-t border-[#dcd7cd] pt-4">
              <div className="flex items-center justify-center gap-2 text-sm font-semibold text-[#14161a]">
                <Users className="h-4 w-4 text-[#1d3c6a]" aria-hidden="true" />
                <span data-liveroom-player-count={players.length}>
                  {players.length === 0
                    ? 'Bereit für Kinder oder Tafel-Abstimmung'
                    : `${players.length} ${players.length === 1 ? 'Kind' : 'Kinder'} im Raum`}
                </span>
              </div>
              {players.length > 0 && (
                <div className="flex flex-wrap justify-center gap-1.5">
                  {players.map(p => (
                    <span
                      key={p.playerId}
                      className="rounded-full border border-[#c5bfb3] bg-white px-3 py-1 text-xs font-semibold text-[#14161a]"
                    >
                      {p.avatar}
                    </span>
                  ))}
                </div>
              )}
              <div className="pt-1 flex justify-center gap-2">
                <button
                  type="button"
                  onClick={() => copyShareUrl(mode === 'station' ? selfPacedUrl : joinUrl)}
                  className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-[#c5bfb3] bg-white px-3 text-xs font-semibold text-[#14161a] hover:bg-[#ece7dd]"
                >
                  <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{copiedLink ? 'Kopiert!' : 'Beitrittslink kopieren'}</span>
                </button>
                <a
                  href={`/lernraum/beitreten?pin=${pin}`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex min-h-[36px] items-center gap-1 rounded-lg border border-[#c5bfb3] bg-white px-3 text-xs font-semibold text-[#1d3c6a] hover:bg-[#ece7dd]"
                >
                  <span>Kinder-Ansicht testen</span>
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </div>
            </div>
          </section>
        </div>
      )}

      {/* ── PHASE 2 & 3: FRAGERUNDE & AUFLÖSUNG ── */}
      {(phase === 'question' || phase === 'reveal') && currentQuestion && (
        <section className="rounded-3xl border border-[#dcd7cd] bg-white p-6 shadow-sm space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="font-mono text-xs font-bold uppercase tracking-wider text-[#54504a]">
              Frage {roundIndex + 1} von {deck.questions.length} · {currentQuestion.taskTypeLabel}
            </span>
            <div className="flex flex-wrap items-center gap-3 text-xs font-semibold text-[#14161a]">
              <span>PIN: {formatPinDisplay(pin)}</span>
              {timerSeconds > 0 && phase === 'question' && (
                <span className="rounded-full bg-[#ece7dd] px-3 py-1 font-mono tabular-nums">
                  {timeLeft} s
                </span>
              )}
              <span className="rounded-full bg-[#14161a] px-3 py-1 font-mono text-white tabular-nums">
                {Object.keys(roundChoices).length} / {players.length} Antworten
              </span>
            </div>
          </div>

          {mode === 'coop' && (
            <div className="space-y-1">
              <div className="flex items-center justify-between text-xs font-semibold text-[#184d2a]">
                <span className="inline-flex items-center gap-1">
                  <Star className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                  Klassen-Mission: {classStars} / {classGoal} Sterne
                </span>
                <span>{Math.min(100, Math.round((classStars / classGoal) * 100))} %</span>
              </div>
              <div className="h-3 w-full overflow-hidden rounded-full bg-[#eef7f0] border border-[#b7d6c0]">
                <div
                  className="h-full rounded-full bg-[#216144] transition-all"
                  style={{ width: `${Math.min(100, Math.round((classStars / classGoal) * 100))}%` }}
                />
              </div>
            </div>
          )}

          <div className="rounded-2xl border border-[#dcd7cd] bg-[#faf8f4] px-6 py-8 text-center">
            <h2 className="text-2xl font-bold leading-snug text-[#14161a] sm:text-4xl">
              {currentQuestion.prompt}
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {currentQuestion.options.map((opt, idx) => {
              const shape = ANSWER_SHAPES[idx as 0 | 1 | 2 | 3]
              const isCorrect = idx === currentQuestion.correctIndex
              const count = choiceCounts[idx]
              const barPct = phase === 'reveal' ? Math.round((count / maxChoice) * 100) : 0
              return (
                <div
                  key={idx}
                  data-liveroom-option={idx}
                  className={`relative overflow-hidden rounded-2xl border-2 p-5 transition-all ${
                    phase === 'reveal'
                      ? isCorrect
                        ? 'border-[#16422e] bg-[#216144] text-white ring-4 ring-[#216144]/25'
                        : 'border-[#dcd7cd] bg-[#faf8f4] text-[#54504a] opacity-75'
                      : `${shape.borderClass} ${shape.bgClass}`
                  }`}
                >
                  <div className="relative z-10 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-black/20 text-xl font-bold">
                        {shape.symbol}
                      </span>
                      <span className="text-lg font-bold leading-tight break-words sm:text-xl">
                        {opt}
                      </span>
                    </div>
                    {phase === 'reveal' && (
                      <span className="shrink-0 font-mono text-sm font-bold tabular-nums">
                        {count}× {isCorrect ? '✓' : ''}
                      </span>
                    )}
                  </div>
                  {phase === 'reveal' && count > 0 && (
                    <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-black/15">
                      <div className="h-full bg-white/80" style={{ width: `${barPct}%` }} />
                    </div>
                  )}
                </div>
              )
            })}
          </div>

          {phase === 'reveal' && (
            <div className="rounded-2xl border border-[#b7d6c0] bg-[#eef7f0] px-5 py-4 text-sm text-[#184d2a]">
              <strong>Erklärung:</strong> {currentQuestion.explanation}
            </div>
          )}

          <div className="flex justify-end gap-3">
            {phase === 'question' ? (
              <button
                type="button"
                data-liveroom-reveal-btn="true"
                onClick={revealRound}
                className="inline-flex min-h-[48px] items-center gap-2 rounded-2xl bg-[#14161a] px-6 text-sm font-bold text-[#faf8f4] hover:bg-[#262a33]"
              >
                <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                <span>Auflösen</span>
              </button>
            ) : (
              <button
                type="button"
                data-liveroom-next-btn="true"
                onClick={nextStep}
                className="inline-flex min-h-[48px] items-center gap-2 rounded-2xl bg-[#14161a] px-6 text-sm font-bold text-[#faf8f4] hover:bg-[#262a33]"
              >
                <span>
                  {roundIndex + 1 >= deck.questions.length ? 'Ergebnis zeigen' : 'Nächste Frage'}
                </span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            )}
          </div>
        </section>
      )}

      {/* ── PHASE 4: ABSCHLUSS & FÖRDER-RÜCKKOPPLUNG ── */}
      {phase === 'podium' && (
        <section
          data-liveroom-podium="true"
          className="rounded-3xl border border-[#dcd7cd] bg-white p-6 text-center shadow-sm space-y-6 sm:p-8"
        >
          <div className="space-y-2">
            <p className="font-mono text-xs uppercase tracking-[0.16em] text-[#54504a]">
              Runde abgeschlossen
            </p>
            <h2 className="text-3xl font-bold text-[#14161a] sm:text-4xl">
              {players.length === 0
                ? 'Stark mitgemacht! Alle Fragen gemeinsam gelöst.'
                : mode === 'coop'
                  ? classStars >= classGoal
                    ? 'Klassenziel geschafft! Starke Teamleistung!'
                    : `Toll mitgemacht! ${classStars} gemeinsame Sterne!`
                  : 'Starke Runde!'}
            </h2>
          </div>

          {mode === 'duel' && podium.length > 0 && (
            <div className="mx-auto grid max-w-2xl grid-cols-1 gap-3 sm:grid-cols-3">
              {podium.map((p, idx) => (
                <div
                  key={p.playerId}
                  className="rounded-2xl border border-[#dcd7cd] bg-[#faf8f4] p-4 space-y-1"
                >
                  <p className="font-mono text-xs font-bold text-[#b83724]">Platz {idx + 1}</p>
                  <p className="text-base font-bold text-[#14161a]">{p.avatar}</p>
                  <p className="font-mono text-sm tabular-nums text-[#54504a]">
                    {p.score} Punkte · {p.correctCount} richtig
                  </p>
                </div>
              ))}
            </div>
          )}

          {hardest.length > 0 && (
            <div className="mx-auto max-w-2xl rounded-2xl border border-[#dcd7cd] bg-[#faf8f4] p-5 text-left space-y-3">
              <h3 className="text-sm font-bold text-[#14161a]">
                Die kniffligsten Fragen dieser Runde
              </h3>
              <ul className="space-y-2">
                {hardest.map(h => (
                  <li
                    key={h.question.id}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#dcd7cd] bg-white px-3 py-2 text-xs"
                  >
                    <span className="font-semibold text-[#14161a]">{h.question.prompt}</span>
                    <span className="font-mono tabular-nums text-[#b83724]">
                      {h.errorRatePercent} % Fehlerquote
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-center gap-3">
            <a
              href={hardest[0]?.question.sourceDeepLink || deck.sourceDeepLink}
              data-liveroom-remedial-link="true"
              className="inline-flex min-h-[48px] items-center gap-2 rounded-2xl bg-[#1d3c6a] px-6 text-sm font-bold text-white hover:bg-[#173156]"
            >
              <Sparkles className="h-4 w-4" aria-hidden="true" />
              <span>Passendes Übungsblatt dazu erstellen</span>
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </a>
            <button
              type="button"
              onClick={resetRoom}
              className="inline-flex min-h-[48px] items-center gap-2 rounded-2xl border border-[#c5bfb3] bg-white px-5 text-sm font-semibold text-[#14161a] hover:bg-[#ece7dd]"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              <span>Neue Runde starten</span>
            </button>
          </div>
        </section>
      )}
    </div>
  )
}
