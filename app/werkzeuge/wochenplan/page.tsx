import type { Metadata } from 'next'
import { SiteFrame } from '@/components/site/SiteFrame'
import { WeeklyPlanBuilder } from '@/components/site/WeeklyPlanBuilder'

export const metadata: Metadata = {
  title: '5-Tage-Wochenplan & Laufzettel (Klasse 1–4) | Schul-Assistent',
  description:
    'Erstelle einen druckfertigen DIN-A4-Wochenplan oder Stationen-Laufzettel für Klasse 1 bis 4 mit Pflicht- und Sternchenaufgaben, Selbsteinschätzung und direkten Atelier-Links.',
  keywords: [
    'Wochenplan Grundschule',
    'Stationen-Laufzettel',
    'Wochenplan Vorlage drucken',
    'Klasse 1-4 Wochenplan',
    'Pflicht und Sternchenaufgaben',
  ],
  robots: { index: true, follow: true },
}

export default function WochenplanPage() {
  return (
    <SiteFrame context="configure">
      <div className="mx-auto max-w-5xl px-5 py-10 sm:px-8 sm:py-14 print:max-w-none print:p-0">
        <div className="no-print mb-8">
          <p className="eyebrow">KOSTENLOSES ALLTAGS-WERKZEUG · DIN-A4-LAUFZETTEL</p>
          <h1>5-Tage-Wochenplan &amp; Laufzettel</h1>
          <p className="mt-4 max-w-2xl text-base text-[#54504a] sm:text-lg">
            Wähle Jahrgangsstufe und Vorlage, tausche einzelne Themenzeilen frei aus und drucke
            exakt eine saubere DIN-A4-Seite mit Erledigt-Kästchen, Selbsteinschätzung und
            Unterschriftsfeld.
          </p>
        </div>

        <WeeklyPlanBuilder />

        <nav
          aria-label="Weitere kostenlose Werkzeuge"
          className="no-print mt-10 flex flex-wrap gap-3 border-t border-[#dcd7cd] pt-6 text-sm"
        >
          <a
            href="/werkzeuge/vertretung"
            className="rounded-lg border border-[#c5bfb3] bg-[#faf8f4] px-4 py-2.5 font-semibold text-[#14161a] hover:border-[#14161a]"
          >
            Vertretungsstunden-Notfallknopf →
          </a>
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
