import type { Metadata } from 'next'
import { SiteFrame } from '@/components/site/SiteFrame'
import { CustomWordsStudioClient } from '@/components/site/CustomWordsStudioClient'

export const metadata: Metadata = {
  title: 'Eigene Lernwörter & Texte – Sofort-Arbeitsblatt | Schul-Assistent',
  description:
    'Gib deine eigenen Lernwörter, Vokabeln oder Lesetexte ein und erstelle sofort Lineatur-Abschreibblätter, Silbenübungen, Buchstabensalat, Suchsel, Lückentexte oder Live-Quizze. 100 % lokal ohne Schülerdaten.',
}

export default function EigeneWoerterPage() {
  return (
    <SiteFrame context="configure" motion={false}>
      <section className="page-intro">
        <p className="eyebrow">WERKZEUG / EIGENE INHALTE</p>
        <h1>Eigene Lernwörter &amp; Texte.</h1>
        <div className="intro-copy">
          <p>
            Tippe die Lernwörter der Woche, eigene Vokabelpaare oder einen Text aus eurer
            Klassenlektüre ein – fertig als Lineatur-Blatt, Suchsel, Lückentext mit Wortspeicher
            oder Live-Quiz.
          </p>
        </div>
      </section>
      <div className="mx-auto w-full max-w-6xl px-4 sm:px-6">
        <CustomWordsStudioClient />
      </div>
    </SiteFrame>
  )
}
