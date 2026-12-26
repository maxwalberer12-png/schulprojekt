import type { Metadata } from 'next'
import { QrSolutionCheckClient } from '@/components/site/QrSolutionCheckClient'

export const metadata: Metadata = {
  title: 'Selbstkontrolle per QR-Code | Schul-Assistent',
  description:
    'Lokale Selbstkontrolle für Grundschul-Arbeitsblätter: Lösungen direkt auf dem Gerät ohne Anmeldung und ohne Speicherung prüfen.',
  robots: { index: false, follow: false },
}

export default function LoesungPage() {
  return (
    <div className="min-h-screen overflow-x-hidden bg-[#f4f1ea] text-[#14161a]">
      <header className="border-b border-[#dcd7cd] bg-[#faf8f4]">
        <div className="mx-auto flex max-w-2xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <a
            href="/"
            className="inline-flex min-h-[44px] items-center rounded-lg px-2 text-sm font-semibold text-[#54504a] hover:text-[#14161a] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#b83724]"
          >
            ← Zur Startseite
          </a>
          <span className="text-xs font-semibold tracking-wide text-[#7a746c] uppercase">
            Selbstkontrolle
          </span>
        </div>
      </header>

      <main>
        <QrSolutionCheckClient />
      </main>
    </div>
  )
}
