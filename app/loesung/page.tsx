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
    <div className="flex min-h-screen flex-col overflow-x-hidden bg-[#f4f1ea] text-[#14161a]">
      <header className="border-b border-[#dcd7cd] bg-[#faf8f4]">
        <div className="mx-auto flex max-w-2xl items-center justify-center px-4 py-3 sm:px-6">
          <span className="text-xs font-semibold tracking-[0.14em] text-[#5f5a53] uppercase">
            Lösungen prüfen
          </span>
        </div>
      </header>

      <main className="flex-1">
        <QrSolutionCheckClient />
      </main>

      <footer className="border-t border-[#dcd7cd] bg-[#faf8f4] px-4 py-4 text-center text-[11px] text-[#5f5a53]">
        <span>100 % lokal auf diesem Gerät · Keine Anmeldung · Keine Speicherung · </span>
        <a href="/" className="underline underline-offset-2 hover:text-[#14161a]">
          Für Lehrkräfte: Startseite
        </a>
      </footer>
    </div>
  )
}
