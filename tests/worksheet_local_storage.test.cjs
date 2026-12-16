const fs = require('node:fs')
const assert = require('node:assert/strict')
const ts = require('typescript')

function loadTsModule(filePath, localDeps = {}) {
  const source = fs.readFileSync(filePath, 'utf8')
  const { outputText } = ts.transpileModule(source, {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2020,
      esModuleInterop: true,
    },
  })
  const mod = { exports: {} }
  const customRequire = id => {
    if (Object.prototype.hasOwnProperty.call(localDeps, id)) return localDeps[id]
    return require(id)
  }
  new Function('module', 'exports', 'require', outputText)(mod, mod.exports, customRequire)
  return mod.exports
}

const worksheetProject = loadTsModule('lib/worksheetProject.ts')
const localStoreMod = loadTsModule('lib/localWorksheetStore.ts', {
  './worksheetProject': worksheetProject,
})

const {
  createLocalWorksheetStore,
  deriveWorksheetTitle,
  hasSaveableWorksheetContent,
  buildProjectFromSnapshot,
  generateWorksheetId,
  formatLocalStorageError,
  LOCAL_WORKSHEET_PROJECTS_STORE,
  LOCAL_WORKSHEET_META_STORE,
} = localStoreMod
const { decodeWorksheetProject, isWorksheetId } = worksheetProject

function createFakeIndexedDB(options = {}) {
  const databases = new Map()
  return {
    _databases: databases,
    open(name, version = 1) {
      const req = {
        result: null,
        error: null,
        onsuccess: null,
        onerror: null,
        onupgradeneeded: null,
        onblocked: null,
      }
      queueMicrotask(() => {
        if (options.openError) {
          req.error = options.openError
          req.onerror?.({ target: req })
          return
        }
        let dbState = databases.get(name)
        let needsUpgrade = false
        if (!dbState) {
          dbState = { version, stores: new Map() }
          databases.set(name, dbState)
          needsUpgrade = true
        }
        const db = {
          objectStoreNames: {
            contains: storeName => dbState.stores.has(storeName),
          },
          createObjectStore(storeName, opts = {}) {
            const storeData = { keyPath: opts.keyPath, rows: new Map() }
            dbState.stores.set(storeName, storeData)
            return { createIndex: () => {} }
          },
          close() {},
          transaction(storeNames, mode) {
            const tx = {
              mode,
              error: null,
              oncomplete: null,
              onerror: null,
              onabort: null,
              _aborted: false,
              _pendingOps: 0,
              _snapshot: new Map(
                Array.from(dbState.stores, ([k, v]) => [k, new Map(v.rows)])
              ),
              abort() {
                if (tx._aborted) return
                tx._aborted = true
                // Rollback changes on abort.
                for (const [k, rows] of tx._snapshot) {
                  dbState.stores.get(k).rows = rows
                }
                queueMicrotask(() => tx.onabort?.({ target: tx }))
              },
              objectStore(storeName) {
                const storeData = dbState.stores.get(storeName)
                if (!storeData) throw new Error(`Missing store ${storeName}`)
                const runOp = fn => {
                  const opReq = { result: undefined, error: null, onsuccess: null, onerror: null }
                  tx._pendingOps++
                  queueMicrotask(() => {
                    if (tx._aborted) return
                    try {
                      if (mode === 'readwrite' && options.writeError) {
                        throw options.writeError
                      }
                      opReq.result = fn()
                      opReq.onsuccess?.({ target: opReq })
                      tx._pendingOps--
                      if (tx._pendingOps === 0 && !tx._aborted) {
                        if (mode === 'readwrite' && options.abortOnCommit) {
                          tx.error = options.abortOnCommit
                          tx.abort()
                          return
                        }
                        queueMicrotask(() => {
                          if (!tx._aborted) tx.oncomplete?.({ target: tx })
                        })
                      }
                    } catch (err) {
                      opReq.error = err
                      tx.error = err
                      opReq.onerror?.({ target: opReq })
                      tx.abort()
                    }
                  })
                  return opReq
                }
                return {
                  getAll: () => runOp(() => Array.from(storeData.rows.values(), v => structuredClone(v))),
                  get: key => runOp(() => {
                    const found = storeData.rows.get(key)
                    return found === undefined ? undefined : structuredClone(found)
                  }),
                  put: value => runOp(() => {
                    const key = value[storeData.keyPath]
                    storeData.rows.set(key, structuredClone(value))
                    return key
                  }),
                  delete: key => runOp(() => {
                    storeData.rows.delete(key)
                    return undefined
                  }),
                }
              },
            }
            return tx
          },
        }
        req.result = db
        if (needsUpgrade) {
          req.onupgradeneeded?.({ target: req })
        }
        req.onsuccess?.({ target: req })
      })
      return req
    },
  }
}

function makeSampleSnapshot(title = 'Zahlzerlegung bis 10', taskItem = '6 + 4 = 10') {
  const doc = {
    formValues: { fach: 'Mathematik', klasse: '1. Klasse', thema: 'Zahlzerlegung' },
    taskCounts: { schuettelboxen: 3 },
    savedMathTopics: [],
    output: JSON.stringify({
      titel: title,
      tasks: [{ id: 1, type: 'schuettelboxen', items: [taskItem], solutionItems: ['10'] }],
    }),
    documentPageIds: ['0', '1'],
    activeDocumentPage: '0',
    documentTitle: title,
    worksheetVersion: 2,
    identityFields: {
      name: { visible: true, text: '' },
      klasse: { visible: true, text: '1a' },
      datum: { visible: false, text: '' },
    },
    hasGenerated: true,
    lastGeneratedChips: ['Schüttelboxen (Zahlzerlegung)'],
    drafts: {},
    mixedCache: new Map([
      ['k1_zr10_zahlzerlegung', { tasks: new Map([['schuettelboxen', { items: [taskItem] }]]) }],
    ]),
    cache: { context: 'k1', tasks: new Map([['schuettelboxen', { items: [taskItem] }]]) },
    basicHistory: new Map(),
    nextPage: 2,
  }
  return new Map([
    ['document', doc],
    ['preview-options', { worksheetFont: 'andika', colorMode: 'bw', printBoth: true, workGridState: { rows: {} } }],
    ['graphic-styles', { style: 'classic', typeStyles: {}, overrides: {} }],
    ['library-illustrations', { sequence: 1, items: [{ id: 'ill-1', assetId: 'apfel', page: '0:0', x: 20, y: 30, size: 120 }] }],
  ])
}

async function run() {
  // 1. Helper checks
  const generatedId = generateWorksheetId()
  assert(isWorksheetId(generatedId), 'generateWorksheetId must produce valid UUID v4')
  const sample = makeSampleSnapshot()
  assert.equal(hasSaveableWorksheetContent(sample), true)
  assert.equal(deriveWorksheetTitle(sample), 'Zahlzerlegung bis 10')

  const blank = makeSampleSnapshot()
  blank.get('document').hasGenerated = false
  assert.equal(hasSaveableWorksheetContent(blank), false, 'Blank untouched sheets must not be autosaved')

  // 2. Full CRUD + exact Map/content roundtrip + autosave
  const fakeIdb = createFakeIndexedDB()
  const store = createLocalWorksheetStore(fakeIdb)
  assert.equal(store.isAvailable(), true)

  const project1 = buildProjectFromSnapshot(sample, generatedId, 'Mein erstes Blatt')
  const summary1 = await store.saveProject(project1)
  assert.equal(summary1.title, 'Mein erstes Blatt')
  assert.equal(summary1.subject, 'Mathematik')
  assert.equal(summary1.grade, '1. Klasse')
  assert.equal(summary1.pageCount, 2)

  await store.saveAutosave(project1, project1.id)
  const loadedDraft = await store.loadAutosave()
  assert(loadedDraft && loadedDraft.linkedId === project1.id)
  assert.deepEqual(decodeWorksheetProject(loadedDraft.project), sample, 'Exact snapshot preserved without reroll')

  // Rename preserves exact tasks & Maps
  const renamed = await store.renameProject(project1.id, 'Mathe 1 – Zahlzerlegung NEU')
  assert.equal(renamed.title, 'Mathe 1 – Zahlzerlegung NEU')
  const loadedAfterRename = await store.loadProject(project1.id)
  assert.deepEqual(decodeWorksheetProject(loadedAfterRename), sample)

  // Duplicate creates new UUID with (Kopie) and exact data
  const copySummary = await store.duplicateProject(project1.id)
  assert.notEqual(copySummary.id, project1.id)
  assert(isWorksheetId(copySummary.id))
  assert.equal(copySummary.title, 'Mathe 1 – Zahlzerlegung NEU (Kopie)')
  const loadedCopy = await store.loadProject(copySummary.id)
  assert.deepEqual(decodeWorksheetProject(loadedCopy), sample)

  const all = await store.listProjects()
  assert.equal(all.length, 2)
  assert.equal(all[0].id, copySummary.id, 'Newest project listed first')

  // Delete removes project and clears autosave linkedId
  await store.deleteProject(project1.id)
  const afterDeleteList = await store.listProjects()
  assert.equal(afterDeleteList.length, 1)
  const draftAfterDelete = await store.loadAutosave()
  assert.equal(draftAfterDelete.linkedId, null, 'Deleting linked project clears autosave linkedId')
  assert.equal(await store.loadProject(project1.id), null)

  await store.clearAutosave()
  assert.equal(await store.loadAutosave(), null)

  // 3. Future schemaVersion / corrupt entry must not crash listProjects or be overwritten
  const rawDb = fakeIdb._databases.get('schulassistent-worksheets')
  const futureId = generateWorksheetId()
  rawDb.stores.get(LOCAL_WORKSHEET_PROJECTS_STORE).rows.set(futureId, {
    schemaVersion: 99,
    id: futureId,
    title: 'Zukunftsblatt',
    updatedAt: new Date().toISOString(),
    sources: {},
  })
  const listWithFuture = await store.listProjects()
  const futureEntry = listWithFuture.find(item => item.id === futureId)
  assert(futureEntry && futureEntry.unreadable === true, 'Unknown future schemaVersion marked unreadable')
  assert(/Version/.test(futureEntry.errorMessage))
  await assert.rejects(() => store.loadProject(futureId), /Version/)

  // 4. Transaction commit failure after request.onsuccess MUST reject (never report false success)
  const quotaErr = Object.assign(new Error('Quota exceeded'), { name: 'QuotaExceededError' })
  const abortingStore = createLocalWorksheetStore(createFakeIndexedDB({ abortOnCommit: quotaErr }))
  await assert.rejects(() => abortingStore.saveProject(project1), /Speicher ist voll/)

  // 5. Blocked storage (SecurityError) & unavailable IndexedDB produce friendly German errors
  const blockedErr = Object.assign(new Error('Blocked'), { name: 'SecurityError' })
  const blockedStore = createLocalWorksheetStore(createFakeIndexedDB({ openError: blockedErr }))
  await assert.rejects(() => blockedStore.listProjects(), /blockiert/)

  const unavailableStore = createLocalWorksheetStore(null)
  assert.equal(unavailableStore.isAvailable(), false)
  await assert.rejects(() => unavailableStore.listProjects(), /keinen lokalen IndexedDB-Speicher/)
  assert(/Speicher ist voll/.test(formatLocalStorageError(quotaErr)))

  console.log(
    'PASS local worksheet store: IndexedDB CRUD, exact Map/task preservation, autosave, future-version safety, tx-complete enforcement, quota/blocked error handling'
  )
}

run().catch(err => {
  console.error(err)
  process.exit(1)
})
