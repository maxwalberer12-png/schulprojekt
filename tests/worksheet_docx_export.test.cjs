const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const Module = require('node:module')
const zlib = require('node:zlib')
const ts = require('typescript')

// Resolve '@/' alias for in-process TS execution
const origResolve = Module._resolveFilename
Module._resolveFilename = function (request, parent, isMain, options) {
  if (request.startsWith('@/')) {
    return origResolve.call(this, path.join(process.cwd(), request.slice(2)), parent, isMain, options)
  }
  return origResolve.call(this, request, parent, isMain, options)
}
require.extensions['.ts'] = (mod, filename) => {
  const source = fs.readFileSync(filename, 'utf8')
  const { outputText } = ts.transpileModule(source, {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2020,
      esModuleInterop: true,
    },
  })
  mod._compile(outputText, filename)
}

/** Minimal pure-Node ZIP entry reader (supports stored=0 and deflate=8). */
function readZipEntries(buf) {
  assert.equal(buf.readUInt32LE(0), 0x04034b50, 'DOCX must start with PK\\x03\\x04 ZIP header')
  // Locate End of Central Directory (EOCD)
  let eocd = -1
  for (let i = buf.length - 22; i >= Math.max(0, buf.length - 65557); i--) {
    if (buf.readUInt32LE(i) === 0x06054b50) {
      eocd = i
      break
    }
  }
  assert(eocd >= 0, 'ZIP EOCD record missing')
  const cdOffset = buf.readUInt32LE(eocd + 16)
  const totalEntries = buf.readUInt16LE(eocd + 10)
  const entries = new Map()
  let pos = cdOffset
  for (let i = 0; i < totalEntries; i++) {
    assert.equal(buf.readUInt32LE(pos), 0x02014b50, 'Invalid central directory signature')
    const method = buf.readUInt16LE(pos + 10)
    const compSize = buf.readUInt32LE(pos + 20)
    const nameLen = buf.readUInt16LE(pos + 28)
    const extraLen = buf.readUInt16LE(pos + 30)
    const commentLen = buf.readUInt16LE(pos + 32)
    const localOffset = buf.readUInt32LE(pos + 42)
    const name = buf.toString('utf8', pos + 46, pos + 46 + nameLen)
    const localNameLen = buf.readUInt16LE(localOffset + 26)
    const localExtraLen = buf.readUInt16LE(localOffset + 28)
    const dataStart = localOffset + 30 + localNameLen + localExtraLen
    const slice = buf.subarray(dataStart, dataStart + compSize)
    if (method === 0) entries.set(name, slice)
    else if (method === 8) entries.set(name, zlib.inflateRawSync(slice))
    pos += 46 + nameLen + extraLen + commentLen
  }
  return entries
}

function getDocumentXml(buf) {
  const entries = readZipEntries(buf)
  assert(entries.has('[Content_Types].xml'), 'Missing [Content_Types].xml')
  assert(entries.has('word/document.xml'), 'Missing word/document.xml')
  return entries.get('word/document.xml').toString('utf8')
}

async function main() {
  const { buildWorksheetDocxBuffer, buildDocxFilename } = require('../lib/docx/worksheetDocxBuilder.ts')
  const { generateHsuArbeitsblatt } = require('../lib/generators/sachunterricht/hsuGenerator.ts')
  const { generateLocalLanguageArbeitsblatt } = require('../lib/generators/englisch/localLanguageGenerator.ts')
  const { generateDeutsch4Arbeitsblatt } = require('../lib/generators/deutsch/deutschGenerator4Klasse.ts')
  const { generateDeutschAusbauTask } = require('../lib/generators/deutsch/deutschAusbauGenerator.ts')
  const { buildK4BatchBItem } = require('../lib/generators/mathe/k4MeasureGeoDataPlans.ts')
  const { generateK2MeasurePlan } = require('../lib/generators/mathe/k2MeasurePlans.ts')

  // Filename sanity
  assert.equal(buildDocxFilename('Äpfel & Größen: Übung 1!', 'both'), 'aepfel-groessen-uebung-1-komplett.docx')
  assert.equal(buildDocxFilename('Testblatt', 'student'), 'testblatt-schueler.docx')
  assert.equal(buildDocxFilename('Testblatt', 'solution'), 'testblatt-loesung.docx')

  // 1. Mathe K2 Probearbeit + K3 schriftlich + K4 Sachaufgaben table
  const k2Uhr = generateK2MeasurePlan('uhrzeit_ablesen_k2', ['AB_I', 'AB_I', 'AB_I', 'AB_II'])
  const matheTasks = [
    {
      id: 1,
      type: 'uhrzeit_ablesen_k2',
      title: 'Uhrzeiten ablesen (Viertel- & halbe Stunden)',
      instruction: 'Lies Stunden- und Minutenzeiger genau ab.',
      items: k2Uhr.items,
      solutionItems: k2Uhr.solutionItems,
    },
    {
      id: 2,
      type: 'schriftlich_addition',
      title: 'Schriftliche Addition (im Stellenwertraster)',
      instruction: 'Addiere schriftlich. Achte auf den Übertrag!',
      items: [
        { a: 244, b: 235, operator: '+', prompt: 'Addiere schriftlich.' },
        { a: 468, b: 336, operator: '+', prompt: 'Addiere schriftlich mit Übertrag.' },
      ],
      solutionItems: ['479', '804'],
    },
    {
      id: 3,
      type: 'sachaufgaben_k4',
      title: 'Mehrschrittige Sachaufgabe mit Preistabelle',
      instruction: 'Berechne zuerst die Gesamtkosten und dann den Preis pro Kind.',
      items: [buildK4BatchBItem('sachaufgaben_k4', 'AB_II', 1, 0)],
      solutionItems: [],
    },
  ]

  const matheBuf = await buildWorksheetDocxBuffer({
    title: 'Mathe 2. Klasse: Probearbeit Uhrzeit & Rechnen',
    tasks: matheTasks,
    fach: 'Mathematik',
    klasse: '2. Klasse',
    view: 'both',
    showStudentHeader: true,
    showNotenraster: true,
    identityFields: {
      name: { visible: true, text: '' },
      datum: { visible: true, text: '' },
      klasse: { visible: true, text: '2a' },
    },
  })
  const matheXml = getDocumentXml(matheBuf)
  assert(matheXml.includes('<w:tbl>'), 'Mathe DOCX must contain native Word tables')
  assert(matheXml.includes('Kostenübersicht'), 'K4 table title must appear as editable Word text')
  assert(matheXml.includes('Note 1') && matheXml.includes('Note 6'), 'Probearbeit solution must include Bavarian grade scale')
  assert(matheXml.includes('Lösungsblatt'), 'Combined export must include solution page')
  assert(matheXml.includes('<w:br w:type="page"/>'), 'Combined export must include a native Word page break')
  assert(!matheXml.includes('[object Object]'), 'No [object Object] allowed in Mathe DOCX')
  assert(!matheXml.includes('>undefined<'), 'No undefined text allowed in Mathe DOCX')
  console.log('PASS Mathe DOCX (Probearbeit, Stellenwert grid, K4 table, Bavarian grade scale)')

  // 2. Deutsch K4 Satzglieder + K3 Literatur
  const de4Ws = generateDeutsch4Arbeitsblatt({
    thema: 'Satzglieder-Profis',
    selectedTaskTypes: ['satzglieder_4_komplett'],
    taskCounts: { satzglieder_4_komplett: 2 },
  })
  const litTask = { ...generateDeutschAusbauTask('literatur_gedicht_3', 3, 2), id: 2, deutschNiveau: 'AB III' }
  const deTasks = [...de4Ws.tasks, litTask]

  // 3. HSU K3 Fahrrad (Beschriftung + Quiz) + Bayern
  const hsuWs = generateHsuArbeitsblatt({
    grade: 3,
    thema: 'verkehr34',
    selectedTaskTypes: ['hsu_beschriftung', 'hsu_quiz'],
    taskCounts: { hsu_beschriftung: 1, hsu_quiz: 2 },
  })

  // 4. Englisch K4 Mini-Dialoge + Listening (verify strict script hiding on student sheet!)
  const enWs = generateLocalLanguageArbeitsblatt({
    subject: 'Englisch',
    grade: 4,
    thema: 'in_town',
    selectedTaskTypes: ['english_dialogue', 'english_listening'],
    taskCounts: { english_dialogue: 4, english_listening: 4 },
  })

  const enStudentBuf = await buildWorksheetDocxBuffer({
    title: enWs.titel,
    tasks: enWs.tasks,
    fach: 'Englisch',
    klasse: '4. Klasse',
    view: 'student',
    showStudentHeader: true,
    showNotenraster: false,
  })
  const enStudentXml = getDocumentXml(enStudentBuf)
  assert(enStudentXml.includes('Word Bank:'), 'English dialogue Word Bank missing')
  assert(!enStudentXml.includes('Teacher Read-Aloud Script'), 'STRICT SAFETY: Teacher script MUST NOT appear on student DOCX!')
  assert(!enStudentXml.includes('[object Object]'), 'No [object Object] in English student DOCX')
  console.log('PASS Englisch student DOCX (Word Bank present, Teacher Read-Aloud Script strictly excluded)')

  const mixTasks = [
    ...deTasks.map((t, i) => ({ ...t, id: i + 1 })),
    ...hsuWs.tasks.map((t, i) => ({ ...t, id: deTasks.length + i + 1 })),
    ...enWs.tasks.map((t, i) => ({ ...t, id: deTasks.length + hsuWs.tasks.length + i + 1 })),
  ]
  const mixBuf = await buildWorksheetDocxBuffer({
    title: 'Schul-Assistent Beispielmix: Deutsch, HSU & Englisch',
    tasks: mixTasks,
    view: 'both',
    showStudentHeader: true,
    showNotenraster: true,
  })
  const mixXml = getDocumentXml(mixBuf)
  assert(mixXml.includes('Dativobjekt'), 'Deutsch Satzglieder Q&A table missing')
  assert(mixXml.includes('Wortspeicher:'), 'HSU Wortspeicher missing')
  assert(mixXml.includes('Teacher Read-Aloud Script'), 'Solution side of combined DOCX MUST contain Teacher Read-Aloud Script')
  assert(!mixXml.includes('[object Object]'), 'No [object Object] in mix DOCX')
  assert(!mixXml.includes('>undefined<'), 'No undefined text in mix DOCX')
  console.log('PASS Deutsch + HSU + Englisch combined DOCX (zero [object Object], Teacher Script in solutions)')

  // 5. Security check: handleExportDocx in useArbeitsblattPreview.tsx MUST call requireWorksheetExportLogin() and block guests
  const hookSrc = fs.readFileSync('components/useArbeitsblattPreview.tsx', 'utf8')
  const match = hookSrc.match(/const handleExportDocx = async \(\) => \{([\s\S]*?)\n  \}/)
  assert(match, 'handleExportDocx handler not found in useArbeitsblattPreview.tsx')
  const transpiled = ts.transpileModule(`async function h() {${match[1]}}`, {
    compilerOptions: { target: ts.ScriptTarget.ES2022 },
  }).outputText
  const body = transpiled.match(/async function h\(\) \{([\s\S]*)\}/)[1]
  let checked = false
  let exported = false
  await new (Object.getPrototypeOf(async function () {}).constructor)(
    'requireWorksheetExportLogin',
    'isExportingDocx',
    'allTasks',
    'setIsExportingDocx',
    'buildWorksheetDocxBlob',
    body
  )(
    async () => { checked = true; return false },
    false,
    [{ id: 1, items: [1] }],
    () => { exported = true },
    async () => { exported = true }
  )
  assert(checked, 'handleExportDocx MUST check requireWorksheetExportLogin')
  assert(!exported, 'handleExportDocx MUST block guest export')
  console.log('PASS handleExportDocx guest auth gate')

  // 6. Write 2 ready-to-open sample .docx files for manual inspection in Microsoft Word
  const sampleDir = 'C:/Users/maxwa/.gemini/antigravity/brain/6af0d8f7-adbd-4444-ad21-763e23b74b1b/scratch'
  fs.mkdirSync(sampleDir, { recursive: true })
  const f1 = path.join(sampleDir, 'beispiel-mathe-k2-probearbeit-uhrzeit.docx')
  const f2 = path.join(sampleDir, 'beispiel-deutsch-hsu-englisch-mix.docx')
  fs.writeFileSync(f1, matheBuf)
  fs.writeFileSync(f2, mixBuf)
  console.log(`WROTE samples: ${f1} (${matheBuf.length} bytes), ${f2} (${mixBuf.length} bytes)`)
}

main().catch(err => {
  console.error(err)
  process.exitCode = 1
})
