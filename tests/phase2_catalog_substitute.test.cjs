const fs = require('node:fs')
const path = require('node:path')
const assert = require('node:assert/strict')
const ts = require('typescript')

function createLoader() {
  const cache = new Map()
  function load(file) {
    file = path.resolve(file)
    if (cache.has(file)) return cache.get(file).exports
    const mod = { exports: {} }
    cache.set(file, mod)
    const js = ts.transpileModule(fs.readFileSync(file, 'utf8'), {
      compilerOptions: {
        module: ts.ModuleKind.CommonJS,
        esModuleInterop: true,
        target: ts.ScriptTarget.ES2020,
      },
    }).outputText
    const req = id => {
      if (id.startsWith('@/') || id.startsWith('.')) {
        const base = id.startsWith('@/')
          ? path.resolve(id.slice(2))
          : path.resolve(path.dirname(file), id)
        const resolved = ['.ts', '.tsx', '.js', '/index.ts', '']
          .map(ext => base + ext)
          .find(p => fs.existsSync(p) && fs.statSync(p).isFile())
        if (resolved) return load(resolved)
      }
      return require(id)
    }
    const fn = new Function('require', 'module', 'exports', '__dirname', '__filename', js)
    fn(req, mod, mod.exports, path.dirname(file), file)
    return mod.exports
  }
  return load
}

function parseDeInt(str) {
  return Number.parseInt(str.replace(/\./g, '').trim(), 10)
}

function parseDeDecimal(str) {
  return Number.parseFloat(str.replace(/\./g, '').replace(',', '.').trim())
}

function verifyMathItem(item, context) {
  const { prompt, answer } = item
  assert.ok(!prompt.includes('*') && !prompt.includes('/'), `${context}: Verbotenes Zeichen in Prompt: ${prompt}`)
  assert.ok(!answer.includes('*') && !answer.includes('/'), `${context}: Verbotenes Zeichen in Answer: ${answer}`)

  let m
  // Verliebte Zahlen: a + ___ = 10
  if ((m = prompt.match(/^(\d+)\s+\+\s+___\s+=\s+10$/))) {
    const expected = 10 - Number.parseInt(m[1], 10)
    assert.equal(parseDeInt(answer), expected, `${context}: ${prompt} => erwartet ${expected}, bekam ${answer}`)
    return
  }
  // Addition: a + b = ___
  if ((m = prompt.match(/^([\d.]+)\s+\+\s+([\d.]+)\s+=\s+___$/))) {
    const expected = parseDeInt(m[1]) + parseDeInt(m[2])
    assert.equal(parseDeInt(answer), expected, `${context}: ${prompt} => erwartet ${expected}, bekam ${answer}`)
    return
  }
  // Subtraktion: a - b = ___
  if ((m = prompt.match(/^([\d.]+)\s+-\s+([\d.]+)\s+=\s+___$/))) {
    const expected = parseDeInt(m[1]) - parseDeInt(m[2])
    assert.ok(expected >= 0, `${context}: negatives Ergebnis in ${prompt}`)
    assert.equal(parseDeInt(answer), expected, `${context}: ${prompt} => erwartet ${expected}, bekam ${answer}`)
    return
  }
  // Multiplikation: a · b = ___
  if ((m = prompt.match(/^([\d.]+)\s+·\s+([\d.]+)\s+=\s+___$/))) {
    const expected = parseDeInt(m[1]) * parseDeInt(m[2])
    assert.equal(parseDeInt(answer), expected, `${context}: ${prompt} => erwartet ${expected}, bekam ${answer}`)
    return
  }
  // Division: a : b = ___
  if ((m = prompt.match(/^([\d.]+)\s+:\s+([\d.]+)\s+=\s+___$/))) {
    const dividend = parseDeInt(m[1])
    const divisor = parseDeInt(m[2])
    assert.equal(dividend % divisor, 0, `${context}: Division nicht glatt: ${prompt}`)
    const expected = dividend / divisor
    assert.equal(parseDeInt(answer), expected, `${context}: ${prompt} => erwartet ${expected}, bekam ${answer}`)
    return
  }
  // Einheiten-Umrechnen
  if ((m = prompt.match(/^([\d,]+)\s+(km|m|kg|€)\s+=\s+___\s+(m|cm|g|ct)$/))) {
    const val = parseDeDecimal(m[1])
    const from = m[2]
    const to = m[3]
    const factors = { 'km:m': 1000, 'm:cm': 100, 'kg:g': 1000, '€:ct': 100 }
    const factor = factors[`${from}:${to}`]
    assert.ok(factor, `${context}: Unbekannte Umrechnung ${from} -> ${to}`)
    const expectedNum = Math.round(val * factor)
    const am = answer.match(/^([\d.]+)\s+(m|cm|g|ct)$/)
    assert.ok(am, `${context}: Unerwartetes Einheiten-Antwortformat: ${answer}`)
    assert.equal(am[2], to, `${context}: Falsche Zieleinheit in ${answer}`)
    assert.equal(parseDeInt(am[1]), expectedNum, `${context}: ${prompt} => erwartet ${expectedNum} ${to}, bekam ${answer}`)
    return
  }

  assert.fail(`${context}: Unbekanntes Mathe-Aufgabenformat: ${prompt}`)
}

const load = createLoader()
const catalogMod = load('lib/site/publicCatalog.ts')
const substituteMod = load('lib/substitutePack.ts')

const {
  PUBLIC_TOPIC_CATALOG,
  getPublicTopicBySlug,
  getPublicTopicsBySubject,
  getPublicTopicStats,
  toSlug,
} = catalogMod
const { buildSubstitutePack } = substituteMod

// 1. toSlug prüfen
assert.equal(toSlug('Äpfel, Öl & Übungen für Spaß!'), 'aepfel-oel-uebungen-fuer-spass')
assert.ok(toSlug('a'.repeat(120)).length <= 64)
assert.equal(toSlug('   ---   '), 'thema')

// 2. PUBLIC_TOPIC_CATALOG prüfen
assert.ok(PUBLIC_TOPIC_CATALOG.length > 100, `Erwartet >100 Einträge, bekam ${PUBLIC_TOPIC_CATALOG.length}`)
const stats = getPublicTopicStats()
assert.equal(stats.total, PUBLIC_TOPIC_CATALOG.length)
assert.ok(stats.mathe >= 50, `mathe >= 50 erwartet, bekam ${stats.mathe}`)
assert.ok(stats.deutsch >= 30, `deutsch >= 30 erwartet, bekam ${stats.deutsch}`)
assert.ok(stats.hsu >= 20, `hsu >= 20 erwartet, bekam ${stats.hsu}`)
assert.ok(stats.englisch >= 12, `englisch >= 12 erwartet, bekam ${stats.englisch}`)

const seenSlugs = new Set()
for (const entry of PUBLIC_TOPIC_CATALOG) {
  assert.ok(!seenSlugs.has(entry.slug), `Doppelter Slug gefunden: ${entry.slug}`)
  seenSlugs.add(entry.slug)
  assert.match(entry.slug, /^[a-z0-9-]+$/, `Ungültiger Slug: ${entry.slug}`)
  assert.ok(entry.slug.length <= 64, `Slug zu lang: ${entry.slug}`)
  assert.ok(entry.title.trim().length > 0, `Leerer Titel bei ${entry.slug}`)
  assert.ok(entry.shortDescription.trim().length > 0, `Leere Beschreibung bei ${entry.slug}`)
  assert.ok(entry.deepLink.startsWith('/dashboard/tool/aufgaben-differenziert?'), `Ungültiger Deep-Link: ${entry.deepLink}`)
  const qs = new URLSearchParams(entry.deepLink.split('?')[1])
  assert.ok(qs.get('fach'), `fach fehlt in ${entry.deepLink}`)
  assert.ok(qs.get('klasse'), `klasse fehlt in ${entry.deepLink}`)
  assert.ok(qs.get('topic'), `topic fehlt in ${entry.deepLink}`)
  assert.equal(getPublicTopicBySlug(entry.slug)?.topicId, entry.topicId)
}

assert.equal(getPublicTopicBySlug('nicht-vorhanden-xyz'), undefined)
assert.equal(getPublicTopicsBySubject().length, PUBLIC_TOPIC_CATALOG.length)
assert.equal(getPublicTopicsBySubject('mathe').length, stats.mathe)
assert.equal(getPublicTopicsBySubject('deutsch').length, stats.deutsch)
assert.equal(getPublicTopicsBySubject('hsu').length, stats.hsu)
assert.equal(getPublicTopicsBySubject('englisch').length, stats.englisch)

// 3. buildSubstitutePack für alle 8 Kombinationen prüfen
const grades = [1, 2, 3, 4]
const durations = [45, 90]

for (const grade of grades) {
  for (const duration of durations) {
    const packA = buildSubstitutePack(grade, duration, 1)
    const packB = buildSubstitutePack(grade, duration, 1)
    const packOther = buildSubstitutePack(grade, duration, 7)

    // Determinismus
    assert.deepStrictEqual(packA, packB, `Nicht deterministisch für Kl. ${grade} / ${duration} Min.`)

    // Grundstruktur
    assert.equal(packA.grade, grade)
    assert.equal(packA.duration, duration)
    assert.equal(packA.overviewSteps.length, 3, `Erwartet 3 overviewSteps bei Kl. ${grade}/${duration}`)
    assert.equal(packA.stations.length, 3, `Erwartet 3 Stationen bei Kl. ${grade}/${duration}`)
    assert.deepStrictEqual(packA.stations.map(s => s.number), [1, 2, 3])

    for (const station of packA.stations) {
      assert.ok(station.items.length > 0, `Leere Station ${station.number} bei Kl. ${grade}/${duration}`)
      assert.ok(
        station.deepLink.startsWith('/dashboard/tool/aufgaben-differenziert?'),
        `Ungültiger Deep-Link in Station ${station.number}: ${station.deepLink}`
      )
      for (const item of station.items) {
        assert.ok(item.prompt.trim().length > 0, `Leerer Prompt in Station ${station.number}`)
        assert.ok(item.answer.trim().length > 0, `Leere Antwort in Station ${station.number}`)
      }
    }

    // Variation bei anderem Seed (Mathe-Aufgaben)
    assert.notDeepStrictEqual(
      packA.stations[0].items.map(i => i.prompt),
      packOther.stations[0].items.map(i => i.prompt),
      `Keine Variation bei anderem Seed für Kl. ${grade}/${duration}`
    )

    // Unabhängige Mathe-Nachrechnung für mehrere Seeds
    for (const seed of [1, 2, 7, 42]) {
      const p = buildSubstitutePack(grade, duration, seed)
      p.stations[0].items.forEach((item, idx) => {
        verifyMathItem(item, `Kl.${grade}/${duration}m/seed=${seed}/#${idx + 1}`)
      })
    }
  }
}

console.log(
  `OK: phase2_catalog_substitute (${stats.total} Themen: M=${stats.mathe}, D=${stats.deutsch}, HSU=${stats.hsu}, E=${stats.englisch}; 8 Vertretungspakete x 4 Seeds verifiziert)`
)
