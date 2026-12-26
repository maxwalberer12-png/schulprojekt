const fs = require('node:fs')
const path = require('node:path')
const assert = require('node:assert/strict')
const ts = require('typescript')
const React = require('react')
const { renderToStaticMarkup } = require('react-dom/server')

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
  const load = createLoader({
    'next/navigation': {
      usePathname: () => '/arbeitsblatt',
      useRouter: () => ({ push() {}, refresh() {} }),
      notFound: () => { throw new Error('NEXT_NOT_FOUND') },
    },
  })

  // 1. SSR checks for new studio components
  const ClassDnaDialog = load('components/ClassDnaDialog.tsx').default
  assert.equal(
    renderToStaticMarkup(React.createElement(ClassDnaDialog, { open: false, onClose: () => {}, value: { region: 'BY', defaultGrade: 1, classLabel: '', defaultFont: 'standard', defaultColorMode: 'bw', showSelfCheckSmiley: false, inclusionMode: 'none', parentFooterLang: 'none' }, onSave: () => {} })),
    ''
  )
  const dnaHtml = renderToStaticMarkup(
    React.createElement(ClassDnaDialog, { open: true, onClose: () => {}, value: { region: 'AT', defaultGrade: 3, classLabel: '3b', defaultFont: 'andika', defaultColorMode: 'bw', showSelfCheckSmiley: true, inclusionMode: 'lrs', parentFooterLang: 'ar' }, onSave: () => {} })
  )
  assert(dnaHtml.includes('role="dialog"') && dnaHtml.includes('dir="rtl"'), 'ClassDnaDialog renders RTL preview for Arabic parent footer')

  const ProbearbeitEvaluator = load('components/ProbearbeitEvaluator.tsx').default
  const evalHtml = renderToStaticMarkup(
    React.createElement(ProbearbeitEvaluator, {
      open: true,
      onClose: () => {},
      totalPoints: 24,
      regionId: 'CH',
      tasks: [{ id: 1, type: 'kopfrechnen', title: 'Kopfrechnen', items: [] }],
      onCreateRemedialSheet: () => {},
    })
  )
  assert(evalHtml.includes('Keine Schülernamen') && evalHtml.includes('5-Minuten-Förderblatt'))

  // 2. SSR checks for free utility tools
  const { GradeScaleCalculator } = load('components/site/GradeScaleCalculator.tsx')
  const calcHtml = renderToStaticMarkup(React.createElement(GradeScaleCalculator))
  assert(calcHtml.includes('Note') && calcHtml.includes('24'))

  const { BlankLineaturPrinter } = load('components/site/BlankLineaturPrinter.tsx')
  const lineaturHtml = renderToStaticMarkup(React.createElement(BlankLineaturPrinter))
  assert(lineaturHtml.includes('<svg') && lineaturHtml.includes('Lineatur 1'))

  const { SubstitutePackClient } = load('components/site/SubstitutePackClient.tsx')
  const subHtml = renderToStaticMarkup(React.createElement(SubstitutePackClient))
  assert(subHtml.includes('Station') && subHtml.includes('45 Min.'))

  const { SchoolProposalBuilder } = load('components/site/SchoolProposalBuilder.tsx')
  const propHtml = renderToStaticMarkup(React.createElement(SchoolProposalBuilder, { ownerName: 'Test-Entwurf', ownerAddress: 'Muster', contactEmail: 'test@example.invalid' }))
  assert(propHtml.includes('249,00') && propHtml.includes('Beispielrechnung'))

  // 3. SEO Hub & detail page SSR + sitemap + robots
  const { default: arbeitsblattHub } = load('app/arbeitsblatt/page.tsx')
  const hubHtml = renderToStaticMarkup(React.createElement(arbeitsblattHub))
  assert.equal((hubHtml.match(/<h1[ >]/g) || []).length, 1, '/arbeitsblatt has one h1')

  const { default: schulenPage } = load('app/schulen/page.tsx')
  const schulenHtml = renderToStaticMarkup(React.createElement(schulenPage))
  assert.equal((schulenHtml.match(/<h1[ >]/g) || []).length, 1, '/schulen has one h1')
  assert(!schulenHtml.includes('href="/registrieren"'))

  const detailMod = load('app/arbeitsblatt/[slug]/page.tsx')
  const staticParams = detailMod.generateStaticParams()
  assert(staticParams.length >= 120, 'generateStaticParams emits >=120 topic pages')
  const firstSlug = staticParams[0].slug
  const detailHtml = renderToStaticMarkup(React.createElement(detailMod.default, { params: { slug: firstSlug } }))
  assert.equal((detailHtml.match(/<h1[ >]/g) || []).length, 1, '/arbeitsblatt/[slug] has one h1')
  assert(detailHtml.includes('/dashboard/tool/aufgaben-differenziert?'))

  const { default: sitemap } = load('app/sitemap.ts')
  const mapEntries = sitemap()
  assert(mapEntries.length >= staticParams.length + 10)
  const { default: robots } = load('app/robots.ts')
  const robotsConfig = robots()
  const rulesList = Array.isArray(robotsConfig.rules) ? robotsConfig.rules : [robotsConfig.rules]
  const disallowList = rulesList.flatMap(r => Array.isArray(r.disallow) ? r.disallow : r.disallow ? [r.disallow] : [])
  assert(disallowList.includes('/api/') && disallowList.includes('/konto/'))

  // 4. GDPR Account Export API strictly enforces 401 when unauthenticated
  const prevUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
  const prevKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  process.env.NEXT_PUBLIC_SUPABASE_URL = 'https://example.supabase.co'
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = 'anon-test-key'

  const loadExport = createLoader({
    'next/server': {
      NextResponse: {
        json: (body, init = {}) => ({ status: init.status || 200, headers: new Map(Object.entries(init.headers || {})), json: async () => body }),
      },
    },
    '@/lib/supabase/server': {
      createClient: () => ({ auth: { getUser: async () => ({ data: { user: null }, error: null }) } }),
    },
  })
  const exportRoute = loadExport('app/api/account/export/route.ts')
  const unauthRes = await exportRoute.GET()
  assert.equal(unauthRes.status, 401, '/api/account/export must return 401 for unauthenticated users')

  if (prevUrl === undefined) delete process.env.NEXT_PUBLIC_SUPABASE_URL
  else process.env.NEXT_PUBLIC_SUPABASE_URL = prevUrl
  if (prevKey === undefined) delete process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  else process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = prevKey

  // 5. Service Worker safety check
  const swSrc = fs.readFileSync('public/sw.js', 'utf8')
  assert(swSrc.includes('/api/') && swSrc.includes('/auth/') && swSrc.includes('/konto'))

  console.log(`PASS phase2_routes_utilities (${staticParams.length} static topic pages, SSR tools, /schulen, sitemap/robots, GDPR export 401, SW safety)`)
}

main().catch(err => {
  console.error(err)
  process.exitCode = 1
})
