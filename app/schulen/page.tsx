import type { Metadata } from 'next'
import { SiteFrame } from '@/components/site/SiteFrame'
import { SchoolProposalBuilder } from '@/components/site/SchoolProposalBuilder'
import { fieldOrMissing, siteConfig } from '@/lib/site/config'

export const metadata: Metadata = {
  title: 'Für Schulen & Fördervereine | Schul-Assistent',
  description:
    '1-Seiten-Datenschutz-Steckbrief, Lizenz-Ampel, unverbindliche Beschlussvorlage für Schulleitungen und Fördervereine sowie Informationen zum Pilotbetrieb.',
  robots: { index: false, follow: false },
}

export default function SchulenPage() {
  const ownerLabel = fieldOrMissing(siteConfig.owner)
  const addressLabel = fieldOrMissing(siteConfig.address)
  const emailLabel = fieldOrMissing(siteConfig.email)
  const hostingLabel = fieldOrMissing(siteConfig.hosting)
  const hostingRegionLabel = fieldOrMissing(siteConfig.hostingRegion)
  const authRegionLabel = fieldOrMissing(siteConfig.authRegion)

  return (
    <SiteFrame>
      <style dangerouslySetInnerHTML={{ __html: `
        .schulen-page {
          max-width: 1120px;
          margin: 0 auto;
          padding: 0 4% 88px;
        }
        .schulen-section {
          margin-top: 52px;
        }
        .schulen-section-head {
          margin-bottom: 22px;
        }
        .schulen-section-head p {
          margin-top: 10px;
          color: var(--ink-soft, #54504a);
          max-width: 720px;
        }
        .schulen-dossier {
          background: var(--panel, #faf8f4);
          border: 1px solid var(--line-strong, #c5bfb3);
          border-radius: 10px;
          padding: 28px;
        }
        .schulen-dossier-grid {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 18px;
          margin-top: 18px;
        }
        .schulen-dossier-item {
          background: #ffffff;
          border: 1px solid var(--line, #dcd7cd);
          border-radius: 8px;
          padding: 18px;
        }
        .schulen-dossier-item h3 {
          font-size: 16.5px;
          margin: 0 0 8px;
          color: #1d3c6a;
        }
        .schulen-dossier-item p {
          margin: 0;
          font-size: 14.5px;
          color: var(--ink-soft, #54504a);
        }
        .schulen-dl {
          display: grid;
          grid-template-columns: 240px minmax(0, 1fr);
          gap: 8px 18px;
          margin-top: 22px;
          padding-top: 18px;
          border-top: 1px solid var(--line, #dcd7cd);
          font-size: 14px;
        }
        .schulen-dl dt {
          font-weight: 600;
          color: var(--ink, #14161a);
        }
        .schulen-dl dd {
          margin: 0;
          color: var(--ink-soft, #54504a);
        }
        .schulen-traffic {
          display: flex;
          flex-direction: column;
          gap: 12px;
        }
        .schulen-traffic-row {
          display: grid;
          grid-template-columns: 140px minmax(0, 1fr);
          gap: 18px;
          align-items: center;
          background: var(--panel, #faf8f4);
          border: 1px solid var(--line, #dcd7cd);
          border-radius: 8px;
          padding: 16px 20px;
        }
        .schulen-light {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
          font-size: 12px;
          font-weight: 700;
          letter-spacing: 0.08em;
          text-transform: uppercase;
        }
        .schulen-dot {
          width: 12px;
          height: 12px;
          border-radius: 999px;
          flex-shrink: 0;
        }
        .schulen-dot-green { background: #1f7a4c; }
        .schulen-dot-yellow { background: #c58b17; }
        .schulen-dot-red { background: #b83724; }
        .schulen-pact {
          background: #1d3c6a;
          color: #f4f1ea;
          border-radius: 10px;
          padding: 32px;
        }
        .schulen-pact .eyebrow {
          color: #c8d6eb;
        }
        .schulen-pact h2 {
          color: #ffffff;
          margin-bottom: 12px;
        }
        .schulen-pact p {
          color: #e6ecf5;
          max-width: 720px;
          margin: 0 0 12px;
        }
        .schulen-pact-badge {
          display: inline-block;
          border: 1px solid rgba(255, 255, 255, 0.35);
          border-radius: 4px;
          padding: 4px 10px;
          font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
          font-size: 11px;
          letter-spacing: 0.08em;
          text-transform: uppercase;
          color: #ffffff;
          margin-top: 6px;
        }
        @media (max-width: 760px) {
          .schulen-dossier-grid,
          .schulen-dl,
          .schulen-traffic-row {
            grid-template-columns: 1fr;
          }
          .schulen-traffic-row {
            gap: 8px;
          }
        }
      ` }} />

      <section className="page-intro" data-print-hide="true">
        <p className="eyebrow">SCHUL-ASSISTENT / SCHULEN &amp; FÖRDERVEREINE</p>
        <h1>Klare Fakten für Schulleitung, Kollegium und Förderverein.</h1>
        <div className="intro-copy">
          <p className="draft">
            {siteConfig.legalReviewed
              ? 'PILOTÜBERSICHT · RECHTLICH GEPRÜFT'
              : 'ENTWURF · PILOTPHASE · RECHTSFREIGABE STEHT AUS'}
          </p>
          <p>
            Hier findest du den kompakten Datenschutz-Steckbrief, die geplante Lizenz-Ampel und
            eine druckbare 1-Seiten-Beschlussvorlage für Lehrerkonferenz, Förderverein oder
            Medienbudget. Alle Angaben bleiben bewusst ehrlich beim aktuellen Pilotstand.
          </p>
        </div>
      </section>

      <div className="schulen-page">
        <section className="schulen-section" id="datenschutz-steckbrief" data-print-hide="true">
          <div className="schulen-section-head">
            <p className="eyebrow">SEKTION 1 · KURZÜBERSICHT</p>
            <h2>1-Seiten-Datenschutz-Steckbrief</h2>
            <p>
              Kompakte Erstinformation für Schulleitungen und Datenschutzbeauftragte. Diese Seite
              ersetzt keine formale Datenschutz-Folgenabschätzung und keinen finalen
              Auftragsverarbeitungsvertrag (AVV).
            </p>
          </div>

          <div className="schulen-dossier">
            <div className="schulen-dossier-grid">
              <article className="schulen-dossier-item">
                <h3>0 Schülerdaten</h3>
                <p>
                  Weder Namen noch Klassenlisten, Noten einzelner Kinder oder Förderpläne sind
                  erforderlich. Das System ist ausschließlich für anonyme Unterrichtsvorbereitung
                  konzipiert.
                </p>
              </article>
              <article className="schulen-dossier-item">
                <h3>Deterministische Aufgabenerzeugung</h3>
                <p>
                  Mathematikaufgaben werden regelgeleitet und reproduzierbar aus programmierten
                  Aufgabenmodulen erzeugt. Fachliche Kontrolle durch die Lehrkraft bleibt Teil des
                  Workflows.
                </p>
              </article>
              <article className="schulen-dossier-item">
                <h3>Besitzergetrenntes Konto-Archiv</h3>
                <p>
                  Optional gespeicherte Arbeitsblätter werden im persönlichen Konto-Archiv mit
                  strikter Besitzer-Zugriffskontrolle (<code>owner_id</code> / Row Level Security)
                  getrennt. Ein Datenexport steht angemeldeten Konten als JSON bereit.
                </p>
              </article>
              <article className="schulen-dossier-item">
                <h3>Keine externen Fonts &amp; kein Tracking</h3>
                <p>
                  Schriftarten werden lokal ausgeliefert. Die Website setzt keine Tracking-Cookies
                  und lädt keine externen Font-CDNs. Technisch notwendige Sitzungscookies dienen
                  ausschließlich der Anmeldung.
                </p>
              </article>
            </div>

            <dl className="schulen-dl">
              <dt>Verantwortliche Stelle</dt>
              <dd>{ownerLabel}</dd>
              <dt>Anschrift</dt>
              <dd>{addressLabel}</dd>
              <dt>Datenschutzkontakt</dt>
              <dd>{emailLabel}</dd>
              <dt>Hosting-Anbieter</dt>
              <dd>{hostingLabel}</dd>
              <dt>Hosting-Region</dt>
              <dd>{hostingRegionLabel}</dd>
              <dt>Supabase-Region (zu bestätigen)</dt>
              <dd>{authRegionLabel}</dd>
              <dt>Rechtliche Freigabe</dt>
              <dd>
                {siteConfig.legalReviewed
                  ? 'Bestätigt (siehe Impressum & Datenschutzerklärung).'
                  : 'Entwurfsstatus – finale Betreiberdaten, AVV und Datenschutzerklärung werden vor dem öffentlichen Start ergänzt und rechtlich geprüft.'}
              </dd>
            </dl>
          </div>
        </section>

        <section className="schulen-section" id="lizenz-ampel" data-print-hide="true">
          <div className="schulen-section-head">
            <p className="eyebrow">SEKTION 2 · NUTZUNGSRAHMEN</p>
            <h2>Lizenz-Ampel in 3 Zeilen</h2>
            <p>
              Die nachfolgende Übersicht beschreibt den vorgesehenen Nutzungsrahmen für erstellte
              Arbeitsblätter. Verbindliche Nutzungsbedingungen werden vor dem öffentlichen Start
              rechtlich finalisiert.
            </p>
          </div>

          <div className="schulen-traffic" role="list">
            <div className="schulen-traffic-row" role="listitem">
              <span className="schulen-light" style={{ color: '#1f7a4c' }}>
                <span className="schulen-dot schulen-dot-green" aria-hidden="true" />
                Grün · Erlaubt
              </span>
              <p style={{ margin: 0 }}>
                Einsatz im eigenen Unterricht, Ausdrucken/Kopieren für die eigene Klasse sowie
                Ablage in passwortgeschützten Schul-Clouds (z. B. <strong>mebis</strong>,{' '}
                <strong>IServ</strong>, <strong>Logineo</strong>) ausschließlich für die eigene
                Lerngruppe.
              </p>
            </div>
            <div className="schulen-traffic-row" role="listitem">
              <span className="schulen-light" style={{ color: '#9c6b08' }}>
                <span className="schulen-dot schulen-dot-yellow" aria-hidden="true" />
                Gelb · Klären
              </span>
              <p style={{ margin: 0 }}>
                Kollegiums-Tausch innerhalb der eigenen Schule: Im Rahmen eines späteren
                Kollegiums-Modells vorgesehen; im aktuellen Pilotbetrieb bitte vorab mit der
                Pilot-Ansprechperson abstimmen.
              </p>
            </div>
            <div className="schulen-traffic-row" role="listitem">
              <span className="schulen-light" style={{ color: '#b83724' }}>
                <span className="schulen-dot schulen-dot-red" aria-hidden="true" />
                Rot · Unzulässig
              </span>
              <p style={{ margin: 0 }}>
                Gewerblicher Weiterverkauf auf Marktplätzen, kostenpflichtige Weiterverbreitung
                oder ungeschützte öffentliche Veröffentlichung der erzeugten Vorlagenpakete.
              </p>
            </div>
          </div>
        </section>

        <section className="schulen-section" id="beschlussvorlage">
          <div className="schulen-section-head" data-print-hide="true">
            <p className="eyebrow">SEKTION 3 · BUDGET &amp; GREMIEN</p>
            <h2>Interaktiver Förderverein- &amp; Schulleitungs-Antrag</h2>
            <p>
              Erstelle mit wenigen Klicks eine unverbindliche 1-Seiten-Beschlussvorlage für
              Lehrerkonferenz, Förderverein oder Medienbudget. Im aktuellen Pilot gibt es keine
              Abrechnung und kein verbindliches Angebot.
            </p>
          </div>

          <SchoolProposalBuilder
            ownerLabel={ownerLabel}
            addressLabel={addressLabel}
            emailLabel={emailLabel}
            legalReviewed={siteConfig.legalReviewed}
          />
        </section>

        <section className="schulen-section" id="referendar-pakt" data-print-hide="true">
          <div className="schulen-pact">
            <p className="eyebrow">SEKTION 4 · AUSBLICK</p>
            <h2>Referendar- &amp; Lehramts-Pakt</h2>
            <p>
              Für Lehramtsanwärterinnen, Referendare und Studierende im Praxissemester ist zum
              öffentlichen Start ein stark vergünstigter beziehungsweise kostenfreier Einstieg für
              die eigene Unterrichtsvorbereitung geplant.
            </p>
            <p>
              Die konkreten Nachweis- und Teilnahmebedingungen werden vor dem öffentlichen Start
              festgelegt. Aktuell handelt es sich ausdrücklich um ein{' '}
              <strong>geplantes Angebot</strong> ohne verbindliche Zusage oder Buchungsmöglichkeit.
            </p>
            <span className="schulen-pact-badge">
              Geplantes Angebot für den öffentlichen Start · noch nicht aktiv
            </span>
          </div>
        </section>
      </div>
    </SiteFrame>
  )
}
