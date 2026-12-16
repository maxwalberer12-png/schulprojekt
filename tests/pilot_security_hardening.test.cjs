const fs = require('node:fs')
const assert = require('node:assert/strict')
const ts = require('typescript')

function loadTs(file, mocks = {}) {
  const mod = { exports: {} }
  const js = ts.transpileModule(fs.readFileSync(file, 'utf8'), {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      jsx: ts.JsxEmit.ReactJSX,
      esModuleInterop: true,
      target: ts.ScriptTarget.ES2020,
    },
  }).outputText
  new Function('require', 'module', 'exports', js)(
    id => (Object.prototype.hasOwnProperty.call(mocks, id) ? mocks[id] : require(id)),
    mod,
    mod.exports
  )
  return mod.exports
}

function makeReq(pathname) {
  const url = new URL(`https://school.example${pathname}`)
  return {
    nextUrl: {
      pathname,
      clone: () => new URL(url.toString()),
    },
    cookies: { getAll: () => [] },
  }
}

async function run() {
  const nextMock = {
    next: () => ({ kind: 'next' }),
    redirect: url => ({ kind: 'redirect', url }),
  }

  let authResponse = { data: { user: null }, error: null }
  const { middleware } = loadTs('middleware.ts', {
    'next/server': { NextResponse: nextMock },
    '@supabase/ssr': {
      createServerClient: () => ({
        auth: { getUser: async () => authResponse },
      }),
    },
  })

  // 1. Development mode MUST NOT bypass auth by default.
  process.env.NODE_ENV = 'development'
  delete process.env.ALLOW_DEV_AUTH_BYPASS
  authResponse = { data: { user: null }, error: null }

  const devPrivate = await middleware(makeReq('/dashboard/private'))
  assert.equal(devPrivate.kind, 'redirect', 'Dev mode must enforce auth on private dashboard routes by default')
  assert.equal(devPrivate.url.pathname, '/login')

  const devKonto = await middleware(makeReq('/konto'))
  assert.equal(devKonto.kind, 'redirect', 'Dev mode must enforce auth on /konto by default')
  assert.equal(devKonto.url.pathname, '/login')
  assert.equal(devKonto.url.searchParams.get('next'), '/konto')

  // Public generator routes remain accessible to guests.
  for (const openPath of ['/dashboard', '/dashboard/tool/aufgaben-differenziert']) {
    const res = await middleware(makeReq(openPath))
    assert.equal(res.kind, 'next', `Guest must still access ${openPath}`)
  }

  // Explicit dev opt-in bypass works ONLY in development.
  process.env.ALLOW_DEV_AUTH_BYPASS = 'true'
  assert.equal((await middleware(makeReq('/konto'))).kind, 'next', 'Explicit ALLOW_DEV_AUTH_BYPASS=true works in dev')

  // In production, ALLOW_DEV_AUTH_BYPASS=true MUST BE IGNORED.
  process.env.NODE_ENV = 'production'
  const prodKonto = await middleware(makeReq('/konto'))
  assert.equal(prodKonto.kind, 'redirect', 'ALLOW_DEV_AUTH_BYPASS must never work in production')
  delete process.env.ALLOW_DEV_AUTH_BYPASS

  // Errored/expired session must be denied even if stale user object is returned.
  authResponse = { data: { user: { id: 'stale-user' } }, error: { message: 'session expired' } }
  assert.equal((await middleware(makeReq('/konto'))).kind, 'redirect', 'Errored auth session must be denied')

  // Valid signed-in user reaches /konto.
  authResponse = { data: { user: { id: 'teacher-1' } }, error: null }
  assert.equal((await middleware(makeReq('/konto'))).kind, 'next', 'Verified user can access /konto')

  // 2. Server-side /konto page defense-in-depth check.
  const reactRuntime = { jsx: (type, props) => ({ type, props }), jsxs: (type, props) => ({ type, props }) }
  let redirectedTo = null
  const { default: KontoPage } = loadTs('app/konto/page.tsx', {
    'react/jsx-runtime': reactRuntime,
    'next/navigation': {
      redirect: target => {
        redirectedTo = target
        throw new Error('NEXT_REDIRECT')
      },
    },
    '@/components/site/AuthPage': { AuthPage: () => null },
    '@/lib/supabase/server': {
      createClient: () => ({
        auth: { getUser: async () => authResponse },
      }),
    },
  })

  process.env.NODE_ENV = 'development'
  authResponse = { data: { user: null }, error: null }
  redirectedTo = null
  await assert.rejects(() => KontoPage(), /NEXT_REDIRECT/)
  assert.equal(redirectedTo, '/login?next=%2Fkonto', '/konto server component redirects unauthenticated users even in dev')

  authResponse = { data: { user: { id: 'teacher-1' } }, error: null }
  const renderedKonto = await KontoPage()
  assert.equal(renderedKonto.props.account, true, '/konto renders AuthPage for verified user')

  // 3. Hardened PII filter checks.
  const { applyPiiFilter } = loadTs('lib/pii-filter.ts')
  const sample =
    'Schüler Lukas (geb. am 12.03.2018), wohnhaft Musterstraße 12a, Eltern Herr Müller & Frau Schneider, Kontakt: eltern@schule.de, Tel. 0171 1234567, IBAN DE89 3704 0044 0532 0130 00.'
  const res = applyPiiFilter(sample)
  assert(!res.filtered.includes('Lukas'), 'First name must be masked')
  assert(!res.filtered.includes('12.03.2018'), 'Birthdate must be masked')
  assert(!res.filtered.includes('Musterstraße 12a'), 'Street address must be masked')
  assert(!res.filtered.includes('Müller'), 'Surname after Herr must be masked')
  assert(!res.filtered.includes('Schneider'), 'Surname after Frau must be masked')
  assert(!res.filtered.includes('eltern@schule.de'), 'Email must be masked')
  assert(!res.filtered.includes('0171 1234567'), 'Phone number must be masked')
  assert(!res.filtered.includes('DE89'), 'IBAN must be masked')
  assert(res.warning === true, 'Multiple PII replacements should raise warning')

  const normalMath = 'Rechne im Zahlenraum bis 100: 24 + 17 = 41 und 12,50 € für Klasse 2b am 14.11.2026.'
  const mathRes = applyPiiFilter(normalMath)
  assert.equal(mathRes.filtered, normalMath, 'Normal math/school text must remain untouched')
  assert.equal(mathRes.replacements, 0)

  // 4. Security headers in next.config.mjs.
  const nextConfigSrc = fs.readFileSync('next.config.mjs', 'utf8')
  for (const header of ['X-Content-Type-Options', 'Referrer-Policy', 'X-Frame-Options', 'Permissions-Policy']) {
    assert(nextConfigSrc.includes(header), `next.config.mjs must configure ${header}`)
  }

  // 5. API routes enforce authError || !user and online-pilot guards.
  const generateSrc = fs.readFileSync('app/api/generate/route.ts', 'utf8')
  assert(generateSrc.includes('if (authError || !user)'), '/api/generate must reject errored auth sessions')
  assert(generateSrc.includes('ALLOW_LLM_GENERATION') && generateSrc.includes("process.env.VERCEL === '1'"), '/api/generate must guard local Ollama on Vercel')
  assert(generateSrc.includes('applyPiiFilter(thema'), '/api/generate must filter thema with PII filter')

  const imageSrc = fs.readFileSync('app/api/generate-image/route.ts', 'utf8')
  assert(imageSrc.includes('if (authError || !user)'), '/api/generate-image must reject errored auth sessions')
  assert(imageSrc.includes('ALLOW_AI_IMAGE_GENERATION') && imageSrc.includes("process.env.VERCEL === '1'"), '/api/generate-image must guard local ComfyUI on Vercel')

  console.log(
    'PASS pilot security hardening: strict default middleware auth (incl. dev & /konto), server /konto guard, hardened PII filter, HTTP security headers, API online-pilot guards'
  )
}

run().catch(err => {
  console.error(err)
  process.exit(1)
})
