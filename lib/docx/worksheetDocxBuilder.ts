/**
 * Pure TypeScript OOXML (.docx) worksheet generator for all 4 subjects:
 * Mathematik, Deutsch, Sachunterricht (HSU), and Englisch.
 *
 * Works identically in the browser (Packer.toBlob) and Node.js (Packer.toBuffer).
 * Produces genuinely editable Word elements: paragraphs, bordered native tables,
 * writing lines, checkboxes, word banks, Stellenwert grids, Bavarian Probearbeit
 * header & grade scale, plus optional embedded PNG captures of SVG/MOSS diagrams.
 */

import {
  AlignmentType,
  BorderStyle,
  Document,
  Footer,
  ImageRun,
  Packer,
  PageBreak,
  PageNumber,
  Paragraph,
  ShadingType,
  Table,
  TableCell,
  TableRow,
  TextRun,
  VerticalAlign,
  WidthType,
  type IBorderOptions,
  type ITableCellBorders,
  type TableVerticalAlign,
} from 'docx'
import type { GeneratedTask } from '@/types/tools'
import type { WorksheetIdentityFields } from '@/components/WorksheetStudentHeader'
import {
  buildBavarianGradeScale,
  computeWorksheetTotalPoints,
  estimateTaskPoints,
} from '../probearbeitScoring'
import { buildRegionalGradeScale, getRegionalProfile, type RegionId } from '../regionalProfile'
import { PARENT_FOOTER_ENTRIES } from '../inclusionAndParents'
import type { ParentFooterLang } from '../teacherProfile'
import { TRIPLET_META, type TripletTier } from '../differentiationTriplet'
import type { CapturedTaskGraphic } from './domGraphicCapture'

export interface WorksheetDocxExportOptions {
  title: string
  tasks: GeneratedTask[]
  fach?: string
  klasse?: string
  view: 'student' | 'solution' | 'both'
  showStudentHeader: boolean
  identityFields?: WorksheetIdentityFields
  showNotenraster: boolean
  colorMode?: 'color' | 'bw'
  regionId?: RegionId
  probearbeitGroup?: 'A' | 'B'
  tripletTier?: TripletTier | null
  parentFooterLang?: ParentFooterLang
  studentGraphics?: Map<string, CapturedTaskGraphic[]>
  solutionGraphics?: Map<string, CapturedTaskGraphic[]>
  headerIllustration?: CapturedTaskGraphic | null
}

type DocBlock = Paragraph | Table

const FONT = 'Arial'
// Printable width on DIN A4 (11906 twips) with 850 twips left & right margins (~15mm)
const CONTENT_WIDTH = 10206

const BORDER_DARK: IBorderOptions = { style: BorderStyle.SINGLE, size: 8, color: '1E293B' }
const BORDER_MED: IBorderOptions = { style: BorderStyle.SINGLE, size: 6, color: '64748B' }
const BORDER_LIGHT: IBorderOptions = { style: BorderStyle.SINGLE, size: 4, color: 'CBD5E1' }
const BORDER_DASHED: IBorderOptions = { style: BorderStyle.DASHED, size: 4, color: '94A3B8' }
const BORDER_NONE: IBorderOptions = { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' }

const NO_TABLE_BORDERS = {
  top: BORDER_NONE,
  bottom: BORDER_NONE,
  left: BORDER_NONE,
  right: BORDER_NONE,
  insideHorizontal: BORDER_NONE,
  insideVertical: BORDER_NONE,
}

const BOX_BORDERS = {
  top: BORDER_MED,
  bottom: BORDER_MED,
  left: BORDER_MED,
  right: BORDER_MED,
  insideHorizontal: BORDER_LIGHT,
  insideVertical: BORDER_LIGHT,
}

const CARD_BORDERS = {
  top: BORDER_LIGHT,
  bottom: BORDER_LIGHT,
  left: BORDER_LIGHT,
  right: BORDER_LIGHT,
  insideHorizontal: BORDER_LIGHT,
  insideVertical: BORDER_LIGHT,
}

const SKIP_META_KEYS = new Set([
  'id',
  'seed',
  'kind',
  'variant',
  'plannedDemandLevel',
  'demandLevel',
  'carryPlan',
  'sourceTopicId',
  'sourceTopicTitle',
  'alt',
  'diagram',
  'svg',
  'wordBank',
  'k3BatchAPlan',
  'k3BatchBPlan',
  'k3BatchCPlan',
  'k3BatchDPlan',
  'k4BatchAPlan',
  'k4BatchBPlan',
  'showCarry',
  'gridCols',
])

const isRecord = (v: unknown): v is Record<string, unknown> =>
  typeof v === 'object' && v !== null && !Array.isArray(v)

const asText = (v: unknown): string => {
  if (typeof v === 'string') return v.trim()
  if (typeof v === 'number' || typeof v === 'boolean') return String(v)
  return ''
}

function run(
  text: string,
  opts: { bold?: boolean; italics?: boolean; size?: number; color?: string } = {}
): TextRun {
  return new TextRun({
    text,
    font: FONT,
    size: opts.size ?? 20, // 10pt default
    bold: opts.bold,
    italics: opts.italics,
    color: opts.color ?? '111827',
  })
}

function para(
  children: TextRun[] | string,
  opts: {
    spaceBefore?: number
    spaceAfter?: number
    align?: (typeof AlignmentType)[keyof typeof AlignmentType]
    keepNext?: boolean
    line?: number
    bold?: boolean
    italics?: boolean
    size?: number
    color?: string
  } = {}
): Paragraph {
  const runs =
    typeof children === 'string'
      ? [run(children, { bold: opts.bold, italics: opts.italics, size: opts.size, color: opts.color })]
      : children
  return new Paragraph({
    children: runs,
    alignment: opts.align,
    keepNext: opts.keepNext,
    spacing: {
      before: opts.spaceBefore ?? 0,
      after: opts.spaceAfter ?? 80,
      line: opts.line,
    },
  })
}

function cell(
  children: DocBlock[],
  opts: {
    widthPct?: number
    widthDxa?: number
    shading?: string
    margins?: { top?: number; bottom?: number; left?: number; right?: number }
    borders?: ITableCellBorders
    verticalAlign?: TableVerticalAlign
    columnSpan?: number
  } = {}
): TableCell {
  const m = opts.margins ?? { top: 80, bottom: 80, left: 110, right: 110 }
  return new TableCell({
    children: children.length > 0 ? children : [para('')],
    width:
      opts.widthDxa !== undefined
        ? { size: opts.widthDxa, type: WidthType.DXA }
        : { size: opts.widthPct ?? 100, type: WidthType.PERCENTAGE },
    shading: opts.shading ? { fill: opts.shading, type: ShadingType.CLEAR, color: 'auto' } : undefined,
    margins: {
      top: m.top ?? 80,
      bottom: m.bottom ?? 80,
      left: m.left ?? 110,
      right: m.right ?? 110,
    },
    borders: opts.borders
      ? {
          top: opts.borders.top ?? BORDER_LIGHT,
          bottom: opts.borders.bottom ?? BORDER_LIGHT,
          left: opts.borders.left ?? BORDER_LIGHT,
          right: opts.borders.right ?? BORDER_LIGHT,
        }
      : undefined,
    verticalAlign: opts.verticalAlign,
    columnSpan: opts.columnSpan,
  })
}

function imageParagraph(graphic: CapturedTaskGraphic, maxWidthPx = 420): Paragraph {
  const scale = graphic.width > maxWidthPx ? maxWidthPx / graphic.width : 1
  const w = Math.max(24, Math.round(graphic.width * scale))
  const h = Math.max(20, Math.round(graphic.height * scale))
  return new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { before: 60, after: 80 },
    children: [
      new ImageRun({
        type: 'png',
        data: graphic.data,
        transformation: { width: w, height: h },
      }),
    ],
  })
}

function shadedBox(label: string, content: string | TextRun[], fill = 'F1F5F9', borderColor = '64748B'): Table {
  const border = { style: BorderStyle.SINGLE, size: 6, color: borderColor }
  const inner =
    typeof content === 'string'
      ? [
          run(`${label} `, { bold: true, size: 19, color: '0F172A' }),
          run(content, { size: 19, color: '1E293B' }),
        ]
      : [run(`${label} `, { bold: true, size: 19, color: '0F172A' }), ...content]
  return new Table({
    width: { size: CONTENT_WIDTH, type: WidthType.DXA },
    borders: { top: border, bottom: border, left: border, right: border, insideHorizontal: BORDER_NONE, insideVertical: BORDER_NONE },
    rows: [
      new TableRow({
        children: [
          cell([para(inner, { spaceAfter: 0 })], {
            widthDxa: CONTENT_WIDTH,
            shading: fill,
            margins: { top: 80, bottom: 80, left: 130, right: 130 },
            borders: { top: border, bottom: border, left: border, right: border },
          }),
        ],
      }),
    ],
  })
}

function writingLinePara(prefix = '', answer = '', isSolution = false, lineLen = 28): Paragraph {
  const runs: TextRun[] = []
  if (prefix) runs.push(run(prefix + ' ', { bold: true, size: 19 }))
  if (isSolution && answer) {
    runs.push(run(answer, { bold: true, size: 19, color: '166534' }))
  } else {
    runs.push(run('_'.repeat(lineLen), { size: 19, color: '475569' }))
  }
  return para(runs, { spaceBefore: 40, spaceAfter: 60 })
}

function buildHeaderTable(options: WorksheetDocxExportOptions, totalPoints: number, isSolution: boolean): Table | null {
  if (!options.showStudentHeader && !options.showNotenraster) return null
  const fields = options.identityFields
  const nameText = fields?.name?.text?.trim()
  const datumText = fields?.datum?.text?.trim()
  const klasseText = fields?.klasse?.text?.trim()

  if (options.showNotenraster) {
    const leftW = Math.round(CONTENT_WIDTH * 0.58)
    const rightW = CONTENT_WIDTH - leftW
    const maxPts = totalPoints > 0 ? String(totalPoints) : '___'
    return new Table({
      width: { size: CONTENT_WIDTH, type: WidthType.DXA },
      borders: {
        top: BORDER_DARK,
        bottom: BORDER_DARK,
        left: BORDER_DARK,
        right: BORDER_DARK,
        insideVertical: BORDER_DARK,
        insideHorizontal: BORDER_NONE,
      },
      rows: [
        new TableRow({
          children: [
            cell(
              [
                para([
                  run('Name: ', { bold: true, size: 20 }),
                  run(nameText || '______________________________', { size: 20, color: nameText ? '111827' : '64748B' }),
                ], { spaceAfter: 80 }),
                para([
                  run('Datum: ', { bold: true, size: 20 }),
                  run(datumText || '______________', { size: 20, color: datumText ? '111827' : '64748B' }),
                  run('     Klasse: ', { bold: true, size: 20 }),
                  run(klasseText || '________', { size: 20, color: klasseText ? '111827' : '64748B' }),
                ], { spaceAfter: 0 }),
              ],
              {
                widthDxa: leftW,
                margins: { top: 100, bottom: 100, left: 140, right: 120 },
                borders: { top: BORDER_DARK, bottom: BORDER_DARK, left: BORDER_DARK, right: BORDER_DARK },
              }
            ),
            cell(
              [
                para([
                  run('Punkte: ', { bold: true, size: 20 }),
                  run(isSolution ? `${maxPts} / ${maxPts} P.` : `_____ / ${maxPts} P.`, { size: 20, bold: isSolution }),
                  run('    Note: ', { bold: true, size: 20 }),
                  run('_____', { size: 20, color: '64748B' }),
                ], { spaceAfter: 80 }),
                para([
                  run('Unterschrift: ', { bold: true, size: 18, color: '334155' }),
                  run('____________________', { size: 18, color: '64748B' }),
                ], { spaceAfter: 0 }),
              ],
              {
                widthDxa: rightW,
                shading: 'F8FAFC',
                margins: { top: 100, bottom: 100, left: 130, right: 130 },
                borders: { top: BORDER_DARK, bottom: BORDER_DARK, left: BORDER_DARK, right: BORDER_DARK },
              }
            ),
          ],
        }),
      ],
    })
  }

  const visibleKeys = (['name', 'datum', 'klasse'] as const).filter(
    k => fields?.[k]?.visible !== false
  )
  if (visibleKeys.length === 0) return null
  const colWidths: Record<'name' | 'datum' | 'klasse', number> = {
    name: Math.round(CONTENT_WIDTH * 0.52),
    datum: Math.round(CONTENT_WIDTH * 0.27),
    klasse: CONTENT_WIDTH - Math.round(CONTENT_WIDTH * 0.52) - Math.round(CONTENT_WIDTH * 0.27),
  }
  const labels = { name: 'Name', datum: 'Datum', klasse: 'Klasse' }
  const underlines = { name: '_______________________', datum: '___________', klasse: '_______' }

  return new Table({
    width: { size: CONTENT_WIDTH, type: WidthType.DXA },
    borders: {
      top: BORDER_NONE,
      left: BORDER_NONE,
      right: BORDER_NONE,
      bottom: BORDER_DARK,
      insideHorizontal: BORDER_NONE,
      insideVertical: BORDER_NONE,
    },
    rows: [
      new TableRow({
        children: visibleKeys.map(k => {
          const val = fields?.[k]?.text?.trim()
          return cell(
            [
              para([
                run(`${labels[k]}: `, { bold: true, size: 19 }),
                run(val || underlines[k], { size: 19, color: val ? '111827' : '64748B' }),
              ], { spaceAfter: 0 }),
            ],
            {
              widthDxa: colWidths[k],
              margins: { top: 40, bottom: 70, left: 20, right: 60 },
              borders: { top: BORDER_NONE, left: BORDER_NONE, right: BORDER_NONE, bottom: BORDER_DARK },
            }
          )
        }),
      }),
    ],
  })
}

function buildGradeScaleTable(totalPoints: number, regionId?: RegionId): Table {
  const bands = regionId && regionId !== 'BY'
    ? buildRegionalGradeScale(totalPoints, regionId)
    : buildBavarianGradeScale(totalPoints)
  const colW = Math.floor(CONTENT_WIDTH / Math.max(1, bands.length))
  return new Table({
    width: { size: CONTENT_WIDTH, type: WidthType.DXA },
    borders: BOX_BORDERS,
    rows: [
      new TableRow({
        children: bands.map((b, i) =>
          cell([para(`Note ${b.note}`, { bold: true, size: 18, align: AlignmentType.CENTER, spaceAfter: 0 })], {
            widthDxa: i === bands.length - 1 ? CONTENT_WIDTH - colW * (bands.length - 1) : colW,
            shading: 'E2E8F0',
            margins: { top: 50, bottom: 50, left: 40, right: 40 },
          })
        ),
      }),
      new TableRow({
        children: bands.map((b, i) =>
          cell(
            [
              para(`${b.minPoints}–${b.maxPoints} P.`, {
                size: 18,
                align: AlignmentType.CENTER,
                spaceAfter: 0,
              }),
            ],
            {
              widthDxa: i === bands.length - 1 ? CONTENT_WIDTH - colW * (bands.length - 1) : colW,
              shading: 'F8FAFC',
              margins: { top: 50, bottom: 50, left: 40, right: 40 },
            }
          )
        ),
      }),
    ],
  })
}

function buildTaskHeader(task: GeneratedTask, taskNum: number, showNotenraster: boolean): DocBlock[] {
  const pts = showNotenraster ? estimateTaskPoints(task) : 0
  const level = task.deutschNiveau && task.deutschNiveau !== 'all' ? ` [${task.deutschNiveau}]` : ''
  const titleText = `${taskNum}. ${task.title || `Aufgabe ${taskNum}`}${level}`
  const leftW = pts > 0 ? Math.round(CONTENT_WIDTH * 0.82) : CONTENT_WIDTH
  const rightW = CONTENT_WIDTH - leftW

  const blocks: DocBlock[] = [
    new Table({
      width: { size: CONTENT_WIDTH, type: WidthType.DXA },
      borders: NO_TABLE_BORDERS,
      rows: [
        new TableRow({
          children: [
            cell([para(titleText, { bold: true, size: 22, color: '0F172A', spaceAfter: 0, keepNext: true })], {
              widthDxa: leftW,
              margins: { top: 100, bottom: 20, left: 0, right: 60 },
              borders: NO_TABLE_BORDERS,
            }),
            ...(pts > 0
              ? [
                  cell(
                    [
                      para(`(___ / ${pts} P.)`, {
                        bold: true,
                        size: 18,
                        color: '334155',
                        align: AlignmentType.RIGHT,
                        spaceAfter: 0,
                      }),
                    ],
                    {
                      widthDxa: rightW,
                      margins: { top: 100, bottom: 20, left: 40, right: 0 },
                      borders: NO_TABLE_BORDERS,
                    }
                  ),
                ]
              : []),
          ],
        }),
      ],
    }),
  ]

  if (task.instruction) {
    blocks.push(
      para(task.instruction, {
        italics: true,
        size: 18,
        color: '475569',
        spaceAfter: 80,
        keepNext: true,
      })
    )
  }
  return blocks
}

function buildTwoColGrid(cards: DocBlock[][], colGapDxa = 140): Table {
  const halfW = Math.floor((CONTENT_WIDTH - colGapDxa) / 2)
  const rightW = CONTENT_WIDTH - halfW - colGapDxa
  const rows: TableRow[] = []
  for (let i = 0; i < cards.length; i += 2) {
    const left = cards[i]
    const right = cards[i + 1]
    rows.push(
      new TableRow({
        cantSplit: true,
        children: [
          cell(left, {
            widthDxa: halfW,
            margins: { top: 90, bottom: 90, left: 120, right: 120 },
            borders: CARD_BORDERS,
          }),
          cell([para('', { spaceAfter: 0 })], {
            widthDxa: colGapDxa,
            margins: { top: 0, bottom: 0, left: 0, right: 0 },
            borders: NO_TABLE_BORDERS,
          }),
          right
            ? cell(right, {
                widthDxa: rightW,
                margins: { top: 90, bottom: 90, left: 120, right: 120 },
                borders: CARD_BORDERS,
              })
            : cell([para('', { spaceAfter: 0 })], {
                widthDxa: rightW,
                margins: { top: 0, bottom: 0, left: 0, right: 0 },
                borders: NO_TABLE_BORDERS,
              }),
        ],
      })
    )
    if (i + 2 < cards.length) {
      rows.push(
        new TableRow({
          children: [
            cell([para('', { spaceAfter: 0, size: 6 })], { widthDxa: halfW, margins: { top: 30, bottom: 30, left: 0, right: 0 }, borders: NO_TABLE_BORDERS }),
            cell([para('', { spaceAfter: 0, size: 6 })], { widthDxa: colGapDxa, margins: { top: 0, bottom: 0, left: 0, right: 0 }, borders: NO_TABLE_BORDERS }),
            cell([para('', { spaceAfter: 0, size: 6 })], { widthDxa: rightW, margins: { top: 30, bottom: 30, left: 0, right: 0 }, borders: NO_TABLE_BORDERS }),
          ],
        })
      )
    }
  }
  return new Table({
    width: { size: CONTENT_WIDTH, type: WidthType.DXA },
    borders: NO_TABLE_BORDERS,
    rows,
  })
}

// ── 1. ENGLISH BUILDERS ────────────────────────────────────────────────────────

function buildEnglishMatching(task: GeneratedTask, isSolution: boolean): DocBlock[] {
  const blocks: DocBlock[] = []
  const items = Array.isArray(task.items) ? task.items : []
  const solutions = Array.isArray(task.solutionItems) ? task.solutionItems : []
  const wNum = 680
  const wMid = Math.floor((CONTENT_WIDTH - wNum) / 2)
  const wRight = CONTENT_WIDTH - wNum - wMid

  items.forEach((raw, idx) => {
    if (!isRecord(raw)) return
    const left = Array.isArray(raw.left) ? raw.left : []
    const right = Array.isArray(raw.right) ? raw.right : []
    const sol = solutions.find(s => isRecord(s) && s.id === raw.id)
    const answers = isRecord(sol) && Array.isArray(sol.answers) ? sol.answers : []
    const meaningMap = new Map<string, string>()
    for (const r of right) {
      if (isRecord(r)) meaningMap.set(asText(r.id), asText(r.meaning))
    }
    const answerByWordId = new Map<string, string>()
    for (const a of answers) {
      if (isRecord(a)) answerByWordId.set(asText(a.wordId), asText(a.meaningId))
    }

    if (items.length > 1) {
      blocks.push(para(`Teil ${idx + 1}`, { bold: true, size: 19, spaceBefore: 60, spaceAfter: 40 }))
    }

    const rows: TableRow[] = [
      new TableRow({
        children: [
          cell([para('Nr.', { bold: true, size: 18, align: AlignmentType.CENTER, spaceAfter: 0 })], { widthDxa: wNum, shading: 'E2E8F0' }),
          cell([para('English', { bold: true, size: 18, spaceAfter: 0 })], { widthDxa: wMid, shading: 'E2E8F0' }),
          cell([para(isSolution ? 'Deutsch (Lösung)' : 'Deutsch (verbinden / eintragen)', { bold: true, size: 18, spaceAfter: 0 })], { widthDxa: wRight, shading: 'E2E8F0' }),
        ],
      }),
    ]

    for (let i = 0; i < Math.max(left.length, right.length); i++) {
      const l = isRecord(left[i]) ? left[i] : null
      const r = isRecord(right[i]) ? right[i] : null
      const lWord = l ? asText(l.word) : ''
      const solMeaning = l ? meaningMap.get(answerByWordId.get(asText(l.id)) || '') || '' : ''
      const rightText = isSolution ? solMeaning : r ? `${String.fromCharCode(97 + i)}) ${asText(r.meaning)}` : ''
      rows.push(
        new TableRow({
          children: [
            cell([para(`${i + 1}.`, { bold: true, size: 19, align: AlignmentType.CENTER, spaceAfter: 0 })], { widthDxa: wNum }),
            cell([para(lWord, { size: 19, spaceAfter: 0 })], { widthDxa: wMid }),
            cell(
              [
                para(
                  isSolution
                    ? [run(rightText, { bold: true, size: 19, color: '166534' })]
                    : [run(rightText, { size: 19 }), run('   [ ___ ]', { size: 17, color: '64748B' })],
                  { spaceAfter: 0 }
                ),
              ],
              { widthDxa: wRight }
            ),
          ],
        })
      )
    }

    blocks.push(
      new Table({
        width: { size: CONTENT_WIDTH, type: WidthType.DXA },
        borders: BOX_BORDERS,
        rows,
      })
    )
    blocks.push(para('', { spaceAfter: 60 }))
  })
  return blocks
}

function buildEnglishSentences(task: GeneratedTask, isSolution: boolean): DocBlock[] {
  const blocks: DocBlock[] = []
  const items = Array.isArray(task.items) ? task.items : []
  const solutions = Array.isArray(task.solutionItems) ? task.solutionItems : []
  const solMap = new Map<string, string>()
  for (const s of solutions) {
    if (isRecord(s)) solMap.set(asText(s.id), asText(s.answer))
  }
  const wordBankItem = items.find(it => isRecord(it) && Array.isArray(it.wordBank) && it.wordBank.length > 0)
  if (isRecord(wordBankItem) && Array.isArray(wordBankItem.wordBank)) {
    blocks.push(shadedBox('Word Bank:', wordBankItem.wordBank.map(asText).join('   ·   ')))
    blocks.push(para('', { spaceAfter: 60 }))
  }
  const hideHints = task.deutschNiveau === 'AB III'

  items.forEach((raw, idx) => {
    if (!isRecord(raw)) return
    const id = asText(raw.id)
    const before = asText(raw.before)
    const after = asText(raw.after)
    const hintDe = asText(raw.hintDe)
    const ans = solMap.get(id) || ''
    const runs: TextRun[] = [
      run(`${idx + 1}. `, { bold: true, size: 20 }),
      run(before, { size: 20 }),
      isSolution && ans
        ? run(` ${ans} `, { bold: true, size: 20, color: '166534' })
        : run(' ________________ ', { size: 20, color: '475569' }),
      run(after, { size: 20 }),
    ]
    if (!hideHints && hintDe) {
      runs.push(run(`  (${hintDe})`, { size: 17, italics: true, color: '64748B' }))
    }
    blocks.push(para(runs, { spaceBefore: 30, spaceAfter: 90 }))
  })
  return blocks
}

function buildEnglishReading(task: GeneratedTask, isSolution: boolean): DocBlock[] {
  const blocks: DocBlock[] = []
  const items = Array.isArray(task.items) ? task.items : []
  const solutions = Array.isArray(task.solutionItems) ? task.solutionItems : []
  const solMap = new Map<string, boolean>()
  for (const s of solutions) {
    if (isRecord(s) && typeof s.isTrue === 'boolean') solMap.set(asText(s.id), s.isTrue)
  }
  const firstPassage = items.find(it => isRecord(it) && asText(it.passage))
  if (isRecord(firstPassage)) {
    const title = asText(firstPassage.passageTitle)
    const passage = asText(firstPassage.passage)
    blocks.push(shadedBox(title ? `${title}:` : 'Reading text:', passage, 'F8FAFC', '475569'))
    blocks.push(para('', { spaceAfter: 80 }))
  }

  const wTf = 1200
  const wStmt = CONTENT_WIDTH - wTf * 2
  const rows: TableRow[] = [
    new TableRow({
      children: [
        cell([para('Statement', { bold: true, size: 19, spaceAfter: 0 })], { widthDxa: wStmt, shading: 'E2E8F0' }),
        cell([para('True', { bold: true, size: 19, align: AlignmentType.CENTER, spaceAfter: 0 })], { widthDxa: wTf, shading: 'E2E8F0' }),
        cell([para('False', { bold: true, size: 19, align: AlignmentType.CENTER, spaceAfter: 0 })], { widthDxa: wTf, shading: 'E2E8F0' }),
      ],
    }),
  ]
  items.forEach((raw, idx) => {
    if (!isRecord(raw)) return
    const truth = isSolution ? solMap.get(asText(raw.id)) : undefined
    rows.push(
      new TableRow({
        children: [
          cell([para(`${idx + 1}. ${asText(raw.statement)}`, { size: 19, spaceAfter: 0 })], { widthDxa: wStmt }),
          cell(
            [para(truth === true ? '☒' : '☐', { bold: truth === true, size: 22, color: truth === true ? '166534' : '111827', align: AlignmentType.CENTER, spaceAfter: 0 })],
            { widthDxa: wTf, verticalAlign: VerticalAlign.CENTER }
          ),
          cell(
            [para(truth === false ? '☒' : '☐', { bold: truth === false, size: 22, color: truth === false ? '166534' : '111827', align: AlignmentType.CENTER, spaceAfter: 0 })],
            { widthDxa: wTf, verticalAlign: VerticalAlign.CENTER }
          ),
        ],
      })
    )
  })
  blocks.push(new Table({ width: { size: CONTENT_WIDTH, type: WidthType.DXA }, borders: BOX_BORDERS, rows }))
  return blocks
}

function buildEnglishDialogue(task: GeneratedTask, isSolution: boolean): DocBlock[] {
  const blocks: DocBlock[] = []
  const items = Array.isArray(task.items) ? task.items : []
  const solutions = Array.isArray(task.solutionItems) ? task.solutionItems : []
  const solMap = new Map<string, string>()
  for (const s of solutions) {
    if (isRecord(s)) solMap.set(asText(s.id), asText(s.answer))
  }
  const firstBank = items.find(it => isRecord(it) && Array.isArray(it.wordBank) && it.wordBank.length > 0)
  const wordBank = task.dialogueWordBank ?? (isRecord(firstBank) && Array.isArray(firstBank.wordBank) ? firstBank.wordBank.map(asText) : [])
  if (wordBank.length > 0) {
    blocks.push(shadedBox('Word Bank:', wordBank.join('   ·   ')))
    blocks.push(para('', { spaceAfter: 80 }))
  }

  const cards: DocBlock[][] = []
  items.forEach((raw, idx) => {
    if (!isRecord(raw)) return
    const answer = isSolution ? solMap.get(asText(raw.id)) || '' : ''
    const lines = Array.isArray(raw.lines) ? raw.lines : []
    const card: DocBlock[] = [
      para(`${idx + 1}. ${asText(raw.situation)}`, { bold: true, size: 18, color: '334155', spaceAfter: 60 }),
    ]
    lines.forEach((ln, li) => {
      if (!isRecord(ln)) return
      const speaker = asText(ln.speaker)
      const text = asText(ln.text)
      const parts = text.split('___')
      const runs: TextRun[] = [run(`${speaker}: `, { bold: true, size: 18, color: '0F172A' })]
      if (parts.length > 1) {
        runs.push(run(parts[0], { size: 18 }))
        runs.push(
          isSolution && answer
            ? run(answer, { bold: true, size: 18, color: '166534' })
            : run('____________', { size: 18, color: '475569' })
        )
        runs.push(run(parts.slice(1).join('___'), { size: 18 }))
      } else {
        runs.push(run(text, { size: 18 }))
      }
      card.push(para(runs, { align: li % 2 === 1 ? AlignmentType.RIGHT : AlignmentType.LEFT, spaceAfter: 50 }))
    })
    cards.push(card)
  })
  if (cards.length > 0) blocks.push(buildTwoColGrid(cards))
  return blocks
}

function buildEnglishListening(task: GeneratedTask, isSolution: boolean): DocBlock[] {
  const blocks: DocBlock[] = []
  const items = Array.isArray(task.items) ? task.items : []
  const solutions = Array.isArray(task.solutionItems) ? task.solutionItems : []
  const solMap = new Map<string, { correctIndex: number; script: string }>()
  for (const s of solutions) {
    if (isRecord(s)) {
      solMap.set(asText(s.id), {
        correctIndex: typeof s.correctIndex === 'number' ? s.correctIndex : -1,
        script: asText(s.script),
      })
    }
  }
  const wOpt = 1950
  const wQ = CONTENT_WIDTH - wOpt * 3
  const rows: TableRow[] = [
    new TableRow({
      children: [
        cell([para('Question', { bold: true, size: 19, spaceAfter: 0 })], { widthDxa: wQ, shading: 'E2E8F0' }),
        ...(['A', 'B', 'C'] as const).map(l =>
          cell([para(l, { bold: true, size: 19, align: AlignmentType.CENTER, spaceAfter: 0 })], { widthDxa: wOpt, shading: 'E2E8F0' })
        ),
      ],
    }),
  ]
  items.forEach((raw, idx) => {
    if (!isRecord(raw)) return
    const sol = isSolution ? solMap.get(asText(raw.id)) : undefined
    const opts = Array.isArray(raw.options) ? raw.options.map(asText) : ['', '', '']
    rows.push(
      new TableRow({
        children: [
          cell([para(`${idx + 1}. ${asText(raw.question)}`, { size: 19, spaceAfter: 0 })], { widthDxa: wQ }),
          ...[0, 1, 2].map(oi => {
            const correct = Boolean(sol && sol.correctIndex === oi)
            return cell(
              [
                para(
                  [
                    run(correct ? '☒ ' : '☐ ', { bold: correct, size: 20, color: correct ? '166534' : '111827' }),
                    run(opts[oi] || '', { bold: correct, size: 18, color: correct ? '166534' : '111827' }),
                  ],
                  { align: AlignmentType.CENTER, spaceAfter: 0 }
                ),
              ],
              { widthDxa: wOpt, verticalAlign: VerticalAlign.CENTER }
            )
          }),
        ],
      })
    )
  })
  blocks.push(new Table({ width: { size: CONTENT_WIDTH, type: WidthType.DXA }, borders: BOX_BORDERS, rows }))

  // STRICT SAFETY: Teacher Read-Aloud Script appears ONLY on the solution sheet!
  if (isSolution) {
    const scriptParas: DocBlock[] = [
      para('Teacher Read-Aloud Script (bitte zweimal langsam vorlesen)', { bold: true, size: 19, color: '0F172A', spaceAfter: 60 }),
    ]
    items.forEach((raw, idx) => {
      if (!isRecord(raw)) return
      const script = solMap.get(asText(raw.id))?.script
      if (script) {
        scriptParas.push(para([run(`${idx + 1}. `, { bold: true, size: 18 }), run(script, { size: 18 })], { spaceAfter: 40 }))
      }
    })
    blocks.push(para('', { spaceAfter: 60 }))
    blocks.push(
      new Table({
        width: { size: CONTENT_WIDTH, type: WidthType.DXA },
        borders: BOX_BORDERS,
        rows: [new TableRow({ children: [cell(scriptParas, { widthDxa: CONTENT_WIDTH, shading: 'F8FAFC' })] })],
      })
    )
  }
  return blocks
}

// ── 2. PUZZLE BUILDERS (SUCHSEL / KREUZWORT) ───────────────────────────────────

function buildPuzzleSection(task: GeneratedTask, isSolution: boolean): DocBlock[] {
  const blocks: DocBlock[] = []
  const items = Array.isArray(task.items) ? task.items : []
  const solutions = Array.isArray(task.solutionItems) ? task.solutionItems : []
  const isCrossword = task.type === 'raetsel_kreuzwort'

  items.forEach((raw, idx) => {
    if (!isRecord(raw) || !Array.isArray(raw.grid)) return
    const grid = raw.grid as unknown[][]
    const size = grid.length
    if (size === 0) return
    const sol = solutions.find(s => isRecord(s) && s.id === raw.id)
    const markSet = new Set<string>()
    const entryStartNums = new Map<string, number>()

    if (isCrossword && Array.isArray(raw.entries)) {
      for (const e of raw.entries) {
        if (isRecord(e) && isRecord(e.start) && typeof e.number === 'number') {
          entryStartNums.set(`${e.start.row},${e.start.col}`, e.number)
        }
      }
    }
    if (!isCrossword && isSolution && isRecord(sol) && Array.isArray(sol.placements)) {
      for (const p of sol.placements) {
        if (isRecord(p) && Array.isArray(p.coordinates)) {
          for (const c of p.coordinates) {
            if (isRecord(c)) markSet.add(`${c.row},${c.col}`)
          }
        }
      }
    }

    if (items.length > 1) blocks.push(para(`Rätsel ${idx + 1}`, { bold: true, size: 19, spaceAfter: 40 }))
    const cellSize = Math.min(480, Math.floor(Math.min(CONTENT_WIDTH * 0.72, 6200) / size))
    const rows = grid.map((rowArr, r) =>
      new TableRow({
        children: (Array.isArray(rowArr) ? rowArr : []).map((ch, c) => {
          const isNull = ch === null
          const isMarked = markSet.has(`${r},${c}`)
          const startNum = entryStartNums.get(`${r},${c}`)
          let display = ''
          if (isCrossword) {
            if (isSolution && typeof ch === 'string') display = ch
            else if (startNum !== undefined) display = String(startNum)
          } else {
            display = typeof ch === 'string' ? ch : ''
          }
          return cell(
            [
              para(display, {
                bold: isMarked || (isCrossword && isSolution),
                size: isCrossword && !isSolution && startNum !== undefined ? 13 : 17,
                color: isMarked ? '166534' : '111827',
                align: AlignmentType.CENTER,
                spaceAfter: 0,
              }),
            ],
            {
              widthDxa: cellSize,
              shading: isNull ? '1E293B' : isMarked ? 'DCFCE7' : 'FFFFFF',
              margins: { top: 30, bottom: 30, left: 20, right: 20 },
              borders: { top: BORDER_DARK, bottom: BORDER_DARK, left: BORDER_DARK, right: BORDER_DARK },
              verticalAlign: VerticalAlign.CENTER,
            }
          )
        }),
      })
    )
    blocks.push(new Table({ width: { size: cellSize * size, type: WidthType.DXA }, rows }))
    blocks.push(para('', { spaceAfter: 60 }))

    if (!isCrossword && Array.isArray(raw.words)) {
      const wordList = raw.words.map(w => (isRecord(w) ? asText(w.word) : asText(w))).filter(Boolean)
      blocks.push(shadedBox('Wörter zum Suchen:', wordList.join('   ·   ')))
    } else if (isCrossword && Array.isArray(raw.entries)) {
      const across = raw.entries.filter(e => isRecord(e) && e.direction === 'across') as Record<string, unknown>[]
      const down = raw.entries.filter(e => isRecord(e) && e.direction === 'down') as Record<string, unknown>[]
      const solAns = new Map<string, string>()
      if (isSolution && isRecord(sol) && Array.isArray(sol.answers)) {
        for (const a of sol.answers) {
          if (isRecord(a)) solAns.set(asText(a.entryId), asText(a.word))
        }
      }
      const leftCol: DocBlock[] = [para('Waagerecht →', { bold: true, size: 19, spaceAfter: 40 })]
      across.forEach(e => {
        const aText = isSolution ? ` → ${solAns.get(asText(e.id)) || ''}` : ` (${e.length} B.)`
        leftCol.push(para(`${e.number}. ${asText(e.clue)}${aText}`, { size: 18, spaceAfter: 30 }))
      })
      const rightCol: DocBlock[] = [para('Senkrecht ↓', { bold: true, size: 19, spaceAfter: 40 })]
      down.forEach(e => {
        const aText = isSolution ? ` → ${solAns.get(asText(e.id)) || ''}` : ` (${e.length} B.)`
        rightCol.push(para(`${e.number}. ${asText(e.clue)}${aText}`, { size: 18, spaceAfter: 30 }))
      })
      blocks.push(buildTwoColGrid([leftCol, rightCol]))
    }
    blocks.push(para('', { spaceAfter: 80 }))
  })
  return blocks
}

// ── 3. HSU BUILDERS ────────────────────────────────────────────────────────────

function buildHsuSection(task: GeneratedTask, isSolution: boolean, graphics?: CapturedTaskGraphic[]): DocBlock[] {
  const blocks: DocBlock[] = []
  const items = Array.isArray(task.items) ? task.items : []
  const solutions = Array.isArray(task.solutionItems) ? task.solutionItems : []

  if (task.type === 'hsu_beschriftung') {
    items.forEach((raw, idx) => {
      if (!isRecord(raw)) return
      const bank = Array.isArray(raw.wordBank) ? raw.wordBank.map(asText) : []
      if (bank.length > 0) {
        blocks.push(shadedBox('Wortspeicher:', bank.join('   ·   ')))
        blocks.push(para('', { spaceAfter: 60 }))
      }
      if (graphics && graphics[idx]) {
        blocks.push(imageParagraph(graphics[idx], 430))
      } else {
        blocks.push(
          shadedBox('Schaubild-Hinweis:', 'Im Browser als PDF drucken oder eigene Abbildung hier in Word einfügen.', 'FFFBEB', 'D97706')
        )
        blocks.push(para('', { spaceAfter: 60 }))
      }
      const targets = Array.isArray(raw.targets) ? raw.targets : []
      const sol = solutions.find(s => isRecord(s) && s.id === raw.id)
      const ansMap = new Map<string, string>()
      if (isRecord(sol) && Array.isArray(sol.answers)) {
        for (const a of sol.answers) {
          if (isRecord(a)) ansMap.set(asText(a.targetId), asText(a.label))
        }
      }
      const cards: DocBlock[][] = targets.map((t, ti) => {
        const tid = isRecord(t) ? asText(t.id) : ''
        const ans = ansMap.get(tid) || (isRecord(t) ? asText(t.label) : '')
        return [
          para([
            run(`${ti + 1}.  `, { bold: true, size: 19 }),
            isSolution
              ? run(ans, { bold: true, size: 19, color: '166534' })
              : run('_______________________', { size: 19, color: '475569' }),
          ], { spaceAfter: 0 }),
        ]
      })
      if (cards.length > 0) blocks.push(buildTwoColGrid(cards))
      blocks.push(para('', { spaceAfter: 80 }))
    })
    return blocks
  }

  if (task.type === 'hsu_quiz') {
    const solMap = new Map<string, { correctId: string; explanation: string }>()
    for (const s of solutions) {
      if (isRecord(s)) solMap.set(asText(s.id), { correctId: asText(s.correctId), explanation: asText(s.explanation) })
    }
    items.forEach((raw, idx) => {
      if (!isRecord(raw)) return
      const sol = isSolution ? solMap.get(asText(raw.id)) : undefined
      blocks.push(para([run(`${idx + 1}. `, { bold: true, size: 20 }), run(asText(raw.question), { bold: true, size: 20 })], { spaceBefore: 60, spaceAfter: 40 }))
      const opts = Array.isArray(raw.options) ? raw.options : []
      opts.forEach(o => {
        if (!isRecord(o)) return
        const isCorrect = Boolean(sol && sol.correctId === asText(o.id))
        blocks.push(
          para(
            [
              run(isCorrect ? '   ☒  ' : '   ☐  ', { bold: isCorrect, size: 19, color: isCorrect ? '166534' : '111827' }),
              run(asText(o.text), { bold: isCorrect, size: 19, color: isCorrect ? '166534' : '111827' }),
            ],
            { spaceAfter: 30 }
          )
        )
      })
      if (sol?.explanation) {
        blocks.push(para(`   Hinweis: ${sol.explanation}`, { italics: true, size: 17, color: '475569', spaceAfter: 60 }))
      }
    })
    return blocks
  }

  if (task.type === 'hsu_zuordnung') {
    items.forEach((raw, idx) => {
      if (!isRecord(raw)) return
      const cats = Array.isArray(raw.categories) ? raw.categories.filter(isRecord) : []
      const entries = Array.isArray(raw.entries) ? raw.entries.filter(isRecord) : []
      if (entries.length > 0 && !isSolution) {
        blocks.push(shadedBox('Begriffe zum Zuordnen:', entries.map(e => asText(e.text)).join('   ·   ')))
        blocks.push(para('', { spaceAfter: 60 }))
      }
      if (cats.length === 0) return
      const sol = solutions.find(s => isRecord(s) && s.id === raw.id)
      const catEntries = new Map<string, string[]>()
      cats.forEach(c => catEntries.set(asText(c.id), []))
      if (isSolution && isRecord(sol) && Array.isArray(sol.answers)) {
        const entryText = new Map<string, string>()
        entries.forEach(e => entryText.set(asText(e.id), asText(e.text)))
        for (const a of sol.answers) {
          if (isRecord(a)) {
            const list = catEntries.get(asText(a.categoryId))
            if (list) list.push(entryText.get(asText(a.entryId)) || '')
          }
        }
      }
      const colW = Math.floor(CONTENT_WIDTH / cats.length)
      const rows: TableRow[] = [
        new TableRow({
          children: cats.map((c, ci) =>
            cell([para(asText(c.label), { bold: true, size: 19, align: AlignmentType.CENTER, spaceAfter: 0 })], {
              widthDxa: ci === cats.length - 1 ? CONTENT_WIDTH - colW * (cats.length - 1) : colW,
              shading: 'E2E8F0',
            })
          ),
        }),
      ]
      const rowCount = Math.max(3, Math.ceil(entries.length / Math.max(1, cats.length)))
      for (let r = 0; r < rowCount; r++) {
        rows.push(
          new TableRow({
            children: cats.map((c, ci) => {
              const txt = isSolution ? (catEntries.get(asText(c.id))?.[r] || '') : '__________________'
              return cell([para(txt, { size: 19, bold: isSolution && Boolean(txt), color: isSolution ? '166534' : '94A3B8', spaceAfter: 0 })], {
                widthDxa: ci === cats.length - 1 ? CONTENT_WIDTH - colW * (cats.length - 1) : colW,
                margins: { top: 90, bottom: 90, left: 100, right: 100 },
              })
            }),
          })
        )
      }
      if (items.length > 1) blocks.push(para(`Teil ${idx + 1}`, { bold: true, size: 19, spaceAfter: 40 }))
      blocks.push(new Table({ width: { size: CONTENT_WIDTH, type: WidthType.DXA }, borders: BOX_BORDERS, rows }))
      blocks.push(para('', { spaceAfter: 80 }))
    })
    return blocks
  }

  if (task.type === 'hsu_lueckentext') {
    const solMap = new Map<string, string>()
    for (const s of solutions) {
      if (isRecord(s)) solMap.set(asText(s.id), asText(s.answer))
    }
    const firstBank = items.find(it => isRecord(it) && Array.isArray(it.wordBank) && it.wordBank.length > 0)
    if (isRecord(firstBank) && Array.isArray(firstBank.wordBank)) {
      blocks.push(shadedBox('Wortspeicher:', firstBank.wordBank.map(asText).join('   ·   ')))
      blocks.push(para('', { spaceAfter: 60 }))
    }
    items.forEach((raw, idx) => {
      if (!isRecord(raw)) return
      const ans = solMap.get(asText(raw.id)) || ''
      blocks.push(
        para(
          [
            run(`${idx + 1}. `, { bold: true, size: 20 }),
            run(asText(raw.before), { size: 20 }),
            isSolution && ans
              ? run(` ${ans} `, { bold: true, size: 20, color: '166534' })
              : run(' ________________ ', { size: 20, color: '475569' }),
            run(asText(raw.after), { size: 20 }),
          ],
          { spaceAfter: 90 }
        )
      )
    })
    return blocks
  }

  if (task.type === 'hsu_zeitstrahl') {
    items.forEach(raw => {
      if (!isRecord(raw)) return
      const events = Array.isArray(raw.events) ? raw.events.filter(isRecord) : []
      const wTime = 2400
      const wEv = CONTENT_WIDTH - wTime
      const unit = asText(raw.unit)
      const ordered = isSolution ? [...events].sort((a, b) => Number(a.value) - Number(b.value)) : events
      blocks.push(para(asText(raw.title), { bold: true, size: 20, spaceAfter: 60 }))
      const rows: TableRow[] = [
        new TableRow({
          children: [
            cell([para(unit || 'Zeitpunkt', { bold: true, size: 19, spaceAfter: 0 })], { widthDxa: wTime, shading: 'E2E8F0' }),
            cell([para('Ereignis (in richtiger Reihenfolge eintragen)', { bold: true, size: 19, spaceAfter: 0 })], { widthDxa: wEv, shading: 'E2E8F0' }),
          ],
        }),
        ...ordered.map(ev =>
          new TableRow({
            children: [
              cell([para(isSolution ? `${ev.value} ${unit}` : '____________', { bold: isSolution, size: 19, spaceAfter: 0 })], { widthDxa: wTime }),
              cell([para(isSolution ? asText(ev.label) : asText(ev.label), { size: 19, color: isSolution ? '166534' : '111827', spaceAfter: 0 })], { widthDxa: wEv }),
            ],
          })
        ),
      ]
      blocks.push(new Table({ width: { size: CONTENT_WIDTH, type: WidthType.DXA }, borders: BOX_BORDERS, rows }))
      blocks.push(para('', { spaceAfter: 80 }))
    })
    return blocks
  }

  return buildUniversalCards(task, isSolution, graphics)
}

// ── 4. MATHE BUILDERS (STELLENWERT, TABELLEN, SACH- & GRAFIKAUFGABEN) ──────────

function buildWrittenArithmeticCard(item: Record<string, unknown>, label: string, solText: string, isSolution: boolean): DocBlock[] {
  const op = asText(item.operator) || (String(item.kind || '').includes('sub') ? '−' : '+')
  const a = typeof item.a === 'number' ? item.a : typeof item.first === 'number' ? item.first : undefined
  const b = typeof item.b === 'number' ? item.b : typeof item.second === 'number' ? item.second : undefined
  const prompt = asText(item.prompt)

  const card: DocBlock[] = [para(label, { bold: true, size: 19, spaceAfter: 40 })]
  if (prompt) card.push(para(prompt, { size: 18, spaceAfter: 50 }))

  if (a !== undefined && b !== undefined) {
    const digitsA = String(a).split('')
    const digitsB = String(b).split('')
    const ansVal = op === '−' || op === '-' ? a - b : a + b
    const digitsAns = String(ansVal).split('')
    const cols = Math.max(3, digitsA.length, digitsB.length, digitsAns.length)
    const headers = [' ', ...['T', 'H', 'Z', 'E'].slice(4 - cols)]
    const pad = (arr: string[]) => [...Array(Math.max(0, cols - arr.length)).fill(''), ...arr]
    const cw = 540

    const gridRow = (cells: string[], opts: { shading?: string; bold?: boolean; color?: string; bottomBorder?: typeof BORDER_DARK } = {}) =>
      new TableRow({
        children: cells.map(txt =>
          cell([para(txt, { bold: opts.bold, size: 19, color: opts.color, align: AlignmentType.CENTER, spaceAfter: 0 })], {
            widthDxa: cw,
            shading: opts.shading,
            margins: { top: 40, bottom: 40, left: 20, right: 20 },
            borders: {
              top: BORDER_LIGHT,
              left: BORDER_LIGHT,
              right: BORDER_LIGHT,
              bottom: opts.bottomBorder ?? BORDER_LIGHT,
            },
          })
        ),
      })

    card.push(
      new Table({
        width: { size: cw * (cols + 1), type: WidthType.DXA },
        rows: [
          gridRow(headers, { shading: 'F1F5F9', bold: true, color: '475569' }),
          gridRow(['', ...pad(digitsA)], { bold: true }),
          gridRow([op, ...pad(digitsB)], { bold: true }),
          gridRow(['Ü', ...Array(cols).fill('')], { color: '94A3B8', bottomBorder: BORDER_DARK }),
          gridRow(
            ['=', ...(isSolution ? pad(digitsAns) : Array(cols).fill(''))],
            { bold: isSolution, color: isSolution ? '166534' : '111827', shading: isSolution ? 'F0FDF4' : undefined }
          ),
        ],
      })
    )
  } else {
    card.push(writingLinePara('Rechnung:', solText, isSolution, 24))
  }
  return card
}

function buildMatheSection(task: GeneratedTask, isSolution: boolean, graphics?: CapturedTaskGraphic[]): DocBlock[] {
  const items = Array.isArray(task.items) ? task.items : []
  const solutions = Array.isArray(task.solutionItems) ? task.solutionItems : []
  const t = task.type || ''

  // Special case: story + table tasks (sachaufgaben_k4 AB II/III, etc.)
  const hasStoryOrTable = items.some(it => isRecord(it) && (isRecord(it.table) || isRecord(it.story)))
  if (hasStoryOrTable) {
    const blocks: DocBlock[] = []
    items.forEach((raw, idx) => {
      if (!isRecord(raw)) return
      const letter = `${String.fromCharCode(97 + idx)})`
      const prompt = asText(raw.prompt)
      blocks.push(para([run(`${letter} `, { bold: true, size: 20 }), run(prompt || 'Löse die Sachaufgabe.', { size: 20 })], { spaceBefore: 60, spaceAfter: 50 }))
      if (isRecord(raw.table) && Array.isArray(raw.table.headers) && Array.isArray(raw.table.rows)) {
        const tbl = raw.table
        if (asText(tbl.title)) blocks.push(para(asText(tbl.title), { bold: true, size: 18, spaceAfter: 30 }))
        const headers = (tbl.headers as unknown[]).map(asText)
        const colW = Math.floor(CONTENT_WIDTH / Math.max(1, headers.length))
        const rows: TableRow[] = [
          new TableRow({
            children: headers.map((h, hi) =>
              cell([para(h, { bold: true, size: 18, spaceAfter: 0 })], {
                widthDxa: hi === headers.length - 1 ? CONTENT_WIDTH - colW * (headers.length - 1) : colW,
                shading: 'E2E8F0',
              })
            ),
          }),
          ...(tbl.rows as unknown[]).filter(Array.isArray).map(r =>
            new TableRow({
              children: (r as unknown[]).map((cv, ci) =>
                cell([para(asText(cv), { size: 18, spaceAfter: 0 })], {
                  widthDxa: ci === headers.length - 1 ? CONTENT_WIDTH - colW * (headers.length - 1) : colW,
                })
              ),
            })
          ),
        ]
        blocks.push(new Table({ width: { size: CONTENT_WIDTH, type: WidthType.DXA }, borders: BOX_BORDERS, rows }))
        blocks.push(para('', { spaceAfter: 40 }))
      }
      if (isRecord(raw.story)) {
        if (asText(raw.story.text)) blocks.push(para(asText(raw.story.text), { size: 19, spaceAfter: 30 }))
        if (asText(raw.story.question)) blocks.push(para(asText(raw.story.question), { bold: true, size: 19, spaceAfter: 50 }))
        blocks.push(writingLinePara('Rechnung:', asText(raw.story.calc), isSolution, 52))
        blocks.push(writingLinePara('Antwort:', asText(raw.story.answer), isSolution, 52))
      } else {
        const sol = formatSolutionValue(raw.solution ?? solutions[idx])
        blocks.push(writingLinePara('Antwort:', sol, isSolution, 52))
      }
      blocks.push(para('', { spaceAfter: 60 }))
    })
    return blocks
  }

  // Special case: written arithmetic with native Stellenwert grid
  if (t === 'schriftlich_addition' || t === 'schriftlich_subtraktion') {
    const cards: DocBlock[][] = items.map((raw, idx) => {
      const rec = isRecord(raw) ? raw : {}
      const sol = formatSolutionValue(rec.solution ?? solutions[idx])
      return buildWrittenArithmeticCard(rec, `${String.fromCharCode(97 + idx)})`, sol, isSolution)
    })
    return cards.length > 0 ? [buildTwoColGrid(cards)] : []
  }

  return buildUniversalCards(task, isSolution, graphics)
}

// ── 5. DEUTSCH BUILDERS ────────────────────────────────────────────────────────

function buildDeutschSection(task: GeneratedTask, isSolution: boolean, graphics?: CapturedTaskGraphic[]): DocBlock[] {
  const items = Array.isArray(task.items) ? task.items : []
  const solutions = Array.isArray(task.solutionItems) ? task.solutionItems : []
  const blocks: DocBlock[] = []

  // Special case: Satzglieder 4 (native Bausteine + Q&A table + Umstellprobe)
  if (task.type === 'satzglieder_4_komplett') {
    items.forEach((raw, idx) => {
      if (!isRecord(raw)) return
      const letter = `${String.fromCharCode(97 + idx)})`
      const solRec = isRecord(solutions[idx]) ? (solutions[idx] as Record<string, unknown>) : null
      blocks.push(
        para([
          run(`${letter} `, { bold: true, size: 20 }),
          run(asText(raw.anweisung) || 'Gliedere den Satz und bestimme die Satzglieder mit den passenden Fragen.', { size: 19 }),
        ], { spaceBefore: 60, spaceAfter: 50 })
      )
      const bausteine = Array.isArray(raw.satzglieder) ? raw.satzglieder.map((b, bi) => `[${bi + 1}] ${asText(b)}`) : []
      if (bausteine.length > 0) {
        blocks.push(shadedBox('Satzglieder:', bausteine.join('   ·   ')))
        blocks.push(para('', { spaceAfter: 50 }))
      } else if (asText(raw.satz)) {
        blocks.push(shadedBox('Satz:', asText(raw.satz)))
        blocks.push(para('', { spaceAfter: 50 }))
      }
      const fragen = Array.isArray(raw.fragenUndGlieder) ? raw.fragenUndGlieder.filter(isRecord) : []
      if (fragen.length > 0) {
        const wType = 2300
        const wQ = 4300
        const wA = CONTENT_WIDTH - wType - wQ
        const rows: TableRow[] = [
          new TableRow({
            children: [
              cell([para('Frage', { bold: true, size: 18, spaceAfter: 0 })], { widthDxa: wQ, shading: 'E2E8F0' }),
              cell([para('Satzglied', { bold: true, size: 18, spaceAfter: 0 })], { widthDxa: wType, shading: 'E2E8F0' }),
              cell([para('Lösung / Antwort', { bold: true, size: 18, spaceAfter: 0 })], { widthDxa: wA, shading: 'E2E8F0' }),
            ],
          }),
          ...fragen.map(fg =>
            new TableRow({
              children: [
                cell([para(asText(fg.frage), { italics: true, size: 18, spaceAfter: 0 })], { widthDxa: wQ }),
                cell([para(asText(fg.gliedTyp), { bold: true, size: 18, spaceAfter: 0 })], { widthDxa: wType }),
                cell(
                  [
                    para(
                      isSolution ? asText(fg.loesung) : '_____________________',
                      { bold: isSolution, size: 18, color: isSolution ? '166534' : '94A3B8', spaceAfter: 0 }
                    ),
                  ],
                  { widthDxa: wA }
                ),
              ],
            })
          ),
        ]
        blocks.push(new Table({ width: { size: CONTENT_WIDTH, type: WidthType.DXA }, borders: BOX_BORDERS, rows }))
      }
      const umstellSol = solRec && asText(solRec.umstellprobe || solRec.gliederung)
        ? asText(solRec.umstellprobe || solRec.gliederung)
        : Array.isArray(raw.umstellVarianten) && raw.umstellVarianten.length > 0
        ? asText(raw.umstellVarianten[0])
        : ''
      blocks.push(writingLinePara('Umstellprobe:', umstellSol, isSolution, 58))
      if (!isSolution) blocks.push(writingLinePara('', '', false, 68))
      blocks.push(para('', { spaceAfter: 60 }))
    })
    return blocks
  }

  return buildUniversalCards(task, isSolution, graphics)
}

// ── 6. UNIVERSAL SAFE CARD BUILDER (ZERO [object Object]) ──────────────────────

function formatSolutionValue(val: unknown): string {
  if (val === null || val === undefined) return ''
  if (typeof val === 'string' || typeof val === 'number' || typeof val === 'boolean') return String(val)
  if (Array.isArray(val)) return val.map(formatSolutionValue).filter(Boolean).join(', ')
  if (isRecord(val)) {
    for (const k of ['answer', 'loesung', 'solution', 'korrekt', 'ergebnis', 'result', 'text', 'label', 'value', 'gliederung']) {
      const candidate = val[k]
      if (typeof candidate === 'string' || typeof candidate === 'number') return String(candidate)
    }
    return Object.entries(val)
      .filter(([k]) => !SKIP_META_KEYS.has(k))
      .map(([, v]) => formatSolutionValue(v))
      .filter(Boolean)
      .join(' · ')
  }
  return ''
}

function collectReadableLines(raw: unknown): { lines: string[]; options: string[]; answer: string } {
  if (typeof raw === 'string' || typeof raw === 'number') {
    return { lines: [String(raw)], options: [], answer: '' }
  }
  if (!isRecord(raw)) return { lines: [], options: [], answer: '' }

  const lines: string[] = []
  let options: string[] = []
  let answer = ''

  const textOrder = [
    'badge',
    'title',
    'prompt',
    'anweisung',
    'aufgabe',
    'frage',
    'question',
    'expression',
    'equation',
    'text',
    'satz',
    'satzMitLuecke',
    'word',
    'wort',
    'target',
  ]
  for (const key of textOrder) {
    const val = raw[key]
    if (typeof val === 'string' && val.trim()) lines.push(val.trim())
    else if (typeof val === 'number') lines.push(String(val))
  }

  for (const key of ['lines', 'rows', 'strophen', 'checkliste', 'hinweise', 'schritte']) {
    const arr = raw[key]
    if (Array.isArray(arr)) {
      for (const el of arr) {
        const txt = formatSolutionValue(el)
        if (txt) lines.push(txt)
      }
    }
  }

  for (const key of ['options', 'optionen', 'words', 'choices', 'auswahl', 'vokalOptionen']) {
    const arr = raw[key]
    if (Array.isArray(arr) && arr.length > 0) {
      options = arr.map(formatSolutionValue).filter(Boolean)
      break
    }
  }

  for (const key of ['answer', 'loesung', 'solution', 'korrekt']) {
    if (raw[key] !== undefined) {
      answer = formatSolutionValue(raw[key])
      if (answer) break
    }
  }

  // Fallback for unexpected structured math/german items without standard keys
  if (lines.length === 0) {
    for (const [k, v] of Object.entries(raw)) {
      if (SKIP_META_KEYS.has(k) || ['answer', 'loesung', 'solution', 'options', 'optionen', 'words', 'choices', 'auswahl', 'vokalOptionen'].includes(k)) {
        continue
      }
      const txt = formatSolutionValue(v)
      if (txt) lines.push(txt)
    }
  }

  return { lines, options, answer }
}

function buildUniversalCards(task: GeneratedTask, isSolution: boolean, graphics?: CapturedTaskGraphic[]): DocBlock[] {
  const items = Array.isArray(task.items) ? task.items : []
  const solutions = Array.isArray(task.solutionItems) ? task.solutionItems : []
  if (items.length === 0) return []

  const cards: DocBlock[][] = items.map((raw, idx) => {
    const { lines, options, answer: itemAnswer } = collectReadableLines(raw)
    const sol = formatSolutionValue(solutions[idx]) || itemAnswer
    const card: DocBlock[] = [para(`${String.fromCharCode(97 + idx)})`, { bold: true, size: 19, spaceAfter: 30 })]
    if (graphics && graphics[idx]) {
      card.push(imageParagraph(graphics[idx], 175))
    }
    lines.forEach(ln => card.push(para(ln, { size: 19, spaceAfter: 40 })))
    if (options.length > 0) {
      card.push(
        para(
          options.map(opt => {
            const match = isSolution && sol && opt.toLowerCase() === sol.toLowerCase()
            return run(`${match ? '☒' : '☐'} ${opt}   `, { bold: Boolean(match), size: 18, color: match ? '166534' : '111827' })
          }),
          { spaceAfter: 40 }
        )
      )
    }
    if (isSolution && sol) {
      card.push(para([run('Lösung: ', { bold: true, size: 18 }), run(sol, { bold: true, size: 18, color: '166534' })], { spaceAfter: 0 }))
    } else if (options.length === 0) {
      card.push(para('____________________________', { size: 18, color: '64748B', spaceBefore: 30, spaceAfter: 0 }))
    }
    return card
  })

  if (items.length === 1) {
    return [
      new Table({
        width: { size: CONTENT_WIDTH, type: WidthType.DXA },
        borders: CARD_BORDERS,
        rows: [new TableRow({ children: [cell(cards[0], { widthDxa: CONTENT_WIDTH })] })],
      }),
    ]
  }
  return [buildTwoColGrid(cards)]
}

// ── 7. VIEW SECTION ASSEMBLER ──────────────────────────────────────────────────

function buildTaskBody(task: GeneratedTask, isSolution: boolean, graphics?: CapturedTaskGraphic[]): DocBlock[] {
  const type = task.type || ''
  if (type === 'english_matching') return buildEnglishMatching(task, isSolution)
  if (type === 'english_sentences') return buildEnglishSentences(task, isSolution)
  if (type === 'english_reading') return buildEnglishReading(task, isSolution)
  if (type === 'english_dialogue') return buildEnglishDialogue(task, isSolution)
  if (type === 'english_listening') return buildEnglishListening(task, isSolution)
  if (type === 'raetsel_suchsel' || type === 'raetsel_kreuzwort') return buildPuzzleSection(task, isSolution)
  if (type.startsWith('hsu_')) return buildHsuSection(task, isSolution, graphics)
  if (type === 'satzglieder_4_komplett') return buildDeutschSection(task, isSolution, graphics)
  if (type.startsWith('sachaufgaben') || type === 'schriftlich_addition' || type === 'schriftlich_subtraktion') {
    return buildMatheSection(task, isSolution, graphics)
  }
  return buildUniversalCards(task, isSolution, graphics)
}

function buildWorksheetHalf(
  options: WorksheetDocxExportOptions,
  isSolution: boolean,
  graphicsMap?: Map<string, CapturedTaskGraphic[]>
): DocBlock[] {
  const blocks: DocBlock[] = []
  const logicalTasks = (options.tasks || []).filter(t => !/\(Fortsetzung\)/i.test(t.title || ''))
  const totalPoints = computeWorksheetTotalPoints(logicalTasks)

  const headerTable = buildHeaderTable(options, totalPoints, isSolution)
  if (headerTable) {
    blocks.push(headerTable)
    blocks.push(para('', { spaceAfter: 100 }))
  }

  if (options.headerIllustration) {
    blocks.push(imageParagraph(options.headerIllustration, 200))
  }

  const regionProfile = getRegionalProfile(options.regionId)
  const groupSuffix = options.showNotenraster && options.probearbeitGroup ? ` · Gruppe ${options.probearbeitGroup}` : ''
  const tierPrefix = options.tripletTier ? `${TRIPLET_META[options.tripletTier].symbol} ` : ''
  const displayTitle = isSolution
    ? `${tierPrefix}${options.title} – Lösungsblatt${groupSuffix}`
    : `${tierPrefix}${options.title}${groupSuffix}`
  blocks.push(
    para(displayTitle, {
      bold: true,
      size: 30, // 15pt
      color: '0F172A',
      spaceBefore: 40,
      spaceAfter: 100,
      keepNext: true,
    })
  )

  if (isSolution && options.showNotenraster && totalPoints > 0) {
    blocks.push(para(`Notenschlüssel (${regionProfile.examLabel}, Gesamt: ${totalPoints} P.):`, { bold: true, size: 18, spaceAfter: 40 }))
    blocks.push(buildGradeScaleTable(totalPoints, options.regionId))
    blocks.push(para('', { spaceAfter: 100 }))
  }

  logicalTasks.forEach((task, idx) => {
    const taskKey = String(task.id || idx + 1)
    const graphics = graphicsMap?.get(taskKey)
    blocks.push(...buildTaskHeader(task, idx + 1, options.showNotenraster))
    blocks.push(...buildTaskBody(task, isSolution, graphics))
    blocks.push(para('', { spaceAfter: 80 }))
  })

  if (!isSolution && options.parentFooterLang && options.parentFooterLang !== 'none') {
    const entry = PARENT_FOOTER_ENTRIES[options.parentFooterLang]
    if (entry) {
      blocks.push(para(entry.text, { size: 17, color: '475569', spaceBefore: 120, spaceAfter: 0 }))
    }
  }

  return blocks
}

export function buildDocxFilename(title: string, view: 'student' | 'solution' | 'both'): string {
  const base = (title || 'arbeitsblatt')
    .toLowerCase()
    .replace(/ä/g, 'ae')
    .replace(/ö/g, 'oe')
    .replace(/ü/g, 'ue')
    .replace(/ß/g, 'ss')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 56) || 'arbeitsblatt'
  const suffix = view === 'solution' ? '-loesung' : view === 'both' ? '-komplett' : '-schueler'
  return `${base}${suffix}.docx`
}

export function buildWorksheetDocxDocument(options: WorksheetDocxExportOptions): Document {
  const children: DocBlock[] = []
  if (options.view === 'student') {
    children.push(...buildWorksheetHalf(options, false, options.studentGraphics))
  } else if (options.view === 'solution') {
    children.push(...buildWorksheetHalf(options, true, options.solutionGraphics))
  } else {
    children.push(...buildWorksheetHalf(options, false, options.studentGraphics))
    children.push(new Paragraph({ children: [new PageBreak()] }))
    children.push(...buildWorksheetHalf(options, true, options.solutionGraphics))
  }

  return new Document({
    creator: 'Schul-Assistent Grundschule',
    title: options.title,
    description: 'Bearbeitbares Arbeitsblatt (LehrplanPLUS Bayern)',
    sections: [
      {
        properties: {
          page: {
            size: { width: 11906, height: 16838 }, // DIN A4 Portrait
            margin: { top: 794, bottom: 794, left: 850, right: 850 },
          },
        },
        footers: {
          default: new Footer({
            children: [
              new Paragraph({
                alignment: AlignmentType.CENTER,
                children: [
                  run('Schul-Assistent Grundschule · LehrplanPLUS   |   Seite ', { size: 16, color: '64748B' }),
                  new TextRun({ children: [PageNumber.CURRENT], font: FONT, size: 16, color: '64748B' }),
                ],
              }),
            ],
          }),
        },
        children,
      },
    ],
  })
}

export async function buildWorksheetDocxBlob(options: WorksheetDocxExportOptions): Promise<Blob> {
  return Packer.toBlob(buildWorksheetDocxDocument(options))
}

export async function buildWorksheetDocxBuffer(options: WorksheetDocxExportOptions): Promise<Buffer> {
  return Buffer.from(await Packer.toBuffer(buildWorksheetDocxDocument(options)))
}
