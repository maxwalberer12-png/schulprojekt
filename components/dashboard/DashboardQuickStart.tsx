'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import {
  Calculator,
  BookOpen,
  Compass,
  Languages,
  ClipboardCheck,
  FolderOpen,
  ArrowRight,
  Sparkles,
} from 'lucide-react'
import {
  defaultLocalWorksheetStore,
  type LocalWorksheetSummary,
} from '@/lib/localWorksheetStore'

const SUBJECT_CARDS = [
  {
    fach: 'Mathematik',
    title: 'Mathematik',
    grades: 'Klasse 1–4',
    badge: 'AB I–III · 50 Illustrationen',
    desc: 'Rechenhäuser, Schüttelboxen, schriftliches Rechnen, Geometrie & Sachaufgaben',
    icon: Calculator,
    accent: 'from-blue-50 to-indigo-50/60 border-blue-200/80 hover:border-blue-400',
    iconBg: 'bg-blue-600 text-white',
    badgeCls: 'bg-blue-100/80 text-blue-800',
  },
  {
    fach: 'Deutsch',
    title: 'Deutsch',
    grades: 'Klasse 1–4',
    badge: '51 Typen · AB I–III',
    desc: 'Silben, Anlaute, Wortarten, Rechtschreibung, Literatur & Schreibkonferenz',
    icon: BookOpen,
    accent: 'from-emerald-50 to-teal-50/60 border-emerald-200/80 hover:border-emerald-400',
    iconBg: 'bg-emerald-600 text-white',
    badgeCls: 'bg-emerald-100/80 text-emerald-800',
  },
  {
    fach: 'Sachunterricht (HSU)',
    title: 'Sachunterricht (HSU)',
    grades: 'Klasse 1–4',
    badge: '8 2D-Schaubilder · 6 Lernbereiche',
    desc: 'Fahrrad, Bayernkarte, Ernährungspyramide, Wasserkreislauf, Wald & Stromkreis',
    icon: Compass,
    accent: 'from-amber-50 to-orange-50/60 border-amber-200/80 hover:border-amber-400',
    iconBg: 'bg-amber-600 text-white',
    badgeCls: 'bg-amber-100/80 text-amber-900',
  },
  {
    fach: 'Englisch',
    title: 'Englisch (en-GB)',
    grades: 'Klasse 3–4',
    badge: '12 Themen · Listening & Dialoge',
    desc: 'Vokabel-Matching, Lückensätze, Reading, Mini-Dialoge & Teacher-Listening',
    icon: Languages,
    accent: 'from-violet-50 to-purple-50/60 border-violet-200/80 hover:border-violet-400',
    iconBg: 'bg-violet-600 text-white',
    badgeCls: 'bg-violet-100/80 text-violet-800',
  },
] as const

function formatShortDate(iso: string): string {
  const d = new Date(iso)
  if (!Number.isFinite(d.getTime())) return ''
  return d.toLocaleString('de-DE', {
    day: '2-digit',
    month: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  })
}

export function DashboardQuickStart() {
  const [recentDrafts, setRecentDrafts] = useState<LocalWorksheetSummary[]>([])

  useEffect(() => {
    let active = true
    defaultLocalWorksheetStore
      .listProjects()
      .then((items: LocalWorksheetSummary[]) => {
        if (active) setRecentDrafts(items.slice(0, 4))
      })
      .catch(() => {
        /* IndexedDB optional in private browsing */
      })
    return () => {
      active = false
    }
  }, [])

  return (
    <section aria-label="Schnellstart Arbeitsblätter" className="mb-10 space-y-6">
      {/* Haupt-Banner mit 1-Klick-Start für Übungsblatt & Probearbeit */}
      <div className="rounded-2xl border border-slate-200 bg-gradient-to-r from-slate-900 via-blue-950 to-slate-900 p-6 text-white shadow-sm">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-1.5 rounded-full bg-blue-900/90 border border-blue-400/40 px-3 py-1 text-[11px] font-semibold text-blue-100">
              <Sparkles className="w-3.5 h-3.5" />
              LehrplanPLUS Bayern · Druckfertiges DIN A4 &amp; Lösungen
            </div>
            <h1 className="text-2xl font-bold tracking-tight">
              Was möchtest du heute für deinen Unterricht erstellen?
            </h1>
            <p className="text-sm text-slate-300 max-w-2xl">
              Wähle direkt ein Fach oder starte eine Probearbeit mit automatischem Punkte- und Notenschlüssel.
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5 shrink-0">
            <Link
              href="/dashboard/tool/aufgaben-differenziert"
              className="inline-flex items-center gap-2 rounded-xl bg-blue-500 hover:bg-blue-400 px-4 py-2.5 text-sm font-semibold text-white transition-colors shadow-sm"
            >
              <span>Arbeitsblatt starten</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href="/dashboard/tool/aufgaben-differenziert?mode=probearbeit"
              className="inline-flex items-center gap-2 rounded-xl bg-amber-400 hover:bg-amber-300 px-4 py-2.5 text-sm font-bold text-slate-950 transition-colors shadow-sm"
            >
              <ClipboardCheck className="w-4 h-4 text-slate-900" />
              <span>Probearbeit erstellen</span>
            </Link>
          </div>
        </div>
      </div>

      {/* 4 Fach-Direktstart-Karten */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {SUBJECT_CARDS.map(card => {
          const Icon = card.icon
          return (
            <Link
              key={card.fach}
              href={`/dashboard/tool/aufgaben-differenziert?fach=${encodeURIComponent(card.fach)}`}
              className={`group rounded-2xl border bg-gradient-to-b p-4 transition-all hover:shadow-md flex flex-col justify-between gap-3 ${card.accent}`}
            >
              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className={`inline-flex h-10 w-10 items-center justify-center rounded-xl shadow-xs ${card.iconBg}`}>
                    <Icon className="w-5 h-5" />
                  </span>
                  <span className="text-[11px] font-semibold text-slate-600">{card.grades}</span>
                </div>
                <div>
                  <h2 className="text-base font-bold text-slate-900 group-hover:text-blue-700 transition-colors">
                    {card.title}
                  </h2>
                  <p className="mt-1 text-xs text-slate-600 leading-relaxed">{card.desc}</p>
                </div>
              </div>
              <div className="flex items-center justify-between gap-2 pt-1">
                <span className={`rounded-full px-2.5 py-0.5 text-[10.5px] font-semibold ${card.badgeCls}`}>
                  {card.badge}
                </span>
                <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-blue-600 group-hover:translate-x-0.5 transition-all shrink-0" />
              </div>
            </Link>
          )
        })}
      </div>

      {/* Zuletzt lokal gespeicherte Entwürfe (IndexedDB) */}
      {recentDrafts.length > 0 && (
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <FolderOpen className="w-4 h-4 text-blue-600" />
              <h2 className="text-sm font-bold text-slate-900">Zuletzt gespeicherte Arbeitsblätter</h2>
            </div>
            <Link
              href="/dashboard/tool/aufgaben-differenziert"
              className="text-xs font-semibold text-blue-600 hover:text-blue-700"
            >
              Alle im Generator öffnen →
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
            {recentDrafts.map(draft => (
              <Link
                key={draft.id}
                href="/dashboard/tool/aufgaben-differenziert"
                className="rounded-xl border border-slate-200 hover:border-blue-300 hover:bg-blue-50/40 px-3 py-2.5 transition-colors flex flex-col gap-1"
              >
                <span className="text-xs font-semibold text-slate-900 truncate">{draft.title}</span>
                <span className="text-[11px] text-slate-500">
                  Gespeichert: {formatShortDate(draft.updatedAt)}
                </span>
              </Link>
            ))}
          </div>
        </div>
      )}
    </section>
  )
}
