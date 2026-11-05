// TASK-029: LehrplanPLUS D3/4 4.3/4.4, live geprüft 05.11.2026.
// https://www.lehrplanplus.bayern.de/fachlehrplan/grundschule/3/deutsch
// Klassenverteilung und Korpus sind Produktentscheidungen, keine Vollabdeckung.
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const ts = require('typescript')
const Module = require('node:module')
const originalResolve = Module._resolveFilename
Module._resolveFilename = function (name, ...args) {
  return originalResolve.call(this, name.startsWith('@/') ? path.join(process.cwd(), name.slice(2)) : name, ...args)
}
require.extensions['.ts'] = (mod, filename) => mod._compile(ts.transpileModule(fs.readFileSync(filename, 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } }).outputText, filename)
const g = require('../lib/generators/deutsch/deutschGenerator4Klasse.ts')
// Testeigener Sollbestand, nicht aus Generator-/Wortlisten importiert.
const dasCases = [
  ['Ich habe im Fenster gesehen, _____ das Licht noch brannte.', 'dass', 'Konjunktion'],
  ['_____ alte Fahrrad, das im Schuppen steht, gehört meinem Opa.', 'das', 'Artikel'],
  ['Das Buch, _____ auf dem Tisch liegt, ist fesselnd.', 'das', 'Relativpronomen'],
  ['Es ist wichtig, _____ alle Kinder beim Wandertag festes Schuhwerk tragen.', 'dass', 'Konjunktion'],
  ['Der Hund frisst _____ Futter, das ihm die Bäuerin gibt.', 'das', 'Artikel'],
  ['Ich hoffe sehr, _____ das Wetter am Wochenende sonnig und warm bleibt.', 'dass', 'Konjunktion'],
  ['_____ Rätsel, das wir gestern gelöst haben, war ziemlich knifflig.', 'das', 'Artikel'],
  ['Weißt du schon, _____ Paul am Samstag seinen Geburtstag im Schwimmbad feiert?', 'dass', 'Konjunktion'],
  ['Das Geschenk, _____ Mia ausgepackt hat, gefällt ihr riesig.', 'das', 'Relativpronomen'],
  ['Sie versprach ihrer Freundin, _____ sie ihr beim Aufräumen helfen wird.', 'dass', 'Konjunktion'],
  ['Ich glaube fest daran, _____ wir das Fußballturnier gewinnen werden.', 'dass', 'Konjunktion'],
  ['_____ kleine Kaninchen hüpft fröhlich über die saftige Wiese.', 'das', 'Artikel'],
  ['Der Lehrer freute sich darüber, _____ alle Kinder konzentriert arbeiteten.', 'dass', 'Konjunktion'],
  ['Das Geheimnis, _____ er mir anvertraut hat, verrate ich niemandem.', 'das', 'Relativpronomen'],
  ['Felix ärgert sich maßlos darüber, _____ er den Bus knapp verpasst hat.', 'dass', 'Konjunktion'],
]
const sCases = [
  ['Schloss', 'ss', 'kurz', 'Schlös-ser', 'Das alte Schloss thront hoch oben auf dem Felsen.'],
  ['Fluss', 'ss', 'kurz', 'Flüs-se', 'Der breite Fluss fließt ruhig durch das grüne Tal.'],
  ['Straße', 'ß', 'lang', 'Stra-ßen', 'Die Kinder überqueren vorsichtig die breite Straße.'],
  ['Gruß', 'ß', 'lang', 'Grü-ße', 'Mit einem herzlichen Gruß verabschiedete sich der Gast.'],
  ['Fleiß', 'ß', 'diphthong', 'flei-ßig', 'Mit großem Fleiß übte Emma täglich auf der Geige.'],
  ['draußen', 'ß', 'diphthong', '', 'Die Kinder spielen bei Sonnenschein gerne draußen.'],
  ['Nase', 's', 'lang', '', 'Der Schneemann hat eine Karotte als Nase im Gesicht.'],
  ['Glas', 's', 'lang', 'Glä-ser', 'Er trank ein kühles Glas Wasser nach dem Sport.'],
  ['Kuss', 'ss', 'kurz', 'Küs-se', 'Zum Abschied gab die Mutter ihrem Sohn einen Kuss.'],
  ['Fuß', 'ß', 'lang', 'Fü-ße', 'Der Fußballer traf den Ball mit dem linken Fuß.'],
  ['Fass', 'ss', 'kurz', 'Fäs-ser', 'Im kühlen Keller lagert ein großes Fass mit Apfelsaft.'],
  ['zerreißen', 'ß', 'diphthong', '', 'Du sollst das Blatt Papier nicht zerreißen.'],
  ['verreisen', 's', 'diphthong', '', 'In den Ferien werden wir für zwei Wochen verreisen.'],
  ['Wasser', 'ss', 'kurz', '', 'Im Sommer schmeckt kühles Wasser am besten.'],
  ['Spaß', 'ß', 'lang', 'Spä-ße', 'Das Schlittenfahren im Winter macht allen riesigen Spaß.'],
  ['Maus', 's', 'diphthong', 'Mäu-se', 'Die kleine graue Maus huscht flink in ihr Loch.'],
]
const tenseCases = {
  laufen: ['er', 'er läuft', 'er lief', 'er ist gelaufen', 'er wird laufen', 'sein'],
  singen: ['sie (Einzahl)', 'sie singt', 'sie sang', 'sie hat gesungen', 'sie wird singen', 'haben'],
  schreiben: ['wir', 'wir schreiben', 'wir schrieben', 'wir haben geschrieben', 'wir werden schreiben', 'haben'],
  lesen: ['du', 'du liest', 'du last', 'du hast gelesen', 'du wirst lesen', 'haben'],
  bauen: ['ich', 'ich baue', 'ich baute', 'ich habe gebaut', 'ich werde bauen', 'haben'],
  schwimmen: ['wir', 'wir schwimmen', 'wir schwammen', 'wir sind geschwommen', 'wir werden schwimmen', 'sein'],
  fliegen: ['die Vögel', 'sie fliegen', 'sie flogen', 'sie sind geflogen', 'sie werden fliegen', 'sein'],
  helfen: ['er', 'er hilft', 'er half', 'er hat geholfen', 'er wird helfen', 'haben'],
  reisen: ['ihr', 'ihr reist', 'ihr reistet', 'ihr seid gereist', 'ihr werdet reisen', 'sein'],
  gewinnen: ['sie (Einzahl)', 'sie gewinnt', 'sie gewann', 'sie hat gewonnen', 'sie wird gewinnen', 'haben'],
  klettern: ['die Kinder', 'sie klettern', 'sie kletterten', 'sie sind geklettert', 'sie werden klettern', 'sein'],
  malen: ['Lukas', 'er malt', 'er malte', 'er hat gemalt', 'er wird malen', 'haben'],
}
const tenseKeys = ['praesens', 'praeteritum', 'perfekt', 'futur1']
const strategyCases = {
  Hund: ['Verlängern', 'Hunde', 'd', 'Hund', ['Hund', 'Hunde', 'Hundehütte'], 'Der Hund bellt im Garten.'],
  Berg: ['Verlängern', 'Berge', 'g', 'Berg', ['Berg', 'Berge', 'Bergdorf'], 'Wir steigen auf den Berg.'],
  gelb: ['Verlängern', 'gelbe', 'b', 'gelb', ['gelb', 'gelbe', 'gelblich'], 'Die Zitrone ist gelb.'],
  Hände: ['Ableiten', 'Hand', 'ä', 'Hand/Händ', ['Hand', 'Hände', 'Handschuh'], 'Vor dem Essen waschen wir die Hände.'],
  Bäume: ['Ableiten', 'Baum', 'äu', 'Baum/Bäum', ['Baum', 'Bäume', 'Baumhaus'], 'Im Wald wachsen viele Bäume.'],
  Bäcker: ['Ableiten', 'backen', 'ä', 'back/bäck', ['backen', 'Bäcker', 'Backofen'], 'Der Bäcker holt das Brot aus dem Ofen.'],
}
function sentenceCase(text) { return text[0].toUpperCase() + text.slice(1) }
function validate(task) {
  assert.equal(task.items.length, task.solutionItems.length)
  assert.equal(new Set(task.items.map(i => i.id)).size, task.items.length)
  for (const [index, item] of task.items.entries()) {
    const solution = task.solutionItems[index]
    assert.equal(solution.id, item.id)
    if (task.type === 'rechtschreibstrategien_4') {
      const expected = strategyCases[item.wort]
      assert.ok(expected, item.wort)
      assert.deepEqual([item.strategie, item.pruefwort, item.loesung, item.wortstamm, item.wortfamilie, item.ganzerSatz], expected)
      assert.equal(item.wortMitLuecke.replace('____', expected[2]), item.wort)
      assert.equal(item.satzMitLuecke.replace('____', item.wort), expected[5])
      for (const word of expected[4]) {
        assert.ok(expected[3].split('/').some(stem => word.toLowerCase().includes(stem.toLowerCase())), word)
      }
      assert.match(item.bewertungskriterien, /sinngemäß/)
      assert.match(item.bewertungskriterien, /Umlautvarianten zulässig/)
      assert.match(item.begruendung, item.strategie === 'Verlängern' ? /hörst du [bdg]/ : /a.*ä/)
      assert.deepEqual(solution, { id: item.id, wort: item.wort, pruefwort: expected[1], wortstamm: expected[3], begruendung: item.begruendung, bewertungskriterien: item.bewertungskriterien })
    } else if (task.type === 'das_oder_dass') {
      const row = dasCases.find(r => r[0] === item.satzMitLuecke)
      assert.ok(row, item.satzMitLuecke)
      assert.equal((item.satzMitLuecke.match(/_____/g) || []).length, 1)
      const [, answer, kind] = row
      const whole = sentenceCase(row[0].replace('_____', answer))
      assert.deepEqual([item.loesung, item.wortart, item.ganzerSatz, item.istErsatzprobeMoeglich], [answer, kind, whole, answer === 'das'])
      assert.deepEqual(solution, { id: item.id, loesung: answer, ganzerSatz: whole, wortart: kind, begruendung: item.ersatzprobe })
      assert.match(item.ersatzprobe, kind === 'Artikel' ? /[Dd]ieses|jenes/ : kind === 'Relativpronomen' ? /welches/ : /Konjunktion|Bindewort|Nebensatz/)
    } else if (task.type === 's_laute_4') {
      const row = sCases.find(r => r[0] === item.ganzesWort)
      assert.ok(row, item.ganzesWort)
      const [word, answer, length, proof, sentence] = row
      assert.deepEqual([item.loesung, item.vokallaenge, item.verlaengerungsprobe || '', item.ganzerSatz], [answer, length, proof, sentence])
      assert.equal(item.satzMitLuecke.replace('____', answer), sentence)
      assert.equal(item.wortMitLuecke.replace('____', answer).replace(/^(das|der|die) /, ''), word)
      assert.deepEqual(item.optionen, ['s', 'ss', 'ß'])
      if (answer === 'ss') {
        assert.match(item.begruendung, /stimmlos/)
        assert.doesNotMatch(item.begruendung, /Silbe endet mit kurzem Vokal/)
      }
      assert.deepEqual(solution, { id: item.id, wort: word, loesung: answer, satz: sentence, begruendung: item.begruendung, verlaengerung: proof })
    } else if (task.type === 'futur_zeitstufen_4') {
      const expected = tenseCases[item.verb]
      assert.ok(expected, item.verb)
      assert.deepEqual([item.person, ...tenseKeys.map(k => item[k]), item.hilfsverb], expected)
      assert.equal(item.lueckenSpalten.length, 2)
      assert.equal(new Set(item.lueckenSpalten).size, 2)
      assert.ok(item.lueckenSpalten.every(k => tenseKeys.includes(k)))
      const forms = Object.fromEntries(tenseKeys.map((k, i) => [k, expected[i + 1]]))
      assert.deepEqual(solution, { id: item.id, verb: item.verb, person: expected[0], formen: forms, beispielSaetze: item.beispielsatz })
      // Prüft die Satzklammer unabhängig von der Datentabelle: Subjekt + finites Verb,
      // Perfektpartizip/Futurinfinitiv am Satzende (nur dieser kuratierte Bestand).
      for (const [i, key] of tenseKeys.entries()) {
        const words = expected[i + 1].split(' ')
        const sentence = item.beispielsatz[key]
        const subject = item.verb === 'fliegen' ? 'Die Schwalben' : item.verb === 'klettern' ? 'Die Kinder' : sentenceCase(words[0])
        assert.ok(sentence.startsWith(`${subject} ${words[1]} `), sentence)
        if (words.length === 3) assert.ok(sentence.endsWith(` ${words[2]}.`), sentence)
        assert.match(sentence, /^[A-ZÄÖÜ].+\.$/)
      }
    }
  }
}
const random = Math.random
try {
  Math.random = () => 0
  const task = g.generateSLaute4Task(6)
  assert.doesNotMatch(task.instruction, /Kurzer Selbstlaut ➔ ss/, 'Vokallänge allein bestimmt nicht die s-Schreibung')
  const seen = new Map()
  for (let seed = 1; seed <= 200; seed++) {
    let state = seed
    Math.random = () => ((state = (state * 1664525 + 1013904223) >>> 0) / 4294967296)
    for (const item of g.generateSLaute4Task(6).items) seen.set(item.ganzesWort, item)
  }
  assert.equal(seen.size, 16)
  assert.equal(seen.get('zerreißen').ganzerSatz, 'Du sollst das Blatt Papier nicht zerreißen.')
  assert.doesNotMatch(seen.get('draußen').begruendung, /immer/)
  for (const [fn, standard] of [[g.generateDasOderDassTask, 4], [g.generateSLaute4Task, 4], [g.generateFuturZeitstufen4Task, 3], [g.generateRechtschreibstrategien4Task, 3]]) {
    for (const [input, expected] of [[NaN, standard], [Infinity, standard], [-Infinity, standard], [0, 1], [-2, 1], [2.9, 2], [99, 6]]) {
      assert.equal(fn(input).items.length, expected, `Menge ${input}`)
    }
  }
  const strategies = {
    Hund: ['Verlängern', 'Hunde', 'd', 'Hund'],
    Berg: ['Verlängern', 'Berge', 'g', 'Berg'],
    gelb: ['Verlängern', 'gelbe', 'b', 'gelb'],
    Hände: ['Ableiten', 'Hand', 'ä', 'Hand/Händ'],
    Bäume: ['Ableiten', 'Baum', 'äu', 'Baum/Bäum'],
    Bäcker: ['Ableiten', 'backen', 'ä', 'back/bäck'],
  }
  const strategyTask = g.generateSingleDeutsch4Task('rechtschreibstrategien_4', 6, 'Weltraum')
  assert.equal(strategyTask.type, 'rechtschreibstrategien_4')
  assert.equal(strategyTask.items.length, 6)
  for (const [index, item] of strategyTask.items.entries()) {
    assert.deepEqual([item.strategie, item.pruefwort, item.loesung, item.wortstamm], strategies[item.wort])
    assert.equal(item.wortMitLuecke.replace('____', item.loesung), item.wort)
    assert.equal(item.satzMitLuecke.replace('____', item.wort), item.ganzerSatz)
    assert.ok(item.wortfamilie.length >= 3)
    assert.match(item.anweisung, /vorgegebene Prüfwort/)
    assert.match(item.bewertungskriterien, /sinngemäß/)
    assert.deepEqual(strategyTask.solutionItems[index], {
      id: item.id, wort: item.wort, pruefwort: item.pruefwort, wortstamm: item.wortstamm,
      begruendung: item.begruendung, bewertungskriterien: item.bewertungskriterien,
    })
  }
  for (let round = 0; round < 100; round++) {
    for (const item of g.generateFuturZeitstufen4Task(6).items) {
      if (item.person.startsWith('sie')) assert.match(item.person, /Einzahl/, 'sie braucht eine eindeutige Zahl')
    }
  }
  const zero = g.generateDeutsch4Arbeitsblatt({ thema: 'Weltraum', selectedTaskTypes: ['das_oder_dass'], taskCounts: { das_oder_dass: 0 } })
  assert.equal(zero.tasks[0].items.length, 1, 'Explizite Null nicht durch Default überschreiben')
  assert.match(g.generateFuturZeitstufen4Task().instruction, /standardsprachlich.*Person.*Zahl.*Zeitform/)
  assert.match(g.generateDasOderDassTask().instruction, /Satzanfang groß/)
  for (const item of g.generateSLaute4Task(6).items) {
    if (item.loesung === 'ß') assert.match(item.begruendung, /stimmlos/)
  }
  const coverage = new Map(['das_oder_dass', 's_laute_4', 'futur_zeitstufen_4', 'rechtschreibstrategien_4'].map(t => [t, new Set()]))
  let blocks = 0
  for (let round = 0; round < 302; round++) {
    let state = round + 1
    Math.random = round === 0 ? () => 0 : round === 1 ? () => 1 - Number.EPSILON : () => ((state = (state * 1664525 + 1013904223) >>> 0) / 4294967296)
    const count = round % 6 + 1
    const types = [...coverage.keys()]
    const worksheet = g.generateDeutsch4Arbeitsblatt({ thema: round % 2 ? 'Weltraum' : 'Schule', selectedTaskTypes: types, taskCounts: Object.fromEntries(types.map(t => [t, count])) })
    assert.deepEqual(worksheet.tasks.map(t => t.type), types)
    assert.deepEqual(worksheet.tasks.map(t => t.id), [1, 2, 3, 4])
    for (const task of worksheet.tasks) {
      assert.equal(task.items.length, count)
      validate(task)
      const keys = task.items.map(i => i.satzMitLuecke || i.verb)
      assert.equal(new Set(keys).size, count)
      for (const key of keys) coverage.get(task.type).add(key)
      blocks++
    }
  }
  assert.deepEqual([...coverage.values()].map(s => s.size), [15, 16, 12, 6])
  for (const type of coverage.keys()) {
    for (const [input, expected] of [[0, 1], [-3, 1], [2.9, 2], [99, 6], [NaN, type === 'das_oder_dass' || type === 's_laute_4' ? 4 : 3], [Infinity, type === 'das_oder_dass' || type === 's_laute_4' ? 4 : 3]]) {
      const worksheet = g.generateDeutsch4Arbeitsblatt({ thema: 'Schule', selectedTaskTypes: [type], taskCounts: { [type]: input } })
      assert.equal(worksheet.tasks[0].items.length, expected)
      validate(worksheet.tasks[0])
    }
  }
  const alias = g.generateDeutsch4Arbeitsblatt({ thema: 'Schule', selectedTaskTypes: ['das_dass'], taskCounts: { das_dass: 0, das_oder_dass: 6 } })
  assert.equal(alias.tasks[0].type, 'das_oder_dass')
  assert.equal(alias.tasks[0].items.length, 1, 'Explizite Aliasmenge hat Vorrang')
  for (const type of coverage.keys()) {
    const valid = g.generateSingleDeutsch4Task(type, 6)
    validate(valid)
    const missing = structuredClone(valid)
    missing.solutionItems.pop()
    assert.throws(() => validate(missing))
    const wrong = structuredClone(valid)
    wrong.solutionItems[0].id = 'falsch'
    assert.throws(() => validate(wrong))
    const answer = structuredClone(valid)
    if (type === 'futur_zeitstufen_4') answer.items[0].perfekt = 'er hat gelaufen'
    else answer.items[0].loesung = 'falsch'
    assert.throws(() => validate(answer))
    const key = structuredClone(valid)
    if (type === 'futur_zeitstufen_4') key.solutionItems[0].formen.perfekt = 'falsch'
    else if (type === 'rechtschreibstrategien_4') key.solutionItems[0].wortstamm = 'falsch'
    else key.solutionItems[0].loesung = 'falsch'
    assert.throws(() => validate(key))
    Math.random = () => 0.5
    const school = g.generateSingleDeutsch4Task(type, 6, 'Schule')
    Math.random = () => 0.5
    const space = g.generateSingleDeutsch4Task(type, 6, 'Weltraum')
    assert.deepEqual(space, school, 'Themen dürfen keine ungeprüften Wortersetzungen auslösen')
  }
  console.log(`Unabhängige Inhaltsprüfung: ${blocks} Blöcke; Bestand 15/16/12/6 vollständig erreicht.`)
  console.log('TASK-029: Strategien und s-Laute geprüft')
} finally { Math.random = random }
