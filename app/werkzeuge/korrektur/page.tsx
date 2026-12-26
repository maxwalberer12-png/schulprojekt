import type { Metadata } from 'next'
import { SiteFrame } from '@/components/site/SiteFrame'
import { CorrectionDeskClient } from '@/components/site/CorrectionDeskClient'

export const metadata: Metadata = {
  title: 'Atelier Korrektur – Grundschul-Korrekturhilfe | Schul-Assistent',
  description:
    'Anonyme Stapelkorrektur für Probearbeiten, Diktate und Aufsätze in Klasse 1–4 – mit DACH-Notenskalen, Fehler-Heatmap, druckbaren Rückmeldezetteln und 1-Klick-Förderblatt. 100 % lokal ohne Schülerdaten.',
}

export default function KorrekturPage() {
  return (
    <SiteFrame context="configure" motion={false}>
      <section className="page-intro">
        <p className="eyebrow">WERKZEUG / KORREKTURHILFE</p>
        <h1>Atelier Korrektur</h1>
        <div className="intro-copy">
          <p>
            Schneller und gerechter korrigieren – ohne Fotos hochzuladen und ohne Schülernamen
            einzugeben. Punkte, regionale Note, Fehler-Heatmap, Rückmeldezettel und
            1-Klick-Förderblatt entstehen direkt im Browser.
          </p>
        </div>
      </section>
      <CorrectionDeskClient />
    </SiteFrame>
  )
}
