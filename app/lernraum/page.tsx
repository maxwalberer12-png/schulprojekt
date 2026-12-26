import type { Metadata } from 'next'
import { SiteFrame } from '@/components/site/SiteFrame'
import { LiveRoomHostClient } from '@/components/liveRoom/LiveRoomHostClient'

export const metadata: Metadata = {
  title: 'Klassenraum Live – Interaktives Lernquiz für Klasse 1–4 | Schul-Assistent',
  description:
    'Live-Quiz im Kahoot-Stil speziell für die Grundschule: Klassen-Mission (kooperativ), Lern-Duell oder serverlose Selbstlern-Station per QR-Code. Ohne Schülerkonten, ohne Klarnamen.',
}

export default function LernraumPage() {
  return (
    <SiteFrame context="configure" motion={false}>
      <section className="page-intro">
        <p className="eyebrow">KLASSENRAUM LIVE</p>
        <h1>Gemeinsam lernen &amp; quizzen.</h1>
        <div className="intro-copy">
          <p>
            Starte aus jedem Arbeitsblatt ein Live-Quiz für Smartboard und Tablets – kooperativ als
            Klassen-Mission, als Lern-Duell oder offline als Selbstlern-Station. Ohne Schülerkonten.
          </p>
        </div>
      </section>
      <LiveRoomHostClient />
    </SiteFrame>
  )
}
