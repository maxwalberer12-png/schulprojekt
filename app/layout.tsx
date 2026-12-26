import type { Metadata } from 'next'
import { PwaRegistrar } from '@/components/PwaRegistrar'
import './globals.css'
import './dashboard-theme.css'
import '@/components/worksheet-fonts.css'
import '@/components/worksheet-header.css'
import '@/components/worksheet-illustration-browser.css'
import '@/components/dashboard/topic-select.css'

export const metadata: Metadata = {
  title: 'Schul-Assistent – Lehrmittel-Atelier für die Grundschule',
  description:
    'Druckfertige DIN-A4-Arbeitsblätter und Probearbeiten für die Grundschule (Klassen 1–4) in Mathematik, Deutsch, Sachunterricht und Englisch – deterministisch, mit Lösungsblatt, Word-Export und ohne Schülerdaten.',
  keywords: 'Grundschule, Arbeitsblätter, Mathematik, Deutsch, Sachunterricht, Englisch, Lineatur, DIN A4, DSGVO',
  manifest: '/manifest.webmanifest',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="de">
      <body className="font-sans antialiased">{children}<PwaRegistrar /></body>
    </html>
  )
}
