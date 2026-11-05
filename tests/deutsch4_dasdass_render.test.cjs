// TASK-030: LehrplanPLUS D3/4 3.1, 4.3/4.4; live checked 2026-11-05.
// https://www.lehrplanplus.bayern.de/fachlehrplan/grundschule/3/deutsch
// Class 4, exercise selection and writing-space sizes are product decisions.
const fs = require('node:fs')
const path = require('node:path')
const Module = require('node:module')
const ts = require('typescript')
const assert = require('node:assert/strict')
const root = path.resolve(__dirname, '..')
const resolve = Module._resolveFilename
Module._resolveFilename = function (name, ...args) {
  return resolve.call(this, name.startsWith('@/') ? path.join(root, name.slice(2)) : name, ...args)
}
for (const ext of ['.ts', '.tsx']) require.extensions[ext] = (m, f) => m._compile(ts.transpileModule(fs.readFileSync(f, 'utf8'), {
  compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX, esModuleInterop: true, target: ts.ScriptTarget.ES2020 },
}).outputText, f)
const React = require('react')
const { renderToStaticMarkup: render } = require('react-dom/server')
const { DasOderDassSection: Section } = require('../components/deutsch/klasse4/DasOderDassSection.tsx')
const { generateDasOderDassTask } = require('../lib/generators/deutsch/deutschGenerator4Klasse.ts')
const items = generateDasOderDassTask(6).items
const markup = render(React.createElement(Section, { items }))
assert.doesNotMatch(markup, /_{3,}/, 'Real generator gaps must become blank bordered writing fields, not visible underscore markers')
console.log('TASK-030 real generator gap regression passed')
assert.equal((markup.match(/data-writing-space=/g) || []).length, 12, 'Sentence and justification each need a full-width writing area')
assert.equal((markup.match(/Grundschullineatur 4/g) || []).length, 24, 'Two lines per sentence and justification')
assert.equal((markup.match(/data-item-number=/g) || []).length, 6, 'Stable explicit task numbers')
assert.match(markup.replace(/<[^>]+>/g, ''), /Sinn und Satzbau/)
assert.match(markup.replace(/<[^>]+>/g, ''), /sinngemäße Begründungen/)
assert.match(markup.replace(/<[^>]+>/g, ''), /Kreuze.*Wort an/, 'Explicit instruction for the visible choice fields')

// Independent expected corpus: no answer values imported from production word lists.
const expected = [
  ['Ich habe im Fenster gesehen, _____ das Licht noch brannte.', 'dass', 'Konjunktion'],
  ['_____ alte Fahrrad, das im Schuppen steht, gehört meinem Opa.', 'das', 'Artikel'],
  ['Das Buch, _____ auf dem Tisch liegt, ist fesselnd.', 'das', 'Relativpronomen'],
  ['Es ist wichtig, _____ alle Kinder beim Wandertag festes Schuhwerk tragen.', 'dass', 'Konjunktion'],
  ['Der Hund frisst _____ Futter, das ihm die Bäuerin gibt.', 'das', 'Artikel'],
  ['Ich hoffe sehr, _____ das Wetter am Wochenende sonnig und warm bleibt.', 'dass', 'Konjunktion'],
  ['_____ Rätsel, das wir gestern gelöst haben, war ziemlich knifflig.', 'das', 'Artikel'],
  ['Weißt du schon, _____ Paul am Samstag seinen Geburtstag im Schwimmbad feiert?', 'dass', 'Konjunktion'],
  ['Das Geschenk, _____ Mia ausgepackt hat, gefällt ihr riesig.', 'das', 'Relativpronomen'],
  ['Sie versprach ihrer Freundin, _____ sie ihr beim Aufräumen helfen wird.', 'dass', 'Konjunktion'],
  ['Ich glaube fest daran, _____ wir das Fußballturnier gewinnen werden.', 'dass', 'Konjunktion'],
  ['_____ kleine Kaninchen hüpft fröhlich über die saftige Wiese.', 'das', 'Artikel'],
  ['Der Lehrer freute sich darüber, _____ alle Kinder konzentriert arbeiteten.', 'dass', 'Konjunktion'],
  ['Das Geheimnis, _____ er mir anvertraut hat, verrate ich niemandem.', 'das', 'Relativpronomen'],
  ['Felix ärgert sich maßlos darüber, _____ er den Bus knapp verpasst hat.', 'dass', 'Konjunktion'],
]
const whole = (sentence, answer) => {
  const result = sentence.replace('_____', answer)
  return result[0].toUpperCase() + result.slice(1)
}
function validateTask(task) {
  assert.equal(task.items.length, task.solutionItems.length)
  for (const [i, item] of task.items.entries()) {
    const row = expected.find(r => r[0] === item.satzMitLuecke)
    assert(row, 'Known complete context')
    const [sentence, answer, kind] = row
    assert.deepEqual([item.loesung, item.wortart, item.ganzerSatz, item.istErsatzprobeMoeglich], [answer, kind, whole(sentence, answer), answer === 'das'])
    assert.match(item.ersatzprobe, kind === 'Artikel' ? /[Dd]ieses|jenes/ : kind === 'Relativpronomen' ? /welches/ : /Konjunktion|Bindewort|Nebensatz/)
    assert.deepEqual(task.solutionItems[i], { id: item.id, loesung: answer, ganzerSatz: whole(sentence, answer), wortart: kind, begruendung: item.ersatzprobe })
  }
}
const seen = new Map()
const random = Math.random
let validatedBlocks = 0
try {
  for (let seed = 0; seed < 120; seed++) {
    let state = seed
    Math.random = seed === 0 ? () => 0 : seed === 1 ? () => 0.999999999 : () => ((state = (state * 1664525 + 1013904223) >>> 0) / 4294967296)
    for (let count = 1; count <= 6; count++) {
      const task = generateDasOderDassTask(count)
      validateTask(task)
      validatedBlocks++
      assert.equal(task.items.length, count)
      assert.equal(new Set(task.items.map(it => it.satzMitLuecke)).size, count)
      task.items.forEach(it => seen.set(it.satzMitLuecke, it))
    }
  }
} finally { Math.random = random }
assert.equal(seen.size, expected.length)
for (const [input, count] of [[0, 1], [-1, 1], [1.9, 1], [99, 6], [NaN, 4], [Infinity, 4], [-Infinity, 4]]) {
  const task = generateDasOderDassTask(input)
  validateTask(task)
  assert.equal(task.items.length, count)
}
const allItems = expected.map(([sentence], i) => ({ ...seen.get(sentence), id: `source-${i + 1}` }))
const bad = structuredClone(generateDasOderDassTask(1))
bad.solutionItems[0].loesung = bad.items[0].loesung === 'das' ? 'dass' : 'das'
assert.throws(() => validateTask(bad))
bad.solutionItems = []
assert.throws(() => validateTask(bad))
const wrongContext = structuredClone(generateDasOderDassTask(1))
wrongContext.items[0].satzMitLuecke = '_____ passt nicht zum Lösungsschlüssel.'
assert.throws(() => validateTask(wrongContext))

const decode = text => text.replace(/&quot;/g, '"').replace(/&#x27;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&')
const contents = (html, attribute, tag = 'p') => [...html.matchAll(new RegExp(`<${tag}\\b[^>]*\\b${attribute}="[^"]*"[^>]*>([\\s\\S]*?)</${tag}>`, 'g'))].map(m => decode(m[1].replace(/<[^>]+>/g, '')))
assert.equal(render(React.createElement(Section, { items: [] })), '')
for (const isSolution of [false, true]) for (const useLineatur of [false, true]) for (const isBwMode of [false, true]) for (const silbenschriftAktiv of [false, true]) {
  for (let count = 1; count <= 6; count++) {
    const selected = allItems.slice(count - 1, count - 1 + count)
    const html = render(React.createElement(Section, { items: selected, isSolution, useLineatur, isBwMode, silbenschriftAktiv }))
    assert.equal((html.match(/data-dasdass-item=/g) || []).length, count)
    assert.deepEqual(contents(html, 'data-item-number'), selected.map((_, i) => `${i + 1}.`))
    assert.equal((html.match(/Grundschullineatur 4/g) || []).length, useLineatur ? count * 4 : 0)
  }
  const props = { items: allItems, isSolution, useLineatur, isBwMode, silbenschriftAktiv }
  const html = render(React.createElement(Section, props))
  assert.doesNotMatch(html, /_{3,}|text-transparent/)
  const gapTexts = contents(html, 'data-gap', 'span')
  assert.deepEqual(gapTexts, allItems.map(it => isSolution ? (it.satzMitLuecke.startsWith('_') ? 'Das' : it.loesung) : ''))
  assert.deepEqual(contents(html, 'data-gap-sentence'), allItems.map(it => isSolution ? it.ganzerSatz : it.satzMitLuecke.replace('_____', '')))
  assert.deepEqual(contents(html, 'data-complete-sentence'), isSolution ? allItems.map(it => it.ganzerSatz) : [])
  assert.deepEqual(contents(html, 'data-reason'), isSolution ? allItems.map(it => `${it.wortart}: ${it.ersatzprobe}`) : [])
  const choices = [...html.matchAll(/data-choice="(das|dass)"[^>]*>(.*?)<\/span>/g)].map(m => [m[1], m[2]])
  assert.deepEqual(choices, allItems.flatMap(it => ['das', 'dass'].map(word => [word, isSolution && word === it.loesung ? 'X' : ''])))
  if (!isSolution) {
    const altered = allItems.map(it => ({ ...it, loesung: it.loesung === 'das' ? 'dass' : 'das', ganzerSatz: 'SECRET-SENTENCE', wortart: 'Konjunktion', ersatzprobe: 'SECRET-REASON', istErsatzprobeMoeglich: !it.istErsatzprobeMoeglich, anweisung: 'SECRET-INSTRUCTION' }))
    assert.equal(html, render(React.createElement(Section, { ...props, items: altered })), 'Pupil markup, including attributes, must be answer-independent')
    assert.equal((html.match(/<text\b/g) || []).length, 0, 'No hidden SVG answers')
  }
}
// Legacy eight-underscore contexts must keep working too.
assert.equal(contents(render(React.createElement(Section, { items: [{ ...allItems[1], satzMitLuecke: allItems[1].satzMitLuecke.replace('_____', '________') }], isSolution: true })), 'data-gap', 'span')[0], 'Das')
console.log(`TASK-030: ${seen.size} independent contexts, ${validatedBlocks} generator blocks, counts 1–6 and all SSR modes passed`)

if (process.argv.includes('--browser')) browserChecks().catch(e => { console.error(e); process.exitCode = 1 })
async function browserChecks() {
  const { spawn } = require('node:child_process')
  const { pathToFileURL } = require('node:url')
  const { CHROME_PATH, CDPClient, getFreePort } = await import('../scripts/export_audit_topic.mjs')
  assert(CHROME_PATH, 'Local Chrome required')
  const output = path.join(process.env.LOCALAPPDATA, 'hermes/cache/scratch/task030-dasdass')
  fs.mkdirSync(output, { recursive: true })
  fs.writeFileSync(path.join(output, 'latest-attempt.json'), JSON.stringify({ passed: false }))
  const css = await require('postcss')([require('tailwindcss')({ content: [
    path.join(root, 'components/deutsch/klasse4/DasOderDassSection.tsx'),
    path.join(root, 'components/deutsch/GrundschulLineatur.tsx'),
    path.join(root, 'components/deutsch/SilbenText.tsx'),
  ] })]).process('@tailwind base; @tailwind utilities;', { from: undefined })
  const cases = []
  for (const isBwMode of [false, true]) for (const isSolution of [false, true]) for (const useLineatur of [false, true]) {
    cases.push({ items: allItems, isBwMode, isSolution, useLineatur, silbenschriftAktiv: true })
  }
  for (let count = 1; count <= 6; count++) for (const isSolution of [false, true]) cases.push({ items: allItems.slice(0, count), isBwMode: true, isSolution, useLineatur: true, silbenschriftAktiv: false })
  const htmlPath = path.join(output, 'dasdass.html')
  fs.writeFileSync(htmlPath, `<!doctype html><html lang="de"><meta charset="utf-8"><style>${css.css}
    @page{size:A4;margin:12mm}body{margin:0;background:white;color:black;font-family:Arial,sans-serif}
    article{width:186mm;break-after:page}article:last-child{break-after:auto}h1{font-size:20px;margin-bottom:12px}*{print-color-adjust:exact}
    </style><body>${cases.map((c, i) => `<article data-case="${i}"><h1>Fall ${i + 1} – das/dass – ${c.isBwMode ? 'S/W' : 'Farbe'} – ${c.isSolution ? 'Lösung' : 'Schüler'}</h1>${render(React.createElement(Section, c))}</article>`).join('')}</body></html>`)
  fs.writeFileSync(path.join(output, 'cases.json'), JSON.stringify(cases, null, 2))
  const port = await getFreePort(9580)
  const chrome = spawn(CHROME_PATH, ['--headless=new', '--no-sandbox', '--disable-gpu', `--remote-debugging-port=${port}`, `--user-data-dir=${path.join(output, 'chrome-profile')}`, '--window-size=1440,1250', 'about:blank'], { stdio: 'ignore', windowsHide: true })
  const sleep = ms => new Promise(r => setTimeout(r, ms))
  let socket, cdp
  try {
    let target
    for (let i = 0; i < 100 && !target; i++) {
      try { target = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find(t => t.type === 'page') } catch {}
      if (!target) await sleep(100)
    }
    assert(target, 'Browser started')
    socket = new WebSocket(target.webSocketDebuggerUrl)
    await new Promise((resolve, reject) => { socket.onopen = resolve; socket.onerror = reject })
    cdp = new CDPClient(socket)
    await cdp.send('Page.enable')
    await cdp.send('Page.navigate', { url: pathToFileURL(htmlPath).href })
    for (let i = 0; i < 100; i++) {
      if (await cdp.eval(`document.querySelectorAll('article').length === ${cases.length}`)) break
      await sleep(100)
    }
    await cdp.eval('document.fonts.ready.then(()=>true)')
    const results = {}
    for (const media of ['screen', 'print']) {
      await cdp.send('Emulation.setEmulatedMedia', { media })
      const rows = await cdp.eval(`Array.from(document.querySelectorAll('article')).map(a=>({
        index:Number(a.dataset.case),
        gaps:Array.from(a.querySelectorAll('[data-gap]')).map(e=>({text:e.textContent,width:e.getBoundingClientRect().width,height:e.getBoundingClientRect().height})),
        contexts:Array.from(a.querySelectorAll('[data-gap-sentence]')).map(e=>e.textContent),
        solutions:Array.from(a.querySelectorAll('[data-complete-sentence]')).map(e=>e.textContent),
        reasons:Array.from(a.querySelectorAll('[data-reason]')).map(e=>e.textContent),
        numbers:Array.from(a.querySelectorAll('[data-item-number]')).map(e=>e.textContent),
        spaces:Array.from(a.querySelectorAll('[data-writing-space]')).map(e=>({width:e.getBoundingClientRect().width,height:e.getBoundingClientRect().height,text:e.textContent})),
        items:Array.from(a.querySelectorAll('[data-dasdass-item]')).map(e=>({id:e.dataset.dasdassItem,width:e.getBoundingClientRect().width,height:e.getBoundingClientRect().height,top:e.getBoundingClientRect().top,bottom:e.getBoundingClientRect().bottom,breakInside:getComputedStyle(e).breakInside})),
        sizes:Array.from(a.querySelectorAll('p,span')).map(e=>parseFloat(getComputedStyle(e).fontSize)),
        paints:Array.from(a.querySelectorAll('span,div,p')).flatMap(e=>{const s=getComputedStyle(e);return [s.color,s.backgroundColor,...(parseFloat(s.borderTopWidth)>0&&s.borderTopStyle!=='none'?[s.borderTopColor]:[]),...(s.textDecorationLine!=='none'?[s.textDecorationColor]:[])]}),
        overflow:Array.from(a.querySelectorAll('*')).filter(e=>{const r=e.getBoundingClientRect(),p=a.getBoundingClientRect();return r.right>p.right+1||r.left<p.left-1||e.scrollWidth>e.clientWidth+1&&getComputedStyle(e).display!=='inline'}).map(e=>e.tagName)
      }))`)
      fs.writeFileSync(path.join(output, 'latest-measurements.json'), JSON.stringify(rows, null, 2))
      assert.equal(rows.length, cases.length)
      for (const row of rows) {
        const c = cases[row.index]
        assert.deepEqual(row.overflow, [], `No overflow case ${row.index}`)
        assert.deepEqual(row.contexts, c.items.map(it => c.isSolution ? it.ganzerSatz : it.satzMitLuecke.replace('_____', '')))
        assert.deepEqual(row.solutions, c.isSolution ? c.items.map(it => it.ganzerSatz) : [])
        assert.deepEqual(row.reasons, c.isSolution ? c.items.map(it => `${it.wortart}: ${it.ersatzprobe}`) : [])
        assert.deepEqual(row.numbers, c.items.map((_, i) => `${i + 1}.`))
        assert.equal(row.spaces.length, c.items.length * 2)
        for (const space of row.spaces) assert(space.width > 690 && space.height >= 60 && space.text === '', 'Full-width blank two-line writing space')
        assert(row.sizes.every(size => size >= 16), 'All exercise text at least 16px')
        for (const gap of row.gaps) assert(gap.width >= 76 && gap.height >= 32, 'Writable gap size')
        assert.deepEqual(row.items.map(it => it.id), c.items.map(it => it.id))
        row.items.forEach((it, i) => {
          assert(it.width > 690 && it.height < 1031 && it.breakInside === 'avoid', 'Printable indivisible full-width item')
          if (i) assert(it.top >= row.items[i - 1].bottom, 'Vertical task order')
        })
        if (c.isBwMode) for (const paint of row.paints) {
          const rgb = /^rgba?\((\d+), (\d+), (\d+)(?:, ([\d.]+))?\)$/.exec(paint)
          if (rgb && rgb[4] !== '0') assert(rgb[1] === rgb[2] && rgb[2] === rgb[3], `Nonneutral S/W case ${row.index}: ${paint}`)
        }
        else if (c.isSolution) assert(row.paints.includes('rgb(4, 120, 87)'), 'Color solutions retained')
      }
      results[media] = rows
    }
    fs.writeFileSync(path.join(output, 'measurements.json'), JSON.stringify(results, null, 2))
    await cdp.send('Emulation.setEmulatedMedia', { media: '' })
    const shot = await cdp.send('Page.captureScreenshot', { format: 'png' })
    fs.writeFileSync(path.join(output, 'browser.png'), Buffer.from(shot.data, 'base64'))
    const pdf = await cdp.send('Page.printToPDF', { preferCSSPageSize: true, printBackground: true, displayHeaderFooter: false })
    fs.writeFileSync(path.join(output, 'dasdass.pdf'), Buffer.from(pdf.data, 'base64'))
    fs.writeFileSync(path.join(output, 'latest-attempt.json'), JSON.stringify({ passed: true, cases: cases.length }))
    console.log(`PASS browser screen/print and PDF export: ${cases.length} cases; ${output}`)
  } finally {
    if (cdp) await cdp.send('Browser.close').catch(() => {})
    if (socket) socket.close()
    chrome.kill()
  }
}
