'use client'

import { createClient } from '@/lib/supabase/client'
import type { LiveRoomMessage } from './liveRoomEngine'

export type TransportKind = 'supabase-eu' | 'local-demo'

export interface LiveRoomTransport {
  kind: TransportKind
  send: (msg: LiveRoomMessage) => void
  subscribe: (onMessage: (msg: LiveRoomMessage) => void) => () => void
  close: () => void
}

function hasSupabaseClientConfig(): boolean {
  return Boolean(
    typeof process !== 'undefined' &&
      process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() &&
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim()
  )
}

/**
 * Creates a zero-SQL, zero-PII realtime transport for a live classroom room:
 * - Uses Supabase Realtime Broadcast when configured (EU instance, no DB rows!).
 * - Seamlessly falls back to BroadcastChannel (same-browser multi-tab demo / offline Smartboard).
 */
export function createLiveRoomTransport(pin: string): LiveRoomTransport {
  const cleanPin = pin.replace(/\D/g, '').slice(0, 6)
  const channelName = `klassenraum-live-${cleanPin}`
  const storageKey = `schul-assistent.liveroom.bus.${cleanPin}`

  // Local BroadcastChannel + localStorage storage-event bus works offline and across tabs immediately.
  const bc =
    typeof window !== 'undefined' && typeof BroadcastChannel !== 'undefined'
      ? new BroadcastChannel(channelName)
      : null

  const seenIds = new Set<string>()
  const rememberId = (id: string | undefined): boolean => {
    if (!id) return true
    if (seenIds.has(id)) return false
    seenIds.add(id)
    if (seenIds.size > 300) {
      const first = seenIds.values().next().value
      if (first) seenIds.delete(first)
    }
    return true
  }

  const handlers = new Set<(msg: LiveRoomMessage) => void>()
  const dispatch = (msg: LiveRoomMessage | undefined, msgId?: string) => {
    if (!msg || msg.pin !== cleanPin) return
    if (!rememberId(msgId)) return
    handlers.forEach(fn => fn(msg))
  }

  const emitLocal = (msg: LiveRoomMessage, msgId: string) => {
    try {
      bc?.postMessage({ __id: msgId, msg })
    } catch {
      // Ignore closed channel errors
    }
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        window.localStorage.setItem(storageKey, JSON.stringify({ __id: msgId, ts: Date.now(), msg }))
      }
    } catch {
      // Ignore storage quota / private mode errors
    }
  }

  const bcListener = (event: MessageEvent) => {
    const raw = event.data as { __id?: string; msg?: LiveRoomMessage } | LiveRoomMessage | undefined
    if (!raw) return
    if ('msg' in raw && raw.msg) dispatch(raw.msg, raw.__id)
    else dispatch(raw as LiveRoomMessage)
  }
  bc?.addEventListener('message', bcListener)

  const storageListener = (event: StorageEvent) => {
    if (event.key !== storageKey || !event.newValue) return
    try {
      const parsed = JSON.parse(event.newValue) as { __id?: string; msg?: LiveRoomMessage }
      if (parsed?.msg) dispatch(parsed.msg, parsed.__id)
    } catch {
      // Ignore malformed storage payload
    }
  }
  if (typeof window !== 'undefined') {
    window.addEventListener('storage', storageListener)
  }

  const cleanupLocal = () => {
    handlers.clear()
    try {
      if (typeof window !== 'undefined') {
        window.removeEventListener('storage', storageListener)
        window.localStorage?.removeItem(storageKey)
      }
      bc?.removeEventListener('message', bcListener)
      bc?.close()
    } catch {
      // Ignore close errors
    }
  }

  const nextMsgId = () => `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`

  if (hasSupabaseClientConfig() && typeof window !== 'undefined') {
    try {
      const supabase = createClient()
      const channel = supabase.channel(channelName, {
        config: { broadcast: { self: false } },
      })
      let isSubscribed = false
      const pendingQueue: Array<{ __id: string; msg: LiveRoomMessage }> = []

      channel.on('broadcast', { event: 'room' }, payload => {
        const raw = payload?.payload as { __id?: string; msg?: LiveRoomMessage } | LiveRoomMessage | undefined
        if (!raw) return
        if ('msg' in raw && raw.msg) dispatch(raw.msg, raw.__id)
        else dispatch(raw as LiveRoomMessage)
      })

      channel.subscribe(status => {
        if (status === 'SUBSCRIBED') {
          isSubscribed = true
          while (pendingQueue.length > 0) {
            const queued = pendingQueue.shift()
            if (queued) {
              void channel.send({ type: 'broadcast', event: 'room', payload: queued })
            }
          }
        }
      })

      return {
        kind: 'supabase-eu',
        send(msg) {
          const msgId = nextMsgId()
          emitLocal(msg, msgId)
          const envelope = { __id: msgId, msg }
          if (isSubscribed) {
            void channel.send({ type: 'broadcast', event: 'room', payload: envelope })
          } else {
            pendingQueue.push(envelope)
            if (pendingQueue.length > 30) pendingQueue.shift()
          }
        },
        subscribe(onMessage) {
          handlers.add(onMessage)
          return () => {
            handlers.delete(onMessage)
          }
        },
        close() {
          pendingQueue.length = 0
          cleanupLocal()
          void supabase.removeChannel(channel)
        },
      }
    } catch {
      // Fall back gracefully to local bus
    }
  }

  return {
    kind: 'local-demo',
    send(msg) {
      emitLocal(msg, nextMsgId())
    },
    subscribe(onMessage) {
      handlers.add(onMessage)
      return () => {
        handlers.delete(onMessage)
      }
    },
    close: cleanupLocal,
  }
}
