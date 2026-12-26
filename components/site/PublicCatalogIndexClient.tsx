'use client'

import { useMemo, useState } from 'react'
import { ArrowRight, RotateCcw, Search } from 'lucide-react'
import type {
  PublicSubjectSlug,
  PublicTopicEntry,
  PublicTopicStats,
} from '@/lib/site/publicCatalog'

type SubjectFilter = 'all' | PublicSubjectSlug
type GradeFilter = 'all' | 1 | 2 | 3 | 4

interface PublicCatalogIndexClientProps {
  entries: PublicTopicEntry[]
  stats: PublicTopicStats
}

function formatGradeBadge(entry: PublicTopicEntry): string {
  if (entry.grades && entry.grades.length > 1) {
    const sorted = [...entry.grades].sort((a, b) => a - b)
    return `Kl. ${sorted[0]}–${sorted[sorted.length - 1]}`
  }
  return `Kl. ${entry.grade}`
}

export function PublicCatalogIndexClient({
  entries,
  stats,
}: PublicCatalogIndexClientProps) {
  const [subject, setSubject] = useState<SubjectFilter>('all')
  const [grade, setGrade] = useState<GradeFilter>('all')
  const [query, setQuery] = useState<string>('')

  const subjectTabs: { id: SubjectFilter; label: string; count: number }[] = [
    { id: 'all', label: 'Alle', count: stats.total },
    { id: 'mathe', label: 'Mathematik', count: stats.mathe },
    { id: 'deutsch', label: 'Deutsch', count: stats.deutsch },
    { id: 'hsu', label: 'Sachunterricht / HSU', count: stats.hsu },
    { id: 'englisch', label: 'Englisch', count: stats.englisch },
  ]

  const normalizedQuery = query.trim().toLowerCase()

  const filteredEntries = useMemo(() => {
    return entries.filter((entry) => {
      if (subject !== 'all' && entry.subjectSlug !== subject) {
        return false
      }
      if (grade !== 'all') {
        const matchesGrade = entry.grades
          ? entry.grades.includes(grade)
          : entry.grade === grade
        if (!matchesGrade) return false
      }
      if (normalizedQuery) {
        const haystack = [
          entry.title,
          entry.subject,
          entry.shortDescription,
          entry.competenceRef,
          ...entry.taskTypes,
          ...entry.keywords,
        ]
          .join(' ')
          .toLowerCase()
        const terms = normalizedQuery.split(/\s+/).filter(Boolean)
        for (const term of terms) {
          if (!haystack.includes(term)) return false
        }
      }
      return true
    })
  }, [entries, subject, grade, normalizedQuery])

  const hasFilters = subject !== 'all' || grade !== 'all' || query.trim() !== ''

  const resetFilters = () => {
    setSubject('all')
    setGrade('all')
    setQuery('')
  }

  return (
    <div className="space-y-8">
      {/* Zähler-Übersicht */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
        <div className="rounded-lg border border-[#c5bfb3] bg-[#faf8f4] p-3.5">
          <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#7a746c]">
            Gesamt
          </p>
          <p className="mt-1 text-2xl font-bold tabular-nums text-[#14161a]">
            {stats.total}
          </p>
        </div>
        <div className="rounded-lg border border-[#dcd7cd] bg-[#faf8f4] p-3.5">
          <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#7a746c]">
            Mathematik
          </p>
          <p className="mt-1 text-2xl font-bold tabular-nums text-[#14161a]">
            {stats.mathe}
          </p>
        </div>
        <div className="rounded-lg border border-[#dcd7cd] bg-[#faf8f4] p-3.5">
          <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#7a746c]">
            Deutsch
          </p>
          <p className="mt-1 text-2xl font-bold tabular-nums text-[#14161a]">
            {stats.deutsch}
          </p>
        </div>
        <div className="rounded-lg border border-[#dcd7cd] bg-[#faf8f4] p-3.5">
          <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#7a746c]">
            HSU / Sachunterricht
          </p>
          <p className="mt-1 text-2xl font-bold tabular-nums text-[#14161a]">
            {stats.hsu}
          </p>
        </div>
        <div className="col-span-2 rounded-lg border border-[#dcd7cd] bg-[#faf8f4] p-3.5 sm:col-span-1">
          <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#7a746c]">
            Englisch
          </p>
          <p className="mt-1 text-2xl font-bold tabular-nums text-[#14161a]">
            {stats.englisch}
          </p>
        </div>
      </div>

      {/* Filter-Steuerung */}
      <section
        aria-label="Themenkatalog filtern"
        className="rounded-xl border border-[#c5bfb3] bg-[#faf8f4] p-4 sm:p-5 space-y-4"
      >
        {/* Fach-Tabs */}
        <div
          className="flex flex-wrap gap-2"
          role="tablist"
          aria-label="Nach Fach filtern"
        >
          {subjectTabs.map((tab) => {
            const active = subject === tab.id
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSubject(tab.id)}
                className={`inline-flex items-center gap-2 rounded-lg border px-3.5 py-2 text-xs font-semibold transition-colors sm:text-sm ${
                  active
                    ? 'border-[#14161a] bg-[#14161a] text-[#faf8f4]'
                    : 'border-[#dcd7cd] bg-white text-[#54504a] hover:border-[#14161a] hover:text-[#14161a]'
                }`}
              >
                <span>{tab.label}</span>
                <span
                  className={`font-mono text-[11px] tabular-nums ${
                    active ? 'text-[#dcd7cd]' : 'text-[#7a746c]'
                  }`}
                >
                  {tab.count}
                </span>
              </button>
            )
          })}
        </div>

        {/* Klassen-Filter & Live-Suche */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div
            className="flex flex-wrap items-center gap-1.5"
            role="group"
            aria-label="Nach Klasse filtern"
          >
            <button
              type="button"
              onClick={() => setGrade('all')}
              aria-pressed={grade === 'all'}
              className={`rounded-md border px-3 py-2 text-xs font-semibold transition-colors ${
                grade === 'all'
                  ? 'border-[#b83724] bg-[#b83724] text-white'
                  : 'border-[#dcd7cd] bg-white text-[#54504a] hover:border-[#14161a]'
              }`}
            >
              Alle Kl.
            </button>
            {([1, 2, 3, 4] as const).map((g) => (
              <button
                key={g}
                type="button"
                onClick={() => setGrade(g)}
                aria-pressed={grade === g}
                className={`rounded-md border px-3 py-2 text-xs font-semibold transition-colors ${
                  grade === g
                    ? 'border-[#b83724] bg-[#b83724] text-white'
                    : 'border-[#dcd7cd] bg-white text-[#54504a] hover:border-[#14161a]'
                }`}
              >
                Kl. {g}
              </button>
            ))}
          </div>

          <div className="relative flex-1">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#7a746c]"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Thema, Aufgabentyp oder Kompetenz suchen …"
              aria-label="Themen durchsuchen"
              className="w-full rounded-lg border border-[#c5bfb3] bg-white py-2 pl-9 pr-3 text-sm text-[#14161a] placeholder:text-[#7a746c] focus:border-[#14161a] focus:outline-none"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#54504a]">
          <p>
            <strong className="tabular-nums text-[#14161a]">
              {filteredEntries.length}
            </strong>{' '}
            von {stats.total} Themen angezeigt
          </p>
          {hasFilters && (
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex items-center gap-1 font-semibold text-[#b83724] hover:underline"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              Filter zurücksetzen
            </button>
          )}
        </div>
      </section>

      {/* Ergebnis-Karten */}
      {filteredEntries.length === 0 ? (
        <div className="rounded-xl border border-dashed border-[#c5bfb3] bg-[#faf8f4] p-10 text-center">
          <p className="text-base font-semibold text-[#14161a]">
            Keine passenden Themen gefunden.
          </p>
          <p className="mt-1 text-sm text-[#54504a]">
            Passe den Suchbegriff oder die Filter für Fach und Klassenstufe an.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="mt-4 inline-flex items-center gap-2 rounded-lg border border-[#14161a] bg-white px-4 py-2 text-sm font-semibold text-[#14161a] hover:bg-[#f4f1ea]"
          >
            Alle {stats.total} Themen anzeigen
          </button>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filteredEntries.map((entry) => (
            <a
              key={entry.slug}
              href={`/arbeitsblatt/${entry.slug}`}
              className="group flex h-full flex-col justify-between rounded-xl border border-[#dcd7cd] bg-[#faf8f4] p-5 transition-colors hover:border-[#14161a] hover:bg-white"
            >
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[#b83724]">
                    {entry.subject}
                  </span>
                  <span className="rounded border border-[#dcd7cd] bg-white px-2 py-0.5 font-mono text-[10px] font-semibold text-[#54504a]">
                    {formatGradeBadge(entry)}
                  </span>
                </div>
                <h2 className="mt-2.5 text-lg font-semibold leading-snug text-[#14161a] group-hover:text-[#b83724]" style={{ fontFamily: 'SiteSans, system-ui, sans-serif', letterSpacing: '-0.015em' }}>
                  {entry.title}
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-[#54504a]">
                  {entry.shortDescription}
                </p>
              </div>

              <div className="mt-4 space-y-3 border-t border-[#ebe6dc] pt-3">
                {entry.taskTypes.length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    {entry.taskTypes.slice(0, 3).map((type) => (
                      <span
                        key={type}
                        className="rounded bg-[#ebe6dc] px-2 py-0.5 text-[11px] font-medium text-[#54504a]"
                      >
                        {type}
                      </span>
                    ))}
                    {entry.taskTypes.length > 3 && (
                      <span className="rounded bg-[#ebe6dc] px-2 py-0.5 text-[11px] font-medium text-[#7a746c]">
                        +{entry.taskTypes.length - 3}
                      </span>
                    )}
                  </div>
                )}
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#14161a]">
                  Details &amp; Generator
                  <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                </span>
              </div>
            </a>
          ))}
        </div>
      )}
    </div>
  )
}
