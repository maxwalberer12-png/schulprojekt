import type { Metadata } from 'next'
import { SiteFrame } from '@/components/site/SiteFrame'
import { SubstitutePackClient } from '@/components/site/SubstitutePackClient'

export const metadata: Metadata = {
  title: 'Vertretungsstunden-Notfallknopf (Klasse 1–4) | Schul-Assistent',
  description:
    'Sofort ein druckbares 45- oder 90-Minuten-Vertretungspaket mit Ablaufplan, 3 Stationen (Mathe, Deutsch, Sachwissen) und Lösungsblatt für die Grundschule erstellen.',
  keywords: [
    'Vertretungsstunde Grundschule',
    'Vertretungspaket',
    'Sofortmaterial',
    'Arbeitsblätter Klasse 1-4',
    'Notfallplan Unterricht',
  ],
  robots: { index: true, follow: true },
}

export default function VertretungPage() {
  return (
    <SiteFrame context="configure">
      <div className="mx-auto max-w-5xl px-5 py-10 sm:px-8 sm:py-14 print:max-w-none print:p-0">
        <div className="no-print mb-8">
          <p className="eyebrow">KOSTENLOSES ALLTAGS-WERKZEUG · 20-SEKUNDEN-START</p>
          <h1>Vertretungsstunden-Notfallknopf</h1>
          <p className="mt-4 max-w-2xl text-base text-[#54504a] sm:text-lg">
            In Sekunden ein komplettes Paket aus 3 aufeinander abgestimmten Stationen (Mathematik,
            Deutsch, Sachwissen/Puffer) inkl. Kurz-Ablaufplan und Lösungsblatt mischen und drucken.
          </p>
        </div>

        <SubstitutePackClient />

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
