// LehrplanPLUS live geprüft 03.11.2026: D1/2 3.1 und D3/4 3.1, Schreibfertigkeiten.
// https://www.lehrplanplus.bayern.de/fachlehrplan/grundschule/1/deutsch
// https://www.lehrplanplus.bayern.de/fachlehrplan/grundschule/3/deutsch
// Doppeljahrgänge: konkrete Zeilenmaße/Klassen-Zuordnung sind Produktentscheidungen.
// Testsuite für Lineatur 1–4 (GrundschulLineatur)

const fs = require('node:fs'), path = require('node:path'), Module = require('node:module'), ts = require('typescript')
const assert = require('node:assert/strict'), root = path.resolve(__dirname, '..'), resolve = Module._resolveFilename
Module._resolveFilename = function(name, ...args) { return resolve.call(this, name.startsWith('@/') ? path.join(root, name.slice(2)) : name, ...args) }
for (const ext of ['.ts', '.tsx']) require.extensions[ext] = (m, f) => m._compile(ts.transpileModule(fs.readFileSync(f, 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX, esModuleInterop: true, target: ts.ScriptTarget.ES2020 } }).outputText, f)

const React = require('react'), { renderToStaticMarkup: render } = require('react-dom/server')
const { GrundschulLineatur } = require('../components/deutsch/GrundschulLineatur.tsx')

// 1. Lineatur 1 (Klasse 1): 4 Linien, 3 Bänder (1:1:1), Haus vorhanden, Standardhöhe >= 48px
{
  const htmlColor = render(React.createElement(GrundschulLineatur, { jahrgangsstufe: 1, vorlageText: 'Mama', showHouse: true, isBwMode: false }))
  const htmlBw = render(React.createElement(GrundschulLineatur, { jahrgangsstufe: 1, vorlageText: 'Mama', showHouse: true, isBwMode: true }))
  assert(htmlColor.includes('height:48px') || htmlColor.includes('height: 48px'), 'Klasse 1 default height 48px')
  assert(htmlColor.includes('polygon'), 'Haus mit Dach polygon vorhanden')
  assert(htmlColor.includes('points="1.5,16 7.5,1.5 13.5,16"') || htmlColor.includes('points="1.5,16'), 'Dachproportionen')
  assert(htmlBw.includes('polygon'), 'Haus bleibt auch in S/W vorhanden')
  assert(!htmlColor.includes('@import') && !htmlColor.includes('fonts.googleapis.com'), 'Keine externen Webfonts')
}

// 2. Lineatur 2 (Klasse 2): 4 Linien, Standardhöhe 30px, Haus vorhanden
{
  const html = render(React.createElement(GrundschulLineatur, { jahrgangsstufe: 2, vorlageText: 'Schule', showHouse: true }))
  assert(html.includes('height:30px') || html.includes('height: 30px'), 'Klasse 2 default height 30px')
  assert(html.includes('polygon'), 'Haus in Klasse 2 sichtbar')
}

// 3. Lineatur 3 (Klasse 3): 2 Linien (Grundlinie + obere Begrenzung), Standardhöhe 22px, KEIN Haus
{
  const html = render(React.createElement(GrundschulLineatur, { jahrgangsstufe: 3, vorlageText: 'Text', showHouse: true }))
  assert(html.includes('height:22px') || html.includes('height: 22px'), 'Klasse 3 default height 22px')
  assert(!html.includes('polygon'), 'Haus in Klasse 3 ausgeblendet')
}

// 4. Lineatur 4 (Klasse 4): 1 Linie (Grundlinie), Standardhöhe 24px, KEIN Haus
{
  const html = render(React.createElement(GrundschulLineatur, { jahrgangsstufe: 4, vorlageText: 'Aufsatz', showHouse: true }))
  assert(html.includes('height:24px') || html.includes('height: 24px'), 'Klasse 4 default height 24px')
  assert(!html.includes('polygon'), 'Haus in Klasse 4 ausgeblendet')
}

// 5. Lösungsmodus & Textplatzierung (keine Glyphenverzerrung, kein globales textLength)
{
  const htmlPupil = render(React.createElement(GrundschulLineatur, { jahrgangsstufe: 1, vorlageText: 'Test', isSolution: false }))
  const htmlSol = render(React.createElement(GrundschulLineatur, { jahrgangsstufe: 1, solutionText: 'Test', isSolution: true }))
  assert(htmlSol.includes('fill="#16a34a"'), 'Lösungstext im Farbmodus grün')
  assert(htmlSol.includes('dominant-baseline="alphabetic"'), 'Lösungstext auf alphabetischer Grundlinie')
  assert(htmlPupil.includes('>Test</text>'), 'Vorlagentext vollständig')
  // Typographie-Integrität: Text-SVG darf nicht preserveAspectRatio="none" oder textLength aufweisen
  const textSvgMatch = htmlSol.match(/<text[\s\S]*?<\/text>/)
  assert(textSvgMatch, 'Text-Tag im Lösungsmodus vorhanden')
  assert(!htmlSol.includes('textLength='), 'Kein pauschales textLength auf kurzem Text (verhindert Verzerrung)')
  // Text liegt in eigenem Overlay-SVG; dieses unmittelbare Text-SVG darf kein preserveAspectRatio="none" haben
  const textDirectSvg = htmlSol.match(/<svg[^>]*>(?:(?!<svg)[\s\S])*?<text[\s\S]*?<\/text>(?:(?!<\/svg)[\s\S])*?<\/svg>/)
  assert(textDirectSvg, 'Unmittelbares SVG-Elternelement des Textes gefunden')
  assert(!textDirectSvg[0].includes('preserveAspectRatio="none"'), 'Unmittelbares Text-SVG darf kein preserveAspectRatio="none" haben (verhindert Textverzerrung)')
}

// Sichtbare Inhalte unabhängig vom Modus prüfen: keine Lösung auf der Schülerzeile.
for (const jahrgangsstufe of [1, 2, 3, 4]) for (const isBwMode of [false, true]) {
  const props = { jahrgangsstufe, isBwMode, vorlageText: 'Äpfel', solutionText: 'größer' }
  const pupil = render(React.createElement(GrundschulLineatur, props))
  const solution = render(React.createElement(GrundschulLineatur, { ...props, isSolution: true }))
  assert(pupil.includes('>Äpfel</text>') && !pupil.includes('größer'), 'Schüler sieht nur die Vorlage')
  assert(solution.includes('>größer</text>') && !solution.includes('>Äpfel</text>'), 'Lösung zeigt genau den Lösungstext')
  assert(!render(React.createElement(GrundschulLineatur, { jahrgangsstufe, solutionText: 'geheim' })).includes('geheim'), 'Reine Lösung bleibt auf Schülerzeile verborgen')
  assert(render(React.createElement(GrundschulLineatur, { jahrgangsstufe, vorlageText: 'Übung', isSolution: true })).includes('>Übung</text>'), 'Ohne gesonderte Lösung bleibt die Vorlage erhalten')
}
assert(!/https?:\/\/|@import|@font-face/.test(fs.readFileSync(path.join(root, 'components/deutsch/GrundschulLineatur.tsx'), 'utf8')), 'Keine Netzwerk-/Font-Abhängigkeit der Komponente')

// Geometrie explizit aus der gerenderten Lineatur lesen, nicht nur SVG-Existenz prüfen.
for (const [jahrgangsstufe, ys] of [[1, [1, 16, 32, 47]], [2, [1, 10, 20, 29]], [3, [2, 16]], [4, [17]]]) {
  for (const dotted of [false, true]) {
    const html = render(React.createElement(GrundschulLineatur, { jahrgangsstufe, dotted }))
    const lines = [...html.matchAll(/<line\b[^>]*>/g)].map(([line]) => line)
    assert.deepEqual(lines.map(line => Number(line.match(/y1="([\d.]+)"/)[1])), ys, `Lineatur ${jahrgangsstufe}: Grenzen und Grundlinie`)
    const baselineIndex = jahrgangsstufe <= 2 ? 2 : ys.length - 1
    lines.forEach((line, index) => {
      assert(line.includes(`y2="${ys[index]}"`), 'Waagerechte Linien')
      assert.equal(line.includes('stroke-dasharray="4 4"'), dotted && index !== baselineIndex, 'Grundlinie immer durchgezogen, Hilfslinien optional gestrichelt')
      assert(line.includes('vector-effect="non-scaling-stroke"'), 'Strichstärke unabhängig von der Breite')
      const strokeWidth = Number(line.match(/stroke-width="([\d.]+)"/)[1])
      assert(index === baselineIndex ? strokeWidth > 1 : strokeWidth === 1, 'Grundlinie kräftiger als Hilfslinien')
    })
    assert(!/<text\b/.test(html), 'Leere Zeile bleibt freier Schreibraum')
    assert(!render(React.createElement(GrundschulLineatur, { jahrgangsstufe, showHouse: false })).includes('<polygon'), 'Haus explizit abschaltbar')
    if (jahrgangsstufe <= 2) {
      const house = html.match(/<svg\b[^>]*>[\s\S]*?<\/svg>/)[0]
      const height = Number(house.match(/height="([\d.]+)"/)[1])
      for (const [rect] of house.matchAll(/<rect\b[^>]*>/g)) {
        const y = Number(rect.match(/ y="([\d.]+)"/)[1])
        const h = Number(rect.match(/ height="([\d.]+)"/)[1])
        const stroke = Number(rect.match(/stroke-width="([\d.]+)"/)[1])
        assert(y + h + stroke / 2 <= height, 'Haus inklusive Kellerkontur liegt vollständig in der Zeile')
      }
    }
  }
}

// S/W ist neutral, nicht bloß entsättigtes Blau; tragende Linien bleiben kopierbar.
for (const jahrgangsstufe of [1, 2, 3, 4]) {
  for (const isSolution of [false, true]) {
    const html = render(React.createElement(GrundschulLineatur, { jahrgangsstufe, isBwMode: true, vorlageText: 'Äpfel', solutionText: 'größer', isSolution }))
    for (const [, hex] of html.matchAll(/(?:fill|stroke)="(#\w{6})"/g)) {
      assert(hex.slice(1, 3) === hex.slice(3, 5) && hex.slice(3, 5) === hex.slice(5, 7), `S/W-Farbe muss neutral sein: ${hex}`)
    }
    for (const [line] of html.matchAll(/<line\b[^>]*>/g)) {
      const channel = parseInt(line.match(/stroke="#(\w{2})/)[1], 16) / 255
      const luminance = channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4
      assert(1.05 / (luminance + 0.05) >= 3, 'Linienkontrast auf Weiß mindestens 3:1')
    }
  }
}

// Jede Lineatur behält ihren dokumentierten Mindest-Schreibraum; keine NaN/Infinity-SVGs.
for (const [jahrgangsstufe, minimum] of [[1, 48], [2, 30], [3, 22], [4, 24]]) {
  for (const height of [undefined, -1, 0, 1, minimum - 1, NaN, Infinity, -Infinity]) {
    const html = render(React.createElement(GrundschulLineatur, { jahrgangsstufe, height }))
    assert(html.includes(`height:${minimum}px`), `Lineatur ${jahrgangsstufe}: Mindesthöhe bei ${height}`)
    assert(!/NaN|Infinity/.test(html))
  }
  const html = render(React.createElement(GrundschulLineatur, { jahrgangsstufe, height: minimum + 12 }))
  assert(html.includes(`height:${minimum + 12}px`), 'Größere Schreibräume bleiben erhalten')
}

// Unterlängen brauchen auch ohne Keller-Hilfslinie echten Raum unter der Grundlinie.
for (const jahrgangsstufe of [3, 4]) {
  const html = render(React.createElement(GrundschulLineatur, { jahrgangsstufe, solutionText: 'ÄÖÜ äöü ß gypqj', isSolution: true }))
  const height = Number(html.match(/height:(\d+)px/)[1])
  const baseline = Number(html.match(/<text[^>]* y="([\d.]+)"/)[1])
  const fontSize = Number(html.match(/font-size="([\d.]+)"/)[1])
  assert(height - baseline >= fontSize * 0.25 + 1, `Lineatur ${jahrgangsstufe}: Unterlängen dürfen nicht am Zeilenrand abgeschnitten werden`)
}

console.log('PASS deutsch_lineatur: Lineaturen 1–4, Dach/Wohnzimmer/Keller, S/W-Modus, keine externen Schriften geprueft')

// Isolierter echter Komponenten-Drucktest, kein Ersatz für die UI-Integration TASK-030/031.
if (process.argv.includes('--browser')) runBrowserChecks().catch(error => { console.error(error); process.exitCode = 1 })

async function runBrowserChecks() {
  const { spawn } = require('node:child_process')
  const { pathToFileURL } = require('node:url')
  const { CHROME_PATH, CDPClient, getFreePort } = await import('../scripts/export_audit_topic.mjs')
  assert(CHROME_PATH, 'Lokaler Chrome/Edge erforderlich')
  const scratch = path.join(process.env.LOCALAPPDATA || path.join(require('node:os').homedir(), '.local', 'share'), 'hermes', 'cache', 'scratch')
  const output = path.join(scratch, 'task022-lineatur')
  fs.mkdirSync(output, { recursive: true })
  const pages = []
  for (const isBwMode of [false, true]) for (const isSolution of [false, true]) {
    const rows = []
    for (const jahrgangsstufe of [1, 2, 3, 4]) {
      const props = { jahrgangsstufe, isBwMode, isSolution, dotted: true }
      rows.push(`<section data-grade="${jahrgangsstufe}"><h2>Lineatur ${jahrgangsstufe}</h2>` +
        render(React.createElement(GrundschulLineatur, { ...props, vorlageText: 'ÄÖÜ äöü ß gypqj', solutionText: 'ÄÖÜ äöü ß gypqj' })) +
        render(React.createElement(GrundschulLineatur, { ...props, vorlageText: 'Frühlingsspaziergang', solutionText: 'Frühlingsspaziergang' })) +
        render(React.createElement(GrundschulLineatur, props)) + '</section>')
    }
    pages.push(`<article><h1>${isBwMode ? 'Schwarz-Weiß' : 'Farbe'} – ${isSolution ? 'Lösung' : 'Vorlage und Schreibraum'}</h1>${rows.join('')}</article>`)
  }
  const html = `<!doctype html><html lang="de"><meta charset="utf-8"><style>
    @page {size:A4; margin:12mm} *{box-sizing:border-box} body{margin:0;font-family:Arial,sans-serif;color:#111;background:white}
    article{width:186mm;break-after:page} article:last-child{break-after:auto} h1{font-size:20px;margin:0 0 20px} h2{font-size:14px;margin:12px 0 6px}
    section{break-inside:avoid;margin-bottom:14px} section>[role=img]{margin-bottom:8px}
    .relative{position:relative}.absolute{position:absolute}.inset-0{inset:0}.w-full{width:100%}.h-full{height:100%}
    .flex{display:flex}.items-center{align-items:center}.flex-1{flex:1 1 0%}.flex-shrink-0{flex-shrink:0}.mr-1{margin-right:4px}
    .overflow-hidden{overflow:hidden}.block{display:block} svg{display:block} *{print-color-adjust:exact}
    </style><body>${pages.join('')}</body></html>`
  const htmlPath = path.join(output, 'lineaturen.html')
  fs.writeFileSync(htmlPath, html)
  const port = await getFreePort(9510)
  const chrome = spawn(CHROME_PATH, ['--headless=new', '--no-sandbox', '--disable-gpu', `--remote-debugging-port=${port}`, `--user-data-dir=${path.join(output, 'chrome-profile')}`, '--window-size=850,1250', 'about:blank'], { stdio: 'ignore', windowsHide: true })
  const sleep = ms => new Promise(resolve => setTimeout(resolve, ms))
  let socket
  let cdp
  try {
    let target
    for (let i = 0; i < 100 && !target; i++) {
      try { target = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find(t => t.type === 'page') } catch {}
      if (!target) await sleep(100)
    }
    assert(target, 'Browser muss starten')
    socket = new WebSocket(target.webSocketDebuggerUrl)
    await new Promise((resolve, reject) => { socket.onopen = resolve; socket.onerror = reject })
    cdp = new CDPClient(socket)
    await cdp.send('Page.enable')
    await cdp.send('Page.navigate', { url: pathToFileURL(htmlPath).href })
    for (let i = 0; i < 100; i++) {
      if (await cdp.eval('document.querySelectorAll("article").length === 4 && document.readyState === "complete"')) break
      await sleep(100)
    }
    await cdp.eval('document.fonts.ready.then(()=>true)')
    assert.equal(await cdp.eval('performance.getEntriesByType("resource").length'), 0, 'Kein externer Font und keine sonstige nachgeladene Ressource')
    const measure = async () => cdp.eval(`(() => {
      return [...document.querySelectorAll('section > [role=img]')].map(row => {
        const box = row.getBoundingClientRect(), text = row.querySelector('text');
        let ink = null, zones = null;
        if (text) {
          const style = getComputedStyle(text), ctx = document.createElement('canvas').getContext('2d');
          ctx.font = style.fontWeight + ' ' + style.fontSize + ' ' + style.fontFamily;
          const m = ctx.measureText(text.textContent), baseline = Number(text.getAttribute('y'));
          ink = { top: baseline - m.actualBoundingBoxAscent, bottom: baseline + m.actualBoundingBoxDescent,
            right: Number(text.getAttribute('x')) + text.getComputedTextLength(), width: text.ownerSVGElement.getBoundingClientRect().width };
          if (Number(row.closest('section').dataset.grade) <= 2) {
            const middleTop = Number(row.querySelectorAll('.grundschul-lineatur line')[1].getAttribute('y1'));
            const small = ctx.measureText('aemn'), tall = ctx.measureText('ÄÖÜ bdh'), low = ctx.measureText('gypqj');
            zones = { middleTop, smallTop: baseline - small.actualBoundingBoxAscent,
              tallTop: baseline - tall.actualBoundingBoxAscent, lowBottom: baseline + low.actualBoundingBoxDescent, baseline };
          }
        }
        return { grade: Number(row.closest('section').dataset.grade), height: box.height,
          lines: row.querySelectorAll('.grundschul-lineatur line').length, ink, zones };
      });
    })()`)
    const results = {}
    for (const media of ['screen', 'print']) {
      await cdp.send('Emulation.setEmulatedMedia', { media })
      const rows = await measure()
      results[media] = rows
      assert.equal(rows.length, 48, 'Alle 4 Modi × 4 Lineaturen × 3 Zeilen vorhanden')
      for (const row of rows) {
        assert.equal(row.height, { 1: 48, 2: 30, 3: 22, 4: 24 }[row.grade])
        assert.equal(row.lines, { 1: 4, 2: 4, 3: 2, 4: 1 }[row.grade])
        if (row.ink) {
          assert(row.ink.top >= 0, `Oberlängen/Umlaute innerhalb Lineatur ${row.grade}: ${JSON.stringify(row)}`)
          assert(row.ink.bottom <= row.height, `Unterlängen innerhalb Lineatur ${row.grade}`)
          assert(row.ink.right <= row.ink.width, 'Langes Wort passt unverzerrt in A4-Zeile')
        }
        if (row.zones) {
          assert(row.zones.smallTop >= row.zones.middleTop, `Kleinbuchstaben ohne Oberlänge bleiben im Mittelband: ${JSON.stringify(row)}`)
          assert(row.zones.tallTop < row.zones.middleTop && row.zones.tallTop >= 0, 'Oberlängen reichen ins Dach, nicht aus der Zeile')
          assert(row.zones.lowBottom > row.zones.baseline && row.zones.lowBottom < row.height, 'Unterlängen reichen in den Keller')
        }
      }
    }
    fs.writeFileSync(path.join(output, 'measurements.json'), JSON.stringify(results, null, 2))
    const pdf = await cdp.send('Page.printToPDF', { preferCSSPageSize: true, printBackground: true, displayHeaderFooter: false })
    fs.writeFileSync(path.join(output, 'lineaturen.pdf'), Buffer.from(pdf.data, 'base64'))
    const screenshot = await cdp.send('Page.captureScreenshot', { captureBeyondViewport: true })
    fs.writeFileSync(path.join(output, 'lineaturen.png'), Buffer.from(screenshot.data, 'base64'))
    console.log('PASS browser screen/print: 48 Zeilen, reale Glyphenmetriken; PDF/PNG: ' + output)
  } finally {
    if (cdp) await cdp.send('Browser.close').catch(() => {})
    if (socket) socket.close()
    chrome.kill()
  }
}
