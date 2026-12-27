const fs = require('node:fs'), path = require('node:path'), assert = require('node:assert/strict')
const ts = require('typescript'), React = require('react'), { renderToStaticMarkup } = require('react-dom/server')

// Transpile TypeScript file on-the-fly, transforming JSX to standard React JSX while removing 'jsx' and 'global' boolean attributes from <style>
function loadComponent(filePath) {
  const sourceText = fs.readFileSync(filePath, 'utf8')
  const sourceFile = ts.createSourceFile(filePath, sourceText, ts.ScriptTarget.ES2020, true, ts.ScriptKind.TSX)

  function transformer(context) {
    return (rootNode) => {
      function visit(node) {
        if (ts.isJsxAttribute(node)) {
          const name = node.name.text
          if (name === 'jsx' || name === 'global') {
            return undefined // strip jsx and global attributes
          }
        }
        return ts.visitEachChild(node, visit, context)
      }
      return ts.visitNode(rootNode, visit)
    }
  }

  const transformed = ts.transform(sourceFile, [transformer])
  const printer = ts.createPrinter()
  const transformedSource = printer.printFile(transformed.transformed[0])

  const result = ts.transpileModule(transformedSource, {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      jsx: ts.JsxEmit.ReactJSX,
      target: ts.ScriptTarget.ES2020,
      esModuleInterop: true
    }
  })

  const m = { exports: {} }
  const localRequire = (id) => {
    if (id.startsWith('.')) {
      const base = path.resolve(path.dirname(filePath), id)
      for (const candidate of [base, base + '.tsx', base + '.ts', base + '.js', path.join(base, 'index.tsx'), path.join(base, 'index.ts')]) {
        if (fs.existsSync(candidate) && fs.statSync(candidate).isFile()) {
          return loadComponent(candidate)
        }
      }
    }
    return require(id)
  }
  const fn = new Function('require', 'module', 'exports', result.outputText)
  fn(localRequire, m, m.exports)
  return m.exports
}

const compPath = path.resolve(__dirname, '../components/GeneratorWorkspace.tsx')
const { BlankWorksheet, GeneratorWorkspaceStyles } = loadComponent(compPath)

// 1. SSR test for BlankWorksheet
const blankMarkup = renderToStaticMarkup(React.createElement(BlankWorksheet))
assert(blankMarkup.includes('aria-label="Leeres DIN-A4-Blatt"'), 'BlankWorksheet must have accessible label')
assert(blankMarkup.includes('data-blank-a4'), 'BlankWorksheet must have data-blank-a4 attribute')
assert(blankMarkup.includes('bg-white'), 'Canvas must be white')
assert(blankMarkup.includes('width:0') || blankMarkup.includes('width:0px') || blankMarkup.includes('width: 0'), 'Initial SSR dimensions must be 0')
assert(blankMarkup.includes('height:0') || blankMarkup.includes('height:0px') || blankMarkup.includes('height: 0'), 'Initial SSR dimensions must be 0')

// Shell surface assertion: stone-50 (#fafaf9) or zinc-100 (#f4f4f5)
assert(blankMarkup.includes('bg-stone-50') || blankMarkup.includes('bg-zinc-100'), 'BlankWorksheet container surface must be stone-50 or zinc-100 (not slate-100)')
assert(!blankMarkup.includes('bg-slate-100'), 'BlankWorksheet must not use legacy slate-100')

// 2. SSR test for GeneratorWorkspaceStyles
const stylesMarkup = renderToStaticMarkup(React.createElement(GeneratorWorkspaceStyles))
assert(stylesMarkup.startsWith('<style>'), 'GeneratorWorkspaceStyles must render a style element')

// Neutral tokens in styles
assert(stylesMarkup.includes('border: 1px solid #e5e5e5') || stylesMarkup.includes('border: 1px solid #e4e4e7') || stylesMarkup.includes('border: 1px solid #d4d4d8') || stylesMarkup.includes('border: 1px solid #d6d3d1') || stylesMarkup.includes('border: 1px solid #e7e5e4'), 'Preview extras must use neutral border token (zinc/stone/neutral) instead of #cbd5e1')
assert(!stylesMarkup.includes('#cbd5e1'), 'Styles must not use slate border #cbd5e1')

// Scoped focus-visible outline
assert(stylesMarkup.includes('.generator-workspace :focus-visible { outline: 2px solid #2563eb; outline-offset: 2px; }'), 'Workspace keyboard focus must retain a scoped visible outline and offset')

// Grid layout contract 280-340px
assert(stylesMarkup.includes('grid-template-columns: minmax(280px, 340px) minmax(0, 1fr)'), 'Must preserve 280-340px desktop grid')
// Mobile stacking contract
assert(stylesMarkup.includes('grid-template-columns: minmax(0, 1fr)'), 'Must preserve mobile grid-template-columns')
assert(stylesMarkup.includes('grid-template-rows: minmax(150px, 35%) minmax(0, 1fr)'), 'Must preserve mobile grid-template-rows')

// Independent scroll contract
assert(stylesMarkup.includes('.generator-settings { grid-column: auto !important; overflow: auto; overscroll-behavior: contain; min-height: 0; }'), 'Must preserve generator-settings scroll')

// Print contract (HTML entity encoded > as &gt; in React SSR)
const renderedCss = stylesMarkup.replaceAll('&gt;', '>')
assert.match(renderedCss, /@media print\s*\{\s*\.generator-workspace, \.generator-columns, \.generator-output, \.generator-output > div, \.worksheet-preview-layout, \.worksheet-viewport \{ height: auto !important; overflow: visible !important; display: block !important; \}\s*\}/, 'Must preserve exact print selectors and declarations')
assert(renderedCss.includes('@media (max-width: 767px)'), 'Mobile stacking must retain its existing breakpoint')

console.log('PASS generator_workspace_shell.test.cjs: SSR, neutral tokens, focus-visible, layout & print contracts verified.')
