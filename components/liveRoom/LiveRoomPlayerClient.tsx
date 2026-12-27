'use client'

import { useEffect, useRef, useState } from 'react'
import { CheckCircle2, Star } from 'lucide-react'
import {
  ANIMAL_AVATARS,
  ANIMAL_AVATAR_ICONS,
  ANSWER_SHAPES,
  formatPinDisplay,
  type LiveRoomPublicState,
} from '@/lib/liveRoom/liveRoomEngine'
import { decodeSelfPacedQuiz, type LiveQuizDeck } from '@/lib/liveRoom/worksheetToQuiz'
import { createLiveRoomTransport, type LiveRoomTransport } from '@/lib/liveRoom/realtimeTransport'

type PlayerMode = 'join' | 'station'

export function LiveRoomPlayerClient() {
  const [playerMode, setPlayerMode] = useState<PlayerMode>('join')
  const [pinInput, setPinInput] = useState('')
  const [activePin, setActivePin] = useState<string | null>(null)
  const [avatar, setAvatar] = useState<string>(ANIMAL_AVATARS[0])
  const [joined, setJoined] = useState(false)
  const [roomState, setRoomState] = useState<LiveRoomPublicState | null>(null)
  const [submittedRound, setSubmittedRound] = useState<number>(-1)
  const [selectedChoice, setSelectedChoice] = useState<0 | 1 | 2 | 3 | null>(null)

  // Self-paced station state (#q=...)
  const [stationDeck, setStationDeck] = useState<LiveQuizDeck | null>(null)
  const [stationIndex, setStationIndex] = useState(0)
  const [stationPicked, setStationPicked] = useState<number | null>(null)
  const [stationStars, setStationStars] = useState(0)
  const [stationDone, setStationDone] = useState(false)

  const playerIdRef = useRef<string>('')
  const expectedHostIdRef = useRef<string | null>(null)
  const transportRef = useRef<LiveRoomTransport | null>(null)

  useEffect(() => {
    playerIdRef.current = `p-${Math.random().toString(36).slice(2, 10)}`
    const syncFromUrl = () => {
      const hash = window.location.hash
      if (hash && hash.includes('q=')) {
        const decoded = decodeSelfPacedQuiz(hash)
        if (decoded) {
          setStationDeck(decoded)
          setPlayerMode('station')
          setStationIndex(0)
          setStationPicked(null)
          setStationStars(0)
          setStationDone(false)
          return
        }
      }
      const params = new URLSearchParams(window.location.search)
      const qPin = params.get('pin')
      if (qPin) {
        setPinInput(qPin.replace(/\D/g, '').slice(0, 6))
      }
      const qHost = params.get('h')
      if (qHost && /^host-[a-z0-9]{4,16}$/.test(qHost)) {
        expectedHostIdRef.current = qHost
      }
    }
    syncFromUrl()
    window.addEventListener('hashchange', syncFromUrl)
    return () => window.removeEventListener('hashchange', syncFromUrl)
  }, [])

  useEffect(() => {
    if (!joined || !activePin) return
    const transport = createLiveRoomTransport(activePin)
    transportRef.current = transport

    const unsub = transport.subscribe(msg => {
      if (msg.type === 'state' && msg.payload) {
        if (expectedHostIdRef.current && msg.senderId !== expectedHostIdRef.current) return
        const next = msg.payload as unknown as LiveRoomPublicState
        if (!next || typeof next.phase !== 'string' || typeof next.roundIndex !== 'number') return
        setRoomState(prev => {
          if (next.phase === 'lobby') {
            setSubmittedRound(-1)
            setSelectedChoice(null)
          } else if (prev && prev.roundIndex !== next.roundIndex) {
            setSelectedChoice(null)
          }
          return next
        })
      }
    })

    transport.send({
      type: 'join',
      pin: activePin,
      senderId: playerIdRef.current,
      payload: { playerId: playerIdRef.current, avatar },
    })

    return () => {
      unsub()
      transport.close()
      transportRef.current = null
    }
  }, [joined, activePin, avatar])

  const handleJoin = (event: React.FormEvent) => {
    event.preventDefault()
    const clean = pinInput.replace(/\D/g, '').slice(0, 6)
    if (clean.length !== 6) return
    setActivePin(clean)
    setJoined(true)
  }

  const sendAnswer = (choice: 0 | 1 | 2 | 3) => {
    if (!roomState || roomState.phase !== 'question' || !activePin) return
    if (submittedRound === roomState.roundIndex) return
    setSelectedChoice(choice)
    setSubmittedRound(roomState.roundIndex)
    transportRef.current?.send({
      type: 'answer',
      pin: activePin,
      senderId: playerIdRef.current,
      payload: { playerId: playerIdRef.current, choice },
    })
  }

  // ── SELF-PACED STATION (#q=...) ──
  if (playerMode === 'station' && stationDeck) {
    const q = stationDeck.questions[stationIndex]
    return (
      <div
        data-liveroom-station="true"
        className="mx-auto flex min-h-[100svh] w-full max-w-xl flex-col justify-between bg-[#f4f1ea] px-4 py-6 text-[#14161a]"
      >
        {stationDone ? (
          <section className="my-auto rounded-3xl border border-[#dcd7cd] bg-white p-8 text-center shadow-sm space-y-4">
            <Star className="mx-auto h-12 w-12 fill-[#216144] text-[#216144]" aria-hidden="true" />
            <h1 className="text-2xl font-bold">Super gemacht!</h1>
            <p className="text-base text-[#54504a]">
              Du hast <strong className="text-[#14161a]">{stationStars} von {stationDeck.questions.length}</strong> Fragen richtig gelöst.
            </p>
            <button
              type="button"
              onClick={() => {
                setStationIndex(0)
                setStationPicked(null)
                setStationStars(0)
                setStationDone(false)
              }}
              className="min-h-[52px] w-full rounded-2xl bg-[#14161a] px-5 text-base font-bold text-[#faf8f4]"
            >
              Nochmal üben
            </button>
          </section>
        ) : (
          <>
            <header className="space-y-2">
              <div className="flex items-center justify-between text-xs font-bold text-[#54504a]">
                <span>{stationDeck.title}</span>
                <span>{stationIndex + 1} / {stationDeck.questions.length}</span>
              </div>
              <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#dcd7cd]">
                <div
                  className="h-full rounded-full bg-[#216144] transition-all"
                  style={{ width: `${Math.round(((stationIndex + 1) / stationDeck.questions.length) * 100)}%` }}
                />
              </div>
            </header>

            <main className="my-6 space-y-5">
              <div className="rounded-3xl border border-[#dcd7cd] bg-white p-6 text-center shadow-sm">
                <h1 className="text-2xl font-bold leading-snug">{q.prompt}</h1>
              </div>

              <div className="grid grid-cols-1 gap-3">
                {q.options.map((opt, idx) => {
                  const shape = ANSWER_SHAPES[idx as 0 | 1 | 2 | 3]
                  const picked = stationPicked !== null
                  const isCorrect = idx === q.correctIndex
                  const isMine = stationPicked === idx
                  return (
                    <button
                      key={idx}
                      type="button"
                      disabled={picked}
                      onClick={() => {
                        setStationPicked(idx)
                        if (idx === q.correctIndex) setStationStars(s => s + 1)
                      }}
                      className={`min-h-[60px] flex items-center gap-3 rounded-2xl border-2 px-4 py-3 text-left text-base font-bold transition-all ${
                        picked
                          ? isCorrect
                            ? 'border-[#16422e] bg-[#216144] text-white'
                            : isMine
                              ? 'border-[#8f291a] bg-[#b83724] text-white'
                              : 'border-[#dcd7cd] bg-white text-[#54504a] opacity-65'
                          : `${shape.borderClass} ${shape.bgClass} active:scale-[0.98]`
                      }`}
                    >
                      <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-black/20 text-lg">
                        {shape.symbol}
                      </span>
                      <span className="break-words">{opt}</span>
                    </button>
                  )
                })}
              </div>

              {stationPicked !== null && (
                <div className="space-y-3">
                  <div className="rounded-2xl border border-[#b7d6c0] bg-[#eef7f0] px-4 py-3 text-sm text-[#184d2a]">
                    <strong>{stationPicked === q.correctIndex ? 'Richtig! ' : 'Knapp daneben: '}</strong>
                    {q.explanation}
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      if (stationIndex + 1 >= stationDeck.questions.length) {
                        setStationDone(true)
                      } else {
                        setStationIndex(i => i + 1)
                        setStationPicked(null)
                      }
                    }}
                    className="min-h-[54px] w-full rounded-2xl bg-[#14161a] text-base font-bold text-[#faf8f4]"
                  >
                    {stationIndex + 1 >= stationDeck.questions.length ? 'Ergebnis ansehen' : 'Weiter'}
                  </button>
                </div>
              )}
            </main>

            <footer className="text-center text-xs text-[#54504a]">
              100 % lokal auf diesem Gerät · Keine Anmeldung nötig
            </footer>
          </>
        )}
      </div>
    )
  }

  // ── LIVE JOIN FORM ──
  if (!joined) {
    return (
      <div className="mx-auto flex min-h-[100svh] w-full max-w-md flex-col justify-center bg-[#f4f1ea] px-4 py-8 text-[#14161a]">
        <form
          onSubmit={handleJoin}
          className="rounded-3xl border border-[#dcd7cd] bg-white p-6 shadow-sm space-y-5"
        >
          <div className="text-center space-y-1">
            <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#54504a]">
              Klassenraum Live
            </p>
            <h1 className="text-2xl font-bold">Mitspielen</h1>
            <p className="text-xs text-[#54504a]">
              Kein echter Name nötig – wähle einfach dein Tier!
            </p>
          </div>

          <label className="block space-y-1.5">
            <span className="text-xs font-bold text-[#54504a]">Zahlencode von der Tafel</span>
            <input
              type="text"
              inputMode="numeric"
              data-liveroom-pin-input="true"
              value={pinInput}
              onChange={e => setPinInput(e.target.value.replace(/\D/g, '').slice(0, 6))}
              placeholder="123456"
              className="min-h-[56px] w-full rounded-2xl border-2 border-[#14161a] bg-[#faf8f4] px-4 text-center font-mono text-2xl font-bold tracking-[0.2em] text-[#14161a]"
            />
          </label>

          <div className="space-y-2">
            <p className="text-xs font-bold text-[#54504a]">Wähle dein Tier</p>
            <div data-avatar-picker="true" className="grid grid-cols-2 gap-1.5 max-h-52 overflow-y-auto pr-1">
              {ANIMAL_AVATARS.map(name => (
                <button
                  key={name}
                  type="button"
                  aria-pressed={avatar === name}
                  onClick={() => setAvatar(name)}
                  className={`min-h-[44px] flex items-center gap-2 rounded-xl border px-2.5 text-xs font-semibold text-left transition-colors ${
                    avatar === name
                      ? 'border-[#14161a] bg-[#14161a] text-[#faf8f4]'
                      : 'border-[#dcd7cd] bg-[#faf8f4] text-[#14161a] hover:border-[#14161a]'
                  }`}
                >
                  <span aria-hidden="true" className="text-base leading-none shrink-0">
                    {ANIMAL_AVATAR_ICONS[name]}
                  </span>
                  <span className="truncate">{name}</span>
                </button>
              ))}
            </div>
          </div>

          <button
            type="submit"
            data-liveroom-join-btn="true"
            disabled={pinInput.replace(/\D/g, '').length !== 6}
            className="min-h-[56px] w-full rounded-2xl bg-[#14161a] text-base font-bold text-[#faf8f4] disabled:opacity-40"
          >
            Rein in den Raum
          </button>
        </form>
      </div>
    )
  }

  // ── LIVE PLAYER SCREEN ──
  const alreadyAnswered = roomState !== null && submittedRound === roomState.roundIndex
  return (
    <div
      data-liveroom-player-active="true"
      className="mx-auto flex min-h-[100svh] w-full max-w-lg flex-col justify-between bg-[#f4f1ea] px-4 py-6 text-[#14161a]"
    >
      <header className="flex items-center justify-between rounded-2xl border border-[#dcd7cd] bg-white px-4 py-2.5 text-xs font-bold">
        <span>{avatar}</span>
        <span className="font-mono text-[#54504a]">Code {formatPinDisplay(activePin || '')}</span>
      </header>

      <main className="my-auto py-6">
        {!roomState || roomState.phase === 'lobby' ? (
          <div className="rounded-3xl border border-[#dcd7cd] bg-white p-8 text-center space-y-3 shadow-sm">
            <CheckCircle2 className="mx-auto h-10 w-10 text-[#216144]" aria-hidden="true" />
            <h1 className="text-xl font-bold">Du bist dabei!</h1>
            <p className="text-sm text-[#54504a]">
              Schau nach vorne an die Tafel – gleich geht es los.
            </p>
          </div>
        ) : roomState.phase === 'question' ? (
          alreadyAnswered ? (
            <div className="rounded-3xl border border-[#dcd7cd] bg-white p-8 text-center space-y-2 shadow-sm">
              <h1 className="text-xl font-bold">Antwort abgeschickt!</h1>
              <p className="text-sm text-[#54504a]">Warte kurz auf die Auflösung an der Tafel.</p>
            </div>
          ) : (
            <div className="space-y-4">
              <p className="text-center text-sm font-bold text-[#54504a]">
                Frage {roomState.roundIndex + 1} von {roomState.totalRounds}
              </p>
              <div className="grid grid-cols-2 gap-3">
                {ANSWER_SHAPES.map(shape => (
                  <button
                    key={shape.index}
                    type="button"
                    data-player-choice={shape.index}
                    onClick={() => sendAnswer(shape.index)}
                    className={`min-h-[120px] flex flex-col items-center justify-center gap-2 rounded-3xl border-2 text-white shadow-sm active:scale-[0.97] ${shape.borderClass} ${shape.bgClass}`}
                  >
                    <span className="text-4xl font-bold">{shape.symbol}</span>
                    <span className="text-xs font-semibold opacity-90">{shape.label}</span>
                  </button>
                ))}
              </div>
            </div>
          )
        ) : roomState.phase === 'reveal' ? (
          <div className="rounded-3xl border border-[#dcd7cd] bg-white p-8 text-center space-y-3 shadow-sm">
            <h1 className="text-2xl font-bold">
              {submittedRound !== roomState.roundIndex
                ? 'Zeit abgelaufen – gleich geht es weiter!'
                : selectedChoice !== null && selectedChoice === roomState.correctIndex
                  ? 'Super! Richtig!'
                  : 'Prima probiert!'}
            </h1>
            {roomState.explanation && (
              <p className="text-sm text-[#54504a]">{roomState.explanation}</p>
            )}
          </div>
        ) : (
          <div className="rounded-3xl border border-[#dcd7cd] bg-white p-8 text-center space-y-3 shadow-sm">
            <Star className="mx-auto h-10 w-10 fill-[#216144] text-[#216144]" aria-hidden="true" />
            <h1 className="text-2xl font-bold">Runde beendet!</h1>
            <p className="text-sm text-[#54504a]">Danke fürs Mitspielen, {avatar}!</p>
          </div>
        )}
      </main>

      <footer className="text-center text-[11px] text-[#54504a]">
        Keine Speicherung persönlicher Daten
      </footer>
    </div>
  )
}
