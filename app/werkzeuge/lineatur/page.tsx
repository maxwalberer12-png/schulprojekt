import type { Metadata } from 'next'
import { SiteFrame } from '@/components/site/SiteFrame'
import { BlankLineaturPrinter } from '@/components/site/BlankLineaturPrinter'

export const metadata: Metadata = {
  title: 'Blanko-Lineatur & Rechenkaros (DIN A4 drucken) | Schul-Assistent',
  description:
    'Kostenloser DIN-A4-Drucker für Grundschul-Lineatur 1 bis 4 (optional mit Schreibhaus) sowie exakte Rechenkaros in 5 mm und 7 mm. Sofort S/W-drucktauglich ohne Anmeldung.',
  keywords: [
    'Lineatur 1',
    'Lineatur 2',
    'Lineatur 3',
    'Lineatur 4',
    'Rechenkaros 5mm',
    'Rechenkaros 7mm',
    'Schreibpapier Grundschule',
    'DIN A4 drucken',
  ],
  robots: { index: true, follow: true },
}

export default function LineaturPage() {
  return (
    <SiteFrame context="configure">
      <div className="mx-auto max-w-5xl px-5 py-10 sm:px-8 sm:py-14 print:max-w-none print:p-0">
        <div className="no-print mb-8">
          <p className="eyebrow">KOSTENLOSES ALLTAGS-WERKZEUG · DIN A4</p>
          <h1>Blanko-Lineatur &amp; Rechenkaros drucken</h1>
          <p className="mt-4 max-w-2xl text-base text-[#54504a] sm:text-lg">
            Schreibpapier in Lineatur 1 bis 4 (mit oder ohne Schreibhaus) sowie maßgenaue
            Rechenkaros in 5&nbsp;mm und 7&nbsp;mm. Direkt im Browser konfigurieren und als PDF oder
            auf Papier drucken.
          </p>
        </div>

        <BlankLineaturPrinter />

        <nav
          aria-label="Weitere kostenlose Werkzeuge"
          className="no-print mt-10 flex flex-wrap gap-3 border-t border-[#dcd7cd] pt-6 text-sm"
        >
          <a
            href="/werkzeuge/notenschluessel"
            className="rounded-lg border border-[#c5bfb3] bg-[#faf8f4] px-4 py-2.5 font-semibold text-[#14161a] hover:border-[#14161a]"
          >
            Notenschlüssel-Rechner →
          </a>
          <a
            href="/werkzeuge/vertretung"
            className="rounded-lg border border-[#c5bfb3] bg-[#faf8f4] px-4 py-2.5 font-semibold text-[#14161a] hover:border-[#14161a]"
          >
            Vertretungsstunden-Notfallknopf →
          </a>
          <a
            href="/arbeitsblatt"
            className="rounded-lg border border-[#c5bfb3] bg-[#faf8f4] px-4 py-2.5 font-semibold text-[#14161a] hover:border-[#14161a]"
          >
            Alle Themen-Arbeitsblätter →
          </a>
        </nav>
      </div>
    </SiteFrame>
  )
}
