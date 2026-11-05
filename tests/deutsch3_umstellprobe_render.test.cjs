// TASK-028: D3/4 4.3, official source live checked 2026-11-05:
// https://www.lehrplanplus.bayern.de/fachlehrplan/grundschule/3/deutsch
// Umstellen von Satzgliedern; class 3 and writing-space sizes are product decisions.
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
const { Umstellprobe3Section: Section } = require('../components/deutsch/klasse3/Umstellprobe3Section.tsx')
const { generateUmstellprobe3Task } = require('../lib/generators/deutsch/deutschGenerator3Klasse.ts')
const items = generateUmstellprobe3Task(6).items.sort((a, b) => a.ausgangssatz.localeCompare(b.ausgangssatz, 'de'))
const html = render(React.createElement(Section, { items, isSolution: true }))
const text = html.replace(/<[^>]+>/g, '')
assert.match(text, /Beispiellösungen/, 'Solutions must not pretend to be unique')
assert.match(text, /Weitere sinnvolle Umstellungen sind richtig/)
assert.match(text, /alle Wörter genau einmal/)
assert.match(text, /nach dem ersten Satzglied/)
assert.match(text, /zweite[rn]? Prädikatsteil.*Ende/)
assert.match(text, /Satzanfang groß/)
assert.match(text, /Punkt am Ende/)
console.log('TASK-028 solution criteria SSR passed')

for (const useLineatur of [false, true]) for (const isBwMode of [false, true]) {
  const pupil = render(React.createElement(Section, { items, useLineatur, isBwMode }))
  assert.equal((pupil.match(/data-writing-space=/g) || []).length, 12, 'Two roomy answer areas per item')
  if (useLineatur) assert.equal((pupil.match(/Grundschullineatur 3/g) || []).length, 24, 'Two lines per complete sentence')
  for (const it of items) {
    assert(pupil.includes(it.ausgangssatz), 'Original sentence must be visible for comparison')
    assert(!pupil.includes(it.loesungSatz1))
    assert(!pupil.includes(it.loesungSatz2))
  }
}

assert.equal(render(React.createElement(Section, { items: [] })), '')
for (const count of [1, 2, 3, 4, 5, 6]) for (const isSolution of [false, true]) for (const useLineatur of [false, true]) for (const isBwMode of [false, true]) for (const silbenschriftAktiv of [false, true]) {
  const selected = items.slice(0, count)
  const markup = render(React.createElement(Section, { items: selected, isSolution, useLineatur, isBwMode, silbenschriftAktiv }))
  assert.equal((markup.match(/data-umstell-item=/g) || []).length, count)
  assert.equal((markup.match(/data-word-group=/g) || []).length, selected.reduce((sum, it) => sum + it.satzglieder.length, 0))
  assert.equal((markup.match(/data-example-sentence=/g) || []).length, isSolution ? count * 2 : 0)
  for (const item of selected) {
    for (const group of item.satzglieder) assert(markup.includes(`<span>${group}</span>`), 'Whole group, not separate word tiles')
    if (isSolution) {
      assert(markup.includes(item.loesungSatz1))
      assert(markup.includes(item.loesungSatz2))
    }
  }
}
const changed = items.map(it => ({ ...it, loesungSatz1: 'SECRET-ANSWER-ONE', loesungSatz2: 'SECRET-ANSWER-TWO' }))
assert.equal(render(React.createElement(Section, { items: changed })), render(React.createElement(Section, { items })), 'Pupil markup independent of solutions')
console.log('TASK-028: full six-source SSR, counts 1–6, empty input, pupil separation and complete solutions passed')

if (process.argv.includes('--browser')) browserChecks().catch(e => { console.error(e); process.exitCode = 1 })
async function browserChecks() {
  const { spawn } = require('node:child_process')
  const { pathToFileURL } = require('node:url')
  const { CHROME_PATH, CDPClient, getFreePort } = await import('../scripts/export_audit_topic.mjs')
  assert(CHROME_PATH, 'Local Chrome required')
  const output = path.join(process.env.LOCALAPPDATA, 'hermes/cache/scratch/task028-umstellprobe')
  fs.mkdirSync(output, { recursive: true })
  fs.writeFileSync(path.join(output, 'latest-attempt.json'), JSON.stringify({ passed: false }))
  const css = await require('postcss')([require('tailwindcss')({ content: [
    path.join(root, 'components/deutsch/klasse3/Umstellprobe3Section.tsx'),
    path.join(root, 'components/deutsch/GrundschulLineatur.tsx'),
    path.join(root, 'components/deutsch/SilbenText.tsx'),
  ] })]).process('@tailwind base; @tailwind utilities;', { from: undefined })
  const cases = []
  for (const isBwMode of [false, true]) for (const isSolution of [false, true]) for (const useLineatur of [false, true]) {
    for (const item of items) cases.push({ items: [item], isBwMode, isSolution, useLineatur, silbenschriftAktiv: true })
  }
  for (const count of [2, 3, 4, 5, 6]) cases.push({ items: items.slice(0, count), isBwMode: true, isSolution: false, useLineatur: true, silbenschriftAktiv: false })
  const htmlPath = path.join(output, 'umstellprobe.html')
  fs.writeFileSync(htmlPath, `<!doctype html><html lang="de"><meta charset="utf-8"><style>${css.css}
    @page{size:A4;margin:12mm}body{margin:0;background:white;color:black;font-family:Arial,sans-serif}
    article{width:186mm;break-after:page}article:last-child{break-after:auto}h1{font-size:20px;margin-bottom:12px}*{print-color-adjust:exact}
    </style><body>${cases.map((c, i) => `<article data-case="${i}"><h1>Fall ${i + 1} – Umstellprobe – ${c.isBwMode ? 'S/W' : 'Farbe'} – ${c.isSolution ? 'Lösung' : 'Schüler'}</h1>${render(React.createElement(Section, c))}</article>`).join('')}</body></html>`)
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
        index:Number(a.dataset.case),height:a.getBoundingClientRect().height,
        groups:Array.from(a.querySelectorAll('[data-word-group]')).map(e=>({text:e.lastElementChild.textContent,size:parseFloat(getComputedStyle(e).fontSize),nowrap:getComputedStyle(e).whiteSpace})),
        originals:Array.from(a.querySelectorAll('[data-original-sentence]')).map(e=>e.textContent),
        solutions:Array.from(a.querySelectorAll('[data-example-sentence]')).map(e=>e.textContent),
        spaces:Array.from(a.querySelectorAll('[data-writing-space]')).map(e=>({width:e.getBoundingClientRect().width,height:e.getBoundingClientRect().height,text:e.textContent})),
        items:Array.from(a.querySelectorAll('[data-umstell-item]')).map(e=>({id:e.dataset.umstellItem,width:e.getBoundingClientRect().width,height:e.getBoundingClientRect().height,top:e.getBoundingClientRect().top,bottom:e.getBoundingClientRect().bottom,breakInside:getComputedStyle(e).breakInside})),
        paints:Array.from(a.querySelectorAll('span,div,p')).flatMap(e=>{const s=getComputedStyle(e);return [s.color,s.backgroundColor,s.borderTopColor,s.textDecorationColor]}),
        overflow:Array.from(a.querySelectorAll('*')).filter(e=>{const r=e.getBoundingClientRect(),p=a.getBoundingClientRect();return r.right>p.right+1||r.left<p.left-1||e.scrollWidth>e.clientWidth+1&&getComputedStyle(e).display!=='inline'}).map(e=>e.tagName)
      }))`)
      fs.writeFileSync(path.join(output, 'latest-measurements.json'), JSON.stringify(rows, null, 2))
      assert.equal(rows.length, cases.length)
      for (const row of rows) {
        const c = cases[row.index]
        assert.deepEqual(row.overflow, [], `No overflow case ${row.index}`)
        if (c.items.length === 1) assert(row.height < 1031, 'Single case fits A4 content height')
        assert.deepEqual(row.originals, c.items.map(it => 'Ausgangssatz: ' + it.ausgangssatz))
        assert.deepEqual(row.groups.map(g => g.text), c.items.flatMap(it => it.satzglieder))
        assert.deepEqual(row.solutions, c.isSolution ? c.items.flatMap(it => [it.loesungSatz1, it.loesungSatz2]) : [])
        assert.equal(row.spaces.length, c.items.length * 2)
        for (const space of row.spaces) {
          assert(space.width > 690 && space.height >= 60, 'Full-width two-line writing space')
          if (!c.isSolution) assert.equal(space.text, '', 'Blank answer space')
        }
        for (const group of row.groups) assert(group.size >= 16 && group.nowrap === 'nowrap', 'Readable indivisible groups')
        assert.deepEqual(row.items.map(it => it.id), c.items.map(it => it.id))
        row.items.forEach((it, i) => {
          assert(it.width > 690 && it.height < 1031 && it.breakInside === 'avoid', 'Printable indivisible item')
          if (i) assert(it.top >= row.items[i - 1].bottom, 'Vertically ordered, not narrow columns')
        })
        if (c.isBwMode) for (const paint of row.paints) {
          const rgb = /^rgba?\((\d+), (\d+), (\d+)(?:, ([\d.]+))?\)$/.exec(paint)
          if (rgb && rgb[4] !== '0') assert(rgb[1] === rgb[2] && rgb[2] === rgb[3], `Nonneutral S/W paint case ${row.index}: ${paint}`)
        }
        else if (c.isSolution) assert(row.paints.includes('rgb(4, 120, 87)'), 'Colored solution retained')
      }
      results[media] = rows
    }
    fs.writeFileSync(path.join(output, 'measurements.json'), JSON.stringify(results, null, 2))
    fs.writeFileSync(path.join(output, 'cases.json'), JSON.stringify(cases, null, 2))
    await cdp.send('Emulation.setEmulatedMedia', { media: '' })
    const shot = await cdp.send('Page.captureScreenshot', { format: 'png' })
    fs.writeFileSync(path.join(output, 'browser.png'), Buffer.from(shot.data, 'base64'))
    const pdf = await cdp.send('Page.printToPDF', { preferCSSPageSize: true, printBackground: true, displayHeaderFooter: false })
    fs.writeFileSync(path.join(output, 'umstellprobe.pdf'), Buffer.from(pdf.data, 'base64'))
    fs.writeFileSync(path.join(output, 'latest-attempt.json'), JSON.stringify({ passed: true, cases: cases.length }))
    console.log(`PASS browser screen/print and PDF export: ${cases.length} cases; ${output}`)
  } finally {
    if (cdp) await cdp.send('Browser.close').catch(() => {})
    if (socket) socket.close()
    chrome.kill()
  }
}
