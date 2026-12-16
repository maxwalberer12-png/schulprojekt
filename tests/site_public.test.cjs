const fs = require('node:fs'), path = require('node:path'), assert = require('node:assert/strict')
const ts = require('typescript'), React = require('react'), {renderToStaticMarkup} = require('react-dom/server')
const cache = new Map()
function load(file) {
  file = path.resolve(file)
  if(cache.has(file)) return cache.get(file).exports
  const m = {exports:{}}; cache.set(file,m)
  const output = ts.transpileModule(fs.readFileSync(file,'utf8'), {compilerOptions:{module:ts.ModuleKind.CommonJS,jsx:ts.JsxEmit.ReactJSX,esModuleInterop:true}}).outputText
  const req = id => {
    if(id.endsWith('.module.css')) return {default:{root:'site-root',wrap:'wrap'}}
    if(id.startsWith('@/') || id.startsWith('.')) {
      const base = id.startsWith('@/') ? path.resolve(id.slice(2)) : path.resolve(path.dirname(file),id)
      return load(['.tsx','.ts',''].map(e=>base+e).find(p=>fs.existsSync(p)))
    }
    return require(id)
  }
  new Function('require','module','exports',output)(req,m,m.exports); return m.exports
}
const {PublicPage} = load('components/site/PublicPage.tsx')
for(const slug of ['start','funktionen','beispiele','preise','hilfe','kontakt','impressum','datenschutz','nutzungsbedingungen']) {
  const html = renderToStaticMarkup(React.createElement(PublicPage,{slug}))
  assert.equal((html.match(/<h1[ >]/g)||[]).length,1,slug+' has one title')
  assert(html.includes('site-root')); assert(html.includes('/dashboard/tool/aufgaben-differenziert'))
  for(const href of ['/funktionen','/beispiele','/preise','/hilfe','/kontakt','/impressum','/datenschutz','/nutzungsbedingungen','/login']) assert(html.includes('href="'+href+'"'),href)
  if(['impressum','datenschutz','nutzungsbedingungen'].includes(slug)) assert(html.includes('ENTWURF'))
}
const startHtml = renderToStaticMarkup(React.createElement(PublicPage,{slug:'start'}))
assert(startHtml.includes('Ohne Anmeldung ausprobieren') && startHtml.includes('Drucken &amp; PDF mit Konto'), 'Explain guest creation and signed-in export before entering generator')
assert(/href="\/login"[^>]*>Anmelden/.test(startHtml.match(/<header[\s\S]*?<\/header>/)?.[0] || ''), 'Sign in must be visible in the top navigation')
assert(startHtml.includes('src="/site/demo/compact-student.png"'), 'Hero SSR shows a genuine generator export, not a constructed replacement')
assert(startHtml.includes('href="/site/demo/compact-student.pdf"'), 'The currently shown original PDF is available without JavaScript')
assert(startHtml.includes('Beispielvorschau · vorbereitete Originalausgaben'))
const manifest=JSON.parse(fs.readFileSync('public/site/demo/manifest.json','utf8'))
assert.equal(manifest.exports.length,4)
assert.equal(new Set(manifest.exports.map(e=>e.taskSignature)).size,1)
const crypto=require('node:crypto')
for(const e of manifest.exports){assert.equal(crypto.createHash('sha256').update(fs.readFileSync('public/site/demo/'+e.pdf)).digest('hex'),e.sha256);assert.equal(e.pageCount,1)}
const examplesHtml=renderToStaticMarkup(React.createElement(PublicPage,{slug:'beispiele'}))
assert(examplesHtml.includes('src="/site/mathematik-klasse1-beispiel.png"')&&examplesHtml.includes('href="/site/mathematik-klasse1-beispiel.pdf"'),'Existing original example preserved on examples route')
require('./site_polish.test.cjs')
console.log('PASS public SSR: navigation, routes, drafts, real worksheet export and direct sign-in')
