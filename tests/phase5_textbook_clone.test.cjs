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
      if (id.startsWith('@/') || id.startsWith('.')) {
        const base = id.startsWith('@/')
          ? path.resolve(id.slice(2))
          : path.resolve(path.dirname(file), id)
        const resolved = ['.tsx', '.ts', '.js', '/index.ts', '/index.tsx', '']
          .map(e => base + e)
          .find(p => fs.existsSync(p) && fs.statSync(p).isFile())
        if (resolved) return load(resolved)
      }
      return require(id)
    }
    new Function('require', 'module', 'exports', js)(req, mod, mod.exports)
    return mod.exports
  }
  return load
}

function makeJsonReq(body, contentType = 'application/json') {
  const headers = new Map([['content-type', contentType]])
  return {
    headers: {
      get: k => headers.get(String(k).toLowerCase()) ?? null,
    },
    json: async () => body,
    formData: async () => {
      throw new Error('unexpected formData call')
    },
  }
}

function makeMultipartReq(file) {
  const headers = new Map([['content-type', 'multipart/form-data; boundary=test']])
  return {
    headers: {
      get: k => headers.get(String(k).toLowerCase()) ?? null,
    },
    json: async () => {
      throw new Error('unexpected json call')
    },
    formData: async () => ({
      get: name => (name === 'image' ? file : null),
    }),
  }
}

function loadRouteWithMockAuth(user) {
  return createLoader({
    'next/server': {
      NextResponse: {
        json: (body, init = {}) => ({
          status: init.status || 200,
          headers: new Map(Object.entries(init.headers || {})),
          json: async () => body,
        }),
      },
    },
    '@/lib/supabase/server': {
      createClient: () => ({
        auth: {
          getUser: async () => ({
            data: { user },
            error: null,
          }),
        },
      }),
    },
  })('app/api/textbook-scan/route.ts')
}

async function withEnv(overrides, fn) {
  const saved = {}
  for (const [k, v] of Object.entries(overrides)) {
    saved[k] = process.env[k]
    if (v === undefined) delete process.env[k]
    else process.env[k] = v
  }
  try {
    return await fn()
  } finally {
    for (const [k, v] of Object.entries(saved)) {
      if (v === undefined) delete process.env[k]
      else process.env[k] = v
    }
  }
}

async function main() {
  const loadParser = createLoader()
  const { parseTextbookSnippet } = loadParser('lib/textbookCloneParser.ts')

  // 1. Addition with ten-crossing + pageRef
  const r1 = parseTextbookSnippet('S. 42: 14+8, 27+6, 39+5')
  assert.equal(r1.ok, true)
  assert.equal(r1.detectedMetadata.subject, 'Mathematik')
  assert.equal(r1.detectedMetadata.gradeLabel, '2. Klasse')
  assert.equal(r1.detectedMetadata.numberRange, 100)
  assert.deepEqual(r1.detectedMetadata.operations, ['add'])
  assert.equal(r1.detectedMetadata.hasTenCrossing, true)
  assert.equal(r1.detectedMetadata.pageRef, 'S. 42')
  assert.equal(r1.detectedMetadata.sampleCount, 3)
  assert.equal(r1.plan.subject, 'Mathematik')
  assert.equal(r1.plan.grade, 2)
  assert.equal(
    r1.copyrightNote,
    '100 % neu generierte Parallelaufgaben ohne Übernahme geschützter Vorlagen.'
  )

  // 2. Subtraction with ten-crossing
  const r2 = parseTextbookSnippet('63-27, 81-34')
  assert.equal(r2.ok, true)
  assert.equal(r2.detectedMetadata.subject, 'Mathematik')
  assert.equal(r2.detectedMetadata.gradeLabel, '2. Klasse')
  assert.equal(r2.detectedMetadata.numberRange, 100)
  assert.deepEqual(r2.detectedMetadata.operations, ['sub'])
  assert.equal(r2.detectedMetadata.hasTenCrossing, true)
  assert.equal(r2.detectedMetadata.sampleCount, 2)

  // 3. Addition without ten-crossing
  const r3 = parseTextbookSnippet('12+5, 24+3, 31+6')
  assert.equal(r3.ok, true)
  assert.equal(r3.detectedMetadata.hasTenCrossing, false)
  assert.equal(r3.detectedMetadata.sampleCount, 3)

  // 4. Multiplication (Einmaleins)
  const r4 = parseTextbookSnippet('7·8, 9·6, 4·7')
  assert.equal(r4.ok, true)
  assert.equal(r4.detectedMetadata.subject, 'Mathematik')
  assert.deepEqual(r4.detectedMetadata.operations, ['mul'])
  assert.equal(r4.detectedMetadata.sampleCount, 3)

  // 5. ZR 1000 -> 3. Klasse
  const r5 = parseTextbookSnippet('345+278, 512+199')
  assert.equal(r5.ok, true)
  assert.equal(r5.detectedMetadata.subject, 'Mathematik')
  assert.equal(r5.detectedMetadata.gradeLabel, '3. Klasse')
  assert.equal(r5.detectedMetadata.numberRange, 1000)
  assert.equal(r5.detectedMetadata.hasTenCrossing, true)

  // 6. Deutsch
  const r6 = parseTextbookSnippet('Klasse 2 Nomen Verben Adjektive')
  assert.equal(r6.ok, true)
  assert.equal(r6.detectedMetadata.subject, 'Deutsch')
  assert.equal(r6.detectedMetadata.gradeLabel, '2. Klasse')
  assert.equal(r6.plan.subject, 'Deutsch')
  assert.equal(r6.plan.grade, 2)

  // 7. Sachunterricht
  const r7 = parseTextbookSnippet('Klasse 4 Fahrradteile')
  assert.equal(r7.ok, true)
  assert.equal(r7.detectedMetadata.subject, 'Sachunterricht')
  assert.equal(r7.detectedMetadata.gradeLabel, '4. Klasse')
  assert.equal(r7.plan.subject, 'Sachunterricht (HSU)')
  assert.equal(r7.plan.grade, 4)

  // 8. Englisch
  const r8 = parseTextbookSnippet('Klasse 3 Englisch School')
  assert.equal(r8.ok, true)
  assert.equal(r8.detectedMetadata.subject, 'Englisch')
  assert.equal(r8.detectedMetadata.gradeLabel, '3. Klasse')
  assert.equal(r8.plan.subject, 'Englisch')
  assert.equal(r8.plan.grade, 3)

  // 9. Empty / too short input
  const rEmpty = parseTextbookSnippet('')
  assert.equal(rEmpty.ok, false)
  assert.equal(
    rEmpty.error,
    'Bitte füge zuerst Aufgaben oder einen kurzen Buchausschnitt ein.'
  )
  const rSpaces = parseTextbookSnippet('   ')
  assert.equal(rSpaces.ok, false)

  // 10. Units + Seite ref
  const rUnits = parseTextbookSnippet('Seite 17: 12 cm + 8 cm, 5 € + 3 €')
  assert.equal(rUnits.ok, true)
  assert.equal(rUnits.detectedMetadata.pageRef, 'Seite 17')
  assert(rUnits.detectedMetadata.units.includes('cm'))
  assert(rUnits.detectedMetadata.units.includes('€'))

  // API route contract checks
  const tinyPngBase64 =
    'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII='

  const routeNoAuth = loadRouteWithMockAuth(null)
  assert.equal(typeof routeNoAuth.POST, 'function')
  assert.equal(routeNoAuth.runtime, 'nodejs')
  assert.equal(routeNoAuth.dynamic, 'force-dynamic')

  // 11. CONFIG_MISSING (503) without Supabase env
  await withEnv(
    {
      NEXT_PUBLIC_SUPABASE_URL: undefined,
      NEXT_PUBLIC_SUPABASE_ANON_KEY: undefined,
    },
    async () => {
      const res = await routeNoAuth.POST(
        makeJsonReq({ imageBase64: tinyPngBase64, mimeType: 'image/png' })
      )
      assert.equal(res.status, 503)
      assert.equal(res.headers.get('Cache-Control'), 'no-store')
      const body = await res.json()
      assert.equal(body.code, 'CONFIG_MISSING')
      assert(body.hint.includes('iOS Live Text'))
    }
  )

  // 12. UNAUTHENTICATED (401)
  await withEnv(
    {
      NEXT_PUBLIC_SUPABASE_URL: 'https://example.supabase.co',
      NEXT_PUBLIC_SUPABASE_ANON_KEY: 'anon-test-key',
    },
    async () => {
      const res = await routeNoAuth.POST(
        makeJsonReq({ imageBase64: tinyPngBase64, mimeType: 'image/png' })
      )
      assert.equal(res.status, 401)
      const body = await res.json()
      assert.equal(body.code, 'UNAUTHENTICATED')
    }
  )

  // 13. Authenticated checks: 413 (> 4 MB), 415 (bad MIME), 503 (VISION_NOT_CONFIGURED), 429 (rate limit)
  const routeAuthed = loadRouteWithMockAuth({ id: 'teacher-test-1' })
  await withEnv(
    {
      NEXT_PUBLIC_SUPABASE_URL: 'https://example.supabase.co',
      NEXT_PUBLIC_SUPABASE_ANON_KEY: 'anon-test-key',
      OPENAI_API_KEY: undefined,
      OPENROUTER_API_KEY: undefined,
      ALLOW_LLM_GENERATION: undefined,
    },
    async () => {
      // Oversized multipart (> 4 MB)
      const bigBytes = new Uint8Array(4 * 1024 * 1024 + 1)
      const bigRes = await routeAuthed.POST(
        makeMultipartReq({
          type: 'image/jpeg',
          size: bigBytes.byteLength,
          arrayBuffer: async () => bigBytes.buffer,
        })
      )
      assert.equal(bigRes.status, 413)
      assert.equal((await bigRes.json()).code, 'PAYLOAD_TOO_LARGE')

      // Unsupported MIME
      const badMimeRes = await routeAuthed.POST(
        makeJsonReq({ imageBase64: tinyPngBase64, mimeType: 'image/gif' })
      )
      assert.equal(badMimeRes.status, 415)

      // Valid small image without Vision key -> VISION_NOT_CONFIGURED (503)
      const noVisionRes = await routeAuthed.POST(
        makeJsonReq({ imageBase64: tinyPngBase64, mimeType: 'image/png' })
      )
      assert.equal(noVisionRes.status, 503)
      const noVisionBody = await noVisionRes.json()
      assert.equal(noVisionBody.code, 'VISION_NOT_CONFIGURED')
      assert(noVisionBody.hint.includes('iOS Live Text'))
    }
  )

  // ALLOW_LLM_GENERATION=false disables Vision even when key is present
  await withEnv(
    {
      NEXT_PUBLIC_SUPABASE_URL: 'https://example.supabase.co',
      NEXT_PUBLIC_SUPABASE_ANON_KEY: 'anon-test-key',
      OPENAI_API_KEY: 'sk-test-never-called',
      ALLOW_LLM_GENERATION: 'false',
    },
    async () => {
      const res = await routeAuthed.POST(
        makeJsonReq({ imageBase64: tinyPngBase64, mimeType: 'image/png' })
      )
      assert.equal(res.status, 503)
      assert.equal((await res.json()).code, 'VISION_NOT_CONFIGURED')
    }
  )

  // Rate limit: 8 scans / 60s allowed per user, 9th must return 429
  await withEnv(
    {
      NEXT_PUBLIC_SUPABASE_URL: 'https://example.supabase.co',
      NEXT_PUBLIC_SUPABASE_ANON_KEY: 'anon-test-key',
      OPENAI_API_KEY: undefined,
      OPENROUTER_API_KEY: undefined,
      ALLOW_LLM_GENERATION: undefined,
    },
    async () => {
      // We already used 4 requests for teacher-test-1 above; next 4 succeed (reach 503), 9th hits 429
      for (let i = 0; i < 4; i++) {
        const res = await routeAuthed.POST(
          makeJsonReq({ imageBase64: tinyPngBase64, mimeType: 'image/png' })
        )
        assert.equal(res.status, 503)
      }
      const limitedRes = await routeAuthed.POST(
        makeJsonReq({ imageBase64: tinyPngBase64, mimeType: 'image/png' })
      )
      assert.equal(limitedRes.status, 429)
      assert.equal((await limitedRes.json()).code, 'RATE_LIMITED')
    }
  )

  // Check TypeScript constraint: no downlevelIteration-unsafe Map/Set loops in new files
  for (const filePath of [
    'lib/textbookCloneParser.ts',
    'app/api/textbook-scan/route.ts',
  ]) {
    const src = fs.readFileSync(filePath, 'utf8')
    assert(
      !/for\s*\(\s*const\s+\[.*\]\s+of\s+\w+\.entries\(\)/.test(src),
      `${filePath} must not use for..of map.entries()`
    )
    assert(
      !/for\s*\(\s*const\s+\w+\s+of\s+(?!\s*\[)/.test(src) ||
        !/\.entries\(\)|Set|Map/.test(
          (src.match(/for\s*\([^)]*of[^)]*\)/g) || []).join(' ')
        ),
      `${filePath} must not iterate Map/Set with for..of`
    )
  }

  console.log(
    'PASS phase5_textbook_clone (10 parser cases, API 503/401/413/415/VISION_NOT_CONFIGURED/429, no downlevelIteration loops)'
  )
}

main().catch(err => {
  console.error(err)
  process.exitCode = 1
})
