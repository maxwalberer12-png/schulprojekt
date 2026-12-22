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
  SlidersHorizontal,
  FileDown,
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
    gradeSteps: ['1. Klasse', '2. Klasse', '3. Klasse', '4. Klasse'],
    badge: '58 Themen · AB I–III',
    desc: 'Rechenhäuser, Schüttelboxen, schriftliches Rechnen, Geometrie & Sachaufgaben',
    icon: Calculator,
    topBar: 'bg-blue-600',
    iconBg: 'bg-blue-600 text-white',
    badgeCls: 'bg-blue-100/80 text-blue-800',
  },
  {
    fach: 'Deutsch',
    title: 'Deutsch',
    grades: 'Klasse 1–4',
    gradeSteps: ['1. Klasse', '2. Klasse', '3. Klasse', '4. Klasse'],
    badge: '51 Typen · AB I–III',
    desc: 'Silben, Anlaute, Wortarten, Rechtschreibung, Literatur & Schreibkonferenz',
    icon: BookOpen,
    topBar: 'bg-emerald-600',
    iconBg: 'bg-emerald-600 text-white',
    badgeCls: 'bg-emerald-100/80 text-emerald-800',
  },
  {
    fach: 'Sachunterricht (HSU)',
    title: 'Sachunterricht (HSU)',
    grades: 'Klasse 1–4',
    gradeSteps: ['1. Klasse', '2. Klasse', '3. Klasse', '4. Klasse'],
    badge: '8 Schaubilder · 6 Lernbereiche',
    desc: 'Fahrrad, Bayernkarte, Ernährungspyramide, Wasserkreislauf, Wald & Stromkreis',
    icon: Compass,
    topBar: 'bg-amber-600',
    iconBg: 'bg-amber-600 text-white',
    badgeCls: 'bg-amber-100/80 text-amber-900',
  },
  {
    fach: 'Englisch',
    title: 'Englisch (en-GB)',
    grades: 'Klasse 3–4',
    gradeSteps: ['3. Klasse', '4. Klasse'],
    badge: '12 Themen · Listening & Dialoge',
    desc: 'Vokabel-Matching, Lückensätze, Reading, Mini-Dialoge & Teacher-Listening',
    icon: Languages,
    topBar: 'bg-violet-600',
    iconBg: 'bg-violet-600 text-white',
    badgeCls: 'bg-violet-100/80 text-violet-800',
  },
] as const

const WORKFLOW_HIGHLIGHTS = [
  {
    title: 'Differenzierung nach AB I–III',
    desc: 'Aufgaben nach Anforderungsbereichen (Üben, Entdecken, Knobeln) gezielt kombinieren und einzeln austauschen.',
    icon: SlidersHorizontal,
    iconCls: 'bg-blue-50 text-blue-700',
  },
  {
    title: 'Probearbeit & Notenschlüssel',
    desc: 'Automatische Punktevergabe pro Aufgabe, bayerischer Notenschlüssel, Punktespiegel und Unterschriftsfeld.',
    icon: ClipboardCheck,
    iconCls: 'bg-amber-50 text-amber-800',
  },
  {
    title: 'PDF-, S/W-Druck & Word-Export',
    desc: 'Kopierfester Schwarz-Weiß-Druck im DIN-A4-Satzspiegel, Lösungsblatt auf Knopfdruck und bearbeitbare .docx-Datei.',
    icon: FileDown,
    iconCls: 'bg-emerald-50 text-emerald-700',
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
    <section aria-label="Schnellstart Arbeitsblätter" className="space-y-8">
      {/* Ruhiger, klarer Hero-Bereich in Hell & Dunkel */}
      <div className="dashboard-hero rounded-2xl border p-6 sm:p-7 shadow-xs">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 border border-blue-200 px-3 py-1 text-[11px] font-semibold text-blue-700">
              <Sparkles className="w-3.5 h-3.5" />
              LehrplanPLUS Bayern · Druckfertiges DIN A4 &amp; Lösungen
            </div>
            <h1 className="text-2xl sm:text-[28px] font-bold tracking-tight text-slate-900 leading-tight">
              Arbeitsblätter &amp; Probearbeiten für die Grundschule
            </h1>
            <p className="text-sm text-slate-600 leading-relaxed">
              Wähle unten direkt ein Fach für den Schnellstart oder erstelle eine fertige Probearbeit mit automatischem Punkte- und Notenschlüssel.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <Link
              href="/dashboard/tool/aufgaben-differenziert"
              className="inline-flex items-center gap-2 rounded-xl bg-blue-600 hover:bg-blue-700 px-4 py-2.5 text-sm font-semibold text-white transition-colors shadow-xs"
            >
              <span>Neues Arbeitsblatt</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href="/dashboard/tool/aufgaben-differenziert?mode=probearbeit"
              className="inline-flex items-center gap-2 rounded-xl border border-gray-300 bg-white hover:bg-gray-50 px-4 py-2.5 text-sm font-semibold text-slate-800 transition-colors"
            >
              <ClipboardCheck className="w-4 h-4 text-amber-600" />
              <span>Probearbeit erstellen</span>
            </Link>
          </div>
        </div>
      </div>

      {/* 4 Fach-Direktstart-Karten */}
      <div className="space-y-3">
        <div className="flex items-baseline justify-between gap-2">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-500">
            Fach auswählen
          </h2>
          <span className="text-xs text-slate-500">Direktstart im Generator</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          {SUBJECT_CARDS.map(card => {
            const Icon = card.icon
            return (
              <Link
                key={card.fach}
                href={`/dashboard/tool/aufgaben-differenziert?fach=${encodeURIComponent(card.fach)}`}
                className="dashboard-subject-card group relative overflow-hidden rounded-2xl border p-5 transition-all flex flex-col justify-between gap-4"
              >
                <span
                  aria-hidden="true"
                  className={`absolute inset-x-0 top-0 h-1 ${card.topBar}`}
                />

                <div className="space-y-3 pt-0.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className={`inline-flex h-10 w-10 items-center justify-center rounded-xl shadow-xs ${card.iconBg}`}>
                      <Icon className="w-5 h-5" />
                    </span>
                    <span className="text-[11px] font-semibold text-slate-500">{card.grades}</span>
                  </div>

                  <div>
                    <h3 className="text-base font-bold text-slate-900 group-hover:text-blue-600 transition-colors">
                      {card.title}
                    </h3>
                    <p className="mt-1.5 text-xs text-slate-600 leading-relaxed">
                      {card.desc}
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-2 pt-2 border-t border-gray-100">
                  <span className={`rounded-full px-2.5 py-0.5 text-[10.5px] font-semibold ${card.badgeCls}`}>
                    {card.badge}
                  </span>
                  <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-blue-600 group-hover:translate-x-0.5 transition-all shrink-0" />
                </div>
              </Link>
            )
          })}
        </div>
      </div>

      {/* Zuletzt gespeicherte Arbeitsblätter (lokal im Browser) */}
      {recentDrafts.length > 0 && (
        <div className="dashboard-feature-card rounded-2xl border p-4 sm:p-5">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <FolderOpen className="w-4 h-4 text-blue-600" />
              <h2 className="text-sm font-bold text-slate-900">Zuletzt auf diesem Gerät</h2>
            </div>
            <Link
              href="/dashboard/tool/aufgaben-differenziert"
              className="text-xs font-semibold text-blue-600 hover:text-blue-700"
            >
              Im Generator öffnen →
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
            {recentDrafts.map(draft => (
              <Link
                key={draft.id}
                href="/dashboard/tool/aufgaben-differenziert"
                className="rounded-xl border border-gray-200 bg-white hover:border-blue-300 px-3 py-2.5 transition-colors flex flex-col gap-1"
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

      {/* Ausgewogene 3-Spalten-Übersicht statt leerem 1-Tool-Suchbereich */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {WORKFLOW_HIGHLIGHTS.map(item => {
          const Icon = item.icon
          return (
            <div
              key={item.title}
              className="dashboard-feature-card rounded-2xl border p-4 sm:p-5 flex items-start gap-3.5"
            >
              <span className={`inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${item.iconCls}`}>
                <Icon className="w-4 h-4" />
              </span>
              <div className="min-w-0">
                <h3 className="text-sm font-semibold text-slate-900">{item.title}</h3>
                <p className="mt-1 text-xs text-slate-600 leading-relaxed">{item.desc}</p>
              </div>
            </div>
          )
        })}
      </div>
    </section>
  )
}
