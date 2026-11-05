// TASK-026: real generator → React SSR regression, not a fabricated context fixture.
// Official competency reference (live checked 2026-11-05): Deutsch 1/2, D1/2 4.3.
// https://www.lehrplanplus.bayern.de/fachlehrplan/grundschule/1/deutsch
// Grade-2 assignment is a product decision within the two-year curriculum.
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
for (const ext of ['.ts', '.tsx']) {
  require.extensions[ext] = (m, f) => m._compile(ts.transpileModule(fs.readFileSync(f, 'utf8'), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX, esModuleInterop: true, target: ts.ScriptTarget.ES2020 },
  }).outputText, f)
}
const React = require('react')
const { renderToStaticMarkup: render } = require('react-dom/server')
const { generateNomenVerbAdjektiv2Task } = require('../lib/generators/deutsch/deutschGenerator2Klasse.ts')
const { NomenVerbAdjektiv2Section: Section } = require('../components/deutsch/klasse2/NomenVerbAdjektiv2Section.tsx')

// Independent, manually reviewed classification lexicon, not production keys.
const expected = Object.fromEntries([
  ['Nomen', 'Heft Stift Tasche Schule Fenster Blume Baum Garten Katze Hund Vogel Fisch Buch Tisch Stuhl Lampe Haus Tür Bett Küche Apfel Birne Banane Brot Milch Wasser Sonne Mond Stern Wolke'],
  ['Verb', 'spielen malen lesen schreiben laufen springen essen trinken schlafen sehen hören helfen kaufen fahren bauen'],
  ['Adjektiv', 'schön groß klein alt neu warm kalt hell dunkel schnell langsam laut leise froh traurig'],
].flatMap(([kind, words]) => words.split(' ').map(word => [word, kind])))

function validate(task, count) {
  assert.equal(task.items.length, count)
  assert.equal(new Set(task.items.map(it => it.wort)).size, count)
  assert.equal(task.solutionItems.length, count)
  task.items.forEach((it, i) => {
    assert.equal(it.id, `nva2-${i + 1}`)
    assert.equal(it.wortart, expected[it.wort], `Independent classification: ${it.wort}`)
    assert.equal(typeof it.kontext, 'string')
    assert.equal(it.kontext.split(/[^\p{L}]+/u).filter(word => word === it.wort).length, 1)
    assert.match(it.kontext, /^[A-ZÄÖÜ].+[.!?]$/u)
    assert(!/Thema:|Eigenschaft|Gefühl|Wortart|Nomen|Adjektiv|Verb/.test(it.kontext))
    assert.deepEqual(task.solutionItems[i], it, 'Complete corresponding solution including sentence')
  })
}

for (const [count, result] of [[1, 1], [6, 6], [0, 1], [-1, 1], [2.9, 2], [99, 6], [NaN, 3], [Infinity, 3], [-Infinity, 3]]) {
  validate(generateNomenVerbAdjektiv2Task(count), result)
}

// A topic/category is not a sentence context; no category may disclose the answer.
const random = Math.random
const corpus = new Map()
try {
  let seed = 26026
  Math.random = () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296)
  for (let round = 0; round < 300; round++) {
    const count = 1 + round % 6
    const task = generateNomenVerbAdjektiv2Task(count)
    validate(task, count)
    for (const item of task.items) corpus.set(item.wort, item)
  }
  assert.deepEqual([...corpus.keys()].sort(), Object.keys(expected).sort(), 'Entire selectable word stock covered')
  const good = generateNomenVerbAdjektiv2Task(3)
  const wrong = structuredClone(good)
  wrong.items[0].wortart = wrong.items[0].wortart === 'Nomen' ? 'Verb' : 'Nomen'
  assert.throws(() => validate(wrong, 3), /Independent classification/)
  const incomplete = structuredClone(good)
  incomplete.solutionItems.pop()
  assert.throws(() => validate(incomplete, 3))
  const badKey = structuredClone(good)
  badKey.solutionItems[0].wortart = 'wrong'
  assert.throws(() => validate(badKey, 3), /Complete corresponding solution/)
  for (const boundary of [0, 0.999999999]) {
    Math.random = () => boundary
    const task = generateNomenVerbAdjektiv2Task(6)
    for (const item of task.items) {
      for (const isBwMode of [false, true]) {
        const pupil = render(React.createElement(Section, { items: [item], isBwMode, silbenschriftAktiv: false }))
        assert(!pupil.includes('[X]'), 'Pupil sheet must not mark a classification')
        const solution = render(React.createElement(Section, { items: [item], isSolution: true, isBwMode, silbenschriftAktiv: false }))
        assert.equal((solution.match(/\[X\]/g) || []).length, 1, 'Solution must mark exactly one option')
        assert(solution.includes(`[X]</span><span>${item.wortart}</span>`), 'Solution must mark the assigned option')
        assert(!pupil.includes('Thema:'), `${item.wort}: category metadata is not a sentence context and can disclose the classification (${item.kontext})`)
      }
      assert.equal(typeof item.kontext, 'string', `${item.wort}: sentence context missing`)
      assert(item.kontext.includes(item.wort), `${item.wort}: target word must occur in its sentence context`)
      assert(/[.!?]$/.test(item.kontext), `${item.wort}: complete sentence context required`)
    }
  }
} finally {
  Math.random = random
}
for (const item of corpus.values()) for (const isBwMode of [false, true]) for (const silbenschriftAktiv of [false, true]) {
  const pupil = render(React.createElement(Section, { items: [item], isBwMode, silbenschriftAktiv }))
  const solution = render(React.createElement(Section, { items: [item], isBwMode, silbenschriftAktiv, isSolution: true }))
  assert(pupil.includes(item.kontext))
  assert.equal((pupil.match(/\[X\]/g) || []).length, 0)
  assert.equal((solution.match(/\[X\]/g) || []).length, 1)
  assert(solution.includes(`[X]</span><span>${expected[item.wort]}</span>`))
  assert(pupil.replace(/<[^>]+>/g, '').includes(item.wort))
  const other = { ...item, wortart: item.wortart === 'Nomen' ? 'Verb' : 'Nomen' }
  assert.equal(render(React.createElement(Section, { items: [other], isBwMode, silbenschriftAktiv })), pupil,
    'Student markup including all attributes must be independent of the answer')
}
assert.equal(render(React.createElement(Section, { items: [] })), '')
console.log(`TASK-026: ${corpus.size} independently classified words, 300 seeded rounds, quantity boundaries, key mutations and pupil/solution SSR passed`)

if (process.argv.includes('--browser')) browserChecks().catch(e => { console.error(e); process.exitCode = 1 })
async function browserChecks() {
  const { spawn } = require('node:child_process')
  const { pathToFileURL } = require('node:url')
  const { CHROME_PATH, CDPClient, getFreePort } = await import('../scripts/export_audit_topic.mjs')
  assert(CHROME_PATH, 'Local Chrome required')
  const output = path.join(process.env.LOCALAPPDATA, 'hermes/cache/scratch/task026-wortarten')
  fs.mkdirSync(output, { recursive: true })
  const css = await require('postcss')([require('tailwindcss')({ content: [
    path.join(root, 'components/deutsch/klasse2/NomenVerbAdjektiv2Section.tsx'),
    path.join(root, 'components/deutsch/SilbenText.tsx'),
  ] })]).process('@tailwind base; @tailwind utilities;', { from: undefined })
  const all = [...corpus.values()].sort((a, b) => a.wort.localeCompare(b.wort, 'de'))
  const cases = []
  for (const isBwMode of [false, true]) for (const isSolution of [false, true]) {
    for (let i = 0; i < all.length; i += 6) cases.push({ items: all.slice(i, i + 6), isBwMode, isSolution, silbenschriftAktiv: true })
  }
  for (const count of [1, 2, 3, 4, 5]) for (const isSolution of [false, true]) {
    cases.push({ items: all.slice(0, count), isBwMode: true, isSolution, silbenschriftAktiv: false })
  }
  const instruction = generateNomenVerbAdjektiv2Task(1).instruction
  const htmlPath = path.join(output, 'wortarten.html')
  fs.writeFileSync(htmlPath, `<!doctype html><html lang="de"><meta charset="utf-8"><style>${css.css}
    @page{size:A4;margin:12mm}body{margin:0;background:white;color:black;font-family:Arial,sans-serif}
    article{width:186mm;break-after:page}article:last-child{break-after:auto}h1{font-size:20px;margin-bottom:12px}p{margin-bottom:12px}*{print-color-adjust:exact}
    </style><body>${cases.map((c, i) => `<article data-case="${i}"><h1>Wortarten – ${c.isBwMode ? 'S/W' : 'Farbe'} – ${c.isSolution ? 'Lösung' : 'Schüler'}</h1><p>${instruction}</p>${render(React.createElement(Section, c))}</article>`).join('')}</body></html>`)
  const port = await getFreePort(9540)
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
        index:Number(a.dataset.case),height:a.getBoundingClientRect().height,text:a.textContent,
        contexts:Array.from(a.querySelectorAll('.italic')).map(e=>({text:e.textContent,size:parseFloat(getComputedStyle(e).fontSize)})),
        options:Array.from(a.querySelectorAll('label')).map(e=>({text:e.textContent,size:parseFloat(getComputedStyle(e).fontSize),width:e.getBoundingClientRect().width,height:e.getBoundingClientRect().height})),
        paints:Array.from(a.querySelectorAll('span,div,label')).flatMap(e=>{const s=getComputedStyle(e);return [s.color,s.backgroundColor,s.borderTopColor,s.textDecorationColor]}),
        overflow:Array.from(a.querySelectorAll('*')).filter(e=>{const r=e.getBoundingClientRect(),p=a.getBoundingClientRect();return r.right>p.right+1||r.left<p.left-1||e.scrollWidth>e.clientWidth+1&&getComputedStyle(e).display!=='inline'}).map(e=>e.tagName)
      }))`)
      assert.equal(rows.length, cases.length)
      fs.writeFileSync(path.join(output, 'latest-measurements.json'), JSON.stringify(rows, null, 2))
      for (const row of rows) {
        const c = cases[row.index]
        assert(row.height < 1031, `A4 height case ${row.index}`)
        assert.deepEqual(row.overflow, [], `No overflow case ${row.index}`)
        assert.deepEqual(row.contexts.map(e => e.text), c.items.map(it => it.kontext))
        for (const context of row.contexts) assert(context.size >= 16, `Readable sentence context, case ${row.index}: ${context.size}px`)
        assert.equal(row.options.length, c.items.length * 3)
        row.options.forEach((option, i) => {
          const kind = ['Nomen', 'Verb', 'Adjektiv'][i % 3]
          const marked = c.isSolution && kind === expected[c.items[Math.floor(i / 3)].wort]
          assert.equal(option.text, `[${marked ? 'X' : ' '}]${kind}`)
          assert(option.size >= 16 && option.height >= 28, 'Readable options and marking space')
        })
        if (c.isBwMode) for (const paint of row.paints) {
          const rgb = /^rgba?\((\d+), (\d+), (\d+)(?:, ([\d.]+))?\)$/.exec(paint)
          if (rgb && rgb[4] !== '0') assert(rgb[1] === rgb[2] && rgb[2] === rgb[3], `Nonneutral S/W paint case ${row.index}: ${paint}`)
        }
        else if (c.isSolution) assert(row.paints.includes('rgb(6, 95, 70)'), 'Color solution emphasis retained')
      }
      results[media] = rows
    }
    fs.writeFileSync(path.join(output, 'measurements.json'), JSON.stringify(results, null, 2))
    fs.writeFileSync(path.join(output, 'cases.json'), JSON.stringify(cases, null, 2))
    await cdp.send('Emulation.setEmulatedMedia', { media: '' })
    const shot = await cdp.send('Page.captureScreenshot', { format: 'png' })
    fs.writeFileSync(path.join(output, 'browser.png'), Buffer.from(shot.data, 'base64'))
    const pdf = await cdp.send('Page.printToPDF', { preferCSSPageSize: true, printBackground: true, displayHeaderFooter: false })
    fs.writeFileSync(path.join(output, 'wortarten.pdf'), Buffer.from(pdf.data, 'base64'))
    console.log(`PASS browser screen/print and PDF export: ${cases.length} cases; ${output}`)
  } finally {
    if (cdp) await cdp.send('Browser.close').catch(() => {})
    if (socket) socket.close()
    chrome.kill()
  }
}
