'use client'

import { useState } from 'react'
import { siteConfig } from '@/lib/site/config'
import { GrundschulLineatur } from '@/components/deutsch/GrundschulLineatur'

const SCHAUBILDER = [
  {
    id: 'fahrrad',
    title: 'Verkehrssicheres Fahrrad',
    area: 'HSU 3/4 · Mobilität',
    src: '/illustrations/moss/hsu-fahrrad-thumb.webp',
    words: ['Klingel', 'Reflektor', 'Bremse', 'Vorderlicht'],
  },
  {
    id: 'wasserkreislauf',
    title: 'Der Wasserkreislauf',
    area: 'HSU 3/4 · Natur & Umwelt',
    src: '/illustrations/moss/hsu-wasserkreislauf-thumb.webp',
    words: ['Verdunstung', 'Wolken', 'Niederschlag', 'Grundwasser'],
  },
  {
    id: 'bayernkarte',
    title: 'Bayern & Regierungsbezirke',
    area: 'HSU 3/4 · Raum & Karte',
    src: '/illustrations/moss/hsu-bayernkarte-thumb.webp',
    words: ['Oberbayern', 'Franken', 'Donau', 'München'],
  },
  {
    id: 'ernaehrung',
    title: 'Ernährungspyramide',
    area: 'HSU 1/2 · Gesundheit',
    src: '/illustrations/moss/hsu-ernaehrungspyramide-thumb.webp',
    words: ['Getränke', 'Obst & Gemüse', 'Getreide', 'Milchprodukte'],
  },
  {
    id: 'wald',
    title: 'Stockwerke des Waldes',
    area: 'HSU 3/4 · Lebensraum Wald',
    src: '/illustrations/moss/hsu-wald-thumb.webp',
    words: ['Baumschicht', 'Strauchschicht', 'Krautschicht', 'Moosschicht'],
  },
  {
    id: 'stromkreis',
    title: 'Einfacher Stromkreis',
    area: 'HSU 3/4 · Technik',
    src: '/illustrations/moss/hsu-stromkreis-thumb.webp',
    words: ['Batterie', 'Schalter', 'Glühbirne', 'Kabel'],
  },
] as const

const LINEATUREN = [
  {
    grade: 1 as const,
    label: 'Kl. 1',
    height: 54,
    spec: 'Lineatur 1 · 48 px · Dach, Mittelband & Keller',
    word: 'Sonne',
  },
  {
    grade: 2 as const,
    label: 'Kl. 2',
    height: 42,
    spec: 'Lineatur 2 · 30 px · Schmaleres Schreibband',
    word: 'Frühling',
  },
  {
    grade: 3 as const,
    label: 'Kl. 3',
    height: 36,
    spec: 'Lineatur 3 · 22 px · Doppelzeile mit Unterlänge',
    word: 'Satzglieder',
  },
  {
    grade: 4 as const,
    label: 'Kl. 4',
    height: 36,
    spec: 'Lineatur 4 · 24 px · Einfache Grundlinie',
    word: 'Rechtschreibung',
  },
] as const

const WORKSHEET_FONTS = [
  { id: 'andika', label: 'Andika', family: "'WorksheetAndika', sans-serif" },
  { id: 'nunito', label: 'Nunito', family: "'WorksheetNunito', sans-serif" },
  { id: 'lexend', label: 'Lexend', family: "'WorksheetLexend', sans-serif" },
  { id: 'atkinson', label: 'Atkinson', family: "'WorksheetAtkinson', sans-serif" },
] as const

const AB_LEVELS = [
  {
    id: 'ab1',
    code: 'AB I',
    label: 'Üben',
    prompt: 'Zerlege die Zahl 10 im Rechenhaus.',
    example: '3 + ___ = 10   ·   6 + ___ = 10   ·   8 + ___ = 10',
    note: 'Direktes Wiedergeben und sicheres Automatisieren.',
  },
  {
    id: 'ab2',
    code: 'AB II',
    label: 'Entdecken',
    prompt: 'Finde alle fehlenden Paare und erkenne das Muster.',
    example: '1 + 9   →   2 + 8   →   3 + ___   →   ___ + 6',
    note: 'Zusammenhänge erkennen und systematisch fortsetzen.',
  },
  {
    id: 'ab3',
    code: 'AB III',
    label: 'Knobeln',
    prompt: 'Lukas sagt: „Es gibt genau 10 Zerlegungen der 10.“ Prüfe und begründe.',
    example: '0 + 10 bis 10 + 0: Es sind ___ Zerlegungen, weil …',
    note: 'Reflektieren, Fehler finden und mathematisch begründen.',
  },
] as const

const CATALOG_SUBJECTS = [
  {
    n: '01',
    fach: 'Mathematik',
    title: 'Mathematik',
    grades: 'Klassen 1–4',
    text: '58 Themen und 154 AB-Karten: Rechenhäuser, Schüttelboxen, schriftliches Rechnen im 5-mm-Raster, Geometrie & Sachaufgaben.',
    badge: '58 Themen · 154 AB-Karten',
    img: '/illustrations/moss/06-apfel-thumb.webp',
    previewTitle: 'Schriftliches Rechnen · Kl. 3',
    previewLines: ['  H  Z  E        H  Z  E', '  3  4  8        7  4  2', '+ 2  7  5      − 3  6  8', '─────────      ─────────'],
  },
  {
    n: '02',
    fach: 'Deutsch',
    title: 'Deutsch',
    grades: 'Klassen 1–4',
    text: 'Lineaturen 1–4, Silbenbögen, Anlaute, Wortarten, Satzglieder, das/dass, Literatur und Schreibkonferenz – alles auf AB I–III.',
    badge: '51 Typen · Lineatur 1–4',
    img: '/illustrations/moss/17-eule-thumb.webp',
    previewTitle: 'Silben & Wortarten · Kl. 1–4',
    previewLines: ['Eu · le   ·   So · nne   ·   Blu · me', 'Der kleine Hund rennt über die Wiese.', '☐ Nomen   ☐ Verb   ☐ Adjektiv'],
  },
  {
    n: '03',
    fach: 'Sachunterricht (HSU)',
    title: 'Sachunterricht / HSU',
    grades: 'Klassen 1–4',
    text: '21 Themen über alle 6 LehrplanPLUS-Lernbereiche – inklusive 8 beschriftbarer 2D-Schaubilder, Quiz, Zeitstrahl und Lückentext.',
    badge: '6 Lernbereiche · 8 Schaubilder',
    img: '/illustrations/moss/hsu-fahrrad-thumb.webp',
    previewTitle: 'Das verkehrssichere Fahrrad · Kl. 4',
    previewLines: ['1. Beschrifte mit dem Wortspeicher:', 'Klingel · Bremse · Reflektor · Licht'],
  },
  {
    n: '04',
    fach: 'Englisch',
    title: 'Englisch',
    grades: 'Klassen 3–4',
    text: '12 kuratierte en-GB Themen (96 Wörter): Vocabulary Matching, Suchsel, Kreuzworträtsel, Reading, Mini-Dialoge & Teacher-Listening.',
    badge: '12 Themen · Listening & Dialoge',
    img: '/illustrations/moss/54-kompass-thumb.webp',
    previewTitle: 'At School & Mini-Dialogues · Kl. 3–4',
    previewLines: ['rubber  →  Radiergummi', 'Tom: Have you got a _____, please?', 'Mia: Yes, here you are!'],
  },
] as const

export function BentoShowcase() {
  const [activeSchaubild, setActiveSchaubild] = useState(0)
  const [activeLineatur, setActiveLineatur] = useState(0)
  const [activeFont, setActiveFont] = useState(0)
  const [activeAb, setActiveAb] = useState(0)

  const schaubild = SCHAUBILDER[activeSchaubild]
  const lineatur = LINEATUREN[activeLineatur]
  const font = WORKSHEET_FONTS[activeFont]
  const ab = AB_LEVELS[activeAb]

  return (
    <section className="section bento-section" aria-label="Werkzeuge im Detail">
      <div className="section-heading">
        <div>
          <p className="eyebrow">GEMACHT FÜR DIE GRUNDSCHULE</p>
          <h2>Jedes Detail wie im Schulbuch.</h2>
        </div>
        <p>
          Keine generischen Textblöcke – sondern echte Lineaturen,
          <br />
          Schaubilder, Rechenraster und Anforderungsbereiche.
        </p>
      </div>

      <div className="bento-grid">
        {/* KACHEL 1: 2D-SCHAUBILDER (7 Spalten) */}
        <article className="bento-card bento-span-7">
          <div className="bento-meta">
            <span>01 / ILLUSTRATIONEN &amp; SCHAUBILDER</span>
            <span>8 2D-Schaubilder · 50+ Motive</span>
          </div>
          <h3>Beschriftbare 2D-Schaubilder, die nach Schulbuch aussehen.</h3>
          <p className="bento-copy">
            Vom verkehrssicheren Fahrrad bis zur Bayernkarte – freigestellt, S/W-kopierfest und direkt mit Wortspeicher auf dem Blatt.
          </p>

          <div className="bento-schaubild-stage">
            <div className="bento-schaubild-paper">
              <div className="bento-schaubild-head">
                <strong>{schaubild.title}</strong>
                <span>{schaubild.area}</span>
              </div>
              <div className="bento-schaubild-img-wrap">
                <img src={schaubild.src} alt={schaubild.title} />
              </div>
              <div className="bento-wordbank">
                {schaubild.words.map(w => (
                  <span key={w}>{w}</span>
                ))}
              </div>
            </div>

            <div className="bento-schaubild-thumbs" role="tablist" aria-label="Schaubild auswählen">
              {SCHAUBILDER.map((item, idx) => (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={activeSchaubild === idx}
                  onClick={() => setActiveSchaubild(idx)}
                  className="bento-thumb-btn"
                >
                  <img src={item.src} alt="" />
                  <span>{item.title}</span>
                </button>
              ))}
            </div>
          </div>
        </article>

        {/* KACHEL 2: LIVE-LINEATUREN 1-4 & SCHRIFTART (5 Spalten) */}
        <article className="bento-card bento-span-5">
          <div className="bento-meta">
            <span>02 / SCHREIBRAUM &amp; SCHRIFT</span>
            <span>Lineatur 1–4</span>
          </div>
          <h3>Echte Grundschul-Lineaturen &amp; Leseschriften.</h3>
          <p className="bento-copy">
            Dieselbe SVG-Lineatur wie im Generator – wähle Jahrgangsstufe und Grundschulschriftart live aus.
          </p>

          <div className="bento-controls-row">
            <div className="bento-seg" role="group" aria-label="Lineatur wählen">
              {LINEATUREN.map((item, idx) => (
                <button
                  key={item.grade}
                  type="button"
                  aria-pressed={activeLineatur === idx}
                  onClick={() => setActiveLineatur(idx)}
                >
                  {item.label}
                </button>
              ))}
            </div>
            <div className="bento-seg" role="group" aria-label="Schriftart wählen">
              {WORKSHEET_FONTS.map((f, idx) => (
                <button
                  key={f.id}
                  type="button"
                  aria-pressed={activeFont === idx}
                  onClick={() => setActiveFont(idx)}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>

          <div className="bento-lineatur-paper" data-grade={lineatur.grade}>
            <div className="bento-lineatur-live">
              <GrundschulLineatur
                jahrgangsstufe={lineatur.grade}
                height={lineatur.height}
                solutionText={lineatur.word}
                isSolution={true}
                isBwMode={false}
                showHouse={true}
                fontFamily={font.family}
              />
            </div>
            <p className="bento-lineatur-spec">
              {lineatur.spec} · {font.label}
            </p>
          </div>
        </article>

        {/* KACHEL 3: DIFFERENZIERUNG AB I-III (5 Spalten) */}
        <article className="bento-card bento-span-5">
          <div className="bento-meta">
            <span>03 / DIFFERENZIERUNG</span>
            <span>LehrplanPLUS</span>
          </div>
          <h3>Drei Niveaus – ein Klick.</h3>
          <p className="bento-copy">
            Steuere pro Aufgabenkarte exakt, wie viele Aufgaben auf AB I, II oder III erscheinen.
          </p>

          <div className="bento-seg" role="group" aria-label="Anforderungsbereich wählen">
            {AB_LEVELS.map((item, idx) => (
              <button
                key={item.id}
                type="button"
                aria-pressed={activeAb === idx}
                onClick={() => setActiveAb(idx)}
              >
                {item.code} · {item.label}
              </button>
            ))}
          </div>

          <div className="bento-ab-paper">
            <div className="bento-ab-tag">{ab.code} — {ab.label}</div>
            <p className="bento-ab-prompt">{ab.prompt}</p>
            <p className="bento-ab-example">{ab.example}</p>
            <p className="bento-ab-note">{ab.note}</p>
          </div>
        </article>

        {/* KACHEL 4: PROBEARBEIT & NOTENSCHLÜSSEL (4 Spalten) */}
        <article className="bento-card bento-span-4">
          <div className="bento-meta">
            <span>04 / LEISTUNGSNACHWEIS</span>
            <span>Bayern</span>
          </div>
          <h3>Probearbeit mit Notenschlüssel.</h3>
          <p className="bento-copy">
            Punkte pro Aufgabe, Punktespiegel und Unterschriftszeile schaltest du live aufs Blatt.
          </p>
          <div className="bento-probe-paper">
            <div className="bento-probe-top">
              <span>Name: _____________</span>
              <span>___ / 24 P. · Note: ___</span>
            </div>
            <div className="bento-grade-scale">
              <span><b>1</b> 24–22</span>
              <span><b>2</b> 21–19</span>
              <span><b>3</b> 18–15</span>
              <span><b>4</b> 14–11</span>
              <span><b>5</b> 10–6</span>
              <span><b>6</b> 5–0</span>
            </div>
            <div className="bento-probe-sign">Unterschrift Erziehungsberechtigte: _______________</div>
          </div>
        </article>

        {/* KACHEL 5: EXPORT & ARCHIV (3 Spalten) */}
        <article className="bento-card bento-span-3">
          <div className="bento-meta">
            <span>05 / AUSGABE</span>
            <span>DIN A4</span>
          </div>
          <h3>Bereit für Kopierer &amp; Word.</h3>
          <ul className="bento-spec-list">
            <li>
              <strong>S/W-Kopierdruck</strong>
              <span>Hoher Kontrast, keine Grauschleier</span>
            </li>
            <li>
              <strong>Word-Export (.docx)</strong>
              <span>Weiterbearbeitbar inkl. Grafiken</span>
            </li>
            <li>
              <strong>Konto-Archiv</strong>
              <span>Ordner, Suche &amp; Versionen</span>
            </li>
            <li>
              <strong>KI-Helfer</strong>
              <span>Per Satz anpassen &amp; rückgängig</span>
            </li>
          </ul>
        </article>
      </div>
    </section>
  )
}

export function InteractiveSubjectCatalog() {
  const [activeIdx, setActiveIdx] = useState(0)
  const current = CATALOG_SUBJECTS[activeIdx]

  return (
    <div className="catalog-split">
      <div className="subject-list">
        {CATALOG_SUBJECTS.map((subj, idx) => (
          <article
            key={subj.n}
            data-active={activeIdx === idx ? 'true' : 'false'}
            onMouseEnter={() => setActiveIdx(idx)}
            onFocus={() => setActiveIdx(idx)}
          >
            <span className="subject-number">{subj.n}</span>
            <h3>
              {subj.title}
              <small>{subj.grades}</small>
            </h3>
            <p>{subj.text}</p>
            <a
              href={`${siteConfig.generatorPath}?fach=${encodeURIComponent(subj.fach)}`}
              aria-label={`${subj.title} im Generator öffnen`}
            >
              Öffnen ↗
            </a>
          </article>
        ))}
      </div>

      <aside className="catalog-preview" aria-label="Vorschau des gewählten Fachs">
        <div className="catalog-paper">
          <div className="catalog-paper-meta">
            <span>{current.n} / {current.title.toUpperCase()}</span>
            <span>{current.badge}</span>
          </div>
          <div className="catalog-paper-title">{current.previewTitle}</div>
          <div className="catalog-paper-visual">
            <img src={current.img} alt={current.title} />
          </div>
          <pre className="catalog-paper-lines">{current.previewLines.join('\n')}</pre>
          <a
            href={`${siteConfig.generatorPath}?fach=${encodeURIComponent(current.fach)}`}
            className="catalog-paper-cta"
          >
            {current.title}-Blatt erstellen ↗
          </a>
        </div>
      </aside>
    </div>
  )
}
