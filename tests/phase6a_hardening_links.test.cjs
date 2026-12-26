'use strict'

const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')

const ROOT = path.resolve(__dirname, '..')
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8')

// 1. Validate ALL 13 LiveLandingPlayground deep links against real curriculum registries
const playground = read('components/site/LiveLandingPlayground.tsx')
const mathReg = read('lib/curriculum/mathe/mathTaskRegistry.ts')
const deReg = read('lib/curriculum/deutsch/deutsch.ts')
const hsuReg = read('lib/curriculum/sachunterricht/hsu.ts')
const enReg = read('lib/curriculum/englisch/englisch.ts')

const links = [...playground.matchAll(/buildDeepLink\('([^']+)',\s*[^,]+,\s*'([^']+)',\s*\[([^\]]*)\]/g)]
assert.equal(links.length, 13, `Expected 13 LiveLandingPlayground deep links, found ${links.length}`)

for (const m of links) {
  const [, subj, topic, cardsRaw] = m
  const cards = [...cardsRaw.matchAll(/'([^']+)'/g)].map(x => x[1])
  if (subj === 'Mathematik') {
    assert(mathReg.includes(`id: '${topic}'`), `Missing Math topic in registry: ${topic}`)
    const blockStart = mathReg.indexOf(`id: '${topic}'`)
    const blockEnd = mathReg.indexOf("id: 'k", blockStart + 10)
    const block = mathReg.slice(blockStart, blockEnd === -1 ? mathReg.length : blockEnd)
    for (const card of cards) {
      assert(block.includes(`'${card}'`), `Card '${card}' not valid for Math topic '${topic}'`)
    }
  } else if (subj === 'Deutsch') {
    assert(deReg.includes(`id: '${topic}'`), `Missing Deutsch topic in registry: ${topic}`)
    const blockStart = deReg.indexOf(`id: '${topic}'`)
    const blockEnd = deReg.indexOf("id: 'k", blockStart + 10)
    const block = deReg.slice(blockStart, blockEnd === -1 ? deReg.length : blockEnd)
    for (const card of cards) {
      assert(block.includes(`'${card}'`), `Card '${card}' not valid for Deutsch topic '${topic}'`)
    }
  } else if (subj === 'Sachunterricht (HSU)') {
    assert(hsuReg.includes(`id:'${topic}'`) || hsuReg.includes(`id: '${topic}'`), `Missing HSU topic: ${topic}`)
    const blockStart = hsuReg.indexOf(`id:'${topic}'`)
    const blockEnd = hsuReg.indexOf('},', blockStart)
    const block = hsuReg.slice(blockStart, blockEnd === -1 ? hsuReg.length : blockEnd)
    for (const card of cards) {
      assert(block.includes(`'${card}'`), `Card '${card}' not valid for HSU topic '${topic}'`)
    }
  } else if (subj === 'Englisch') {
    assert(enReg.includes(`'${topic}'`) || enReg.includes(`"${topic}"`), `Missing English topic: ${topic}`)
  } else {
    assert.fail(`Unexpected subject: ${subj}`)
  }
}

// 2. Security headers: Permissions-Policy + CSP in next.config.mjs
const nextConfig = read('next.config.mjs')
assert(nextConfig.includes('camera=(self), microphone=(self), geolocation=()'), 'Permissions-Policy must allow self camera & microphone')
assert(nextConfig.includes('Content-Security-Policy'), 'next.config.mjs must set Content-Security-Policy')
assert(nextConfig.includes("object-src 'none'"), 'CSP must disallow plugins (object-src none)')
assert(nextConfig.includes("frame-ancestors 'self'"), 'CSP must restrict frame-ancestors')

// 3. Textbook scan: EU-first Mistral Pixtral + sharp EXIF stripping + top-level UI parse
const scanRoute = read('app/api/textbook-scan/route.ts')
assert(scanRoute.includes("import sharp from 'sharp'"), 'textbook-scan must import sharp for EXIF stripping')
assert(scanRoute.includes('stripExifAndNormalize'), 'textbook-scan must strip EXIF/GPS before sending image')
assert(scanRoute.includes('https://api.mistral.ai/v1/chat/completions'), 'textbook-scan must prefer EU Mistral Pixtral')
assert(scanRoute.includes("ALLOW_US_VISION_FALLBACK === 'true'"), 'US vision endpoints must require explicit opt-in')
const mistralPos = scanRoute.indexOf('MISTRAL_API_KEY')
const openAiPos = scanRoute.indexOf('OPENAI_API_KEY')
assert(mistralPos > 0 && openAiPos > mistralPos, 'MISTRAL_API_KEY must be checked before OPENAI_API_KEY')

const assistantPanel = read('components/dashboard/WorksheetAssistantPanel.tsx')
assert(assistantPanel.includes('const payload = (data?.result ?? data)'), 'Assistant panel must handle top-level textbook-scan JSON')

// 4. /api/generate hardening
const genRoute = read('app/api/generate/route.ts')
assert(genRoute.includes('hasSupabaseConfig()'), '/api/generate must guard missing Supabase config')
assert(genRoute.includes('consumeGenerateRateLimit(user.id)'), '/api/generate must enforce per-user rate limit')
assert(genRoute.includes('ACTIVE_TOOL_IDS.has(toolId)'), '/api/generate must block hidden legacy tools')

// 5. Offline local fonts, Wochenplan link, dynamic DACH curriculum label & updated English README
const layout = read('app/layout.tsx')
assert(!layout.includes('next/font/google'), 'app/layout.tsx must not rely on next/font/google')
const globalsCss = read('app/globals.css')
assert(globalsCss.includes("url('/site/fonts/manrope.ttf')"), 'globals.css must load local Manrope font')
assert(globalsCss.includes("url('/site/fonts/newsreader.ttf')"), 'globals.css must load local Newsreader font')

const shell = read('components/dashboard/DashboardShell.tsx')
assert(shell.includes("'/dashboard/werkzeug/wochenplan'") || shell.includes("'/werkzeuge/wochenplan'"), 'DashboardShell must link wochenplan')
assert(!shell.includes("'Grundschul-Werkstatt · LehrplanPLUS Bayern'"), 'DashboardShell header must use dynamic regional curriculum label')

const toolbar = read('components/ArbeitsblattToolbar.tsx')
assert(!toolbar.includes('nach bayerischem LehrplanPLUS'), 'Toolbar subtitle must not hardcode Bavaria')

const enReadme = read('faecher/englisch/README.md')
assert(!enReadme.includes('Noch kein eigener lokaler Generator-/Rendererbestand'), 'English README header must reflect real local implementation')

console.log('PASS phase6a_hardening_links: 13/13 deep links, EU vision + EXIF strip, CSP/Permissions-Policy, /api/generate guards, local fonts & docs')
