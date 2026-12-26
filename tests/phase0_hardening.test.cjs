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
        jsx: ts.JsxEmit.ReactJSX,
        esModuleInterop: true,
        target: ts.ScriptTarget.ES2020,
      },
    }).outputText
    const req = id => {
      if (id in mocks) return mocks[id]
      if (id.endsWith('.module.css') || id.endsWith('.css')) return { default: {} }
      if (id.startsWith('@/') || id.startsWith('.')) {
        const base = id.startsWith('@/') ? path.resolve(id.slice(2)) : path.resolve(path.dirname(file), id)
        const resolved = ['.tsx', '.ts', '.js', '/index.ts', '/index.tsx', ''].map(e => base + e).find(p => fs.existsSync(p) && fs.statSync(p).isFile())
        if (resolved) return load(resolved)
      }
      return require(id)
    }
    new Function('require', 'module', 'exports', js)(req, mod, mod.exports)
    return mod.exports
  }
  return load
}

async function main() {
  // 1. Middleware skips Supabase on public routes & stays resilient without env vars
  let supabaseCreated = 0
  const nextMock = {
    next: () => ({ kind: 'next' }),
    redirect: url => ({ kind: 'redirect', url }),
  }
  const loadMw = createLoader({
    'next/server': { NextResponse: nextMock },
    '@supabase/ssr': {
      createServerClient: () => {
        supabaseCreated++
        return { auth: { getUser: async () => ({ data: { user: null }, error: null }) } }
      },
    },
  })
  const prevUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
  const prevKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  delete process.env.NEXT_PUBLIC_SUPABASE_URL
  delete process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  const { middleware } = loadMw('middleware.ts')
  for (const pathname of ['/', '/funktionen', '/beispiele', '/preise', '/hilfe', '/impressum', '/datenschutz']) {
    const res = await middleware({ nextUrl: { pathname, clone: () => ({ pathname }) }, cookies: { getAll: () => [] } })
    assert.equal(res.kind, 'next', `Public route ${pathname} must pass through`)
  }
  assert.equal(supabaseCreated, 0, 'Public marketing/legal routes must not invoke Supabase middleware')
  const kontoRes = await middleware({ nextUrl: { pathname: '/konto', clone: () => ({ pathname: '/konto', searchParams: new URLSearchParams() }) }, cookies: { getAll: () => [] } })
  assert.equal(kontoRes.kind, 'redirect', '/konto must still redirect when unauthenticated')
  if (prevUrl !== undefined) process.env.NEXT_PUBLIC_SUPABASE_URL = prevUrl
  if (prevKey !== undefined) process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = prevKey

  // 2. Hidden legacy tools are not reachable via /dashboard/tool/[id]
  let notFoundCalls = 0
  const loadToolPage = createLoader({
    'next/navigation': {
      notFound: () => {
        notFoundCalls++
        throw new Error('NEXT_NOT_FOUND')
      },
    },
    '@/components/dashboard/ToolDetailClient': { default: () => null },
  })
  const toolPage = loadToolPage('app/dashboard/tool/[id]/page.tsx')
  assert.doesNotThrow(() => toolPage.default({ params: { id: 'aufgaben-differenziert' } }))
  for (const legacyId of ['zeugnis-grundschule', 'elternbrief-allgemein', 'foerderplan', 'stundenverlaufsplan']) {
    assert.throws(() => toolPage.default({ params: { id: legacyId } }), /NEXT_NOT_FOUND/, `${legacyId} must return 404`)
  }
  assert.equal(notFoundCalls, 4)

  // 3. /api/worksheet-assistant blocks unauthenticated LLM compute and enforces rate limit
  let externalLlmCalls = 0
  const loadAssistantRoute = createLoader({
    'next/server': {
      NextResponse: {
        json: (body, init = {}) => ({ status: init.status || 200, json: async () => body }),
      },
    },
    ai: {
      generateText: async () => {
        externalLlmCalls++
        return { text: '{}' }
      },
    },
    '@ai-sdk/mistral': { mistral: () => 'mock-model' },
    '@/lib/supabase/server': {
      createClient: () => ({ auth: { getUser: async () => ({ data: { user: null }, error: null }) } }),
    },
  })
  const assistantRoute = loadAssistantRoute('app/api/worksheet-assistant/route.ts')
  const makeReq = (body, ip = '203.0.113.10') => ({
    headers: { get: h => (h.toLowerCase() === 'x-forwarded-for' ? ip : null) },
    json: async () => body,
  })
  const guestLocalRes = await assistantRoute.POST(
    makeReq({ message: 'Mathe Klasse 3 Schriftliche Addition', preferAi: false }, '203.0.113.11')
  )
  assert.equal(guestLocalRes.status, 200)
  const guestLocalJson = await guestLocalRes.json()
  assert.equal(guestLocalJson.source, 'local')

  const prevMistral = process.env.MISTRAL_API_KEY
  process.env.MISTRAL_API_KEY = 'test-key-must-not-be-called'
  const guestAiRes = await assistantRoute.POST(
    makeReq({ message: 'etwas sehr vages ohne schluesselwoerter', preferAi: true }, '203.0.113.12')
  )
  assert.equal(guestAiRes.status, 200)
  const guestAiJson = await guestAiRes.json()
  assert.equal(externalLlmCalls, 0, 'Unauthenticated guest must never trigger external LLM billing')
  assert.equal(guestAiJson.source, 'local-fallback')
  if (prevMistral === undefined) delete process.env.MISTRAL_API_KEY
  else process.env.MISTRAL_API_KEY = prevMistral

  // Rate limit triggers HTTP 429 after 30 requests in one minute
  let lastStatus = 200
  for (let i = 0; i < 31; i++) {
    const r = await assistantRoute.POST(makeReq({ message: 'Mathe Klasse 1' }, '203.0.113.99'))
    lastStatus = r.status
  }
  assert.equal(lastStatus, 429, '31st rapid request must be rate limited with HTTP 429')

  // 4. Consistency & language hygiene checks
  const publicSrc = fs.readFileSync('components/site/PublicPage.tsx', 'utf8')
  const authPanelSrc = fs.readFileSync('components/site/AuthPanel.tsx', 'utf8')
  const assistantPanelSrc = fs.readFileSync('components/dashboard/WorksheetAssistantPanel.tsx', 'utf8')
  const toolbarSrc = fs.readFileSync('components/ArbeitsblattToolbar.tsx', 'utf8')
  const layoutSrc = fs.readFileSync('app/layout.tsx', 'utf8')
  const lichttischSrc = fs.readFileSync('components/dashboard/DashboardQuickStart.tsx', 'utf8')

  assert(!publicSrc.includes('Eine Cloud-Ablage für Arbeitsblätter ist derzeit nicht verfügbar'))
  assert(!publicSrc.includes('Eine Cloud-Ablage wird nicht angeboten'))
  assert(!authPanelSrc.includes('Eine Cloud-Ablage für Arbeitsblätter ist noch nicht verfügbar'))
  assert(!assistantPanelSrc.includes('Qwen'))
  assert(!assistantPanelSrc.includes('Schnell-Planer'))
  assert(!assistantPanelSrc.includes('Direkt-KI'))
  assert(!toolbarSrc.includes('🎨') && !toolbarSrc.includes('🖨️'))
  assert(!layoutSrc.includes('Elternbriefe'))
  assert(lichttischSrc.includes("params.set('topic', edition.topicId)"))
  assert(lichttischSrc.includes("params.set('cards', edition.cardKeys.join(','))"))
  assert(lichttischSrc.includes('openCloud') && lichttischSrc.includes('openLocal'))

  console.log('PASS phase0_hardening: middleware, legacy tool 404, assistant auth/rate-limit, copy hygiene and Lichttisch deep-links')
}

main().catch(err => {
  console.error(err)
  process.exitCode = 1
})
