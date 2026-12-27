import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { CustomWordsStudioClient } from '@/components/site/CustomWordsStudioClient'
import { SubstitutePackClient } from '@/components/site/SubstitutePackClient'
import { WeeklyPlanBuilder } from '@/components/site/WeeklyPlanBuilder'
import { CorrectionDeskClient } from '@/components/site/CorrectionDeskClient'
import { LiveRoomHostClient } from '@/components/liveRoom/LiveRoomHostClient'
import { GradeScaleCalculator } from '@/components/site/GradeScaleCalculator'
import { BlankLineaturPrinter } from '@/components/site/BlankLineaturPrinter'

interface ToolMeta {
  eyebrow: string
  title: string
  description: string
}

const ATELIER_TOOLS: Record<string, ToolMeta> = {
  'eigene-woerter': {
    eyebrow: 'ATELIER · EIGENE INHALTE',
    title: 'Eigene Lernwörter & Texte',
    description:
      'Eigene Lernwörter, Vokabeln oder Lesetexte eingeben und sofort als Lineatur-Abschreibblatt, Silbenübung, Buchstabensalat, Suchsel, Lückentext oder Live-Quiz drucken.',
  },
  vertretung: {
    eyebrow: 'ATELIER · NOTFALLKNOPF',
    title: 'Vertretungspaket (20 Sekunden)',
    description:
      'Druckfertige 45- oder 90-Minuten-Vertretungsstunde für Klasse 1–4 mit Rechenkästchen, Grundschullineatur, Ankreuzkästchen und Lösungsblatt.',
  },
  wochenplan: {
    eyebrow: 'ATELIER · WOCHENPLAN',
    title: 'Wochenplan & Stationen-Laufzettel',
    description:
      '5-Tage-Wochenplan mit Pflicht- und Sternchenaufgaben sowie 1-Klick-Links in den Arbeitsblatt-Generator.',
  },
  korrektur: {
    eyebrow: 'ATELIER · KORREKTURHILFE',
    title: 'Atelier Korrektur',
    description:
      'Anonyme Stapelkorrektur für Probearbeiten, Diktate und Aufsätze mit DACH-Noten, Fehler-Heatmap, Rückmeldezetteln und 1-Klick-Förderblatt.',
  },
  lernraum: {
    eyebrow: 'ATELIER · KLASSENRAUM LIVE',
    title: 'Klassenraum Live',
    description:
      'Interaktives Lernquiz für Smartboard und Tablets – als kooperative Klassen-Mission, Lern-Duell oder serverlose Selbstlern-Station ohne Schülerkonten.',
  },
  notenschluessel: {
    eyebrow: 'ATELIER · BEWERTUNG',
    title: 'Notenschlüssel-Rechner (DACH)',
    description:
      'Punkte-Noten-Tabelle sofort für Deutschland (1–6), Österreich (1–5) und Schweiz (6–1) berechnen und drucken.',
  },
  lineatur: {
    eyebrow: 'ATELIER · SCHREIBPAPIER',
    title: 'Blanko-Lineatur-Drucker',
    description:
      'Grundschul-Lineaturen 1–4 und 5-mm-Karopapier maßhaltig als DIN-A4-Blatt drucken.',
  },
}

export async function generateMetadata({
  params,
}: {
  params: { slug: string }
}): Promise<Metadata> {
  const meta = ATELIER_TOOLS[params.slug]
  if (!meta) return { title: 'Werkzeug nicht gefunden' }
  return {
    title: `${meta.title} | Schul-Assistent Atelier`,
    description: meta.description,
  }
}

export default function AtelierToolPage({ params }: { params: { slug: string } }) {
  const meta = ATELIER_TOOLS[params.slug]
  if (!meta) {
    notFound()
  }

  return (
    <div className="mx-auto w-full max-w-6xl space-y-6 print:max-w-none print:space-y-0">
      <header className="no-print border-b border-[var(--atelier-border)] pb-4">
        <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-[var(--atelier-ink-soft)]">
          {meta.eyebrow}
        </p>
        <h1 className="mt-1 atelier-serif text-3xl font-normal tracking-tight text-[var(--atelier-ink)]">
          {meta.title}
        </h1>
        <p className="mt-1.5 max-w-3xl text-sm text-[var(--atelier-ink-soft)]">{meta.description}</p>
      </header>

      {params.slug === 'eigene-woerter' && <CustomWordsStudioClient />}
      {params.slug === 'vertretung' && <SubstitutePackClient />}
      {params.slug === 'wochenplan' && <WeeklyPlanBuilder />}
      {params.slug === 'korrektur' && <CorrectionDeskClient />}
      {params.slug === 'lernraum' && <LiveRoomHostClient />}
      {params.slug === 'notenschluessel' && <GradeScaleCalculator />}
      {params.slug === 'lineatur' && <BlankLineaturPrinter />}
    </div>
  )
}
