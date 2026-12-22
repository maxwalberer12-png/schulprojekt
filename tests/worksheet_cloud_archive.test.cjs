'use strict'

const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const Module = require('node:module')
const ts = require('typescript')
const React = require('react')
const ReactDOMServer = require('react-dom/server')

const ROOT = path.resolve(__dirname, '..')

function createTsLoader() {
  const cache = new Map()
  const resolveFile = (fromDir, specifier) => {
    const raw = specifier.startsWith('@/')
      ? path.join(ROOT, specifier.slice(2))
      : path.resolve(fromDir, specifier)
    for (const candidate of [
      raw,
      `${raw}.ts`,
      `${raw}.tsx`,
      `${raw}.js`,
      path.join(raw, 'index.ts'),
      path.join(raw, 'index.tsx'),
    ]) {
      if (fs.existsSync(candidate) && fs.statSync(candidate).isFile()) return candidate
    }
    return null
  }

  const load = (filePath) => {
    const abs = path.resolve(filePath)
    if (cache.has(abs)) return cache.get(abs).exports
    const source = fs.readFileSync(abs, 'utf8')
    const { outputText } = ts.transpileModule(source, {
      fileName: abs,
      compilerOptions: {
        module: ts.ModuleKind.CommonJS,
        target: ts.ScriptTarget.ES2020,
        jsx: ts.JsxEmit.ReactJSX,
        esModuleInterop: true,
      },
    })
    const mod = { exports: {} }
    cache.set(abs, mod)
    const dir = path.dirname(abs)
    const localRequire = (spec) => {
      if (spec.startsWith('.') || spec.startsWith('@/')) {
        const target = resolveFile(dir, spec)
        if (target && /\.(ts|tsx)$/.test(target)) return load(target)
        if (target) return require(target)
      }
      return Module.createRequire(abs)(spec)
    }
    const fn = new Function('exports', 'require', 'module', '__filename', '__dirname', outputText)
    fn(mod.exports, localRequire, mod, abs, dir)
    return mod.exports
  }
  return { load }
}

function createSampleSnapshot() {
  const mixedCache = new Map([['k2_1', { id: 1, label: '3 · 4 = 12' }]])
  const basicHistory = new Map([['einmaleins', ['3x4']]])
  const cacheTasks = new Map([['einmaleins', [{ id: 1, prompt: '3 · 4 =', answer: '12' }]]])

  const rawOutput = JSON.stringify({
    titel: 'Einmaleins üben',
    tasks: [{ id: 1, type: 'einmaleins', items: [{ id: 'a1', text: '3 · 4 = ___', solution: '12' }] }],
  })

  const documentState = {
    formValues: {
      fach: 'Mathematik',
      klasse: '2. Klasse',
      thema: 'Einmaleins & Division',
    },
    taskCounts: { einmaleins: 4 },
    documentPageIds: ['page-1', 'page-2'],
    activeDocumentPage: 'page-1',
    mixedCache,
    basicHistory,
    cache: { context: 'mathe-k2', tasks: cacheTasks },
    drafts: {
      'page-1': {
        form: { fach: 'Mathematik' },
        counts: { einmaleins: 4 },
        topics: ['einmaleins'],
        mixedCache,
        cache: { context: 'mathe-k2', tasks: cacheTasks },
        raw: rawOutput,
      },
    },
    savedMathTopics: ['einmaleins'],
    hasGenerated: true,
    worksheetVersion: 3,
    nextPage: 3,
    lastGeneratedChips: ['Einmaleins'],
    identityFields: {
      name: { visible: true, text: 'Name:' },
      klasse: { visible: true, text: 'Klasse:' },
      datum: { visible: true, text: 'Datum:' },
    },
    output: rawOutput,
  }

  return new Map([
    ['document', documentState],
    [
      'preview-options',
      {
        worksheetFont: 'andika',
        colorMode: 'bw',
        printBoth: true,
        workGridState: { enabled: true },
      },
    ],
    [
      'graphic-styles',
      {
        style: 'illustrated',
        typeStyles: { einmaleins: 'illustrated' },
        overrides: {},
      },
    ],
    [
      'library-illustrations',
      {
        sequence: 2,
        items: [{ id: 'ill-1', assetId: 'moss-cat', page: 'page-1', x: 10, y: 20, size: 80 }],
      },
    ],
  ])
}

async function run() {
  const loader = createTsLoader()
  const projectMod = loader.load(path.join(ROOT, 'lib/worksheetProject.ts'))
  const localStoreMod = loader.load(path.join(ROOT, 'lib/localWorksheetStore.ts'))
  const contractMod = loader.load(path.join(ROOT, 'lib/cloudWorksheetContract.ts'))
  const cloudStoreMod = loader.load(path.join(ROOT, 'lib/cloudWorksheetStore.ts'))
  const archiveUiMod = loader.load(path.join(ROOT, 'components/CloudWorksheetArchive.tsx'))

  // 1. SQL migration RLS & schema contract
  const sql = fs.readFileSync(
    path.join(ROOT, 'supabase/migrations/20261222_worksheets_archive.sql'),
    'utf8'
  )
  assert.match(sql, /create table if not exists public\.worksheets/i)
  assert.match(sql, /enable row level security/i)
  assert.match(sql, /revoke all on public\.worksheets from anon, public/i)
  assert.match(sql, /grant select, insert, update, delete on public\.worksheets to authenticated/i)
  assert.match(sql, /for select[\s\S]*auth\.uid\(\) = owner_id/i)
  assert.match(sql, /for insert[\s\S]*auth\.uid\(\) = owner_id/i)
  assert.match(sql, /for update[\s\S]*auth\.uid\(\) = owner_id/i)
  assert.match(sql, /for delete[\s\S]*auth\.uid\(\) = owner_id/i)
  assert.match(sql, /owner_id cannot be changed/i)

  // 2. API route security contract
  const listRoute = fs.readFileSync(path.join(ROOT, 'app/api/worksheets/route.ts'), 'utf8')
  const itemRoute = fs.readFileSync(path.join(ROOT, 'app/api/worksheets/[id]/route.ts'), 'utf8')
  for (const src of [listRoute, itemRoute]) {
    assert.match(src, /supabase\.auth\.getUser\(\)/)
    assert.match(src, /\.eq\(['"]owner_id['"],\s*user\.id\)/)
    assert.doesNotMatch(src, /SERVICE_ROLE/)
  }
  assert.match(itemRoute, /\.eq\(['"]revision['"],\s*expectedRevision\)/)
  assert.match(itemRoute, /isWorksheetId\(id\)/)

  // 3. Contract validation & roundtrip
  const id = localStoreMod.generateWorksheetId()
  const snapshot = createSampleSnapshot()
  const project = projectMod.createWorksheetProject(snapshot, id, 'Einmaleins Klasse 2')

  const insertRow = contractMod.buildCloudInsertRow('user-abc-123', project, '  Klasse   2a  ')
  assert.equal(insertRow.id, id)
  assert.equal(insertRow.owner_id, 'user-abc-123')
  assert.equal(insertRow.subject, 'Mathematik')
  assert.equal(insertRow.grade, '2. Klasse')
  assert.equal(insertRow.topic, 'Einmaleins & Division')
  assert.equal(insertRow.folder, 'Klasse 2a')
  assert.equal(insertRow.page_count, 2)
  assert.equal(insertRow.revision, 1)

  const record = contractMod.mapRowToRecord({
    ...insertRow,
    created_at: '2026-12-22T15:00:00.000Z',
    updated_at: '2026-12-22T15:05:00.000Z',
  })
  const decoded = projectMod.decodeWorksheetProject(record.document)
  const decodedDoc = decoded.get('document')
  assert.ok(decodedDoc.mixedCache instanceof Map)
  assert.deepEqual(decodedDoc.mixedCache.get('k2_1'), { id: 1, label: '3 · 4 = 12' })
  assert.equal(decoded.get('preview-options').worksheetFont, 'andika')
  assert.equal(decoded.get('graphic-styles').style, 'illustrated')

  // Reject invalid inputs
  assert.throws(
    () => contractMod.buildCloudInsertRow('', project),
    (err) => err instanceof contractMod.CloudWorksheetError && err.code === 'UNAUTHENTICATED'
  )
  assert.throws(
    () => contractMod.buildCloudDocumentUpdate(id, project, 0),
    (err) => err instanceof contractMod.CloudWorksheetError && err.code === 'VALIDATION_ERROR'
  )
  assert.throws(
    () => contractMod.buildCloudDocumentUpdate(localStoreMod.generateWorksheetId(), project, 1),
    (err) => err instanceof contractMod.CloudWorksheetError && err.code === 'VALIDATION_ERROR'
  )
  assert.throws(
    () => contractMod.buildCloudMetaUpdate(id, {}),
    (err) => err instanceof contractMod.CloudWorksheetError && err.code === 'VALIDATION_ERROR'
  )

  const docUpdate = contractMod.buildCloudDocumentUpdate(id, project, 3, 'Probearbeiten')
  assert.equal(docUpdate.expectedRevision, 3)
  assert.equal(docUpdate.patch.revision, 4)
  assert.equal(docUpdate.patch.folder, 'Probearbeiten')

  const metaUpdate = contractMod.buildCloudMetaUpdate(id, { title: 'Neuer Titel', folder: '' }, 4)
  assert.equal(metaUpdate.expectedRevision, 4)
  assert.equal(metaUpdate.patch.revision, 5)
  assert.equal(metaUpdate.patch.title, 'Neuer Titel')
  assert.equal(metaUpdate.patch.folder, '')

  // Error mapping
  const missingTable = contractMod.mapSupabaseDbError({ code: 'PGRST205', message: 'table missing' })
  assert.equal(missingTable.code, 'SCHEMA_NOT_READY')
  assert.equal(missingTable.status, 503)

  // 4. CloudWorksheetStore client CRUD & conflict handling
  const calls = []
  const store = cloudStoreMod.createCloudWorksheetStore(async (url, init) => {
    calls.push({ url, init })
    const method = (init && init.method) || 'GET'
    if (url.startsWith('/api/worksheets?') && method === 'GET') {
      return new Response(JSON.stringify({ worksheets: [record] }), { status: 200 })
    }
    if (url === '/api/worksheets' && method === 'POST') {
      const body = JSON.parse(init.body)
      return new Response(
        JSON.stringify({
          worksheet: {
            ...record,
            id: body.project.id,
            title: body.project.title,
            folder: body.folder || '',
          },
        }),
        { status: 201 }
      )
    }
    if (url === `/api/worksheets/${id}` && method === 'GET') {
      return new Response(JSON.stringify({ worksheet: record }), { status: 200 })
    }
    if (url === `/api/worksheets/${id}` && method === 'PATCH') {
      const body = JSON.parse(init.body)
      if (body.expectedRevision === 1) {
        return new Response(
          JSON.stringify({
            error: 'Konflikt erkannt',
            code: 'CONFLICT',
            serverRevision: 2,
          }),
          { status: 409 }
        )
      }
      return new Response(
        JSON.stringify({ worksheet: { ...record, revision: body.expectedRevision + 1 } }),
        { status: 200 }
      )
    }
    if (url === `/api/worksheets/${id}` && method === 'DELETE') {
      return new Response(JSON.stringify({ deleted: true, id }), { status: 200 })
    }
    return new Response(JSON.stringify({ error: 'Not found', code: 'NOT_FOUND' }), { status: 404 })
  })

  const listed = await store.list({ subject: 'Mathematik', folder: 'Klasse 2a', q: 'Einmaleins' })
  assert.equal(listed.length, 1)
  assert.match(calls[0].url, /subject=Mathematik/)
  assert.match(calls[0].url, /folder=Klasse\+2a/)
  assert.equal(calls[0].init.credentials, 'same-origin')
  assert.equal(calls[0].init.cache, 'no-store')

  const created = await store.create(project, 'Klasse 2a')
  assert.equal(created.id, id)

  await assert.rejects(
    () => store.update(id, project, 1, 'Klasse 2a'),
    (err) =>
      err instanceof contractMod.CloudWorksheetError &&
      err.code === 'CONFLICT' &&
      err.status === 409 &&
      err.serverRevision === 2
  )

  const updated = await store.update(id, project, 2, 'Klasse 2a')
  assert.equal(updated.revision, 3)

  const duplicated = await store.duplicate(id)
  assert.notEqual(duplicated.id, id)
  assert.match(duplicated.title, /\(Kopie\)$/)
  assert.equal(duplicated.folder, 'Klasse 2a')

  await store.remove(id)

  // 5. React SSR smoke check (signed-out & signed-in)
  const signedOutHtml = ReactDOMServer.renderToStaticMarkup(
    React.createElement(archiveUiMod.CloudWorksheetArchive, {
      cloudStore: store,
      initialAuthState: 'signed-out',
    })
  )
  assert.match(signedOutHtml, /data-cloud-worksheet-archive/)
  assert.match(signedOutHtml, /no-print/)
  assert.match(signedOutHtml, /Anmelden/)
  assert.match(signedOutHtml, /\/login\?next=/)

  const signedInHtml = ReactDOMServer.renderToStaticMarkup(
    React.createElement(archiveUiMod.CloudWorksheetArchive, {
      cloudStore: store,
      initialAuthState: 'signed-in',
      initialUserEmail: 'lehrkraft@schule.de',
    })
  )
  assert.match(signedInHtml, /lehrkraft@schule\.de/)
  assert.match(signedInHtml, /Archiv im Konto/)

  console.log('PASS worksheet_cloud_archive')
}

run().catch((err) => {
  console.error(err)
  process.exit(1)
})
