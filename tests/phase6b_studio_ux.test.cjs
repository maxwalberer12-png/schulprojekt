'use strict'

const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const ts = require('typescript')
const React = require('react')
const { renderToStaticMarkup } = require('react-dom/server')

const ROOT = path.resolve(__dirname, '..')

const moduleCache = new Map()
function loadTs(relPath) {
  const full = path.resolve(ROOT, relPath)
  if (moduleCache.has(full)) return moduleCache.get(full).exports
  const src = fs.readFileSync(full, 'utf8')
  const { outputText } = ts.transpileModule(src, {
    fileName: full,
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2020,
      jsx: ts.JsxEmit.ReactJSX,
      esModuleInterop: true,
    },
  })
  const mod = { exports: {} }
  moduleCache.set(full, mod)
  const localRequire = (spec) => {
    if (spec.startsWith('@/')) {
      const base = path.join(ROOT, spec.slice(2))
      for (const ext of ['.ts', '.tsx', '/index.ts', '/index.tsx']) {
        if (fs.existsSync(base + ext)) return loadTs(path.relative(ROOT, base + ext))
      }
      return require(base)
    }
    if (spec.startsWith('./') || spec.startsWith('../')) {
      const base = path.resolve(path.dirname(full), spec)
      for (const ext of ['', '.ts', '.tsx', '/index.ts', '/index.tsx']) {
        if (fs.existsSync(base + ext) && fs.statSync(base + ext).isFile()) {
          return loadTs(path.relative(ROOT, base + ext))
        }
      }
    }
    if (spec === 'next/navigation') {
      return { useRouter: () => ({ push: () => {} }), usePathname: () => '/dashboard' }
    }
    return require(spec)
  }
  const fn = new Function('require', 'module', 'exports', '__filename', '__dirname', outputText)
  fn(localRequire, mod, mod.exports, full, path.dirname(full))
  return mod.exports
}

// 1. Design tokens in globals.css & dashboard-theme.css
const globals = fs.readFileSync(path.join(ROOT, 'app/globals.css'), 'utf8')
assert(globals.includes('--atelier-bg: #f4f1ea'), 'globals.css missing --atelier-bg token')
assert(globals.includes('--atelier-accent: #1d3c6a'), 'globals.css missing --atelier-accent token')
assert(globals.includes('--atelier-correction: #b83724'), 'globals.css missing --atelier-correction token')
const theme = fs.readFileSync(path.join(ROOT, 'app/dashboard-theme.css'), 'utf8')
assert(theme.includes('--atelier-surface-elevated: #181e29'), 'dashboard-theme.css missing dark elevated surface token')

// 2. CommandPalette data & filtering
const cpMod = loadTs('components/dashboard/CommandPalette.tsx')
const all = cpMod.buildCommandPaletteItems()
assert(all.length >= 135, `Expected 135+ command items (tools + 128 topics), got ${all.length}`)
const defaultList = cpMod.filterCommandPaletteItems(all, '')
assert(defaultList.some(i => i.href === '/werkzeuge/korrektur'), 'Default commands must include /werkzeuge/korrektur')
assert(defaultList.some(i => i.href === '/lernraum'), 'Default commands must include /lernraum')
assert(defaultList.some(i => i.href === '/werkzeuge/wochenplan'), 'Default commands must include /werkzeuge/wochenplan')

const filtered = cpMod.filterCommandPaletteItems(all, 'kahoot')
assert(filtered.length > 0 && filtered[0].href === '/lernraum', 'Searching kahoot should surface /lernraum')
const filteredCorr = cpMod.filterCommandPaletteItems(all, 'diktat')
assert(filteredCorr.some(i => i.href === '/werkzeuge/korrektur'), 'Searching diktat should surface /werkzeuge/korrektur')

// 3. CommandPalette SSR accessibility
const openHtml = renderToStaticMarkup(React.createElement(cpMod.CommandPalette, { open: true, onClose: () => {} }))
assert(openHtml.includes('role="dialog"') && openHtml.includes('aria-modal="true"'), 'CommandPalette must render accessible dialog')
assert(openHtml.includes('data-command-palette="true"'), 'CommandPalette missing data attribute')
const closedHtml = renderToStaticMarkup(React.createElement(cpMod.CommandPalette, { open: false, onClose: () => {} }))
assert.equal(closedHtml, '', 'Closed CommandPalette must render nothing')

// 4. Toolbar structured zones & preserved contracts
const toolbarMod = loadTs('components/ArbeitsblattToolbar.tsx')
const baseProps = {
  totalPagesCount: 2,
  viewTab: 'student',
  setViewTab: () => {},
  colorMode: 'color',
  setColorMode: () => {},
  printBoth: false,
  setPrintBoth: () => {},
  handlePrint: () => {},
  handleExportDocx: () => {},
  handleExportServerPdf: () => {},
  isMathSheet: true,
  mathPrintCheck: { ready: true, errors: [] },
  showNotenraster: false,
  onNotenrasterChange: () => {},
  foldSolutionStrip: false,
  setFoldSolutionStrip: () => {},
  qrSelfCheck: false,
  setQrSelfCheck: () => {},
  onShareWorksheet: () => {},
  tripletTier: null,
  onTripletTierChange: () => {},
  onBuildBatchPacket: () => null,
  onOpenBatchPacket: () => {},
  onOpenCorrection: () => {},
  onOpenLiveRoom: () => {},
  printFormat: 'a4',
  setPrintFormat: () => {},
  setSmartboardOpen: () => {},
  zoomMode: 'fit-width',
  setZoomMode: () => {},
  zoomScale: 0.85,
  customScale: 1,
  setCustomScale: () => {},
  zoomIn: () => {},
  zoomOut: () => {},
}
const tbHtml = renderToStaticMarkup(React.createElement(toolbarMod.ArbeitsblattToolbar, baseProps))
assert(tbHtml.includes('data-toolbar-zone="primary"'), 'Toolbar must expose primary zone')
assert(tbHtml.includes('data-toolbar-zone="controls"'), 'Toolbar must expose controls zone')
assert(tbHtml.includes('data-toolbar-card="view-format"'), 'Toolbar must render view-format card')
assert(tbHtml.includes('data-toolbar-card="differentiation"'), 'Toolbar must render differentiation card')
assert(tbHtml.includes('data-open-correction-btn="true"'), 'Toolbar must render Korrektur bridge when provided')
assert(tbHtml.includes('data-open-liveroom-btn="true"'), 'Toolbar must render Live-Raum bridge when provided')
assert(tbHtml.includes('data-print-current-sheet'), 'Toolbar must preserve print button selector')

// 5. DashboardShell wires CommandPalette + Cmd+K
const shellSrc = fs.readFileSync(path.join(ROOT, 'components/dashboard/DashboardShell.tsx'), 'utf8')
assert(shellSrc.includes('CommandPalette'), 'DashboardShell must mount CommandPalette')
assert(shellSrc.includes("data-command-palette-trigger=\"true\""), 'DashboardShell must expose search trigger')
assert(shellSrc.includes("event.key.toLowerCase() === 'k'"), 'DashboardShell must handle Cmd/Ctrl+K')

console.log(`PASS phase6b_studio_ux: Atelier tokens, CommandPalette (${all.length} items), structured Toolbar zones & DashboardShell shortcut`)
