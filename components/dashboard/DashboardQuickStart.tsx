'use client'

import { useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import { ArrowUpRight, Cloud, HardDrive, Plus, ClipboardCheck, Zap } from 'lucide-react'
import {
  defaultLocalWorksheetStore,
  type LocalWorksheetSummary,
} from '@/lib/localWorksheetStore'
import { defaultCloudWorksheetStore } from '@/lib/cloudWorksheetStore'
import type { CloudWorksheetSummary } from '@/lib/cloudWorksheetContract'

type SubjectFilter =
  | 'Alle'
  | 'Mathematik'
  | 'Deutsch'
  | 'Sachunterricht (HSU)'
  | 'Englisch'

type GradeFilter = 'Alle' | '1' | '2' | '3' | '4'

type EditionSpec = {
  id: string
  code: string
  title: string
  subtitle: string
  subject: 'Mathematik' | 'Deutsch' | 'Sachunterricht (HSU)' | 'Englisch'
  subjectCode: 'MA' | 'DE' | 'SU' | 'EN'
  grades: ('1' | '2' | '3' | '4')[]
  defaultGrade: '1' | '2' | '3' | '4'
  gradeLabel: string
  competency: string
  topicId: string
  cardKeys: string[]
  useLineatur?: boolean
  kind:
    | 'mathe-k1-zerlegung'
    | 'deutsch-k1-silben'
    | 'mathe-k2-einmaleins'
    | 'deutsch-k2-wortarten'
    | 'hsu-ernaehrung'
    | 'mathe-k3-schriftlich'
    | 'hsu-fahrrad'
    | 'deutsch-k3-satzglieder'
    | 'hsu-wasserkreislauf'
    | 'englisch-mix'
    | 'hsu-bayern'
    | 'mathe-k4-geometrie'
}

const EDITIONS: EditionSpec[] = [
  {
    id: 'mathe-k1-zerlegung',
    code: '01',
    title: 'Zahlzerlegung & Rechenhäuser',
    subtitle: 'Zahlenraum 10 · Schüttelboxen & Zerlegungshäuser',
    subject: 'Mathematik',
    subjectCode: 'MA',
    grades: ['1'],
    defaultGrade: '1',
    gradeLabel: 'Kl. 1',
    competency: 'M1/2 1.1 · Zahlen darstellen',
    topicId: 'k1_zr10_zerlegung',
    cardKeys: ['rechenhaeuser', 'schuettelboxen'],
    kind: 'mathe-k1-zerlegung',
  },
  {
    id: 'deutsch-k1-silben',
    code: '02',
    title: 'Silbenbögen & Lineatur 1',
    subtitle: 'Schwingbögen, Anlaute und Schreibhaus',
    subject: 'Deutsch',
    subjectCode: 'DE',
    grades: ['1'],
    defaultGrade: '1',
    gradeLabel: 'Kl. 1',
    competency: 'D1/2 4.3 · Silben & Laute',
    topicId: 'k1_de_silben',
    cardKeys: ['silbenboegen'],
    useLineatur: true,
    kind: 'deutsch-k1-silben',
  },
  {
    id: 'mathe-k2-einmaleins',
    code: '03',
    title: 'Einmaleins & Rechnen mit Geld',
    subtitle: 'Punktefelder, Tauschaufgaben, Euro & Cent',
    subject: 'Mathematik',
    subjectCode: 'MA',
    grades: ['2'],
    defaultGrade: '2',
    gradeLabel: 'Kl. 2',
    competency: 'M1/2 1.2 · Multiplikation & Größen',
    topicId: 'k2_einmaleins_kern',
    cardKeys: ['einmaleins_punktefeld', 'einmaleins_tauschaufgaben'],
    kind: 'mathe-k2-einmaleins',
  },
  {
    id: 'deutsch-k2-wortarten',
    code: '04',
    title: 'Wortarten im Satzkontext',
    subtitle: 'Nomen, Verben & Adjektive sicher unterscheiden',
    subject: 'Deutsch',
    subjectCode: 'DE',
    grades: ['2'],
    defaultGrade: '2',
    gradeLabel: 'Kl. 2',
    competency: 'D1/2 4.3 · Wortarten untersuchen',
    topicId: 'k2_de_wortarten',
    cardKeys: ['nomen_verb_adjektiv_k2'],
    kind: 'deutsch-k2-wortarten',
  },
  {
    id: 'hsu-ernaehrung',
    code: '05',
    title: 'Ernährungspyramide',
    subtitle: '2D-Schaubild beschriften & Lebensmittel ordnen',
    subject: 'Sachunterricht (HSU)',
    subjectCode: 'SU',
    grades: ['1', '2'],
    defaultGrade: '2',
    gradeLabel: 'Kl. 1–2',
    competency: 'HSU1/2 2.1 · Körper & Gesundheit',
    topicId: 'ernaehrung12',
    cardKeys: ['hsu_beschriftung'],
    kind: 'hsu-ernaehrung',
  },
  {
    id: 'mathe-k3-schriftlich',
    code: '06',
    title: 'Schriftliches Rechnen bis 1.000',
    subtitle: 'Stellengerechte Addition & Subtraktion im 5-mm-Raster',
    subject: 'Mathematik',
    subjectCode: 'MA',
    grades: ['3'],
    defaultGrade: '3',
    gradeLabel: 'Kl. 3',
    competency: 'M3/4 1.2 · Schriftliche Verfahren',
    topicId: 'k3_zr1000_schriftlich',
    cardKeys: ['schriftlich_addition', 'schriftlich_subtraktion'],
    kind: 'mathe-k3-schriftlich',
  },
  {
    id: 'hsu-fahrrad',
    code: '07',
    title: 'Das verkehrssichere Fahrrad',
    subtitle: 'Beschriftungs-Schaubild mit Wortspeicher',
    subject: 'Sachunterricht (HSU)',
    subjectCode: 'SU',
    grades: ['3', '4'],
    defaultGrade: '4',
    gradeLabel: 'Kl. 3–4',
    competency: 'HSU3/4 5.2 · Mobilität & Verkehr',
    topicId: 'verkehr34',
    cardKeys: ['hsu_beschriftung'],
    kind: 'hsu-fahrrad',
  },
  {
    id: 'deutsch-k3-satzglieder',
    code: '08',
    title: 'Umstellprobe & das / dass',
    subtitle: 'Satzglieder verschieben und Konjunktion begründen',
    subject: 'Deutsch',
    subjectCode: 'DE',
    grades: ['3', '4'],
    defaultGrade: '3',
    gradeLabel: 'Kl. 3–4',
    competency: 'D3/4 4.3 · Satzbau & Rechtschreibung',
    topicId: 'k3_de_satzglieder',
    cardKeys: ['umstellprobe_3'],
    kind: 'deutsch-k3-satzglieder',
  },
  {
    id: 'hsu-wasserkreislauf',
    code: '09',
    title: 'Der Wasserkreislauf',
    subtitle: 'Verdunstung, Kondensation & Niederschlag',
    subject: 'Sachunterricht (HSU)',
    subjectCode: 'SU',
    grades: ['3', '4'],
    defaultGrade: '3',
    gradeLabel: 'Kl. 3–4',
    competency: 'HSU3/4 3.1 · Natur & Umwelt',
    topicId: 'wasser34',
    cardKeys: ['hsu_beschriftung'],
    kind: 'hsu-wasserkreislauf',
  },
  {
    id: 'englisch-mix',
    code: '10',
    title: 'At School & Mini-Dialogues',
    subtitle: 'en-GB Vocabulary Matching & Sprechblasen-Dialog',
    subject: 'Englisch',
    subjectCode: 'EN',
    grades: ['3', '4'],
    defaultGrade: '3',
    gradeLabel: 'Kl. 3–4',
    competency: 'E3/4 1.1 · Leseverstehen & Wortschatz',
    topicId: 'school',
    cardKeys: ['english_matching', 'english_dialogue'],
    kind: 'englisch-mix',
  },
  {
    id: 'hsu-bayern',
    code: '11',
    title: 'Bayern & Himmelsrichtungen',
    subtitle: 'Regierungsbezirke, Flüsse & Orientierung',
    subject: 'Sachunterricht (HSU)',
    subjectCode: 'SU',
    grades: ['3', '4'],
    defaultGrade: '4',
    gradeLabel: 'Kl. 4',
    competency: 'HSU3/4 5.1 · Raum & Karte',
    topicId: 'bayern34',
    cardKeys: ['hsu_beschriftung'],
    kind: 'hsu-bayern',
  },
  {
    id: 'mathe-k4-geometrie',
    code: '12',
    title: 'Flächeninhalt, Umfang & Sachaufgaben',
    subtitle: 'Zentimeterquadrate & mehrschrittige F-R-A-Aufgaben',
    subject: 'Mathematik',
    subjectCode: 'MA',
    grades: ['4'],
    defaultGrade: '4',
    gradeLabel: 'Kl. 4',
    competency: 'M3/4 2.2 · Geometrie & Sachrechnen',
    topicId: 'k4_flaeche_umfang',
    cardKeys: ['flaecheninhalt_einzeln', 'umfang_einzeln'],
    kind: 'mathe-k4-geometrie',
  },
]

const SUBJECT_FILTERS: { id: SubjectFilter; label: string }[] = [
  { id: 'Alle', label: 'Alle' },
  { id: 'Mathematik', label: 'Mathe' },
  { id: 'Deutsch', label: 'Deutsch' },
  { id: 'Sachunterricht (HSU)', label: 'HSU' },
  { id: 'Englisch', label: 'Englisch' },
]

const GRADE_FILTERS: { id: GradeFilter; label: string }[] = [
  { id: 'Alle', label: 'Alle' },
  { id: '1', label: '1' },
  { id: '2', label: '2' },
  { id: '3', label: '3' },
  { id: '4', label: '4' },
]

type RecentEntry = {
  id: string
  rawId: string
  title: string
  subject: string
  grade: string
  updatedAt: string
  source: 'local' | 'cloud'
}

function formatShortDate(iso: string): string {
  const d = new Date(iso)
  if (!Number.isFinite(d.getTime())) return ''
  return d.toLocaleString('de-DE', {
    day: '2-digit',
    month: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  })
}

function SheetHeader({
  title,
  subtitle,
  probearbeit,
  solution,
}: {
  title: string
  subtitle: string
  probearbeit: boolean
  solution: boolean
}) {
  if (probearbeit) {
    return (
      <div className="border border-slate-800 rounded-[3px] p-2 mb-3">
        <div className="flex justify-between text-[7.5px] text-slate-700 mb-1.5">
          <span>Name: _______________________</span>
          <span>Klasse: _____</span>
          <span>Datum: _________</span>
        </div>
        <div className="flex items-center justify-between border-t border-slate-300 pt-1.5">
          <div>
            <div className="text-[11px] font-bold tracking-tight text-slate-900 leading-tight">
              Probearbeit: {title}
            </div>
            <div className="text-[7px] text-slate-500 mt-0.5">{subtitle}</div>
          </div>
          <div className="text-right font-mono text-[7.5px] text-slate-800 shrink-0 pl-2">
            <div>
              Punkte:{' '}
              <span className={solution ? 'text-[#b83724] font-bold' : ''}>
                {solution ? '24' : '___'}
              </span>{' '}
              / 24
            </div>
            <div>Note: _____</div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="border-b border-slate-300 pb-2 mb-3">
      <div className="flex justify-between text-[7.5px] text-slate-500 mb-1.5">
        <span>Name: _______________________</span>
        <span>Datum: ____________</span>
      </div>
      <div className="flex items-baseline justify-between gap-2">
        <div className="text-[11.5px] font-bold tracking-tight text-slate-900 leading-tight">
          {title}
        </div>
        {solution && (
          <span className="font-mono text-[7px] uppercase tracking-wider px-1.5 py-0.5 rounded bg-[#b83724]/10 text-[#b83724] font-semibold shrink-0">
            Lösung
          </span>
        )}
      </div>
      <div className="text-[7.5px] text-slate-500 mt-0.5">{subtitle}</div>
    </div>
  )
}

function LiveA4Preview({
  edition,
  solution,
  probearbeit,
}: {
  edition: EditionSpec
  solution: boolean
  probearbeit: boolean
}) {
  const ansCls = solution ? 'text-[#b83724] font-semibold' : 'text-transparent select-none'

  switch (edition.kind) {
    case 'mathe-k1-zerlegung':
      return (
        <>
          <SheetHeader
            title="Zahlzerlegung bis 10"
            subtitle="1. Zerlege jede Zahl vollständig im Rechenhaus."
            probearbeit={probearbeit}
            solution={solution}
          />
          <div className="grid grid-cols-3 gap-2.5 mb-3.5">
            {[
              {
                roof: '10',
                rows: [
                  ['3', '7', false, true],
                  ['4', '6', true, false],
                  ['5', '5', false, true],
                  ['8', '2', false, true],
                ],
              },
              {
                roof: '8',
                rows: [
                  ['2', '6', false, true],
                  ['4', '4', false, true],
                  ['7', '1', true, false],
                  ['5', '3', false, true],
                ],
              },
              {
                roof: '9',
                rows: [
                  ['5', '4', true, false],
                  ['6', '3', false, true],
                  ['2', '7', false, true],
                  ['2', '7', true, false],
                ],
              },
            ].map((h, idx) => (
              <div key={idx} className="flex flex-col items-center">
                <div className="w-full h-4 bg-slate-900 text-white text-[8.5px] font-bold flex items-center justify-center rounded-t-[3px]">
                  {h.roof}
                </div>
                <div className="w-full border border-t-0 border-slate-400">
                  {h.rows.map(([l, r, lAns, rAns], ri) => (
                    <div
                      key={ri}
                      className="grid grid-cols-2 border-b last:border-b-0 border-slate-300 text-[8.5px] font-mono text-center h-4 leading-4"
                    >
                      <span className={`border-r border-slate-300 ${lAns ? ansCls : 'text-slate-900'}`}>
                        {l as string}
                      </span>
                      <span className={rAns ? ansCls : 'text-slate-900'}>{r as string}</span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>

          <div className="text-[8px] font-semibold text-slate-800 mb-1.5">
            2. Schüttelboxen: Ergänze die fehlende Zahl.
          </div>
          <div className="flex items-center justify-between gap-3 border border-slate-300 rounded px-3 py-2">
            <div className="space-y-1.5">
              <div className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-slate-900 inline-block" />
                <span className="w-2 h-2 rounded-full bg-slate-900 inline-block" />
                <span className="w-2 h-2 rounded-full bg-slate-900 inline-block" />
                <span className="w-2 h-2 rounded-full bg-slate-900 inline-block" />
                <span className="mx-1 border-l border-slate-400 h-3.5 inline-block" />
                <span className="w-2 h-2 rounded-full border border-slate-600 inline-block" />
                <span className="w-2 h-2 rounded-full border border-slate-600 inline-block" />
                <span className="w-2 h-2 rounded-full border border-slate-600 inline-block" />
              </div>
              <div className="text-[8.5px] font-mono text-slate-800">
                7 = 4 + <span className={`inline-block min-w-[14px] border-b border-slate-500 text-center ${ansCls}`}>3</span>
              </div>
            </div>
            <img
              src="/illustrations/moss/06-apfel-thumb.webp"
              alt=""
              className="w-11 h-11 object-contain"
            />
          </div>
        </>
      )

    case 'deutsch-k1-silben':
      return (
        <>
          <SheetHeader
            title="Silben schwingen & Lineatur 1"
            subtitle="1. Zeichne die Silbenbögen und schreibe die Wörter sauber ins Schreibhaus."
            probearbeit={probearbeit}
            solution={solution}
          />
          <div className="flex items-center justify-between border border-slate-200 rounded px-3 py-2 mb-3">
            <div className="space-y-1.5">
              <div className="text-[11px] font-semibold tracking-wider text-slate-900">
                Eu · le &nbsp;&nbsp;&nbsp; So · nne &nbsp;&nbsp;&nbsp; Blu · me
              </div>
              <svg viewBox="0 0 160 12" className="w-40 h-3" fill="none">
                <path
                  d="M2 2 Q 12 11 22 2 M26 2 Q 35 11 44 2 M58 2 Q 68 11 78 2 M82 2 Q 94 11 106 2 M118 2 Q 129 11 140 2 M144 2 Q 152 11 159 2"
                  stroke={solution ? '#b83724' : '#94a3b8'}
                  strokeWidth={solution ? '1.5' : '1'}
                  strokeDasharray={solution ? undefined : '2 2'}
                />
              </svg>
            </div>
            <img
              src="/illustrations/moss/17-eule-thumb.webp"
              alt=""
              className="w-11 h-11 object-contain"
            />
          </div>

          <div className="text-[8px] font-semibold text-slate-800 mb-2">
            2. Schreibe in die Lineatur 1 (Dach · Mittelband · Keller):
          </div>
          <div className="space-y-3.5">
            {['Eule', 'Sonne', 'Blume'].map((word, idx) => (
              <div key={idx} className="relative py-1">
                <div className="space-y-[5px]">
                  <div className="border-t border-dashed border-slate-300" />
                  <div className="border-t border-slate-300" />
                  <div className="border-t border-slate-800" />
                  <div className="border-t border-dashed border-slate-300" />
                </div>
                {solution && (
                  <span className="absolute left-2 top-1 text-[10px] font-medium tracking-wide text-[#b83724]">
                    {word}
                  </span>
                )}
              </div>
            ))}
          </div>
        </>
      )

    case 'mathe-k2-einmaleins':
      return (
        <>
          <SheetHeader
            title="Einmaleins & Rechnen mit Geld"
            subtitle="1. Schreibe zu jedem Punktefeld Malaufgabe und Tauschaufgabe."
            probearbeit={probearbeit}
            solution={solution}
          />
          <div className="grid grid-cols-2 gap-3 mb-3.5">
            <div className="border border-slate-300 rounded p-2.5 flex flex-col items-center">
              <div className="grid grid-cols-4 gap-1.5 mb-2">
                {Array.from({ length: 12 }).map((_, i) => (
                  <span key={i} className="w-2 h-2 rounded-full bg-slate-900 inline-block" />
                ))}
              </div>
              <div className="text-[8.5px] font-mono text-slate-800">
                3 · 4 = <span className={ansCls}>12</span> &nbsp;·&nbsp; 4 · 3 ={' '}
                <span className={ansCls}>12</span>
              </div>
            </div>
            <div className="border border-slate-300 rounded p-2.5 font-mono text-[8.5px] text-slate-800 space-y-1.5">
              <div>
                6 · 5 = <span className={ansCls}>30</span>
              </div>
              <div>
                4 · 7 = <span className={ansCls}>28</span>
              </div>
              <div>
                8 · 3 = <span className={ansCls}>24</span>
              </div>
            </div>
          </div>

          <div className="text-[8px] font-semibold text-slate-800 mb-1.5">
            2. Berechne die Geldbeträge und das Rückgeld.
          </div>
          <div className="border border-slate-300 rounded p-2.5 flex items-center justify-between gap-2">
            <div className="font-mono text-[8px] text-slate-800 space-y-1.5">
              <div>
                2 € + 1 € + 50 ct ={' '}
                <span className={`border-b border-slate-400 px-1 ${ansCls}`}>3,50 €</span>
              </div>
              <div>
                5,00 € − 2,40 € ={' '}
                <span className={`border-b border-slate-400 px-1 ${ansCls}`}>2,60 €</span>
              </div>
            </div>
            <img
              src="/illustrations/moss/49-sparschwein-thumb.webp"
              alt=""
              className="w-11 h-11 object-contain"
            />
          </div>
        </>
      )

    case 'deutsch-k2-wortarten':
      return (
        <>
          <SheetHeader
            title="Wortarten im Satzkontext"
            subtitle="1. Kreuze für das fett gedruckte Wort genau eine Wortart an."
            probearbeit={probearbeit}
            solution={solution}
          />
          <div className="space-y-2.5">
            {[
              { pre: 'Der kleine ', target: 'Hund', post: ' rennt über die Wiese.', answer: 0 },
              { pre: 'Die Suppe ist heute besonders ', target: 'warm', post: '.', answer: 2 },
              { pre: 'Wir ', target: 'lesen', post: ' gemeinsam eine Geschichte.', answer: 1 },
            ].map((row, idx) => (
              <div key={idx} className="border border-slate-200 rounded p-2">
                <div className="text-[8.5px] text-slate-800 mb-1.5">
                  {idx + 1}. {row.pre}
                  <strong className="font-bold underline underline-offset-2">{row.target}</strong>
                  {row.post}
                </div>
                <div className="flex gap-4 text-[7.5px] text-slate-700">
                  {['Nomen', 'Verb', 'Adjektiv'].map((label, oi) => {
                    const checked = solution && row.answer === oi
                    return (
                      <span key={label} className="inline-flex items-center gap-1">
                        <span
                          className={`inline-flex items-center justify-center w-3 h-3 border rounded-[2px] text-[7px] font-bold ${
                            checked
                              ? 'border-[#b83724] text-[#b83724]'
                              : 'border-slate-500 text-transparent'
                          }`}
                        >
                          ✕
                        </span>
                        <span className={checked ? 'text-[#b83724] font-semibold' : ''}>{label}</span>
                      </span>
                    )
                  })}
                </div>
              </div>
            ))}
          </div>
        </>
      )

    case 'hsu-ernaehrung':
      return (
        <>
          <SheetHeader
            title="Die Ernährungspyramide"
            subtitle="1. Ordne die Begriffe aus dem Wortspeicher den Stufen zu."
            probearbeit={probearbeit}
            solution={solution}
          />
          <div className="flex items-center justify-center my-2">
            <img
              src="/illustrations/moss/hsu-ernaehrungspyramide-thumb.webp"
              alt="Ernährungspyramide"
              className="w-full max-h-40 object-contain"
            />
          </div>
          <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-200 text-[7.5px]">
            {[
              ['1. Basis:', 'Wasser & ungesüßter Tee'],
              ['2. Stufe:', 'Obst & Gemüse'],
              ['3. Stufe:', 'Brot, Nudeln & Getreide'],
              ['4. Spitze:', 'Süßigkeiten (selten)'],
            ].map(([k, v]) => (
              <div key={k} className="border border-slate-300 rounded px-2 py-1 flex justify-between gap-1">
                <span className="font-semibold text-slate-700">{k}</span>
                <span className={`truncate ${ansCls}`}>{v}</span>
              </div>
            ))}
          </div>
        </>
      )

    case 'mathe-k3-schriftlich':
      return (
        <>
          <SheetHeader
            title="Schriftliches Rechnen bis 1.000"
            subtitle="1. Rechne stellengerecht untereinander. Vergiss die Überträge nicht."
            probearbeit={probearbeit}
            solution={solution}
          />
          <div className="grid grid-cols-2 gap-3 mb-3.5">
            {[
              { op: '+', a: '348', b: '275', carry: ' 11', res: '623' },
              { op: '+', a: '519', b: '184', carry: ' 11', res: '703' },
              { op: '−', a: '742', b: '368', carry: ' 11', res: '374' },
              { op: '−', a: '905', b: '427', carry: ' 11', res: '478' },
            ].map((task, idx) => (
              <div key={idx} className="border border-slate-300 rounded p-2">
                <div className="grid grid-cols-4 text-[7px] font-mono text-center border-b border-slate-200 text-slate-400 pb-0.5">
                  <span></span><span>H</span><span>Z</span><span>E</span>
                </div>
                <div className="grid grid-cols-4 text-[9px] font-mono text-center text-slate-900 leading-snug pt-1">
                  <span></span><span>{task.a[0]}</span><span>{task.a[1]}</span><span>{task.a[2]}</span>
                  <span className="font-bold">{task.op}</span><span>{task.b[0]}</span><span>{task.b[1]}</span><span>{task.b[2]}</span>
                </div>
                <div className="grid grid-cols-4 text-[6.5px] font-mono text-center h-3 leading-3">
                  <span></span>
                  <span className={ansCls}>{task.carry[1]}</span>
                  <span className={ansCls}>{task.carry[2]}</span>
                  <span></span>
                </div>
                <div className="border-t border-slate-900 grid grid-cols-4 text-[9px] font-mono text-center pt-0.5">
                  <span></span>
                  <span className={ansCls}>{task.res[0]}</span>
                  <span className={ansCls}>{task.res[1]}</span>
                  <span className={ansCls}>{task.res[2]}</span>
                </div>
              </div>
            ))}
          </div>
          <div className="text-[7.5px] text-slate-600">
            2. Kontrolliere deine Ergebnisse mit der Umkehraufgabe.
          </div>
        </>
      )

    case 'hsu-fahrrad':
      return (
        <>
          <SheetHeader
            title="Das verkehrssichere Fahrrad"
            subtitle="1. Beschrifte die vorgeschriebenen Teile mithilfe des Wortspeichers."
            probearbeit={probearbeit}
            solution={solution}
          />
          <div className="flex items-center justify-center my-2">
            <img
              src="/illustrations/moss/hsu-fahrrad-thumb.webp"
              alt="Verkehrssicheres Fahrrad"
              className="w-full max-h-40 object-contain"
            />
          </div>
          <div className="grid grid-cols-2 gap-1.5 pt-2 border-t border-slate-200 text-[7.5px]">
            {[
              ['1', 'Hell tönende Klingel'],
              ['2', 'Vorder- & Rücklicht'],
              ['3', 'Zwei unabhängige Bremsen'],
              ['4', 'Speichen- & Pedalreflektoren'],
            ].map(([n, label]) => (
              <div key={n} className="border border-slate-300 rounded px-2 py-1 flex items-center gap-1.5">
                <span className="font-mono text-[7px] font-bold text-slate-500">{n}.</span>
                <span className={`truncate ${ansCls}`}>{label}</span>
              </div>
            ))}
          </div>
        </>
      )

    case 'deutsch-k3-satzglieder':
      return (
        <>
          <SheetHeader
            title="Umstellprobe & das / dass"
            subtitle="1. Stelle die Satzglieder zweimal sinnvoll um."
            probearbeit={probearbeit}
            solution={solution}
          />
          <div className="flex flex-wrap gap-1.5 mb-2.5">
            {['Am Morgen', 'liest', 'Mia', 'ein spannendes Buch.'].map((part, i) => (
              <span key={i} className="border border-slate-400 rounded px-1.5 py-0.5 text-[8px] text-slate-900">
                {part}
              </span>
            ))}
          </div>
          <div className="space-y-2 mb-3.5 text-[8px]">
            <div className="border-b border-slate-400 pb-0.5 min-h-[16px]">
              <span className={ansCls}>Mia liest am Morgen ein spannendes Buch.</span>
            </div>
            <div className="border-b border-slate-400 pb-0.5 min-h-[16px]">
              <span className={ansCls}>Ein spannendes Buch liest Mia am Morgen.</span>
            </div>
          </div>
          <div className="text-[8px] font-semibold text-slate-800 mb-1.5">
            2. Setze „das“ oder „dass“ ein und prüfe mit der Ersatzprobe:
          </div>
          <div className="space-y-1.5 text-[8px] text-slate-800">
            <div>
              Ich hoffe, <span className={`inline-block min-w-[26px] border-b border-slate-500 text-center ${ansCls}`}>dass</span> die Sonne morgen scheint.
            </div>
            <div>
              <span className={`inline-block min-w-[26px] border-b border-slate-500 text-center ${ansCls}`}>Das</span> neue Heft liegt auf dem Pult.
            </div>
          </div>
        </>
      )

    case 'hsu-wasserkreislauf':
      return (
        <>
          <SheetHeader
            title="Der Wasserkreislauf"
            subtitle="1. Beschrifte die vier Stationen des Wasserkreislaufs."
            probearbeit={probearbeit}
            solution={solution}
          />
          <div className="flex items-center justify-center my-2">
            <img
              src="/illustrations/moss/hsu-wasserkreislauf-thumb.webp"
              alt="Wasserkreislauf"
              className="w-full max-h-40 object-contain"
            />
          </div>
          <div className="grid grid-cols-2 gap-1.5 pt-2 border-t border-slate-200 text-[7.5px]">
            {[
              ['A', 'Verdunstung'],
              ['B', 'Wolkenbildung'],
              ['C', 'Niederschlag'],
              ['D', 'Grundwasser & Fluss'],
            ].map(([n, label]) => (
              <div key={n} className="border border-slate-300 rounded px-2 py-1 flex items-center gap-1.5">
                <span className="font-mono text-[7px] font-bold text-slate-500">{n}</span>
                <span className={`truncate ${ansCls}`}>{label}</span>
              </div>
            ))}
          </div>
        </>
      )

    case 'englisch-mix':
      return (
        <>
          <SheetHeader
            title="At School & Mini-Dialogues (en-GB)"
            subtitle="1. Match the English words and complete the short dialogue."
            probearbeit={probearbeit}
            solution={solution}
          />
          <div className="grid grid-cols-2 gap-2.5 mb-3 text-[8px] text-slate-800">
            <div className="space-y-1.5">
              {[
                ['1. rubber', 'B'],
                ['2. pencil case', 'C'],
                ['3. rabbit', 'A'],
              ].map(([word, letter]) => (
                <div key={word} className="border border-slate-300 rounded px-2 py-1 flex justify-between">
                  <span>{word}</span>
                  <span className={`font-mono ${ansCls}`}>{letter}</span>
                </div>
              ))}
            </div>
            <div className="space-y-1.5">
              <div className="border border-dashed border-slate-300 rounded px-2 py-1">A · Kaninchen</div>
              <div className="border border-dashed border-slate-300 rounded px-2 py-1">B · Radiergummi</div>
              <div className="border border-dashed border-slate-300 rounded px-2 py-1">C · Mäppchen</div>
            </div>
          </div>
          <div className="border border-slate-300 rounded p-2.5 text-[8px] text-slate-800 space-y-1.5">
            <div>
              <strong>Tom:</strong> Have you got a{' '}
              <span className={`inline-block min-w-[36px] border-b border-slate-500 text-center ${ansCls}`}>
                rubber
              </span>
              , please?
            </div>
            <div>
              <strong>Mia:</strong> Yes, here you{' '}
              <span className={`inline-block min-w-[24px] border-b border-slate-500 text-center ${ansCls}`}>
                are
              </span>
              !
            </div>
          </div>
        </>
      )

    case 'hsu-bayern':
      return (
        <>
          <SheetHeader
            title="Bayern & Himmelsrichtungen"
            subtitle="1. Beschrifte die Karte und bestimme die Himmelsrichtungen."
            probearbeit={probearbeit}
            solution={solution}
          />
          <div className="flex items-center justify-center gap-3 my-2">
            <img
              src="/illustrations/moss/hsu-bayernkarte-thumb.webp"
              alt="Bayernkarte"
              className="w-2/3 max-h-40 object-contain"
            />
            <img
              src="/illustrations/moss/54-kompass-thumb.webp"
              alt=""
              className="w-14 h-14 object-contain"
            />
          </div>
          <div className="grid grid-cols-2 gap-1.5 pt-2 border-t border-slate-200 text-[7.5px]">
            <div className="border border-slate-300 rounded px-2 py-1">
              Landeshauptstadt: <span className={ansCls}>München</span>
            </div>
            <div className="border border-slate-300 rounded px-2 py-1">
              Fluss: <span className={ansCls}>Donau / Main</span>
            </div>
          </div>
        </>
      )

    case 'mathe-k4-geometrie':
      return (
        <>
          <SheetHeader
            title="Flächeninhalt, Umfang & Sachaufgaben"
            subtitle="1. Bestimme Flächeninhalt und Umfang des Rechtecks (1 Kästchen = 1 cm²)."
            probearbeit={probearbeit}
            solution={solution}
          />
          <div className="grid grid-cols-2 gap-3 mb-3.5">
            <div className="border border-slate-300 rounded p-2.5 flex flex-col items-center justify-center">
              <div className="grid grid-cols-5 border border-slate-800 w-24 h-14">
                {Array.from({ length: 15 }).map((_, i) => (
                  <span key={i} className="border border-slate-200 bg-slate-100/70" />
                ))}
              </div>
              <div className="text-[7.5px] font-mono text-slate-800 mt-2">
                A = <span className={ansCls}>15</span> cm² · u = <span className={ansCls}>16</span> cm
              </div>
            </div>
            <div className="border border-slate-300 rounded p-2.5 text-[7.5px] text-slate-800 space-y-1.5">
              <div className="font-semibold text-slate-900">2. Schulausflug</div>
              <p className="leading-snug text-slate-700">
                24 Kinder fahren mit dem Bus. Ein Ticket kostet 3,50 €.
              </p>
              <div className="border-t border-dashed border-slate-300 pt-1 font-mono">
                R: <span className={ansCls}>24 · 3,50 € = 84,00 €</span>
              </div>
            </div>
          </div>
          <div className="text-[7.5px] text-slate-700 border-b border-slate-300 pb-1">
            A: <span className={ansCls}>Alle Tickets zusammen kosten 84,00 €.</span>
          </div>
        </>
      )
  }
}

function buildEditionHref(
  edition: EditionSpec,
  gradeFilter: GradeFilter,
  probearbeit: boolean
): string {
  const params = new URLSearchParams()
  params.set('fach', edition.subject)
  const chosenGrade =
    gradeFilter !== 'Alle' && edition.grades.includes(gradeFilter)
      ? gradeFilter
      : edition.defaultGrade
  params.set('klasse', `${chosenGrade}. Klasse`)
  params.set('topic', edition.topicId)
  if (edition.cardKeys.length > 0) {
    params.set('cards', edition.cardKeys.join(','))
  }
  if (edition.useLineatur) {
    params.set('lineatur', '1')
  }
  if (probearbeit) {
    params.set('mode', 'probearbeit')
  }
  return `/dashboard/tool/aufgaben-differenziert?${params.toString()}`
}

export function DashboardQuickStart({ isAuthenticated = false }: { isAuthenticated?: boolean }) {
  const [subjectFilter, setSubjectFilter] = useState<SubjectFilter>('Alle')
  const [gradeFilter, setGradeFilter] = useState<GradeFilter>('Alle')
  const [activeId, setActiveId] = useState<string>(EDITIONS[0].id)
  const [showSolution, setShowSolution] = useState(false)
  const [bwPreview, setBwPreview] = useState(false)
  const [probearbeitMode, setProbearbeitMode] = useState(false)
  const [recentItems, setRecentItems] = useState<RecentEntry[]>([])

  useEffect(() => {
    let active = true
    const cloudPromise = isAuthenticated ? defaultCloudWorksheetStore.list() : Promise.resolve([])
    Promise.allSettled([
      defaultLocalWorksheetStore.listProjects(),
      cloudPromise,
    ]).then(([localRes, cloudRes]) => {
      if (!active) return
      const combined: RecentEntry[] = []
      if (cloudRes.status === 'fulfilled') {
        for (const item of cloudRes.value as CloudWorksheetSummary[]) {
          combined.push({
            id: `cloud-${item.id}`,
            rawId: item.id,
            title: item.title,
            subject: item.subject,
            grade: item.grade,
            updatedAt: item.updatedAt,
            source: 'cloud',
          })
        }
      }
      if (localRes.status === 'fulfilled') {
        for (const item of localRes.value as LocalWorksheetSummary[]) {
          combined.push({
            id: `local-${item.id}`,
            rawId: item.id,
            title: item.title,
            subject: item.subject,
            grade: item.grade,
            updatedAt: item.updatedAt,
            source: 'local',
          })
        }
      }
      combined.sort((a, b) => Date.parse(b.updatedAt) - Date.parse(a.updatedAt))
      setRecentItems(combined.slice(0, 3))
    })
    return () => {
      active = false
    }
  }, [isAuthenticated])

  const filteredEditions = useMemo(() => {
    return EDITIONS.filter(ed => {
      if (subjectFilter !== 'Alle' && ed.subject !== subjectFilter) return false
      if (gradeFilter !== 'Alle' && !ed.grades.includes(gradeFilter)) return false
      return true
    })
  }, [subjectFilter, gradeFilter])

  const activeEdition = useMemo(() => {
    return (
      filteredEditions.find(ed => ed.id === activeId) ??
      filteredEditions[0] ??
      EDITIONS[0]
    )
  }, [filteredEditions, activeId])

  const activeHref = useMemo(
    () => buildEditionHref(activeEdition, gradeFilter, probearbeitMode),
    [activeEdition, gradeFilter, probearbeitMode]
  )

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* ── RUHIGER EINSTIEGS-KOPF MIT KLARER HAUPTAKTION ── */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1">
          <h1 className="atelier-serif text-3xl font-normal tracking-tight text-slate-900 leading-tight">
            Werkstatt
          </h1>
          <p className="text-sm text-slate-500">
            Starte ein leeres Blatt oder wähle eine fertige Vorlage aus dem Katalog.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <Link
            href="/dashboard/werkzeug/vertretung"
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-gray-200 bg-white text-xs font-medium text-slate-700 hover:bg-gray-50 transition-colors"
          >
            <Zap className="w-3.5 h-3.5 text-amber-600" aria-hidden="true" />
            <span>Vertretung (20 s)</span>
          </Link>
          <Link
            href="/dashboard/tool/aufgaben-differenziert?mode=probearbeit"
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-gray-200 bg-white text-xs font-medium text-slate-700 hover:bg-gray-50 transition-colors"
          >
            <ClipboardCheck className="w-3.5 h-3.5 text-slate-500" aria-hidden="true" />
            <span>Probearbeit</span>
          </Link>
          <Link
            href="/dashboard/tool/aufgaben-differenziert"
            className="atelier-cta inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold shadow-xs transition-colors"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            <span>Neues Arbeitsblatt</span>
          </Link>
        </div>
      </div>

      {/* ── ZULETZT BEARBEITET (HORIZONTAL, NUR WENN VORHANDEN) ── */}
      {recentItems.length > 0 && (
        <div className="space-y-2.5">
          <div className="flex items-center justify-between">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Zuletzt bearbeitet
            </h2>
            <Link
              href="/dashboard/tool/aufgaben-differenziert"
              className="text-xs text-slate-500 hover:text-slate-900 transition-colors"
            >
              Alle im Editor →
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {recentItems.map(item => {
              const openParam = item.source === 'cloud' ? 'openCloud' : 'openLocal'
              const href = `/dashboard/tool/aufgaben-differenziert?${openParam}=${encodeURIComponent(item.rawId)}`
              return (
                <Link
                  key={item.id}
                  href={href}
                  className="group flex items-center justify-between gap-3 rounded-xl border border-gray-200/90 bg-white px-4 py-3 hover:border-gray-300 hover:shadow-xs transition-all"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-900 truncate">
                      {item.source === 'cloud' ? (
                        <Cloud className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      ) : (
                        <HardDrive className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      )}
                      <span className="truncate">{item.title}</span>
                    </div>
                    <p className="text-[11px] text-slate-500 mt-0.5 truncate">
                      {item.subject} · Kl. {item.grade}
                    </p>
                  </div>
                  <span className="font-mono text-[10.5px] text-slate-400 shrink-0 tabular-nums">
                    {formatShortDate(item.updatedAt)}
                  </span>
                </Link>
              )
            })}
          </div>
        </div>
      )}

      {/* ── RUHIGER VORLAGEN-KATALOG + DIN-A4-VORSCHAU ── */}
      <section
        aria-label="Vorlagen-Katalog und Vorschau"
        className="grid grid-cols-1 xl:grid-cols-[minmax(320px,390px)_1fr] gap-0 border border-gray-200/90 rounded-2xl overflow-hidden bg-white shadow-2xs"
      >
        {/* Linke Spalte: Filter & Vorlagenliste */}
        <div className="flex flex-col border-b xl:border-b-0 xl:border-r border-gray-200/80 bg-white">
          <div className="px-5 py-4 border-b border-gray-100 space-y-3">
            <div className="flex flex-wrap items-center gap-1" role="tablist" aria-label="Fach">
              {SUBJECT_FILTERS.map(tab => {
                const active = subjectFilter === tab.id
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setSubjectFilter(tab.id)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-colors ${
                      active
                        ? 'atelier-pill-active'
                        : 'text-slate-600 hover:bg-gray-100 hover:text-slate-900'
                    }`}
                  >
                    {tab.label}
                  </button>
                )
              })}
            </div>

            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-medium text-slate-400">
                Jahrgang
              </span>
              <div className="inline-flex items-center gap-1" role="group" aria-label="Jahrgangsstufe">
                {GRADE_FILTERS.map(tab => {
                  const active = gradeFilter === tab.id
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      aria-pressed={active}
                      onClick={() => setGradeFilter(tab.id)}
                      className={`min-w-[28px] px-2 py-0.5 rounded-md text-xs font-medium transition-colors ${
                        active
                          ? 'atelier-pill-active font-semibold'
                          : 'text-slate-500 hover:bg-gray-100 hover:text-slate-900'
                      }`}
                    >
                      {tab.label}
                    </button>
                  )
                })}
              </div>
            </div>
          </div>

          {/* Vorlagenliste */}
          <div className="flex-1 overflow-y-auto max-h-[540px] divide-y divide-gray-100">
            {filteredEditions.length === 0 ? (
              <div className="px-6 py-12 text-center space-y-2">
                <p className="text-sm text-slate-500">Keine Vorlage für diese Auswahl.</p>
                <button
                  type="button"
                  onClick={() => {
                    setSubjectFilter('Alle')
                    setGradeFilter('Alle')
                  }}
                  className="text-xs font-medium text-slate-900 underline underline-offset-4"
                >
                  Filter zurücksetzen
                </button>
              </div>
            ) : (
              filteredEditions.map(ed => {
                const isSelected = activeEdition.id === ed.id
                const href = buildEditionHref(ed, gradeFilter, probearbeitMode)
                return (
                  <Link
                    key={ed.id}
                    href={href}
                    onMouseEnter={() => setActiveId(ed.id)}
                    onFocus={() => setActiveId(ed.id)}
                    className={`group flex items-center justify-between gap-3 px-5 py-3.5 transition-colors relative ${
                      isSelected ? 'bg-gray-50' : 'hover:bg-gray-50/60'
                    }`}
                  >
                    {isSelected && (
                      <span
                        aria-hidden="true"
                        className="absolute left-0 top-2.5 bottom-2.5 w-[2.5px] rounded-r bg-[var(--atelier-accent)]"
                      />
                    )}
                    <div className="min-w-0 flex-1">
                      <div className="text-[13.5px] font-medium text-slate-900 leading-snug truncate">
                        {ed.title}
                      </div>
                      <div className="text-[11.5px] text-slate-500 truncate mt-0.5">
                        {ed.subtitle}
                      </div>
                    </div>
                    <span className="shrink-0 rounded-md bg-gray-100 px-2 py-0.5 text-[10.5px] font-medium text-slate-600 tabular-nums">
                      {ed.subjectCode} · {ed.gradeLabel}
                    </span>
                  </Link>
                )
              })
            )}
          </div>
        </div>

        {/* Rechte Spalte: Ruhige DIN-A4-Vorschau */}
        <div className="atelier-lighttable flex flex-col justify-between min-h-[540px]">
          <div className="border-b border-gray-200/70 bg-white/80 backdrop-blur-xs px-5 py-2.5 flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-medium text-slate-500 truncate">
              Vorschau · {activeEdition.title}
            </span>

            <div className="flex items-center gap-1.5 ml-auto">
              <div
                role="group"
                aria-label="Blattansicht"
                className="inline-flex items-center rounded-lg border border-gray-200 bg-white p-0.5 text-xs"
              >
                <button
                  type="button"
                  aria-pressed={!showSolution}
                  onClick={() => setShowSolution(false)}
                  className={`px-2.5 py-1 rounded-md font-medium transition-colors ${
                    !showSolution ? 'atelier-pill-active' : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Schüler
                </button>
                <button
                  type="button"
                  aria-pressed={showSolution}
                  onClick={() => setShowSolution(true)}
                  className={`px-2.5 py-1 rounded-md font-medium transition-colors ${
                    showSolution ? 'atelier-pill-active' : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Lösung
                </button>
              </div>

              <button
                type="button"
                aria-pressed={bwPreview}
                onClick={() => setBwPreview(prev => !prev)}
                className={`px-2.5 py-1.5 rounded-lg border text-xs font-medium transition-colors ${
                  bwPreview
                    ? 'atelier-pill-active border-transparent'
                    : 'border-gray-200 bg-white text-slate-600 hover:text-slate-900'
                }`}
              >
                S/W
              </button>

              <button
                type="button"
                aria-pressed={probearbeitMode}
                onClick={() => setProbearbeitMode(prev => !prev)}
                className={`px-2.5 py-1.5 rounded-lg border text-xs font-medium transition-colors ${
                  probearbeitMode
                    ? 'atelier-pill-active border-transparent'
                    : 'border-gray-200 bg-white text-slate-600 hover:text-slate-900'
                }`}
              >
                Probearbeit
              </button>
            </div>
          </div>

          {/* Zentrale DIN-A4-Papierbühne */}
          <div className="flex-1 flex items-center justify-center p-6 sm:p-8">
            <Link
              href={activeHref}
              className="group relative w-full max-w-[390px] focus:outline-none"
            >
              <div
                data-bw={bwPreview ? 'true' : 'false'}
                className="atelier-paper aspect-[210/297] w-full rounded-[3px] border border-slate-300/90 p-6 flex flex-col justify-between transition-transform duration-200 group-hover:-translate-y-0.5"
              >
                <div className="select-none">
                  <LiveA4Preview
                    edition={activeEdition}
                    solution={showSolution}
                    probearbeit={probearbeitMode}
                  />
                </div>

                <div className="pt-2 border-t border-slate-200 flex items-center justify-between text-[7px] font-mono text-slate-400">
                  <span>{activeEdition.competency}</span>
                  <span>
                    {probearbeitMode ? 'Probearbeit · ' : ''}
                    {showSolution ? 'Lösung' : 'Seite 1'}
                  </span>
                </div>
              </div>
            </Link>
          </div>

          {/* Klare Fußzeile */}
          <div className="border-t border-gray-200/70 bg-white/90 backdrop-blur-xs px-5 py-3.5 flex items-center justify-between gap-3">
            <div className="min-w-0">
              <div className="text-xs font-medium text-slate-500 truncate">
                {activeEdition.subject} · {activeEdition.gradeLabel} · {activeEdition.competency}
              </div>
            </div>

            <Link
              href={activeHref}
              className="atelier-cta inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold transition-colors shrink-0"
            >
              <span>Vorlage im Editor öffnen</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  )
}
