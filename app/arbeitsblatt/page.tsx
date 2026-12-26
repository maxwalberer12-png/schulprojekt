import type { Metadata } from 'next'
import { SiteFrame } from '@/components/site/SiteFrame'
import { PublicCatalogIndexClient } from '@/components/site/PublicCatalogIndexClient'
import { PUBLIC_TOPIC_CATALOG, getPublicTopicStats } from '@/lib/site/publicCatalog'

export const metadata: Metadata = {
  title: 'Arbeitsblätter nach Thema (Klasse 1–4) | Schul-Assistent',
  description:
    'Durchsuchbarer Themenkatalog für Grundschul-Arbeitsblätter in Mathematik, Deutsch, Sachunterricht (HSU) und Englisch (Klasse 1–4) – direkt im Lehrmittel-Atelier erstellbar.',
  keywords: [
    'Arbeitsblätter Grundschule',
    'Themenkatalog',
    'Mathematik',
    'Deutsch',
    'Sachunterricht',
    'HSU',
    'Englisch',
    'Klasse 1-4',
  ],
  robots: { index: true, follow: true },
}

export default function ArbeitsblattIndexPage() {
  const stats = getPublicTopicStats()

  return (
    <SiteFrame context="learn">
      <div className="mx-auto max-w-6xl px-5 py-10 sm:px-8 sm:py-14">
        <header className="mb-8 max-w-3xl">
          <p className="eyebrow">THEMENKATALOG · KLASSE 1 BIS 4</p>
          <h1>Arbeitsblätter nach Thema finden</h1>
          <p className="mt-4 text-base text-[#54504a] sm:text-lg">
            Alle {stats.total} Lehrplanthemen aus Mathematik, Deutsch, Sachunterricht (HSU) und
            Englisch (en-GB) im Überblick. Thema wählen, Kompetenzbezug prüfen und direkt mit
            passenden Aufgabenformaten im Lehrmittel-Atelier starten.
          </p>
        </header>

        <PublicCatalogIndexClient entries={PUBLIC_TOPIC_CATALOG} stats={stats} />

        <nav
          aria-label="Kostenlose Werkzeuge für den Schulalltag"
          className="mt-12 flex flex-wrap gap-3 border-t border-[#dcd7cd] pt-6 text-sm"
        >
          <a
            href="/werkzeuge/notenschluessel"
            className="rounded-lg border border-[#c5bfb3] bg-[#faf8f4] px-4 py-2.5 font-semibold text-[#14161a] hover:border-[#14161a]"
          >
            Notenschlüssel-Rechner →
          </a>
          <a
            href="/werkzeuge/lineatur"
            className="rounded-lg border border-[#c5bfb3] bg-[#faf8f4] px-4 py-2.5 font-semibold text-[#14161a] hover:border-[#14161a]"
          >
            Blanko-Lineatur &amp; Rechenkaros →
          </a>
          <a
            href="/werkzeuge/vertretung"
            className="rounded-lg border border-[#c5bfb3] bg-[#faf8f4] px-4 py-2.5 font-semibold text-[#14161a] hover:border-[#14161a]"
          >
            Vertretungsstunden-Notfallknopf →
          </a>
        </nav>
      </div>
    </SiteFrame>
  )
}
