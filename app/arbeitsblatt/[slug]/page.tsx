import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { ArrowLeft, ArrowRight, ArrowUpRight, CheckCircle2 } from 'lucide-react'
import { SiteFrame } from '@/components/site/SiteFrame'
import {
  PUBLIC_TOPIC_CATALOG,
  getPublicTopicBySlug,
  type PublicTopicEntry,
} from '@/lib/site/publicCatalog'

interface PageProps {
  params: { slug: string }
}

function formatGradeLabel(entry: PublicTopicEntry): string {
  if (entry.grades && entry.grades.length > 1) {
    const sorted = [...entry.grades].sort((a, b) => a - b)
    return `Klasse ${sorted[0]}–${sorted[sorted.length - 1]}`
  }
  return `Klasse ${entry.grade}`
}

function getDidacticNote(entry: PublicTopicEntry): string {
  if (entry.subjectSlug === 'mathe') {
    return 'Die Aufgaben werden deterministisch und rechnerisch geprüft erzeugt. Jedes Blatt lässt sich druckfertig in DIN A4 mit sauberem Rechenraum und separatem Lösungsblatt zusammenstellen.'
  }
  if (entry.subjectSlug === 'deutsch') {
    return 'Aufgaben in Deutsch berücksichtigen altersgerechte Lineaturen für die jeweilige Jahrgangsstufe und klare Arbeitsaufträge für selbstständiges Üben, Hausaufgaben oder die Wochenplanarbeit.'
  }
  if (entry.subjectSlug === 'hsu') {
    return 'Strukturierte Sachunterrichts-Aufgaben unterstützen beim Sichern von Grundwissen, beim Vergleichen und beim sprachsensiblen Erschließen zentraler Sachthemen der Grundschule.'
  }
  return 'Alle Englisch-Aufgaben folgen britischem Schulenglisch (en-GB) und trainieren alltagsnahen Wortschatz, einfache Satzmuster sowie Hör- und Leseverständnis.'
}

function getRelatedTopics(current: PublicTopicEntry, limit = 4): PublicTopicEntry[] {
  const sameSubject = PUBLIC_TOPIC_CATALOG.filter(
    (entry) => entry.subjectSlug === current.subjectSlug && entry.slug !== current.slug
  )
  const sameGrade = sameSubject.filter((entry) => entry.grade === current.grade)
  const otherGrade = sameSubject.filter((entry) => entry.grade !== current.grade)
  return [...sameGrade, ...otherGrade].slice(0, limit)
}

export function generateStaticParams() {
  return PUBLIC_TOPIC_CATALOG.map((entry) => ({
    slug: entry.slug,
  }))
}

export function generateMetadata({ params }: PageProps): Metadata {
  const entry = getPublicTopicBySlug(params.slug)
  if (!entry) {
    return {
      title: 'Thema nicht gefunden | Schul-Assistent',
      robots: { index: false, follow: false },
    }
  }

  const gradeText = formatGradeLabel(entry)
  return {
    title: `${entry.title} – ${entry.subject} ${gradeText} Arbeitsblatt | Schul-Assistent`,
    description: `${entry.shortDescription} Jetzt für ${gradeText} im Lehrmittel-Atelier als druckfertiges DIN-A4-Arbeitsblatt mit Lösungsblatt erstellen.`,
    keywords: [entry.title, entry.subject, gradeText, 'Arbeitsblatt', 'Grundschule', ...entry.keywords.slice(0, 6)],
    robots: { index: true, follow: true },
  }
}

export default function ArbeitsblattDetailPage({ params }: PageProps) {
  const entry = getPublicTopicBySlug(params.slug)
  if (!entry) {
    notFound()
  }

  const gradeLabel = formatGradeLabel(entry)
  const related = getRelatedTopics(entry, 4)

  return (
    <SiteFrame context="learn">
      <div className="mx-auto max-w-4xl px-5 py-10 sm:px-8 sm:py-14">
        {/* Breadcrumb */}
        <nav aria-label="Brotkrümel-Navigation" className="mb-6 flex flex-wrap items-center gap-2 text-xs text-[#7a746c]">
          <a href="/" className="hover:text-[#14161a]">Start</a>
          <span aria-hidden="true">/</span>
          <a href="/arbeitsblatt" className="hover:text-[#14161a]">Arbeitsblätter</a>
          <span aria-hidden="true">/</span>
          <span className="text-[#54504a]">{entry.subject}</span>
        </nav>

        {/* Kopfbereich */}
        <header className="border-b border-[#dcd7cd] pb-8">
          <div className="mb-4 flex flex-wrap items-center gap-2">
            <span className="rounded bg-[#14161a] px-2.5 py-1 font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[#faf8f4]">
              {entry.subject}
            </span>
            <span className="rounded border border-[#c5bfb3] bg-[#faf8f4] px-2.5 py-1 font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[#14161a]">
              {gradeLabel}
            </span>
          </div>

          <h1>{entry.title}</h1>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-[#54504a] sm:text-lg">
            {entry.shortDescription}
          </p>

          <div className="mt-6 flex flex-wrap items-center gap-4">
            <a href={entry.deepLink} className="button inline-flex items-center gap-2">
              Jetzt im Atelier erstellen
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </a>
            <a
              href="/arbeitsblatt"
              className="inline-flex min-h-[44px] items-center gap-1.5 text-sm font-semibold text-[#54504a] hover:text-[#14161a]"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              Alle Themen ansehen
            </a>
          </div>
          <p className="mt-3 text-xs text-[#7a746c]">
            Ohne Anmeldung im Atelier öffnen · DIN A4, S/W-drucktauglich, keine Schülerdaten erforderlich.
          </p>
        </header>

        {/* Inhaltliche Details */}
        <div className="mt-8 grid gap-6 md:grid-cols-2">
          <section className="rounded-xl border border-[#dcd7cd] bg-[#faf8f4] p-6">
            <h2 className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#7a746c]" style={{ fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace', letterSpacing: '0.14em' }}>
              Didaktische Einordnung
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#14161a]">
              {getDidacticNote(entry)}
            </p>
            {entry.competenceRef && (
              <div className="mt-4 border-t border-[#dcd7cd] pt-4">
                <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-[#7a746c]">
                  Kompetenzbezug
                </p>
                <p className="mt-1 text-sm font-medium text-[#14161a]">
                  {entry.competenceRef}
                </p>
              </div>
            )}
          </section>

          <section className="rounded-xl border border-[#dcd7cd] bg-[#faf8f4] p-6">
            <h2 className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#7a746c]" style={{ fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace', letterSpacing: '0.14em' }}>
              Verfügbare Aufgabentypen ({entry.taskTypes.length})
            </h2>
            <ul className="mt-3 space-y-2.5 text-sm text-[#14161a]">
              {entry.taskTypes.map((taskType) => (
                <li key={taskType} className="flex items-start gap-2.5">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 flex-shrink-0 text-[#b83724]" aria-hidden="true" />
                  <span>{taskType}</span>
                </li>
              ))}
            </ul>
          </section>
        </div>

        {/* Nützliche Gratis-Werkzeuge */}
        <section className="mt-8 rounded-xl border border-[#c5bfb3] bg-[#ebe6dc]/60 p-5 sm:flex sm:items-center sm:justify-between sm:gap-4">
          <div>
            <p className="text-sm font-semibold text-[#14161a]">
              Passende Werkzeuge für den Unterrichtsalltag
            </p>
            <p className="mt-0.5 text-xs text-[#54504a]">
              Blanko-Lineatur, Rechenkaros, Notenschlüssel und Vertretungspakete – direkt nutzbar ohne Konto.
            </p>
          </div>
          <div className="mt-3 flex flex-wrap gap-2 sm:mt-0">
            <a
              href="/werkzeuge/lineatur"
              className="rounded-md border border-[#c5bfb3] bg-white px-3 py-1.5 text-xs font-semibold text-[#14161a] hover:border-[#14161a]"
            >
              Lineatur &amp; Karos
            </a>
            <a
              href="/werkzeuge/notenschluessel"
              className="rounded-md border border-[#c5bfb3] bg-white px-3 py-1.5 text-xs font-semibold text-[#14161a] hover:border-[#14161a]"
            >
              Notenschlüssel
            </a>
            <a
              href="/werkzeuge/vertretung"
              className="rounded-md border border-[#c5bfb3] bg-white px-3 py-1.5 text-xs font-semibold text-[#14161a] hover:border-[#14161a]"
            >
              Vertretung
            </a>
          </div>
        </section>

        {/* 4 verwandte Themen */}
        {related.length > 0 && (
          <section aria-labelledby="verwandte-themen-heading" className="mt-12 border-t border-[#dcd7cd] pt-8">
            <h2 id="verwandte-themen-heading" className="text-2xl">
              Verwandte Themen in {entry.subject}
            </h2>
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              {related.map((item) => (
                <a
                  key={item.slug}
                  href={`/arbeitsblatt/${item.slug}`}
                  className="group flex flex-col justify-between rounded-xl border border-[#dcd7cd] bg-[#faf8f4] p-5 transition-colors hover:border-[#14161a] hover:bg-white"
                >
                  <div>
                    <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[#7a746c]">
                      {item.subject} · {formatGradeLabel(item)}
                    </p>
                    <h3 className="mt-1.5 text-base font-semibold text-[#14161a] group-hover:text-[#b83724]">
                      {item.title}
                    </h3>
                    <p className="mt-1.5 text-sm text-[#54504a]">{item.shortDescription}</p>
                  </div>
                  <span className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-[#14161a]">
                    Thema öffnen
                    <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                  </span>
                </a>
              ))}
            </div>
          </section>
        )}
      </div>
    </SiteFrame>
  )
}
