'use client'

import { useEffect, useId, useMemo, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import { ArrowRight, BookOpen, Compass, Search, Wrench, X } from 'lucide-react'
import { PUBLIC_TOPIC_CATALOG } from '@/lib/site/publicCatalog'
import { useModalFocusTrap } from '@/lib/useModalFocusTrap'

export interface CommandPaletteItem {
  id: string
  category: 'Werkzeuge' | 'Navigation' | 'Themen'
  title: string
  subtitle: string
  href: string
  keywords: string
}

const TOOL_COMMANDS: CommandPaletteItem[] = [
  {
    id: 'nav-dashboard',
    category: 'Navigation',
    title: 'Lichttisch',
    subtitle: 'Übersicht, Editionen & zuletzt bearbeitete Blätter',
    href: '/dashboard',
    keywords: 'start übersicht lichttisch dashboard home',
  },
  {
    id: 'tool-generator',
    category: 'Werkzeuge',
    title: 'Arbeitsblatt-Generator',
    subtitle: 'DIN-A4-Blätter & Probearbeiten für alle 4 Fächer',
    href: '/dashboard/tool/aufgaben-differenziert',
    keywords: 'generator arbeitsblatt probearbeit erstellen drucken pdf word',
  },
  {
    id: 'tool-eigene-woerter',
    category: 'Werkzeuge',
    title: 'Eigene Lernwörter & Texte',
    subtitle: 'Wörter, Vokabeln oder Text einfügen → Lineatur, Suchsel, Lückentext & Live-Quiz',
    href: '/werkzeuge/eigene-woerter',
    keywords: 'eigene wörter lernwörter vokabeln text lückentext abschreiben silben suchsel',
  },
  {
    id: 'tool-korrektur',
    category: 'Werkzeuge',
    title: 'Atelier Korrektur (Korrekturhilfe)',
    subtitle: 'Anonyme Stapelkorrektur, Diktat, Aufsatz & Rückmeldezettel',
    href: '/werkzeuge/korrektur',
    keywords: 'korrektur korrekturhilfe bewerten diktat aufsatz note förderblatt rückmeldezettel',
  },
  {
    id: 'tool-lernraum',
    category: 'Werkzeuge',
    title: 'Klassenraum Live (Lernraum)',
    subtitle: 'Interaktives Quiz wie Kahoot für Klasse 1–4 ohne Schülerkonten',
    href: '/lernraum',
    keywords: 'lernraum live quiz kahoot spiel klassenmission duell smartboard',
  },
  {
    id: 'tool-vertretung',
    category: 'Werkzeuge',
    title: 'Vertretungspaket (20 s)',
    subtitle: 'Sofort druckfertige 45- oder 90-Minuten-Vertretungsstunde',
    href: '/werkzeuge/vertretung',
    keywords: 'vertretung vertretungsstunde notfall 20 sekunden sofort',
  },
  {
    id: 'tool-wochenplan',
    category: 'Werkzeuge',
    title: 'Wochenplan & Stationen-Laufzettel',
    subtitle: '5-Tage-Wochenplan mit Pflicht- und Sternchenaufgaben',
    href: '/werkzeuge/wochenplan',
    keywords: 'wochenplan stationen freiarbeit laufzettel',
  },
  {
    id: 'tool-notenschluessel',
    category: 'Werkzeuge',
    title: 'Notenschlüssel-Rechner (DACH)',
    subtitle: 'Punkte-Noten-Tabelle für DE (1–6), AT (1–5) & CH (6–1)',
    href: '/werkzeuge/notenschluessel',
    keywords: 'notenschlüssel note punkte rechner bayern österreich schweiz',
  },
  {
    id: 'tool-lineatur',
    category: 'Werkzeuge',
    title: 'Blanko-Lineatur-Drucker',
    subtitle: 'Lineaturen 1–4 & 5-mm-Karopapier direkt als A4 drucken',
    href: '/werkzeuge/lineatur',
    keywords: 'lineatur schreibpapier karo linien blanko drucken',
  },
  {
    id: 'nav-katalog',
    category: 'Navigation',
    title: 'Themenkatalog (128 Themen)',
    subtitle: 'Alle Lehrplanthemen nach Fach und Klasse durchsuchen',
    href: '/arbeitsblatt',
    keywords: 'katalog themen übersicht lehrplan',
  },
  {
    id: 'nav-schulen',
    category: 'Navigation',
    title: 'Für Schulen & Schulleitung',
    subtitle: 'Datenschutz-Steckbrief, Lizenz-Ampel & Förderverein-Antrag',
    href: '/schulen',
    keywords: 'schule schulleitung förderverein lizenz datenschutz',
  },
]

export function buildCommandPaletteItems(inAtelier = false): CommandPaletteItem[] {
  const atelierMap: Record<string, string> = {
    '/werkzeuge/eigene-woerter': '/dashboard/werkzeug/eigene-woerter',
    '/werkzeuge/korrektur': '/dashboard/werkzeug/korrektur',
    '/lernraum': '/dashboard/werkzeug/lernraum',
    '/werkzeuge/vertretung': '/dashboard/werkzeug/vertretung',
    '/werkzeuge/wochenplan': '/dashboard/werkzeug/wochenplan',
    '/werkzeuge/notenschluessel': '/dashboard/werkzeug/notenschluessel',
    '/werkzeuge/lineatur': '/dashboard/werkzeug/lineatur',
  }
  const baseTools = inAtelier
    ? TOOL_COMMANDS.map(item => (atelierMap[item.href] ? { ...item, href: atelierMap[item.href] } : item))
    : TOOL_COMMANDS
  const topicItems: CommandPaletteItem[] = PUBLIC_TOPIC_CATALOG.map(entry => ({
    id: `topic-${entry.slug}`,
    category: 'Themen',
    title: entry.title,
    subtitle: `${entry.subject} · ${entry.grade}. Klasse`,
    href: entry.deepLink,
    keywords: `${entry.subject} ${entry.grade} klasse ${entry.keywords.join(' ')}`.toLowerCase(),
  }))
  return [...baseTools, ...topicItems]
}

export function filterCommandPaletteItems(
  items: CommandPaletteItem[],
  query: string,
  limit = 14
): CommandPaletteItem[] {
  const trimmed = query.trim().toLowerCase()
  if (!trimmed) {
    return items.filter(item => item.category !== 'Themen').slice(0, limit)
  }
  const tokens = trimmed.split(/\s+/).filter(Boolean)
  const scored: { item: CommandPaletteItem; score: number }[] = []
  for (let i = 0; i < items.length; i++) {
    const item = items[i]
    const titleLower = item.title.toLowerCase()
    const hay = `${titleLower} ${item.subtitle.toLowerCase()} ${item.keywords}`
    if (!tokens.every(tok => hay.includes(tok))) continue
    let score = 0
    if (titleLower.includes(trimmed)) score += 10
    if (titleLower.startsWith(trimmed)) score += 6
    if (item.category === 'Werkzeuge') score += 4
    if (item.category === 'Navigation') score += 2
    scored.push({ item, score })
  }
  scored.sort((a, b) => b.score - a.score)
  return scored.slice(0, limit).map(entry => entry.item)
}

export interface CommandPaletteProps {
  open: boolean
  onClose: () => void
  inAtelier?: boolean
}

export function CommandPalette({ open, onClose, inAtelier = false }: CommandPaletteProps) {
  const router = useRouter()
  const titleId = useId()
  const inputRef = useRef<HTMLInputElement | null>(null)
  const [query, setQuery] = useState('')
  const [activeIndex, setActiveIndex] = useState(0)

  const dialogRef = useRef<HTMLDivElement | null>(null)
  const listboxId = useId()
  useModalFocusTrap(open, dialogRef, onClose)
  const allItems = useMemo(() => buildCommandPaletteItems(inAtelier), [inAtelier])
  const results = useMemo(() => filterCommandPaletteItems(allItems, query, 14), [allItems, query])

  useEffect(() => {
    if (!open) return
    setQuery('')
    setActiveIndex(0)
    const id = window.requestAnimationFrame(() => {
      inputRef.current?.focus()
    })
    return () => window.cancelAnimationFrame(id)
  }, [open])

  useEffect(() => {
    setActiveIndex(0)
  }, [query])

  useEffect(() => {
    if (!open) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        onClose()
        return
      }
      if (event.key === 'ArrowDown') {
        event.preventDefault()
        setActiveIndex(prev => (results.length > 0 ? (prev + 1) % results.length : 0))
        return
      }
      if (event.key === 'ArrowUp') {
        event.preventDefault()
        setActiveIndex(prev => (results.length > 0 ? (prev - 1 + results.length) % results.length : 0))
        return
      }
      if (event.key === 'Enter' && results[activeIndex]) {
        event.preventDefault()
        const target = results[activeIndex]
        onClose()
        router.push(target.href)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [open, results, activeIndex, onClose, router])

  if (!open) return null

  return (
    <div
      data-command-palette="true"
      className="no-print fixed inset-0 z-50 flex items-start justify-center bg-black/45 px-4 pt-[12vh] backdrop-blur-[2px]"
      onClick={onClose}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="w-full max-w-xl overflow-hidden rounded-2xl border border-[#c5bfb3] bg-[#faf8f4] text-[#14161a] shadow-2xl"
        onClick={event => event.stopPropagation()}
      >
        <div className="flex items-center gap-3 border-b border-[#dfdad0] bg-white px-4 py-3">
          <Search className="h-4 w-4 shrink-0 text-[#54504a]" aria-hidden="true" />
          <label id={titleId} htmlFor="command-palette-input" className="sr-only">
            Schnellsuche über Werkzeuge und Themen
          </label>
          <input
            ref={inputRef}
            id="command-palette-input"
            data-command-palette-input="true"
            role="combobox"
            aria-expanded="true"
            aria-controls={listboxId}
            aria-activedescendant={results[activeIndex] ? `cp-opt-${results[activeIndex].id}` : undefined}
            type="text"
            value={query}
            onChange={event => setQuery(event.target.value)}
            placeholder="Thema, Fach oder Werkzeug suchen … (z. B. Einmaleins, Wortarten, Korrektur, Lernraum)"
            className="w-full bg-transparent text-sm text-[#14161a] placeholder:text-[#5f5a53] focus:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Schnellsuche schließen"
            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-[#54504a] hover:bg-[#ece7dd] hover:text-[#14161a]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <ul
          id={listboxId}
          role="listbox"
          aria-label="Suchergebnisse"
          className="max-h-[55vh] overflow-y-auto p-2 space-y-0.5"
        >
          {results.length === 0 ? (
            <li className="px-4 py-8 text-center text-sm text-[#54504a]">
              Keine Treffer für „{query}“. Versuche ein Fach, eine Klasse oder ein Werkzeug.
            </li>
          ) : (
            results.map((item, idx) => {
              const selected = idx === activeIndex
              const Icon =
                item.category === 'Werkzeuge'
                  ? Wrench
                  : item.category === 'Navigation'
                    ? Compass
                    : BookOpen
              return (
                <li
                  key={item.id}
                  id={`cp-opt-${item.id}`}
                  role="option"
                  aria-selected={selected}
                >
                  <button
                    type="button"
                    tabIndex={-1}
                    onMouseEnter={() => setActiveIndex(idx)}
                    onClick={() => {
                      onClose()
                      router.push(item.href)
                    }}
                    className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition-colors ${
                      selected
                        ? 'bg-[#14161a] text-[#faf8f4]'
                        : 'text-[#14161a] hover:bg-[#ece7dd]'
                    }`}
                  >
                    <Icon
                      className={`h-4 w-4 shrink-0 ${selected ? 'text-[#faf8f4]' : 'text-[#1d3c6a]'}`}
                      aria-hidden="true"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold">{item.title}</p>
                      <p
                        className={`truncate text-xs ${
                          selected ? 'text-[#dcd7cd]' : 'text-[#54504a]'
                        }`}
                      >
                        {item.subtitle}
                      </p>
                    </div>
                    <span
                      className={`hidden sm:inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${
                        selected
                          ? 'bg-white/15 text-[#faf8f4]'
                          : 'bg-[#ece7dd] text-[#54504a]'
                      }`}
                    >
                      {item.category}
                    </span>
                    <ArrowRight
                      className={`h-3.5 w-3.5 shrink-0 ${
                        selected ? 'opacity-100' : 'opacity-30'
                      }`}
                      aria-hidden="true"
                    />
                  </button>
                </li>
              )
            })
          )}
        </ul>

        <div className="flex items-center justify-between border-t border-[#dfdad0] bg-[#ece7dd]/60 px-4 py-2 text-[11px] text-[#54504a]">
          <span>↑↓ Auswählen · Enter Öffnen · Esc Schließen</span>
          <span className="font-mono tabular-nums">{allItems.length} Einträge</span>
        </div>
      </div>
    </div>
  )
}
