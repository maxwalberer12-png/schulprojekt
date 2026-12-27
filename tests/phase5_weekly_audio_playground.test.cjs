const fs = require('node:fs')
const path = require('node:path')
const assert = require('node:assert/strict')
const { execFileSync } = require('node:child_process')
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
    const req = (id) => {
      if (id in mocks) return mocks[id]
      if (id.endsWith('.module.css') || id.endsWith('.css')) return { default: {} }
      if (id.startsWith('@/') || id.startsWith('.')) {
        const base = id.startsWith('@/')
          ? path.resolve(id.slice(2))
          : path.resolve(path.dirname(file), id)
        const resolved = ['.tsx', '.ts', '.js', '/index.ts', '/index.tsx', '']
          .map((e) => base + e)
          .find((p) => fs.existsSync(p) && fs.statSync(p).isFile())
        if (resolved) return load(resolved)
      }
      return require(id)
    }
    new Function('require', 'module', 'exports', '__dirname', '__filename', js)(
      req,
      mod,
      mod.exports,
      path.dirname(file),
      file
    )
    return mod.exports
  }
  return load
}

function main() {
  const load = createLoader({
    'next/navigation': {
      usePathname: () => '/werkzeuge/wochenplan',
      useRouter: () => ({ push() {}, refresh() {} }),
      notFound: () => {
        throw new Error('NEXT_NOT_FOUND')
      },
    },
  })

  // 1. lib/weeklyPlan.ts: alle Klassen 1–4 × 3 Presets
  const {
    WEEKLY_PLAN_DAYS,
    WEEKLY_PLAN_PRESETS,
    buildWeeklyPlan,
    getWeeklyPlanTopicOptions,
  } = load('lib/weeklyPlan.ts')

  assert.equal(WEEKLY_PLAN_PRESETS.length, 3, 'Erwartet exakt 3 Wochenplan-Presets')
  for (const grade of [1, 2, 3, 4]) {
    const options = getWeeklyPlanTopicOptions(grade)
    assert(options.length >= 10, `Klasse ${grade}: zu wenige Tausch-Optionen (${options.length})`)
    for (const opt of options) {
      assert(
        opt.generatorHref.startsWith('/dashboard/tool/aufgaben-differenziert?'),
        `Klasse ${grade} Option ${opt.slug}: ungültiger Deep-Link ${opt.generatorHref}`
      )
    }

    for (const preset of WEEKLY_PLAN_PRESETS) {
      const plan = buildWeeklyPlan(grade, preset.id)
      const label = `Klasse ${grade} / ${preset.id}`
      assert(plan.length >= 6 && plan.length <= 8, `${label}: erwartet 6–8 Einträge, bekam ${plan.length}`)

      const seenDaysMandatory = new Set()
      for (const item of plan) {
        assert(WEEKLY_PLAN_DAYS.includes(item.day), `${label}: ungültiger Tag ${item.day}`)
        assert(
          item.taskKind === 'mandatory' || item.taskKind === 'star',
          `${label}: ungültiger taskKind ${item.taskKind}`
        )
        assert(item.minutes > 0, `${label}: minutes muss > 0 sein`)
        assert(item.subject && item.topicTitle && item.slug, `${label}: fehlende Felder`)
        assert(
          item.generatorHref.startsWith('/dashboard/tool/aufgaben-differenziert?'),
          `${label}: ungültiger generatorHref ${item.generatorHref}`
        )
        if (item.taskKind === 'mandatory') {
          seenDaysMandatory.add(item.day)
        }
      }
      assert.equal(seenDaysMandatory.size, 5, `${label}: jeder der 5 Tage braucht 1 Pflichtaufgabe`)

      // Determinismus
      assert.deepEqual(plan, buildWeeklyPlan(grade, preset.id), `${label}: nicht deterministisch`)
    }
  }
  console.log('OK: buildWeeklyPlan & getWeeklyPlanTopicOptions (4 Klassen × 3 Presets)')

  // 2. SSR-Checks: WeeklyPlanBuilder & /werkzeuge/wochenplan
  const { WeeklyPlanBuilder } = load('components/site/WeeklyPlanBuilder.tsx')
  const wpbHtml = renderToStaticMarkup(React.createElement(WeeklyPlanBuilder))
  for (const day of WEEKLY_PLAN_DAYS) {
    assert(wpbHtml.includes(day), `WeeklyPlanBuilder: Tag fehlt: ${day}`)
  }
  assert(wpbHtml.includes('Wochenplan drucken / PDF'), 'WeeklyPlanBuilder: Druck-Button fehlt')
  assert(wpbHtml.includes('/dashboard/tool/aufgaben-differenziert?'), 'WeeklyPlanBuilder: Atelier-Link fehlt')
  assert(wpbHtml.includes('Unterschrift Eltern'), 'WeeklyPlanBuilder: Unterschriftsfeld fehlt')
  assert(wpbHtml.includes('<select'), 'WeeklyPlanBuilder: Themen-Tausch-Select fehlt')
  assert(!wpbHtml.includes('<h1'), 'WeeklyPlanBuilder darf kein eigenes <h1> enthalten')

  const { default: WochenplanPage } = load('app/werkzeuge/wochenplan/page.tsx')
  const pageHtml = renderToStaticMarkup(React.createElement(WochenplanPage))
  assert.equal((pageHtml.match(/<h1[ >]/g) || []).length, 1, '/werkzeuge/wochenplan braucht exakt 1 <h1>')
  assert(pageHtml.includes('5-Tage-Wochenplan'), '/werkzeuge/wochenplan Titel fehlt')
  console.log('OK: WeeklyPlanBuilder & /werkzeuge/wochenplan SSR')

  // 3. SSR-Checks: ClassroomSpeechPlayer (en-GB & de-DE)
  const { ClassroomSpeechPlayer } = load('components/audio/ClassroomSpeechPlayer.tsx')
  const enHtml = renderToStaticMarkup(
    React.createElement(ClassroomSpeechPlayer, {
      lang: 'en-GB',
      title: 'Listening Exercise',
      sentences: ['Open your pencil case.', 'Put the ruler on the desk.'],
    })
  )
  assert(enHtml.includes('en-GB'), 'ClassroomSpeechPlayer en-GB: Sprachlabel fehlt')
  assert(enHtml.includes('Satz 1 von 2'), 'ClassroomSpeechPlayer en-GB: Fortschritt fehlt')
  assert(enHtml.includes('no-print'), 'ClassroomSpeechPlayer en-GB: .no-print fehlt')
  for (const lbl of ['0 s', '2 s', '4 s', '6 s', '0,75×', '1,0×', 'Zurück', 'Abspielen', 'Weiter', 'Stopp']) {
    assert(enHtml.includes(lbl), `ClassroomSpeechPlayer en-GB: Bedienelement fehlt: ${lbl}`)
  }

  const deHtml = renderToStaticMarkup(
    React.createElement(ClassroomSpeechPlayer, {
      lang: 'de-DE',
      title: 'Kurz-Diktat',
      sentences: ['Heute scheint die Sonne.', 'Die Kinder lesen laut vor.', 'Wir üben sauber.'],
      compact: true,
    })
  )
  assert(deHtml.includes('de-DE'), 'ClassroomSpeechPlayer de-DE: Sprachlabel fehlt')
  assert(deHtml.includes('Satz 1 von 3'), 'ClassroomSpeechPlayer de-DE: Fortschritt fehlt')
  assert(deHtml.includes('Kurz-Diktat'), 'ClassroomSpeechPlayer de-DE: Titel fehlt')
  console.log('OK: ClassroomSpeechPlayer (en-GB & de-DE) SSR')

  // 4. SSR-Check: LiveLandingPlayground
  const { LiveLandingPlayground } = load('components/site/LiveLandingPlayground.tsx')
  const pgHtml1 = renderToStaticMarkup(React.createElement(LiveLandingPlayground))
  const pgHtml2 = renderToStaticMarkup(React.createElement(LiveLandingPlayground))
  assert.equal(pgHtml1, pgHtml2, 'LiveLandingPlayground muss deterministisch (SSR-sicher) rendern')
  assert.equal((pgHtml1.match(/<h1[ >]/g) || []).length, 0, 'LiveLandingPlayground darf KEIN <h1> enthalten')
  assert((pgHtml1.match(/<h2[ >]/g) || []).length === 1, 'LiveLandingPlayground sollte <h2> nutzen')
  for (const marker of ['Neu würfeln', 'Schüler', 'Lösung', 'Vollständiges Arbeitsblatt dazu erstellen', '/dashboard/tool/aufgaben-differenziert?']) {
    assert(pgHtml1.includes(marker), `LiveLandingPlayground: erwarteter Text fehlt: ${marker}`)
  }
  console.log('OK: LiveLandingPlayground SSR & Determinismus')

  // 5. scripts/generate-launch-env.mjs --print
  const auditSource = fs.readFileSync(path.resolve('scripts/site-launch-audit.mjs'), 'utf8')
  const reqMatch = auditSource.match(/const required=\[([^\]]+)\]/)
  const confMatch = auditSource.match(/const confirmations=\[([^\]]+)\]/)
  assert(reqMatch, 'Konnte required-Liste in site-launch-audit.mjs nicht finden')
  const requiredKeys = reqMatch[1].split(',').map((s) => s.trim().replace(/^'|'$/g, ''))
  const confirmKeys = confMatch
    ? confMatch[1].split(',').map((s) => s.trim().replace(/^'|'$/g, ''))
    : []

  const envOutput = execFileSync(
    process.execPath,
    ['scripts/generate-launch-env.mjs', '--print'],
    { encoding: 'utf8' }
  )
  for (const key of [...requiredKeys, ...confirmKeys]) {
    assert(envOutput.includes(`${key}=`), `generate-launch-env.mjs --print fehlt Key: ${key}`)
  }
  assert(envOutput.includes('Hetzner'), 'Hetzner-Hinweis fehlt in env template')
  assert(envOutput.includes('CHROME_PATH='), 'PDF/Chromium-Hinweis fehlt in env template')
  console.log(`OK: generate-launch-env.mjs --print (${requiredKeys.length} required + ${confirmKeys.length} confirmations)`)

  // 6. Code-Hygiene (kein Intl.NumberFormat in den neuen Modulen)
  const newFiles = [
    'lib/weeklyPlan.ts',
    'components/site/WeeklyPlanBuilder.tsx',
    'app/werkzeuge/wochenplan/page.tsx',
    'components/audio/ClassroomSpeechPlayer.tsx',
    'components/site/LiveLandingPlayground.tsx',
    'scripts/generate-launch-env.mjs',
  ]
  for (const rel of newFiles) {
    const src = fs.readFileSync(path.resolve(rel), 'utf8')
    assert(!src.includes('Intl.NumberFormat'), `${rel}: darf kein Intl.NumberFormat enthalten`)
    assert(!src.includes('Math.random('), `${rel}: darf kein Math.random() enthalten`)
    if (rel.endsWith('.tsx')) {
      assert(!/<style>\s*\{/.test(src), `${rel}: Inline-<style> muss dangerouslySetInnerHTML nutzen`)
    }
  }
  console.log('OK: Code-Hygiene (kein Intl.NumberFormat, kein Math.random, dangerouslySetInnerHTML)')
  console.log('\nALLE TESTS IN phase5_weekly_audio_playground.test.cjs BESTANDEN.')
}

main()
