const fs = require('node:fs')
const path = require('node:path')
const assert = require('node:assert/strict')
const ts = require('typescript')

function createLoader(mocks = {}) {
  const cache = new Map()
  function load(file) {
    file = path.resolve(file)
    if (cache.has(file)) return cache.get(file).exports
    const mod = { exports: {} }
    cache.set(file, mod)
    const js = ts.transpileModule(fs.readFileSync(file, 'utf8'), {
      compilerOptions: {
        module: ts.ModuleKind.CommonJS,
        esModuleInterop: true,
        target: ts.ScriptTarget.ES2020,
      },
    }).outputText
    const req = id => {
      if (id in mocks) return mocks[id]
      if (id.startsWith('@/') || id.startsWith('.')) {
        const base = id.startsWith('@/') ? path.resolve(id.slice(2)) : path.resolve(path.dirname(file), id)
        const resolved = ['.ts', '.tsx', '.js', '/index.ts', ''].map(e => base + e).find(p => fs.existsSync(p) && fs.statSync(p).isFile())
        if (resolved) return load(resolved)
      }
      return require(id)
    }
    new Function('require', 'module', 'exports', js)(req, mod, mod.exports)
    return mod.exports
  }
  return load
}

function createNextResponseMock() {
  class NextResponse {
    constructor(body, init = {}) {
      this.body = body
      this.status = init.status ?? 200
      this.headers = new Map(Object.entries(init.headers || {}).map(([k, v]) => [k.toLowerCase(), String(v)]))
    }
    async json() {
      return typeof this.body === 'string' ? JSON.parse(this.body) : this.body
    }
    static json(data, init = {}) {
      return new NextResponse(JSON.stringify(data), {
        status: init.status ?? 200,
        headers: { 'Content-Type': 'application/json', ...(init.headers || {}) },
      })
    }
  }
  return { NextResponse }
}

async function main() {
  const load = createLoader()
  const renderer = load('lib/pdf/serverPdfRenderer.ts')

  // 1. Sanitizer tests (HTML & CSS)
  const dirtyHtml = [
    '<div class="sheet" onerror="alert(1)" onclick=steal()>',
    '<script>alert("xss")</script>',
    '<scr<script>ipt>alert(2)</script>',
    '<script src="https://evil.example/a.js"></script>',
    '<iframe src="https://evil.example/frame"></iframe>',
    '<object data="https://evil.example/o.swf"></object>',
    '<embed src="https://evil.example/e.swf">',
    '<meta http-equiv="refresh" content="0;url=https://evil.example">',
    '<base href="https://evil.example/">',
    '<link rel="stylesheet" href="https://evil.example/a.css">',
    '<a href="javascript:alert(3)">Bad</a>',
    '<a href="vbscript:msgbox(1)">BadVB</a>',
    '<a href="#aufgabe-1">Anchor</a>',
    '<img src="https://evil.example/a.png" alt="blocked">',
    '<img src="//evil.example/b.png" alt="proto-rel">',
    '<img src="/fonts/../secret.png" alt="traversal">',
    '<img src="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=" alt="ok-data">',
    '<svg viewBox="0 0 120 60" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="g1"><stop offset="0%" stop-color="#3b82f6"/></linearGradient></defs><rect x="5" y="5" width="110" height="50" fill="url(#g1)" onload="alert(9)"/></svg>',
    '<p style="background:url(https://evil.example/bg.png);color:#111">Text</p>',
    '<span data-font="/fonts/test.woff2">/fonts/test.woff2</span>',
    '</div>',
  ].join('\n')

  const cleanHtml = renderer.sanitizePrintDocumentHtml(dirtyHtml)
  assert(!/<script/i.test(cleanHtml), 'script tags removed')
  assert(!/<iframe/i.test(cleanHtml), 'iframe tags removed')
  assert(!/<object/i.test(cleanHtml), 'object tags removed')
  assert(!/<embed/i.test(cleanHtml), 'embed tags removed')
  assert(!/<meta/i.test(cleanHtml), 'meta refresh removed')
  assert(!/<base/i.test(cleanHtml), 'base tag removed')
  assert(!/<link/i.test(cleanHtml), 'link tag removed')
  assert(!/\bon(?:error|click|load)\s*=/i.test(cleanHtml), 'inline event handlers removed')
  assert(!/javascript:/i.test(cleanHtml), 'javascript: removed')
  assert(!/vbscript:/i.test(cleanHtml), 'vbscript: removed')
  assert(!/evil\.example/i.test(cleanHtml), 'external URLs blocked')
  assert(!/secret\.png/i.test(cleanHtml), 'path traversal blocked')
  assert(cleanHtml.includes('href="#aufgabe-1"'), 'hash anchor preserved')
  assert(cleanHtml.includes('data:image/png;base64,'), 'data:image/png preserved')
  assert(cleanHtml.includes('<svg') && cleanHtml.includes('fill="url(#g1)"'), 'inline SVG preserved')
  assert(cleanHtml.includes('/fonts/test.woff2'), 'local font path preserved')

  const dirtyCss = [
    '@import url("https://evil.example/x.css");',
    '@font-face { font-family: "TestFont"; src: url("/fonts/test.woff2") format("woff2"); }',
    '.a { background-image: url("https://evil.example/a.png"); width: expression(alert(1)); }',
    '.b { background-image: url("/illustrations/star.svg"); }',
    '.c { background-image: url("data:image/png;base64,AAAA"); clip-path: url(#clip1); }',
  ].join('\n')

  const cleanCssRelative = renderer.sanitizePrintCss(dirtyCss)
  assert(!/@import/i.test(cleanCssRelative), '@import blocked')
  assert(!/expression\s*\(/i.test(cleanCssRelative), 'expression() blocked')
  assert(!/evil\.example/i.test(cleanCssRelative), 'external CSS URL blocked')
  assert(cleanCssRelative.includes('/fonts/test.woff2'), '/fonts/test.woff2 kept in CSS')
  assert(cleanCssRelative.includes('/illustrations/star.svg'), '/illustrations/star.svg kept in CSS')
  assert(cleanCssRelative.includes('data:image/png;base64,AAAA'), 'data URI kept in CSS')
  assert(cleanCssRelative.includes('url(#clip1)'), 'SVG fragment URL kept in CSS')

  const cleanCssOrigin = renderer.sanitizePrintCss(dirtyCss, 'http://127.0.0.1:3000')
  assert(cleanCssOrigin.includes('http://127.0.0.1:3000/fonts/test.woff2'), 'localOrigin rewrite applied')
  assert(cleanCssOrigin.includes('http://127.0.0.1:3000/illustrations/star.svg'), 'localOrigin rewrite applied to illustrations')
  assert(!/evil\.example/i.test(cleanCssOrigin), 'external CSS URL still blocked with localOrigin')

  console.log('OK: sanitizer checks passed')

  // 2. Real Chromium PDF render test
  const executable = renderer.findChromiumExecutable()
  assert(executable, 'Local Chromium/Chrome/Edge executable must be found')
  console.log('OK: found browser executable:', executable)

  const sampleBody = `
    <div class="sheet">
      <header class="head">
        <h1>Mathematik – Arbeitsblatt Klasse 2</h1>
        <p class="meta">Name: ________________________ &nbsp;&nbsp; Datum: ____________</p>
      </header>
      <section class="tasks">
        <h2>1. Rechenaufgaben lösen</h2>
        <div class="grid">
          <div class="card">14 + 23 = ______</div>
          <div class="card">38 - 15 = ______</div>
          <div class="card">27 + 18 = ______</div>
          <div class="card">52 - 24 = ______</div>
          <div class="card">41 + 19 = ______</div>
          <div class="card">63 - 37 = ______</div>
        </div>
      </section>
      <section class="svg-box">
        <h2>2. Geometrische Figuren erkennen</h2>
        <svg viewBox="0 0 560 180" width="100%" height="180" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <linearGradient id="bgGrad" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="#eff6ff"/>
              <stop offset="100%" stop-color="#dbeafe"/>
            </linearGradient>
          </defs>
          <rect x="4" y="4" width="552" height="172" rx="12" fill="url(#bgGrad)" stroke="#1d4ed8" stroke-width="2"/>
          <circle cx="95" cy="90" r="46" fill="#fef3c7" stroke="#d97706" stroke-width="3"/>
          <rect x="195" y="48" width="84" height="84" rx="6" fill="#dcfce7" stroke="#15803d" stroke-width="3"/>
          <polygon points="365,42 425,134 305,134" fill="#fce7f3" stroke="#be185d" stroke-width="3"/>
          <polygon points="485,46 530,90 485,134 440,90" fill="#e0e7ff" stroke="#4338ca" stroke-width="3"/>
          <text x="95" y="158" text-anchor="middle" font-size="14" font-family="Arial, sans-serif" fill="#1e293b">Kreis</text>
          <text x="237" y="158" text-anchor="middle" font-size="14" font-family="Arial, sans-serif" fill="#1e293b">Quadrat</text>
          <text x="365" y="158" text-anchor="middle" font-size="14" font-family="Arial, sans-serif" fill="#1e293b">Dreieck</text>
          <text x="485" y="158" text-anchor="middle" font-size="14" font-family="Arial, sans-serif" fill="#1e293b">Raute</text>
        </svg>
      </section>
      <section class="notes">
        <h2>3. Platz für Nebenrechnungen</h2>
        <div class="note-area"></div>
      </section>
      <script>window.__shouldNotRun = true</script>
      <img src="https://evil.example/never-loaded.png" alt="">
    </div>
  `
  const sampleCss = `
    body { font-family: Arial, Helvetica, sans-serif; color: #0f172a; }
    .sheet { padding: 8mm; }
    .head { border-bottom: 2px solid #0f172a; padding-bottom: 4mm; margin-bottom: 6mm; }
    .head h1 { margin: 0 0 3mm; font-size: 20pt; }
    .meta { margin: 0; font-size: 11pt; }
    h2 { font-size: 13pt; margin: 6mm 0 3mm; }
    .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 4mm; }
    .card { border: 1px solid #94a3b8; border-radius: 4px; padding: 5mm; font-size: 13pt; background: #f8fafc; }
    .note-area { border: 1px dashed #64748b; height: 65mm; border-radius: 4px; background: #ffffff; }
  `

  const htmlDoc = renderer.buildPrintableHtmlDocument(sampleBody, sampleCss, 'Phase 5 Server PDF Test')
  assert(!htmlDoc.includes('__shouldNotRun'), 'script stripped from printable document')
  assert(!htmlDoc.includes('evil.example'), 'external image stripped from printable document')

  const pdfBuffer = await renderer.renderHtmlToPdfBuffer(htmlDoc, { timeoutMs: 30000 })
  assert(Buffer.isBuffer(pdfBuffer), 'PDF result is Buffer')
  assert.equal(pdfBuffer.subarray(0, 5).toString('ascii'), '%PDF-', 'PDF starts with %PDF-')
  assert(pdfBuffer.length > 10 * 1024, `PDF size must be > 10 KB, got ${pdfBuffer.length} bytes`)
  const pageMatches = pdfBuffer.toString('latin1').match(/\/Type\s*\/Page\b/g) || []
  assert(pageMatches.length >= 1, `Expected >= 1 /Type /Page, found ${pageMatches.length}`)

  fs.mkdirSync(path.resolve('scratch'), { recursive: true })
  const outPath = path.resolve('scratch/phase5-server-direct.pdf')
  fs.writeFileSync(outPath, pdfBuffer)
  console.log(`OK: real PDF rendered -> ${outPath} (${pdfBuffer.length} bytes, ${pageMatches.length} page(s))`)

  // 3. API route checks (config missing + source contract)
  const prevUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
  const prevKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  delete process.env.NEXT_PUBLIC_SUPABASE_URL
  delete process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

  try {
    const loadRoute = createLoader({
      'next/server': createNextResponseMock(),
      '@/lib/supabase/server': {
        createClient: () => {
          throw new Error('Should not be called when Supabase config is missing')
        },
      },
    })
    const route = loadRoute('app/api/export-pdf/route.ts')
    assert.equal(route.runtime, 'nodejs')
    assert.equal(route.dynamic, 'force-dynamic')

    const req = new Request('http://127.0.0.1:3000/api/export-pdf', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ html: '<p>Test</p>' }),
    })
    const res = await route.POST(req)
    assert.equal(res.status, 503, 'Expected 503 when Supabase env is missing')
    assert.equal(res.headers.get('cache-control'), 'no-store')
    const json = await res.json()
    assert.equal(json.code, 'CONFIG_MISSING')
    console.log('OK: route returns 503 CONFIG_MISSING without Supabase env')
  } finally {
    if (prevUrl !== undefined) process.env.NEXT_PUBLIC_SUPABASE_URL = prevUrl
    if (prevKey !== undefined) process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = prevKey
  }

  // Static contract check on route source
  const routeSrc = fs.readFileSync(path.resolve('app/api/export-pdf/route.ts'), 'utf8')
  for (const token of ['401', '413', '429', 'no-store', 'findChromiumExecutable']) {
    assert(routeSrc.includes(token), `app/api/export-pdf/route.ts must contain ${token}`)
  }
  console.log('OK: route source checks passed (401, 413, 429, no-store, findChromiumExecutable)')
}

main().catch(err => {
  console.error('FAIL:', err)
  process.exit(1)
})
