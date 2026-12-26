'use client'

import { useMemo, useState } from 'react'
import { REGIONAL_PROFILES, getRegionalProfile, type RegionId } from '@/lib/regionalProfile'

export interface SchoolProposalBuilderProps {
  ownerLabel: string
  addressLabel: string
  emailLabel: string
  legalReviewed: boolean
}

const MIN_TEACHERS = 4
const MAX_TEACHERS = 60
const DEFAULT_TEACHERS = 14
const EXAMPLE_SCHOOL_YEAR_EUR = 249

const formatEur = (value: number) => `${value.toFixed(2).replace('.', ',')} €`
const currencyFormatter = { format: formatEur }

function clampTeacherCount(value: number): number {
  if (!Number.isFinite(value)) return DEFAULT_TEACHERS
  return Math.min(MAX_TEACHERS, Math.max(MIN_TEACHERS, Math.round(value)))
}

export function SchoolProposalBuilder({
  ownerLabel,
  addressLabel,
  emailLabel,
  legalReviewed,
}: SchoolProposalBuilderProps) {
  const [schoolName, setSchoolName] = useState('')
  const [teacherCount, setTeacherCount] = useState<number>(DEFAULT_TEACHERS)
  const [regionId, setRegionId] = useState<RegionId>('BY')

  const profile = useMemo(() => getRegionalProfile(regionId), [regionId])
  const perTeacherEur = useMemo(() => EXAMPLE_SCHOOL_YEAR_EUR / teacherCount, [teacherCount])
  const perTeacherMonthEur = useMemo(() => perTeacherEur / 12, [perTeacherEur])

  const trimmedSchool = schoolName.trim()
  const displaySchool = trimmedSchool || 'Grundschule (Name optional ergänzen)'

  const handleTeacherChange = (raw: string) => {
    const parsed = Number(raw)
    if (!raw.trim() || !Number.isFinite(parsed)) {
      setTeacherCount(DEFAULT_TEACHERS)
      return
    }
    setTeacherCount(clampTeacherCount(parsed))
  }

  const handlePrint = () => {
    if (typeof window !== 'undefined') {
      window.print()
    }
  }

  return (
    <div className="spb-wrapper">
      <style dangerouslySetInnerHTML={{ __html: `
        .spb-wrapper {
          display: grid;
          grid-template-columns: minmax(0, 1fr) minmax(0, 1.25fr);
          gap: 28px;
          align-items: start;
        }
        .spb-controls {
          background: var(--panel, #faf8f4);
          border: 1px solid var(--line, #dcd7cd);
          border-radius: 10px;
          padding: 24px;
          display: flex;
          flex-direction: column;
          gap: 18px;
        }
        .spb-field {
          display: flex;
          flex-direction: column;
          gap: 6px;
        }
        .spb-label {
          font-size: 13px;
          font-weight: 600;
          color: var(--ink, #14161a);
        }
        .spb-hint {
          font-size: 12px;
          color: var(--ink-muted, #7a746c);
        }
        .spb-input,
        .spb-select {
          width: 100%;
          min-height: 42px;
          padding: 8px 12px;
          border: 1px solid var(--line-strong, #c5bfb3);
          border-radius: 6px;
          background: #ffffff;
          color: var(--ink, #14161a);
          font: inherit;
          font-size: 14.5px;
        }
        .spb-range-row {
          display: flex;
          align-items: center;
          gap: 12px;
        }
        .spb-range {
          flex: 1;
          accent-color: #1d3c6a;
          cursor: pointer;
        }
        .spb-number {
          width: 78px;
          text-align: center;
          font-weight: 600;
        }
        .spb-calc-box {
          background: #eef2f7;
          border: 1px solid #c9d5e6;
          border-radius: 8px;
          padding: 16px;
        }
        .spb-calc-badge {
          display: inline-block;
          font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
          font-size: 10px;
          letter-spacing: 0.1em;
          text-transform: uppercase;
          font-weight: 600;
          color: #1d3c6a;
          margin-bottom: 6px;
        }
        .spb-calc-total {
          font-family: SiteSerif, Georgia, serif;
          font-size: 32px;
          line-height: 1.1;
          color: #14161a;
          margin: 2px 0 4px;
        }
        .spb-calc-sub {
          font-size: 13.5px;
          color: #344256;
          margin: 0;
        }
        .spb-calc-disclaimer {
          margin-top: 10px;
          padding-top: 10px;
          border-top: 1px solid #c9d5e6;
          font-size: 12px;
          color: #3b4758;
          line-height: 1.45;
        }
        .spb-print-btn {
          width: 100%;
          min-height: 44px;
          border-radius: 6px;
          border: 1px solid #1d3c6a;
          background: #1d3c6a;
          color: #ffffff;
          font: inherit;
          font-size: 14px;
          font-weight: 600;
          cursor: pointer;
          padding: 10px 16px;
          transition: background-color 160ms ease;
        }
        .spb-print-btn:hover {
          background: #152d52;
        }
        .spb-sheet {
          background: #ffffff;
          border: 1px solid var(--line-strong, #c5bfb3);
          border-radius: 6px;
          padding: 28px 30px;
          box-shadow: 0 12px 32px -22px rgba(20, 22, 26, 0.28);
          color: #14161a;
          font-size: 13.5px;
          line-height: 1.5;
        }
        .spb-sheet-top {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          gap: 16px;
          padding-bottom: 14px;
          border-bottom: 2px solid #1d3c6a;
          margin-bottom: 16px;
        }
        .spb-sheet-kicker {
          font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
          font-size: 10px;
          letter-spacing: 0.14em;
          text-transform: uppercase;
          color: #1d3c6a;
          font-weight: 600;
          margin-bottom: 4px;
        }
        .spb-sheet-title {
          font-family: SiteSerif, Georgia, serif;
          font-size: 24px;
          line-height: 1.15;
          margin: 0;
          color: #14161a;
        }
        .spb-stamp {
          font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
          font-size: 9.5px;
          letter-spacing: 0.1em;
          text-transform: uppercase;
          border: 1px solid #b83724;
          color: #b83724;
          padding: 4px 8px;
          border-radius: 3px;
          white-space: nowrap;
          font-weight: 600;
        }
        @media (max-width: 640px) {
          .spb-sheet {
            padding: 18px 16px;
            overflow-x: auto;
          }
          .spb-sheet-header {
            flex-direction: column;
            align-items: flex-start;
          }
          .spb-meta-grid,
          .spb-signatures {
            grid-template-columns: minmax(0, 1fr);
          }
          .spb-cost-table {
            display: block;
            overflow-x: auto;
          }
        }
        .spb-meta-grid {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 10px 18px;
          margin-bottom: 16px;
          padding: 12px 14px;
          background: #faf8f4;
          border: 1px solid #e6e1d7;
          border-radius: 4px;
        }
        .spb-meta-label {
          display: block;
          font-size: 11px;
          text-transform: uppercase;
          letter-spacing: 0.06em;
          color: #6b655d;
        }
        .spb-meta-value {
          font-size: 13.5px;
          font-weight: 600;
          color: #14161a;
        }
        .spb-sheet h4 {
          font-size: 13px;
          text-transform: uppercase;
          letter-spacing: 0.06em;
          color: #1d3c6a;
          margin: 14px 0 6px;
        }
        .spb-sheet ul {
          margin: 6px 0 10px 18px;
          padding: 0;
        }
        .spb-sheet li {
          margin-bottom: 4px;
        }
        .spb-cost-table {
          width: 100%;
          border-collapse: collapse;
          margin: 8px 0 10px;
          font-size: 13px;
        }
        .spb-cost-table th,
        .spb-cost-table td {
          border: 1px solid #dcd7cd;
          padding: 7px 10px;
          text-align: left;
        }
        .spb-cost-table th {
          background: #f4f1ea;
          font-weight: 600;
        }
        .spb-cost-table td.spb-num {
          text-align: right;
          font-variant-numeric: tabular-nums;
          font-weight: 600;
          white-space: nowrap;
        }
        .spb-sheet-note {
          font-size: 11.5px;
          color: #54504a;
          background: #fdf6f5;
          border-left: 3px solid #b83724;
          padding: 8px 12px;
          margin: 12px 0;
        }
        .spb-signatures {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 24px;
          margin-top: 22px;
          padding-top: 10px;
        }
        .spb-sig-line {
          border-top: 1px solid #54504a;
          padding-top: 5px;
          font-size: 11.5px;
          color: #54504a;
          margin-top: 26px;
        }
        .spb-sheet-footer {
          margin-top: 16px;
          padding-top: 10px;
          border-top: 1px solid #dcd7cd;
          font-size: 11px;
          color: #6b655d;
        }
        @media (max-width: 900px) {
          .spb-wrapper {
            grid-template-columns: 1fr;
          }
          .spb-meta-grid,
          .spb-signatures {
            grid-template-columns: 1fr;
          }
        }
        @media print {
          @page {
            size: A4 portrait;
            margin: 12mm;
          }
          .site-header,
          .site-footer,
          .closing,
          .skip,
          [data-print-hide='true'] {
            display: none !important;
          }
          .site-root::before {
            display: none !important;
          }
          .site-root,
          body,
          html {
            background: #ffffff !important;
            color: #14161a !important;
            min-height: 0 !important;
          }
          main#inhalt {
            padding: 0 !important;
            margin: 0 !important;
          }
          .spb-wrapper {
            display: block !important;
          }
          .spb-sheet,
          .spb-sheet * {
            visibility: visible !important;
          }
          .spb-sheet {
            border: none !important;
            box-shadow: none !important;
            padding: 0 !important;
            margin: 0 !important;
            font-size: 10.5pt !important;
            line-height: 1.4 !important;
          }
          .spb-sheet-top {
            break-after: avoid;
          }
          .spb-sheet {
            page-break-inside: avoid;
            break-inside: avoid;
          }
          .spb-signatures {
            grid-template-columns: repeat(2, minmax(0, 1fr)) !important;
          }
          .spb-meta-grid {
            grid-template-columns: repeat(2, minmax(0, 1fr)) !important;
          }
        }
      ` }} />

      <div className="spb-controls" data-print-hide="true">
        <div>
          <p className="eyebrow" style={{ marginBottom: 6 }}>
            PLANUNGSHILFE (UNVERBINDLICH)
          </p>
          <h3 style={{ margin: 0 }}>Vorlage für Konferenz &amp; Förderverein anpassen</h3>
          <p className="spb-hint" style={{ marginTop: 6 }}>
            Alle Angaben werden ausschließlich lokal in deinem Browser verarbeitet und nicht an
            einen Server gesendet.
          </p>
        </div>

        <div className="spb-field">
          <label className="spb-label" htmlFor="spb-school-name">
            Schulname (optional)
          </label>
          <input
            id="spb-school-name"
            type="text"
            className="spb-input"
            value={schoolName}
            onChange={(e) => setSchoolName(e.target.value)}
            placeholder="z. B. Grundschule Musterstadt"
            maxLength={120}
            autoComplete="off"
          />
        </div>

        <div className="spb-field">
          <label className="spb-label" htmlFor="spb-teacher-count">
            Anzahl Lehrkräfte im Kollegium ({MIN_TEACHERS}–{MAX_TEACHERS})
          </label>
          <div className="spb-range-row">
            <input
              id="spb-teacher-range"
              type="range"
              className="spb-range"
              min={MIN_TEACHERS}
              max={MAX_TEACHERS}
              step={1}
              value={teacherCount}
              onChange={(e) => handleTeacherChange(e.target.value)}
              aria-label="Anzahl Lehrkräfte Schieberegler"
            />
            <input
              id="spb-teacher-count"
              type="number"
              className="spb-input spb-number"
              min={MIN_TEACHERS}
              max={MAX_TEACHERS}
              step={1}
              value={teacherCount}
              onChange={(e) => handleTeacherChange(e.target.value)}
            />
          </div>
        </div>

        <div className="spb-field">
          <label className="spb-label" htmlFor="spb-region">
            Bundesland / Land (Lehrplan-Einordnung)
          </label>
          <select
            id="spb-region"
            className="spb-select"
            value={regionId}
            onChange={(e) => setRegionId(e.target.value as RegionId)}
          >
            {REGIONAL_PROFILES.map((item) => (
              <option key={item.id} value={item.id}>
                {item.label} ({item.curriculumLabel})
              </option>
            ))}
          </select>
          <span className="spb-hint">
            Sachfach: {profile.sachunterrichtLabel} · Leistungsnachweis-Begriff: {profile.examLabel}
          </span>
        </div>

        <div className="spb-calc-box" aria-live="polite">
          <span className="spb-calc-badge">Richtwert-Planungsbeispiel</span>
          <div className="spb-calc-total">
            {currencyFormatter.format(EXAMPLE_SCHOOL_YEAR_EUR)} / Schuljahr
          </div>
          <p className="spb-calc-sub">
            Das entspricht ca. <strong>{currencyFormatter.format(perTeacherEur)}</strong> pro
            Lehrkraft und Schuljahr ({currencyFormatter.format(perTeacherMonthEur)} / Monat bei{' '}
            {teacherCount} Lehrkräften).
          </p>
          <p className="spb-calc-disclaimer">
            <strong>Beispielrechnung – im Pilot aktuell keine Abrechnung!</strong> Es handelt sich
            um einen unverbindlichen Richtwert für Budgetgespräche im Förderverein oder
            Medienbudget, nicht um ein verbindliches Vertrags- oder Preisangebot.
          </p>
        </div>

        <button type="button" className="spb-print-btn" onClick={handlePrint}>
          1-Seiten-Beschlussvorlage drucken / als PDF speichern
        </button>
      </div>

      <article className="spb-sheet arbeitsblatt-page" data-print-sheet="true" aria-label="Druckbare Beschlussvorlage">
        <div className="spb-sheet-top">
          <div>
            <div className="spb-sheet-kicker">
              Schul-Assistent · Beschlussvorlage (1 Seite)
            </div>
            <h3 className="spb-sheet-title">
              Einsatz &amp; Budgetplanung: Differenzierte Grundschul-Arbeitsblätter
            </h3>
          </div>
          <span className="spb-stamp">
            {legalReviewed ? 'Mustervorlage' : 'Entwurf · Pilotphase'}
          </span>
        </div>

        <div className="spb-meta-grid">
          <div>
            <span className="spb-meta-label">Schule / Einrichtung</span>
            <span className="spb-meta-value">{displaySchool}</span>
          </div>
          <div>
            <span className="spb-meta-label">Gremium (Vorschlag)</span>
            <span className="spb-meta-value">Lehrerkonferenz / Förderverein / Medienbudget</span>
          </div>
          <div>
            <span className="spb-meta-label">Region / Bezug</span>
            <span className="spb-meta-value">
              {profile.label} · {profile.curriculumLabel}
            </span>
          </div>
          <div>
            <span className="spb-meta-label">Kollegiumsgröße</span>
            <span className="spb-meta-value">{teacherCount} Lehrkräfte</span>
          </div>
        </div>

        <h4>1. Beschlussgegenstand (Mustertext)</h4>
        <p>
          Das Gremium nimmt das Pilotprojekt <strong>Schul-Assistent</strong> zur Kenntnis und
          prüft die künftige Bereitstellung eines gemeinsamen Werkzeugs zur Vorbereitung von
          DIN-A4-Arbeitsblättern und {profile.examLabel}en in Mathematik, Deutsch,{' '}
          {profile.sachunterrichtLabel} und Englisch (Klassen 3–4). Eine verbindliche Bestellung
          erfolgt erst nach Vorliegen aller finalen Anbieter-, Vertrags- und Datenschutzunterlagen.
        </p>

        <h4>2. Beispielrechnung für das Medienbudget / den Förderverein</h4>
        <table className="spb-cost-table">
          <thead>
            <tr>
              <th>Position (unverbindliches Planungsbeispiel)</th>
              <th style={{ textAlign: 'right' }}>Betrag</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>Kollegiums-Modell (Richtwert pro Schuljahr, pauschal bis 60 Lehrkräfte)</td>
              <td className="spb-num">{currencyFormatter.format(EXAMPLE_SCHOOL_YEAR_EUR)}</td>
            </tr>
            <tr>
              <td>Rechnerischer Anteil pro Lehrkraft / Schuljahr (bei {teacherCount} Personen)</td>
              <td className="spb-num">{currencyFormatter.format(perTeacherEur)}</td>
            </tr>
            <tr>
              <td>Rechnerischer Anteil pro Lehrkraft / Monat</td>
              <td className="spb-num">{currencyFormatter.format(perTeacherMonthEur)}</td>
            </tr>
            <tr>
              <td><strong>Aktuell fälliger Betrag im Pilotbetrieb</strong></td>
              <td className="spb-num"><strong>0,00 € (keine Abrechnung)</strong></td>
            </tr>
          </tbody>
        </table>

        <h4>3. Datenschutz- &amp; Betriebs-Kurzprüfung</h4>
        <ul>
          <li>
            <strong>Keine Schülerdaten:</strong> Für die Erstellung und den Druck der Arbeitsblätter
            werden keine Namen, Klassenlisten oder Leistungsdaten von Kindern eingegeben.
          </li>
          <li>
            <strong>Deterministische Aufgabenerzeugung:</strong> Mathematikaufgaben entstehen
            regelgeleitet lokal aus programmierten Aufgabenmodulen; eine fachliche Prüfung durch
            die Lehrkraft bleibt erforderlich.
          </li>
          <li>
            <strong>Besitzergetrenntes Konto-Archiv:</strong> Gespeicherte Entwürfe sind per
            technischer Zugriffstrennung (Row Level Security) dem jeweiligen Konto zugeordnet.
          </li>
          <li>
            <strong>Datensparsamer Betrieb:</strong> Keine externen Schriftarten/CDNs und keine
            Tracking-Cookies durch die Website.
          </li>
        </ul>

        <div className="spb-sheet-note">
          <strong>Ehrlicher Pilot-Hinweis:</strong> Dies ist eine unverbindliche Beispielrechnung
          und Muster-Beschlussvorlage. Im Pilotbetrieb findet keine Abrechnung statt. Vor einem
          verbindlichen Schuleinsatz müssen Betreiberangaben, EU-Hosting-Region,
          Auftragsverarbeitungsvertrag (AVV) sowie die abschließende rechtliche Freigabe bestätigt
          vorliegen.
        </div>

        <div className="spb-signatures">
          <div className="spb-sig-line">Ort, Datum · Schulleitung / Antragstellung</div>
          <div className="spb-sig-line">Ort, Datum · Förderverein / Medienbudget</div>
        </div>

        <div className="spb-sheet-footer">
          <strong>Anbieter / Verantwortliche Stelle (aktueller Konfigurationsstand):</strong>{' '}
          {ownerLabel} · {addressLabel} · Kontakt: {emailLabel}
        </div>
      </article>
    </div>
  )
}
