import type { Metadata } from 'next'
import { SiteFrame } from '@/components/site/SiteFrame'
import { GradeScaleCalculator } from '@/components/site/GradeScaleCalculator'

export const metadata: Metadata = {
  title: 'Notenschlüssel-Rechner & Klassenspiegel (DE/AT/CH) | Schul-Assistent',
  description:
    'Kostenloser Notenschlüssel-Rechner für alle 9 Regionen in Deutschland, Österreich und der Schweiz inkl. anonymem Klassenspiegel und druckbarer DIN-A4-Übersicht.',
  keywords: [
    'Notenschlüssel',
    'Notenrechner',
    'Grundschule',
    'Klassenspiegel',
    'Bayern',
    'Österreich',
    'Schweiz',
    'Probearbeit',
  ],
  robots: { index: true, follow: true },
}

export default function NotenschluesselPage() {
  return (
    <SiteFrame context="configure">
      <div className="mx-auto max-w-5xl px-5 py-10 sm:px-8 sm:py-14 print:max-w-none print:p-0">
        <div className="no-print mb-8">
          <p className="eyebrow">KOSTENLOSES ALLTAGS-WERKZEUG · OHNE ANMELDUNG</p>
          <h1>Notenschlüssel &amp; anonymer Klassenspiegel</h1>
          <p className="mt-4 max-w-2xl text-base text-[#54504a] sm:text-lg">
            Berechne Richtwert-Notengrenzen für alle 9 DACH-Regionen (5 bis 100 Punkte) und werte
            Punktelisten anonym direkt im Browser aus – ohne Namen, ohne Schülerdaten, sofort
            S/W-drucktauglich.
          </p>
        </div>

        <GradeScaleCalculator />

        <nav
          aria-label="Weitere kostenlose Werkzeuge"
          className="no-print mt-10 flex flex-wrap gap-3 border-t border-[#dcd7cd] pt-6 text-sm"
        >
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
