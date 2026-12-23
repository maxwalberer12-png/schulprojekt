'use client'

import { useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import { Plus, Clock, Cloud, HardDrive, Search, ArrowUpRight } from 'lucide-react'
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
  | 'Probearbeit'

type GradeFilter = 'Alle' | '1' | '2' | '3' | '4'

type DirectionMode = 'vorlagen-tisch' | 'studio' | 'direkt-editor'

type PaperTemplate = {
  id: string
  title: string
  subject: 'Mathematik' | 'Deutsch' | 'Sachunterricht (HSU)' | 'Englisch'
  subjectShort: string
  grades: ('1' | '2' | '3' | '4')[]
  gradeLabel: string
  defaultGrade: '1' | '2' | '3' | '4'
  isProbearbeit?: boolean
  kind:
    | 'mathe-k1-zerlegung'
    | 'mathe-k2-einmaleins'
    | 'mathe-k3-schriftlich'
    | 'mathe-k4-geometrie'
    | 'deutsch-k1-silben'
    | 'deutsch-k2-wortarten'
    | 'deutsch-k3-satzglieder'
    | 'hsu-fahrrad'
    | 'hsu-wasserkreislauf'
    | 'hsu-bayern'
    | 'hsu-ernaehrung'
    | 'englisch-mix'
    | 'probearbeit-mathe'
    | 'probearbeit-deutsch'
}

const TEMPLATES: PaperTemplate[] = [
  {
    id: 'mathe-k1-zerlegung',
    title: 'Zahlzerlegung & Rechenhäuser',
    subject: 'Mathematik',
    subjectShort: 'Mathematik',
    grades: ['1'],
    gradeLabel: '1. Klasse',
    defaultGrade: '1',
    kind: 'mathe-k1-zerlegung',
  },
  {
    id: 'deutsch-k1-silben',
    title: 'Silbenbögen & Anlaute',
    subject: 'Deutsch',
    subjectShort: 'Deutsch',
    grades: ['1'],
    gradeLabel: '1. Klasse',
    defaultGrade: '1',
    kind: 'deutsch-k1-silben',
  },
  {
    id: 'mathe-k2-einmaleins',
    title: 'Einmaleins & Rechnen mit Geld',
    subject: 'Mathematik',
    subjectShort: 'Mathematik',
    grades: ['2'],
    gradeLabel: '2. Klasse',
    defaultGrade: '2',
    kind: 'mathe-k2-einmaleins',
  },
  {
    id: 'deutsch-k2-wortarten',
    title: 'Wortarten im Satzkontext',
    subject: 'Deutsch',
    subjectShort: 'Deutsch',
    grades: ['2'],
    gradeLabel: '2. Klasse',
    defaultGrade: '2',
    kind: 'deutsch-k2-wortarten',
  },
  {
    id: 'hsu-ernaehrung',
    title: 'Ernährungspyramide & Zuordnung',
    subject: 'Sachunterricht (HSU)',
    subjectShort: 'Sachunterricht',
    grades: ['1', '2'],
    gradeLabel: '1.–2. Klasse',
    defaultGrade: '2',
    kind: 'hsu-ernaehrung',
  },
  {
    id: 'mathe-k3-schriftlich',
    title: 'Schriftliches Rechnen bis 1.000',
    subject: 'Mathematik',
    subjectShort: 'Mathematik',
    grades: ['3'],
    gradeLabel: '3. Klasse',
    defaultGrade: '3',
    kind: 'mathe-k3-schriftlich',
  },
  {
    id: 'hsu-fahrrad',
    title: 'Verkehrssicheres Fahrrad',
    subject: 'Sachunterricht (HSU)',
    subjectShort: 'Sachunterricht',
    grades: ['3', '4'],
    gradeLabel: '3.–4. Klasse',
    defaultGrade: '4',
    kind: 'hsu-fahrrad',
  },
  {
    id: 'deutsch-k3-satzglieder',
    title: 'Satzglieder & das / dass',
    subject: 'Deutsch',
    subjectShort: 'Deutsch',
    grades: ['3', '4'],
    gradeLabel: '3.–4. Klasse',
    defaultGrade: '3',
    kind: 'deutsch-k3-satzglieder',
  },
  {
    id: 'hsu-wasserkreislauf',
    title: 'Wasserkreislauf beschriften',
    subject: 'Sachunterricht (HSU)',
    subjectShort: 'Sachunterricht',
    grades: ['3', '4'],
    gradeLabel: '3.–4. Klasse',
    defaultGrade: '3',
    kind: 'hsu-wasserkreislauf',
  },
  {
    id: 'englisch-mix',
    title: 'Vocabulary, Reading & Dialoge',
    subject: 'Englisch',
    subjectShort: 'Englisch (en-GB)',
    grades: ['3', '4'],
    gradeLabel: '3.–4. Klasse',
    defaultGrade: '3',
    kind: 'englisch-mix',
  },
  {
    id: 'hsu-bayern',
    title: 'Bayern & Himmelsrichtungen',
    subject: 'Sachunterricht (HSU)',
    subjectShort: 'Sachunterricht',
    grades: ['3', '4'],
    gradeLabel: '4. Klasse',
    defaultGrade: '4',
    kind: 'hsu-bayern',
  },
  {
    id: 'mathe-k4-geometrie',
    title: 'Flächen, Umfang & Sachaufgaben',
    subject: 'Mathematik',
    subjectShort: 'Mathematik',
    grades: ['4'],
    gradeLabel: '4. Klasse',
    defaultGrade: '4',
    kind: 'mathe-k4-geometrie',
  },
  {
    id: 'probearbeit-mathe',
    title: 'Probearbeit Mathematik',
    subject: 'Mathematik',
    subjectShort: 'Probearbeit',
    grades: ['1', '2', '3', '4'],
    gradeLabel: '1.–4. Klasse · mit Notenschlüssel',
    defaultGrade: '3',
    isProbearbeit: true,
    kind: 'probearbeit-mathe',
  },
  {
    id: 'probearbeit-deutsch',
    title: 'Probearbeit Deutsch',
    subject: 'Deutsch',
    subjectShort: 'Probearbeit',
    grades: ['1', '2', '3', '4'],
    gradeLabel: '1.–4. Klasse · mit Notenschlüssel',
    defaultGrade: '3',
    isProbearbeit: true,
    kind: 'probearbeit-deutsch',
  },
]

const SUBJECT_TABS: { id: SubjectFilter; label: string }[] = [
  { id: 'Alle', label: 'Alle Vorlagen' },
  { id: 'Mathematik', label: 'Mathematik' },
  { id: 'Deutsch', label: 'Deutsch' },
  { id: 'Sachunterricht (HSU)', label: 'Sachunterricht' },
  { id: 'Englisch', label: 'Englisch' },
  { id: 'Probearbeit', label: 'Probearbeiten' },
]

const GRADE_TABS: { id: GradeFilter; label: string }[] = [
  { id: 'Alle', label: 'Alle' },
  { id: '1', label: 'Kl. 1' },
  { id: '2', label: 'Kl. 2' },
  { id: '3', label: 'Kl. 3' },
  { id: '4', label: 'Kl. 4' },
]

type RecentEntry = {
  id: string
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

function SheetHeader({ title, subtitle }: { title: string; subtitle: string }) {
  return (
    <div className="border-b border-slate-300 pb-1.5 mb-2">
      <div className="flex justify-between text-[6px] text-slate-500 mb-1">
        <span>Name: ______________</span>
        <span>Datum: ________</span>
      </div>
      <div className="text-[8.5px] font-bold tracking-tight text-slate-900 leading-tight truncate">
        {title}
      </div>
      <div className="text-[6px] text-slate-500 truncate">{subtitle}</div>
    </div>
  )
}

function SheetMiniatureContent({ kind }: { kind: PaperTemplate['kind'] }) {
  switch (kind) {
    case 'mathe-k1-zerlegung':
      return (
        <>
          <SheetHeader title="Zahlzerlegung bis 10" subtitle="1. Zerlege die Zahlen im Rechenhaus." />
          <div className="grid grid-cols-3 gap-1.5 mb-2.5">
            {[
              { roof: '10', rows: [['3', ''], ['', '6'], ['5', ''], ['8', '']] },
              { roof: '8', rows: [['2', ''], ['4', ''], ['', '1'], ['5', '']] },
              { roof: '9', rows: [['', '4'], ['6', ''], ['2', ''], ['', '7']] },
            ].map((h, idx) => (
              <div key={idx} className="flex flex-col items-center">
                <div className="w-full h-3 bg-slate-800 text-white text-[6.5px] font-bold flex items-center justify-center rounded-t-[3px]">
                  {h.roof}
                </div>
                <div className="w-full border border-t-0 border-slate-400">
                  {h.rows.map((r, ri) => (
                    <div key={ri} className="grid grid-cols-2 border-b last:border-b-0 border-slate-300 text-[6px] text-center h-3 leading-3">
                      <span className="border-r border-slate-300 text-slate-800">{r[0]}</span>
                      <span className="text-slate-800">{r[1]}</span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
          <div className="text-[6px] font-semibold text-slate-700 mb-1">2. Schüttelboxen ausfüllen</div>
          <div className="flex items-center justify-between gap-2 border border-slate-300 rounded px-2 py-1.5">
            <div className="flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-slate-800 inline-block" />
              <span className="w-1.5 h-1.5 rounded-full bg-slate-800 inline-block" />
              <span className="w-1.5 h-1.5 rounded-full bg-slate-800 inline-block" />
              <span className="mx-1 border-l border-slate-400 h-3 inline-block" />
              <span className="w-1.5 h-1.5 rounded-full border border-slate-500 inline-block" />
              <span className="w-1.5 h-1.5 rounded-full border border-slate-500 inline-block" />
            </div>
            <img
              src="/illustrations/moss/06-apfel-thumb.webp"
              alt=""
              className="w-7 h-7 object-contain opacity-90"
            />
          </div>
        </>
      )

    case 'mathe-k2-einmaleins':
      return (
        <>
          <SheetHeader title="Einmaleins & Geld bis 100" subtitle="1. Schreibe Malaufgabe und Tauschaufgabe." />
          <div className="grid grid-cols-2 gap-2 mb-2.5">
            <div className="border border-slate-300 rounded p-1.5">
              <div className="grid grid-cols-4 gap-1 w-fit mx-auto mb-1">
                {Array.from({ length: 12 }).map((_, i) => (
                  <span key={i} className="w-1.5 h-1.5 rounded-full bg-slate-800 inline-block" />
                ))}
              </div>
              <div className="text-[6px] text-slate-700 text-center">___ · ___ = ___</div>
            </div>
            <div className="border border-slate-300 rounded p-1.5 flex flex-col justify-between">
              <div className="text-[6.5px] text-slate-800 space-y-0.5 font-mono">
                <div>3 · 4 = ___</div>
                <div>6 · 5 = ___</div>
                <div>4 · 7 = ___</div>
              </div>
            </div>
          </div>
          <div className="text-[6px] font-semibold text-slate-700 mb-1">2. Wie viel Geld ist im Sparschwein?</div>
          <div className="border border-slate-300 rounded p-1.5 flex items-center justify-between">
            <div className="text-[6px] text-slate-700 space-y-0.5">
              <div>2 € + 1 € + 50 ct = ______</div>
              <div>5 € − 2,40 € = ______</div>
            </div>
            <img
              src="/illustrations/moss/49-sparschwein-thumb.webp"
              alt=""
              className="w-8 h-8 object-contain"
            />
          </div>
        </>
      )

    case 'mathe-k3-schriftlich':
      return (
        <>
          <SheetHeader title="Schriftliche Addition & Subtraktion" subtitle="1. Rechne stellengerecht untereinander." />
          <div className="grid grid-cols-2 gap-2 mb-2.5">
            {[
              { op: '+', a: '348', b: '275' },
              { op: '+', a: '519', b: '184' },
              { op: '−', a: '742', b: '368' },
              { op: '−', a: '905', b: '427' },
            ].map((task, idx) => (
              <div key={idx} className="border border-slate-300 rounded p-1">
                <div className="grid grid-cols-4 text-[6px] font-mono text-center border-b border-slate-200 text-slate-400">
                  <span></span><span>H</span><span>Z</span><span>E</span>
                </div>
                <div className="grid grid-cols-4 text-[6.5px] font-mono text-center text-slate-900 leading-tight pt-0.5">
                  <span></span><span>{task.a[0]}</span><span>{task.a[1]}</span><span>{task.a[2]}</span>
                  <span className="font-bold">{task.op}</span><span>{task.b[0]}</span><span>{task.b[1]}</span><span>{task.b[2]}</span>
                </div>
                <div className="border-t border-slate-800 mt-1 h-2.5" />
              </div>
            ))}
          </div>
          <div className="text-[6px] text-slate-500">2. Überschlage zuerst und kontrolliere mit der Probe.</div>
        </>
      )

    case 'mathe-k4-geometrie':
      return (
        <>
          <SheetHeader title="Flächeninhalt, Umfang & Sachaufgaben" subtitle="1. Bestimme Flächeninhalt und Umfang." />
          <div className="grid grid-cols-2 gap-2 mb-2.5">
            <div className="border border-slate-300 rounded p-1.5 flex flex-col items-center justify-center">
              <div className="grid grid-cols-5 border border-slate-700 w-14 h-9">
                {Array.from({ length: 15 }).map((_, i) => (
                  <span key={i} className="border border-slate-200 bg-slate-100/70" />
                ))}
              </div>
              <span className="text-[5.5px] text-slate-600 mt-1">A = ___ cm² · u = ___ cm</span>
            </div>
            <div className="border border-slate-300 rounded p-1.5 text-[6px] text-slate-700 space-y-1">
              <div className="font-semibold text-slate-800">Schulausflug</div>
              <div className="leading-tight">24 Kinder fahren mit dem Bus. Ein Ticket kostet 3,50 €.</div>
              <div className="border-t border-dashed border-slate-300 pt-0.5 text-[5.5px] text-slate-500">F: / R: / A:</div>
            </div>
          </div>
          <div className="space-y-1.5">
            <div className="border-b border-slate-300 h-2" />
            <div className="border-b border-slate-300 h-2" />
          </div>
        </>
      )

    case 'deutsch-k1-silben':
      return (
        <>
          <SheetHeader title="Silben schwingen & Anlaute" subtitle="1. Zeichne die Silbenbögen und schreibe ins Haus." />
          <div className="flex items-center justify-between border border-slate-200 rounded p-1.5 mb-2">
            <div className="space-y-1">
              <div className="text-[8px] font-semibold tracking-wide text-slate-900">Eu · le &nbsp;&nbsp; So · nne</div>
              <svg viewBox="0 0 90 10" className="w-20 h-2.5 text-slate-700" fill="none">
                <path d="M2 2 Q 11 10 20 2" stroke="currentColor" strokeWidth="1.2" />
                <path d="M24 2 Q 32 10 40 2" stroke="currentColor" strokeWidth="1.2" />
                <path d="M48 2 Q 57 10 66 2" stroke="currentColor" strokeWidth="1.2" />
                <path d="M70 2 Q 79 10 88 2" stroke="currentColor" strokeWidth="1.2" />
              </svg>
            </div>
            <img
              src="/illustrations/moss/17-eule-thumb.webp"
              alt=""
              className="w-8 h-8 object-contain"
            />
          </div>
          <div className="text-[6px] font-semibold text-slate-700 mb-1">2. Schreibe sauber in die Lineatur 1</div>
          <div className="space-y-2">
            {[0, 1, 2].map(row => (
              <div key={row} className="space-y-1">
                <div className="border-t border-dashed border-slate-300" />
                <div className="border-t border-slate-300" />
                <div className="border-t border-slate-700" />
                <div className="border-t border-dashed border-slate-300" />
              </div>
            ))}
          </div>
        </>
      )

    case 'deutsch-k2-wortarten':
      return (
        <>
          <SheetHeader title="Wortarten im Satz erkennen" subtitle="1. Kreuze die richtige Wortart für das markierte Wort an." />
          <div className="space-y-1.5 mb-2">
            {[
              'Der kleine Hund rennt über die Wiese.',
              'Die Suppe ist heute besonders warm.',
              'Wir lesen gemeinsam eine Geschichte.',
            ].map((sentence, idx) => (
              <div key={idx} className="border border-slate-200 rounded p-1.5">
                <div className="text-[6px] text-slate-800 leading-tight mb-1">{sentence}</div>
                <div className="flex gap-2 text-[5.5px] text-slate-600">
                  <span>☐ Nomen</span>
                  <span>☐ Verb</span>
                  <span>☐ Adjektiv</span>
                </div>
              </div>
            ))}
          </div>
        </>
      )

    case 'deutsch-k3-satzglieder':
      return (
        <>
          <SheetHeader title="Umstellprobe & das / dass" subtitle="1. Stelle die Satzglieder zweimal sinnvoll um." />
          <div className="flex flex-wrap gap-1 mb-2">
            {['Am Morgen', 'liest', 'Mia', 'ein Buch.'].map((part, i) => (
              <span key={i} className="border border-slate-400 rounded px-1 py-0.5 text-[6px] text-slate-800">
                {part}
              </span>
            ))}
          </div>
          <div className="space-y-1.5 mb-2.5">
            <div className="border-b border-slate-400 h-2.5" />
            <div className="border-b border-slate-400 h-2.5" />
          </div>
          <div className="text-[6px] font-semibold text-slate-700 mb-1">2. Setze „das“ oder „dass“ ein</div>
          <div className="text-[6px] text-slate-700 space-y-1">
            <div>Ich hoffe, ____ die Sonne scheint.</div>
            <div>____ neue Heft liegt auf dem Tisch.</div>
          </div>
        </>
      )

    case 'hsu-fahrrad':
      return (
        <>
          <SheetHeader title="Das verkehrssichere Fahrrad" subtitle="1. Beschrifte die wichtigen Teile mithilfe des Wortspeichers." />
          <div className="flex items-center justify-center my-1.5">
            <img
              src="/illustrations/moss/hsu-fahrrad-thumb.webp"
              alt="Verkehrssicheres Fahrrad"
              className="w-full max-h-24 object-contain"
            />
          </div>
          <div className="flex flex-wrap gap-1 pt-1.5 border-t border-slate-200">
            {['Klingel', 'Reflektor', 'Bremse', 'Licht'].map(word => (
              <span key={word} className="px-1.5 py-0.5 border border-slate-300 rounded text-[5.5px] text-slate-700">
                {word}
              </span>
            ))}
          </div>
        </>
      )

    case 'hsu-wasserkreislauf':
      return (
        <>
          <SheetHeader title="Der Wasserkreislauf" subtitle="1. Ordne die Begriffe den Stationen im Bild zu." />
          <div className="flex items-center justify-center my-1.5">
            <img
              src="/illustrations/moss/hsu-wasserkreislauf-thumb.webp"
              alt="Wasserkreislauf"
              className="w-full max-h-24 object-contain"
            />
          </div>
          <div className="flex flex-wrap gap-1 pt-1.5 border-t border-slate-200">
            {['Verdunstung', 'Wolken', 'Niederschlag', 'Grundwasser'].map(word => (
              <span key={word} className="px-1.5 py-0.5 border border-slate-300 rounded text-[5.5px] text-slate-700">
                {word}
              </span>
            ))}
          </div>
        </>
      )

    case 'hsu-bayern':
      return (
        <>
          <SheetHeader title="Bayern & Himmelsrichtungen" subtitle="1. Beschrifte die Karte und bestimme die Richtung." />
          <div className="flex items-center justify-center gap-2 my-1.5">
            <img
              src="/illustrations/moss/hsu-bayernkarte-thumb.webp"
              alt="Bayernkarte"
              className="w-2/3 max-h-24 object-contain"
            />
            <img
              src="/illustrations/moss/54-kompass-thumb.webp"
              alt=""
              className="w-9 h-9 object-contain"
            />
          </div>
          <div className="text-[5.5px] text-slate-600 border-t border-slate-200 pt-1">
            Regierungsbezirke · Flüsse · Nachbarländer
          </div>
        </>
      )

    case 'hsu-ernaehrung':
      return (
        <>
          <SheetHeader title="Gesunde Ernährung" subtitle="1. Beschrifte die Stufen der Ernährungspyramide." />
          <div className="flex items-center justify-center my-1.5">
            <img
              src="/illustrations/moss/hsu-ernaehrungspyramide-thumb.webp"
              alt="Ernährungspyramide"
              className="w-full max-h-24 object-contain"
            />
          </div>
          <div className="grid grid-cols-2 gap-1 pt-1 border-t border-slate-200 text-[5.5px] text-slate-700">
            <span className="border border-slate-300 rounded px-1 py-0.5">Obst &amp; Gemüse</span>
            <span className="border border-slate-300 rounded px-1 py-0.5">Getränke</span>
          </div>
        </>
      )

    case 'englisch-mix':
      return (
        <>
          <SheetHeader title="At School & Animals (en-GB)" subtitle="1. Match the English words and complete the dialogue." />
          <div className="grid grid-cols-2 gap-1.5 mb-2 text-[6px] text-slate-800">
            <div className="space-y-1">
              <div className="border border-slate-300 rounded px-1 py-0.5">rubber</div>
              <div className="border border-slate-300 rounded px-1 py-0.5">pencil case</div>
              <div className="border border-slate-300 rounded px-1 py-0.5">rabbit</div>
            </div>
            <div className="space-y-1">
              <div className="border border-dashed border-slate-300 rounded px-1 py-0.5">A Kaninchen</div>
              <div className="border border-dashed border-slate-300 rounded px-1 py-0.5">B Radiergummi</div>
              <div className="border border-dashed border-slate-300 rounded px-1 py-0.5">C Mäppchen</div>
            </div>
          </div>
          <div className="border border-slate-300 rounded p-1.5 text-[5.5px] text-slate-700 space-y-0.5">
            <div><span className="font-semibold">Tom:</span> Have you got a ______?</div>
            <div><span className="font-semibold">Mia:</span> Yes, here you are!</div>
          </div>
        </>
      )

    case 'probearbeit-mathe':
    case 'probearbeit-deutsch':
      return (
        <>
          <div className="border border-slate-700 rounded p-1.5 mb-2">
            <div className="flex justify-between text-[6px] text-slate-700 mb-1">
              <span>Name: _____________</span>
              <span>Klasse: ___</span>
            </div>
            <div className="flex justify-between items-center border-t border-slate-300 pt-1 text-[6px]">
              <span className="font-bold text-slate-900">
                {kind === 'probearbeit-mathe' ? 'Probearbeit Mathematik' : 'Probearbeit Deutsch'}
              </span>
              <span className="font-semibold text-slate-800">___ / 24 P. · Note: ___</span>
            </div>
          </div>
          <div className="space-y-1.5">
            {[
              { label: 'Aufgabe 1', pts: '___ / 8 P.' },
              { label: 'Aufgabe 2', pts: '___ / 8 P.' },
              { label: 'Aufgabe 3', pts: '___ / 8 P.' },
            ].map(row => (
              <div key={row.label} className="border border-slate-200 rounded p-1.5">
                <div className="flex justify-between text-[6px] font-semibold text-slate-800 mb-1">
                  <span>{row.label}</span>
                  <span className="text-slate-500">({row.pts})</span>
                </div>
                <div className="border-b border-slate-300 h-2" />
              </div>
            ))}
          </div>
          <div className="mt-2 pt-1 border-t border-slate-300 flex justify-between text-[5.5px] text-slate-500">
            <span>Notenschlüssel 1–6</span>
            <span>Unterschrift: __________</span>
          </div>
        </>
      )
  }
}

function buildTemplateHref(tpl: PaperTemplate, activeGrade: GradeFilter): string {
  const params = new URLSearchParams()
  params.set('fach', tpl.subject)
  const chosenGrade =
    activeGrade !== 'Alle' && tpl.grades.includes(activeGrade)
      ? activeGrade
      : tpl.defaultGrade
  params.set('klasse', `${chosenGrade}. Klasse`)
  if (tpl.isProbearbeit) {
    params.set('mode', 'probearbeit')
  }
  return `/dashboard/tool/aufgaben-differenziert?${params.toString()}`
}

const STUDIO_SUBJECTS = [
  {
    fach: 'Mathematik' as const,
    label: 'Mathematik',
    meta: '58 Themen · Rechenformate, Geometrie & Sachaufgaben',
    grades: ['1', '2', '3', '4'] as const,
  },
  {
    fach: 'Deutsch' as const,
    label: 'Deutsch',
    meta: '51 Typen · Lineatur 1–4, Rechtschreibung, Grammatik & Literatur',
    grades: ['1', '2', '3', '4'] as const,
  },
  {
    fach: 'Sachunterricht (HSU)' as const,
    label: 'Sachunterricht (HSU)',
    meta: '21 Themen · 6 Lernbereiche & 8 beschriftbare Schaubilder',
    grades: ['1', '2', '3', '4'] as const,
  },
  {
    fach: 'Englisch' as const,
    label: 'Englisch (en-GB)',
    meta: '12 Themen · Matching, Reading, Mini-Dialoge & Listening',
    grades: ['3', '4'] as const,
  },
]

const DIRECTION_STORAGE_KEY = 'schul-assistent.dashboard-direction'

const DIRECT_SUBJECTS: {
  id: 'Mathematik' | 'Deutsch' | 'Sachunterricht (HSU)' | 'Englisch'
  label: string
  grades: ('1' | '2' | '3' | '4')[]
}[] = [
  { id: 'Mathematik', label: 'Mathe', grades: ['1', '2', '3', '4'] },
  { id: 'Deutsch', label: 'Deutsch', grades: ['1', '2', '3', '4'] },
  { id: 'Sachunterricht (HSU)', label: 'HSU', grades: ['1', '2', '3', '4'] },
  { id: 'Englisch', label: 'Englisch', grades: ['3', '4'] },
]

function resolveDirectTemplate(
  subject: 'Mathematik' | 'Deutsch' | 'Sachunterricht (HSU)' | 'Englisch',
  grade: '1' | '2' | '3' | '4',
  probearbeit: boolean
): PaperTemplate {
  if (probearbeit) {
    return (
      TEMPLATES.find(t => t.isProbearbeit && t.subject === subject) ??
      TEMPLATES.find(t => t.isProbearbeit) ??
      TEMPLATES[0]
    )
  }
  return (
    TEMPLATES.find(
      t => !t.isProbearbeit && t.subject === subject && t.grades.includes(grade)
    ) ??
    TEMPLATES.find(t => !t.isProbearbeit && t.subject === subject) ??
    TEMPLATES[0]
  )
}

export function DashboardQuickStart() {
  const [direction, setDirection] = useState<DirectionMode>('vorlagen-tisch')
  const [subjectFilter, setSubjectFilter] = useState<SubjectFilter>('Alle')
  const [gradeFilter, setGradeFilter] = useState<GradeFilter>('Alle')
  const [studioQuery, setStudioQuery] = useState('')
  const [directSubject, setDirectSubject] = useState<
    'Mathematik' | 'Deutsch' | 'Sachunterricht (HSU)' | 'Englisch'
  >('Mathematik')
  const [directGrade, setDirectGrade] = useState<'1' | '2' | '3' | '4'>('1')
  const [directProbearbeit, setDirectProbearbeit] = useState(false)
  const [recentItems, setRecentItems] = useState<RecentEntry[]>([])

  useEffect(() => {
    try {
      const saved = localStorage.getItem(DIRECTION_STORAGE_KEY)
      if (saved === 'studio' || saved === 'vorlagen-tisch' || saved === 'direkt-editor') {
        setDirection(saved)
      }
    } catch {
      /* Optional display preference */
    }
  }, [])

  const selectDirection = (next: DirectionMode) => {
    setDirection(next)
    try {
      localStorage.setItem(DIRECTION_STORAGE_KEY, next)
    } catch {
      /* Optional display preference */
    }
  }

  useEffect(() => {
    let active = true
    Promise.allSettled([
      defaultLocalWorksheetStore.listProjects(),
      defaultCloudWorksheetStore.list(),
    ]).then(([localRes, cloudRes]) => {
      if (!active) return
      const combined: RecentEntry[] = []
      if (cloudRes.status === 'fulfilled') {
        for (const item of cloudRes.value as CloudWorksheetSummary[]) {
          combined.push({
            id: `cloud-${item.id}`,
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
            title: item.title,
            subject: item.subject,
            grade: item.grade,
            updatedAt: item.updatedAt,
            source: 'local',
          })
        }
      }
      combined.sort((a, b) => Date.parse(b.updatedAt) - Date.parse(a.updatedAt))
      setRecentItems(combined.slice(0, 4))
    })
    return () => {
      active = false
    }
  }, [])

  const visibleTemplates = useMemo(() => {
    return TEMPLATES.filter(tpl => {
      if (subjectFilter === 'Probearbeit') {
        if (!tpl.isProbearbeit) return false
      } else if (subjectFilter !== 'Alle') {
        if (tpl.subject !== subjectFilter || tpl.isProbearbeit) return false
      }
      if (gradeFilter !== 'Alle' && !tpl.grades.includes(gradeFilter)) {
        return false
      }
      return true
    })
  }, [subjectFilter, gradeFilter])

  const studioTemplates = useMemo(() => {
    const q = studioQuery.trim().toLowerCase()
    if (!q) return TEMPLATES
    return TEMPLATES.filter(tpl => {
      const haystack = `${tpl.title} ${tpl.subject} ${tpl.subjectShort} ${tpl.gradeLabel} ${
        tpl.isProbearbeit ? 'probearbeit noten punkte' : ''
      }`.toLowerCase()
      return q.split(/\s+/).every(token => haystack.includes(token))
    })
  }, [studioQuery])

  const directTemplate = useMemo(
    () => resolveDirectTemplate(directSubject, directGrade, directProbearbeit),
    [directSubject, directGrade, directProbearbeit]
  )

  const directEditorHref = useMemo(() => {
    const params = new URLSearchParams()
    params.set('fach', directSubject)
    params.set('klasse', `${directGrade}. Klasse`)
    if (directProbearbeit) params.set('mode', 'probearbeit')
    return `/dashboard/tool/aufgaben-differenziert?${params.toString()}`
  }, [directSubject, directGrade, directProbearbeit])

  return (
    <section
      aria-label={
        direction === 'studio'
          ? 'Redaktions-Studio'
          : direction === 'direkt-editor'
            ? 'Direkt-Arbeitsfläche'
            : 'Vorlagen-Tisch'
      }
      data-dashboard-direction={direction}
      className="space-y-8 pb-10"
    >
      {/* Schlichte Kopfzeile mit Live-Umschalter zwischen allen 3 Richtungen */}
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between border-b border-gray-200 pb-5">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
            {direction === 'studio'
              ? 'Schreibtisch'
              : direction === 'direkt-editor'
                ? 'Direkt auf dem Blatt'
                : 'Vorlagen'}
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            {direction === 'studio'
              ? 'Reduzierter Arbeitsbereich für Fächer, Entwürfe und schnelle Arbeitsblätter.'
              : direction === 'direkt-editor'
                ? 'Kein Dashboard-Umweg: Fach und Klasse direkt über dem DIN-A4-Blatt wählen und loslegen.'
                : 'Wähle ein DIN-A4-Blatt als Ausgangspunkt oder beginne mit einem leeren Arbeitsblatt.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* Live-Umschalter für alle 3 UI-Richtungen */}
          <div
            role="group"
            aria-label="Ansichtsrichtung"
            className="inline-flex items-center rounded-xl border border-gray-200 bg-white p-1 text-xs"
          >
            <button
              type="button"
              data-direction-option="vorlagen-tisch"
              aria-pressed={direction === 'vorlagen-tisch'}
              onClick={() => selectDirection('vorlagen-tisch')}
              className={`rounded-lg px-2.5 py-1 font-medium transition-colors ${
                direction === 'vorlagen-tisch'
                  ? 'bg-blue-600 text-white'
                  : 'text-slate-600 hover:bg-gray-100 hover:text-slate-900'
              }`}
            >
              1 · Vorlagen-Tisch
            </button>
            <button
              type="button"
              data-direction-option="studio"
              aria-pressed={direction === 'studio'}
              onClick={() => selectDirection('studio')}
              className={`rounded-lg px-2.5 py-1 font-medium transition-colors ${
                direction === 'studio'
                  ? 'bg-blue-600 text-white'
                  : 'text-slate-600 hover:bg-gray-100 hover:text-slate-900'
              }`}
            >
              2 · Studio
            </button>
            <button
              type="button"
              data-direction-option="direkt-editor"
              aria-pressed={direction === 'direkt-editor'}
              onClick={() => selectDirection('direkt-editor')}
              className={`rounded-lg px-2.5 py-1 font-medium transition-colors ${
                direction === 'direkt-editor'
                  ? 'bg-blue-600 text-white'
                  : 'text-slate-600 hover:bg-gray-100 hover:text-slate-900'
              }`}
            >
              3 · Direkt
            </button>
          </div>

          <Link
            href="/dashboard/tool/aufgaben-differenziert"
            className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 px-3.5 py-2 text-sm font-medium text-white transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span>Leeres Blatt</span>
          </Link>
        </div>
      </div>

      {direction === 'direkt-editor' ? (
        /* ── RICHTUNG 3: ZERO-DASHBOARD (Excalidraw / MyBlatt Canvas) ── */
        <div className="direct-canvas-desk rounded-2xl border border-gray-200 p-4 sm:p-6 min-h-[640px] flex flex-col items-center justify-between gap-6">
          {/* Schwebende Werkzeugleiste über dem Blatt */}
          <div className="w-full max-w-3xl flex flex-wrap items-center justify-center gap-2 rounded-2xl border border-gray-200 bg-white px-3 py-2 shadow-sm">
            {/* Fach */}
            <div className="inline-flex items-center gap-1" role="group" aria-label="Fach">
              {DIRECT_SUBJECTS.map(subj => {
                const active = directSubject === subj.id
                return (
                  <button
                    key={subj.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => {
                      setDirectSubject(subj.id)
                      if (!subj.grades.includes(directGrade)) {
                        setDirectGrade(subj.grades[0])
                      }
                    }}
                    className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-colors ${
                      active
                        ? 'bg-blue-600 text-white'
                        : 'text-slate-600 hover:bg-gray-100 hover:text-slate-900'
                    }`}
                  >
                    {subj.label}
                  </button>
                )
              })}
            </div>

            <span className="h-4 w-px bg-gray-200 hidden sm:inline-block" aria-hidden="true" />

            {/* Klasse */}
            <div className="inline-flex items-center gap-1" role="group" aria-label="Klasse">
              {(
                DIRECT_SUBJECTS.find(s => s.id === directSubject)?.grades ?? [
                  '1',
                  '2',
                  '3',
                  '4',
                ]
              ).map(grade => {
                const active = directGrade === grade
                return (
                  <button
                    key={grade}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setDirectGrade(grade)}
                    className={`px-2 py-1 rounded-lg text-xs font-medium transition-colors tabular-nums ${
                      active
                        ? 'bg-blue-50 text-blue-700 border border-blue-200'
                        : 'text-slate-500 hover:bg-gray-100 hover:text-slate-900 border border-transparent'
                    }`}
                  >
                    Kl. {grade}
                  </button>
                )
              })}
            </div>

            <span className="h-4 w-px bg-gray-200 hidden sm:inline-block" aria-hidden="true" />

            {/* Übungsblatt / Probearbeit */}
            <button
              type="button"
              aria-pressed={directProbearbeit}
              onClick={() => setDirectProbearbeit(prev => !prev)}
              className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-colors border ${
                directProbearbeit
                  ? 'bg-amber-50 text-amber-800 border-amber-300'
                  : 'text-slate-600 border-gray-200 hover:bg-gray-100'
              }`}
            >
              {directProbearbeit ? 'Probearbeit aktiv' : 'Als Probearbeit'}
            </button>

            <Link
              href={directEditorHref}
              className="sm:ml-auto inline-flex items-center gap-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 px-3.5 py-1.5 text-xs font-semibold text-white transition-colors"
            >
              <span>Im Editor öffnen</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {/* Großes, greifbares DIN-A4-Blatt mittig auf der Arbeitsfläche */}
          <Link
            href={directEditorHref}
            className="group relative w-full max-w-[370px] focus:outline-none"
          >
            <div className="a4-paper-thumb relative aspect-[210/297] w-full rounded-[6px] border border-slate-300/90 p-5 sm:p-6 overflow-hidden transition-all duration-200 group-hover:-translate-y-1 group-hover:ring-2 group-hover:ring-blue-500/70">
              <div className="h-full flex flex-col justify-between select-none pointer-events-none origin-top scale-[1.18] sm:scale-[1.26] w-[84%] sm:w-[79%] mx-auto">
                <div>
                  <SheetMiniatureContent kind={directTemplate.kind} />
                </div>
                <div className="pt-1 border-t border-slate-200/80 flex justify-between text-[5px] text-slate-400">
                  <span>
                    DIN A4 · {directSubject} · {directGrade}. Klasse
                  </span>
                  <span>Seite 1</span>
                </div>
              </div>

              <div className="absolute inset-x-0 bottom-3 flex justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                <span className="rounded-full bg-slate-900/90 text-white px-3 py-1 text-[11px] font-medium shadow-sm">
                  Klicken zum Bearbeiten →
                </span>
              </div>
            </div>
          </Link>

          {/* Dezente Fußleiste: letzte Blätter oder Hinweis */}
          <div className="w-full max-w-3xl flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
            <span>
              Aktive Auswahl:{' '}
              <strong className="font-medium text-slate-800">
                {directSubject} · {directGrade}. Klasse
                {directProbearbeit ? ' · Probearbeit' : ''}
              </strong>
            </span>
            {recentItems.length > 0 ? (
              <Link
                href="/dashboard/tool/aufgaben-differenziert"
                className="text-blue-600 hover:underline font-medium"
              >
                Zuletzt: „{recentItems[0].title}“ weiterbearbeiten →
              </Link>
            ) : (
              <span>Klick auf das Blatt startet direkt den Generator</span>
            )}
          </div>
        </div>
      ) : direction === 'studio' ? (
        /* ── RICHTUNG 2: REDAKTIONS-STUDIO (monochrom, Notion / Craft / Linear) ── */
        <div className="max-w-4xl mx-auto space-y-10 pt-2">
          {/* Zentrale Schnellstart- & Filterzeile */}
          <div className="space-y-3">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={studioQuery}
                onChange={e => setStudioQuery(e.target.value)}
                placeholder="Was brauchst du für morgen? (z. B. Mathe 3, Fahrrad, Silben, Probearbeit …)"
                aria-label="Vorlagen und Themen filtern"
                className="w-full pl-11 pr-4 py-3 rounded-xl border border-gray-200 bg-white text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/40 focus:border-blue-500 transition-colors"
              />
            </div>
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
              <span className="text-[11px] uppercase tracking-wider text-slate-400 mr-1">Direkt:</span>
              <Link
                href="/dashboard/tool/aufgaben-differenziert"
                className="px-2.5 py-1 rounded-md border border-gray-200 hover:border-gray-300 text-slate-700 hover:text-slate-900 transition-colors"
              >
                Neues Arbeitsblatt
              </Link>
              <Link
                href="/dashboard/tool/aufgaben-differenziert?mode=probearbeit"
                className="px-2.5 py-1 rounded-md border border-gray-200 hover:border-gray-300 text-slate-700 hover:text-slate-900 transition-colors"
              >
                Probearbeit mit Notenschlüssel
              </Link>
              {studioQuery && (
                <button
                  type="button"
                  onClick={() => setStudioQuery('')}
                  className="ml-auto text-xs text-blue-600 hover:underline"
                >
                  Filter zurücksetzen
                </button>
              )}
            </div>
          </div>

          {/* Zuletzt geöffnet (schlichte Zeilen, keine Karten) */}
          {recentItems.length > 0 && !studioQuery && (
            <div className="space-y-2">
              <div className="flex items-center justify-between border-b border-gray-200 pb-2">
                <h2 className="text-[11px] font-semibold uppercase tracking-widest text-slate-400">
                  Zuletzt bearbeitet
                </h2>
                <Link
                  href="/dashboard/tool/aufgaben-differenziert"
                  className="text-xs text-slate-500 hover:text-slate-900 transition-colors"
                >
                  Archiv öffnen →
                </Link>
              </div>
              <ul className="divide-y divide-gray-100">
                {recentItems.map(item => (
                  <li key={item.id}>
                    <Link
                      href="/dashboard/tool/aufgaben-differenziert"
                      className="group flex items-center justify-between gap-4 py-2.5 px-2 -mx-2 rounded-lg hover:bg-gray-100/70 transition-colors"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        {item.source === 'cloud' ? (
                          <Cloud className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        ) : (
                          <HardDrive className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        )}
                        <span className="text-sm font-medium text-slate-900 group-hover:text-blue-600 truncate">
                          {item.title}
                        </span>
                      </div>
                      <div className="flex items-center gap-3 shrink-0 text-xs text-slate-500 tabular-nums">
                        {item.subject && <span className="hidden sm:inline">{item.subject}</span>}
                        {item.grade && <span>{item.grade}</span>}
                        <span className="text-slate-400">{formatShortDate(item.updatedAt)}</span>
                      </div>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Fächer & Jahrgangsstufen (1-Klick-Sprung, rein typografisch) */}
          {!studioQuery && (
            <div className="space-y-2">
              <div className="border-b border-gray-200 pb-2">
                <h2 className="text-[11px] font-semibold uppercase tracking-widest text-slate-400">
                  Fächer &amp; Jahrgänge
                </h2>
              </div>
              <ul className="divide-y divide-gray-100">
                {STUDIO_SUBJECTS.map(subj => (
                  <li
                    key={subj.fach}
                    className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5 py-3.5"
                  >
                    <Link
                      href={`/dashboard/tool/aufgaben-differenziert?fach=${encodeURIComponent(subj.fach)}`}
                      className="group min-w-0"
                    >
                      <div className="text-sm font-semibold text-slate-900 group-hover:text-blue-600 transition-colors">
                        {subj.label}
                      </div>
                      <div className="text-xs text-slate-500 mt-0.5">{subj.meta}</div>
                    </Link>

                    <div className="flex items-center gap-1.5 shrink-0">
                      {subj.grades.map(grade => (
                        <Link
                          key={grade}
                          href={`/dashboard/tool/aufgaben-differenziert?fach=${encodeURIComponent(subj.fach)}&klasse=${encodeURIComponent(`${grade}. Klasse`)}`}
                          className="px-2.5 py-1 rounded-md border border-gray-200 text-xs font-medium text-slate-600 hover:border-blue-500 hover:text-blue-600 transition-colors tabular-nums"
                        >
                          Kl. {grade}
                        </Link>
                      ))}
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Kuratiertes Vorlagen-Verzeichnis als ruhige Liste */}
          <div className="space-y-2">
            <div className="flex items-center justify-between border-b border-gray-200 pb-2">
              <h2 className="text-[11px] font-semibold uppercase tracking-widest text-slate-400">
                {studioQuery ? `Treffer (${studioTemplates.length})` : 'Vorlagen-Verzeichnis'}
              </h2>
              <span className="text-[11px] text-slate-400 tabular-nums">
                {studioTemplates.length} Einträge
              </span>
            </div>

            {studioTemplates.length === 0 ? (
              <p className="py-8 text-sm text-slate-500 text-center">
                Keine passenden Vorlagen für „{studioQuery}“.
              </p>
            ) : (
              <ul className="divide-y divide-gray-100">
                {studioTemplates.map(tpl => (
                  <li key={tpl.id}>
                    <Link
                      href={buildTemplateHref(tpl, 'Alle')}
                      className="group flex items-center justify-between gap-4 py-2.5 px-2 -mx-2 rounded-lg hover:bg-gray-100/70 transition-colors"
                    >
                      <div className="flex items-baseline gap-3 min-w-0">
                        <span className="text-sm font-medium text-slate-900 group-hover:text-blue-600 truncate">
                          {tpl.title}
                        </span>
                        <span className="text-xs text-slate-400 shrink-0 hidden sm:inline">
                          {tpl.subjectShort}
                        </span>
                      </div>
                      <div className="flex items-center gap-3 shrink-0">
                        <span className="text-xs text-slate-500 tabular-nums">
                          {tpl.gradeLabel}
                        </span>
                        <ArrowUpRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-blue-600 transition-colors" />
                      </div>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      ) : (
        /* ── RICHTUNG 1: VORLAGEN-TISCH (DIN-A4-Miniaturen) ── */
        <>

      {/* Zuletzt bearbeitete eigene Arbeitsblätter (nur wenn vorhanden) */}
      {recentItems.length > 0 && (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5" />
              Zuletzt gespeichert
            </h2>
            <Link
              href="/dashboard/tool/aufgaben-differenziert"
              className="text-xs font-medium text-blue-600 hover:underline"
            >
              Alle im Editor öffnen
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {recentItems.map(item => (
              <Link
                key={item.id}
                href="/dashboard/tool/aufgaben-differenziert"
                className="group rounded-xl border border-gray-200 bg-white hover:border-blue-400 px-3.5 py-3 transition-colors flex flex-col gap-1"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-medium text-slate-900 group-hover:text-blue-600 truncate">
                    {item.title}
                  </span>
                  {item.source === 'cloud' ? (
                    <Cloud className="w-3.5 h-3.5 text-blue-500 shrink-0" aria-label="Im Konto" />
                  ) : (
                    <HardDrive className="w-3.5 h-3.5 text-slate-400 shrink-0" aria-label="Auf diesem Gerät" />
                  )}
                </div>
                <span className="text-xs text-slate-500 truncate">
                  {[item.subject, item.grade, formatShortDate(item.updatedAt)]
                    .filter(Boolean)
                    .join(' · ')}
                </span>
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* Ruhige Filterleiste: Fächer links, Klassen rechts */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-1.5" role="tablist" aria-label="Fachfilter">
          {SUBJECT_TABS.map(tab => {
            const active = subjectFilter === tab.id
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSubjectFilter(tab.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                  active
                    ? 'bg-blue-600 text-white'
                    : 'text-slate-600 hover:bg-gray-100 hover:text-slate-900'
                }`}
              >
                {tab.label}
              </button>
            )
          })}
        </div>

        <div className="inline-flex items-center gap-1 self-start sm:self-auto" role="group" aria-label="Klassenfilter">
          {GRADE_TABS.map(tab => {
            const active = gradeFilter === tab.id
            return (
              <button
                key={tab.id}
                type="button"
                aria-pressed={active}
                onClick={() => setGradeFilter(tab.id)}
                className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-colors ${
                  active
                    ? 'bg-blue-50 text-blue-700 border border-blue-200'
                    : 'text-slate-500 hover:bg-gray-100 hover:text-slate-900 border border-transparent'
                }`}
              >
                {tab.label}
              </button>
            )
          })}
        </div>
      </div>

      {/* Echter DIN-A4-Vorlagen-Tisch */}
      {visibleTemplates.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-gray-300 py-14 text-center space-y-2">
          <p className="text-sm font-medium text-slate-700">
            Für diese Kombination aus Fach und Klasse gibt es keine separate Vorlage.
          </p>
          <button
            type="button"
            onClick={() => {
              setSubjectFilter('Alle')
              setGradeFilter('Alle')
            }}
            className="text-xs font-medium text-blue-600 hover:underline"
          >
            Alle Vorlagen anzeigen
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-x-6 gap-y-8">
          {visibleTemplates.map(tpl => (
            <Link
              key={tpl.id}
              href={buildTemplateHref(tpl, gradeFilter)}
              className="group flex flex-col focus:outline-none"
            >
              {/* Echte DIN-A4-Papierfläche (210:297), bleibt auch im Dunkelmodus echtes weißes Papier */}
              <div className="a4-paper-thumb relative aspect-[210/297] w-full rounded-[6px] border border-slate-200/90 p-3 overflow-hidden transition-all duration-200 group-hover:-translate-y-1 group-hover:ring-2 group-hover:ring-blue-500/70 group-focus-visible:ring-2 group-focus-visible:ring-blue-600">
                <div className="h-full flex flex-col justify-between select-none pointer-events-none">
                  <div>
                    <SheetMiniatureContent kind={tpl.kind} />
                  </div>
                  <div className="pt-1 border-t border-slate-200/80 flex justify-between text-[5px] text-slate-400">
                    <span>DIN A4 · {tpl.subjectShort}</span>
                    <span>Seite 1</span>
                  </div>
                </div>
              </div>

              {/* Beschriftung unter dem Blatt (wie Apple Pages / Keynote) */}
              <div className="mt-2.5 px-0.5">
                <div className="text-[13px] font-medium text-slate-900 group-hover:text-blue-600 transition-colors leading-snug">
                  {tpl.title}
                </div>
                <div className="text-[11.5px] text-slate-500 mt-0.5">
                  {tpl.subjectShort} · {tpl.gradeLabel}
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
        </>
      )}
    </section>
  )
}
