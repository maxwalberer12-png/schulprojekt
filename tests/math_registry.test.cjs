const assert = require('node:assert/strict')
const { report } = require('../scripts/math_registry_report.cjs')
const fs = require('node:fs')
const path = require('node:path')
const Module = require('node:module')
const ts = require('typescript')
const root = path.resolve(__dirname, '..')
const resolve = Module._resolveFilename
Module._resolveFilename = function (name, ...args) {
  return resolve.call(this, name.startsWith('@/') ? path.join(root, name.slice(2)) : name, ...args)
}
require.extensions['.ts'] = (mod, filename) => mod._compile(ts.transpileModule(fs.readFileSync(filename, 'utf8'),
  { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } }).outputText, filename)

const { MATH_TASK_REGISTRY: topics, mathCard } = require('../lib/curriculum/mathe/mathTaskRegistry.ts')
const { MATH_UI_TOPICS } = require('../lib/curriculum/mathe/mathUiTopics.ts')
const { supportsMathTaskDemandPlan: supports, mathTaskDemandLevel } = require('../lib/mathTaskDemandPlan.ts')
const { generateUniversalMathArbeitsblatt: generate, getTopicConfig } = require('../lib/generators/mathe/universalMathGenerator.ts')
const data = report()
assert.deepEqual(data.grades.map(g => [g.topics, g.cards, g.individual, g.blockTopics]),
  [[14,57,46,13], [15,59,43,13], [15,59,43,13], [14,37,22,12]])
assert.equal(new Set(topics.map(t => t.id)).size, topics.length)
assert.equal(data.competencies.length, 109)
const expected = {
  k1_zr10_zerlegung: ['schuettelboxen','rechenhaeuser','rechendreiecke','zahlenmauern','zwanzigerfeld','kopfrechnen'],
  k1_zr10_plusminus: ['kopfrechnen','groesser_kleiner_gleich','nachbarzahlen','aufgabenfamilien'],
  k1_zr20_orientierung: ['nachbarzahlen','groesser_kleiner_gleich','zahlenstrahl_20'],
  k1_zr20_ohne_uebergang: ['kopfrechnen','analogieaufgaben','zahlenmauern','rechendreiecke','rechenhaeuser'],
  k1_zahlenraetsel: ['kopfrechnen','zahlenraetsel'],
  k1_zr10_zahlenraetsel: ['kopfrechnen','zahlenraetsel'],
  k1_sachaufgaben: ['sachaufgaben'],
  k1_zr20_mit_uebergang: ['zehnerstopp','aufgabenfamilien','zahlenmauern','rechendreiecke'],
  k1_zr20_verdoppeln_halbieren: ['verdoppeln_einzeln','halbieren_einzeln','kopfrechnen'],
  k1_geometrie_formen: ['geometrie_formen_zaehlen','geometrie_muster','punktgitter_figuren','punktgitter_spiegeln'],
  k1_geometrie_lage: ['raum_gitter_orientierung','raum_pfeile_zaehlen','raum_gitter_zeichnen'],
  k1_geld: ['geld_zaehlen','geld_rechnen','geld_vergleich'],
  k1_groessen_zeit: ['uhrzeit_ablesen','uhrzeit_zeichnen','wochentage'],
  k1_daten_strichlisten: ['strichliste_ablesen','strichliste_zeichnen','strichliste_zaehlen'],
  k2_zr100_orientierung: ['zahlenkreuz_k2','stellenwertraetsel_k2','nachbarzehner_einzeln_k2','hunderterfeld_zaehlen','hunderterfeld_ergaenzen100','zehnerstangen_einer','stellenwert_ze_einzeln','ergaenzen100','nachbarzahlen_k2'],
  k2_zahlenfolgen_zahlenstrahl: ['zahlenfolgen','nachbarzahlen_k2','groesser_kleiner_gleich'],
  k2_zr100_plusminus: ['halbschriftlich_addition_k2','halbschriftlich_subtraktion_k2','kopfrechnen_k2','zahlenmauern'],
  k2_einmaleins_kern: ['einmaleins_punktefeld','einmaleins','einmaleins_kernaufgaben','einmaleins_quadratzahlen','einmaleins_tauschaufgaben'],
  k2_division_umkehr: ['division','division_rest','einmaleins_umkehr'],
  k2_geld_komma: ['geld_komma','geld_rueckgeld','geld_vergleich_k2'],
  k2_laengen_messen: ['laengen_messen','laengen_umrechnen','laengen_vergleich'],
  k2_uhrzeit_kalender: ['uhrzeit_ablesen_k2','uhrzeit_zeichnen_k2','zeitspannen_k2','kalender_datum'],
  k2_geometrie_koerper: ['geometrie_koerper','koerpernetze','achsensymmetrie'],
  k2_daten_kombinatorik: ['diagramm_k2','tabelle_k2','kombinatorik_k2'],
  k2_sachaufgaben: ['sachaufgaben_k2'],
  k2_zahlenraetsel: ['kopfrechnen','zahlenraetsel'],
  k3_zr1000_orientierung: ['stellenwert_hze_einzeln','zahlwoerter_k3','dienes_tausender','nachbarzahlen_k3','zahlenstrahl_1000','runden_zehner_k3','runden_hunderter_k3','zahlen_vergleichen_k3','zahlen_ordnen_k3'],
  k3_zr1000_halbschriftlich: ['halbschriftlich_addition_k3','halbschriftlich_subtraktion_k3','kopfrechnen_k3','zahlenmauern_k3'],
  k3_zr1000_schriftlich: ['schriftlich_addition','schriftlich_subtraktion','schriftlich_fehlende_ziffern','ueberschlag_kontrolle'],
  k3_mult_div: ['zehner_einmaleins','halbschriftlich_multiplikation','halbschriftlich_division'],
  k3_zahlenraetsel: ['kopfrechnen','zahlenraetsel'],
  k3_groessen_laengen: ['laengen_umrechnen_einzeln_k3','laengen_ergaenzen_km','laengen_komma_k3','rechnen_laengen'],
  k3_groessen_gewichte: ['gewichte_umrechnen_einzeln_k3','gewichte_ergaenzen_kg','waagen_gewicht','waagen_ergaenzen_kg'],
  k3_groessen_hohlmasse: ['messbecher_fuellstand','hohlmasse_ergaenzen_liter'],
  k3_groessen_zeit: ['zeitpunkt_zeitdauer','zeiteinheiten_k3'],
  k3_groessen_geld: ['geld_schriftlich'],
  k3_geometrie: ['wuerfelnetze','wuerfelgebaeude_bauplan','achsensymmetrie_k3','rechte_winkel_parallelen'],
  k3_daten_zufall: ['balkendiagramm_k3','wahrscheinlichkeit_k3','kombinatorik_baumdiagramm'],
  k3_sachaufgaben: ['sachaufgaben_k3'],
  k4_zr1m_orientierung: ['stellenwert_million','runden','groesser_kleiner_gleich'],
  k4_zr1m_schriftlich_add_sub: ['schriftlich_addition','schriftlich_subtraktion','ueberschlag_kontrolle'],
  k4_schriftlich_multiplikation: ['schriftlich_multiplikation'],
  k4_schriftlich_division: ['schriftlich_division'],
  k4_zahlenraetsel: ['kopfrechnen','zahlenraetsel'],
  k4_flaeche_umfang: ['flaecheninhalt_einzeln','umfang_einzeln'],
  k4_geometrie_koerper: ['geometrie_koerper'],
  k4_groessen_laengen: ['laengen_komma_k4','laengen_umrechnen_k4','rechnen_laengen_k4'],
  k4_groessen_gewichte: ['gewichte_umrechnen_k4','bruchteile_groessen_k4','rechnen_gewichte_k4'],
  k4_groessen_hohlmasse: ['gewichte_hohlmasse'],
  k4_daten_tabellen: ['tabellen'],
  k4_sachaufgaben_komplex: ['sachaufgaben_k4'],
}
const levels = ['AB_I','AB_II','AB_III']
for (const t of topics) {
  const ui = MATH_UI_TOPICS.find(u => u.id === t.id)
  const config = getTopicConfig(t.grade, t.id)
  assert.equal(config.maxNumber, ui.zahlenraum)
  assert.equal(config.allowCarry, t.allowCarry)
  assert.deepEqual(config.availableTaskTypes, ui.erlaubteAufgabentypen)
  assert.equal(new Set(ui.erlaubteAufgabentypen).size, t.cards.length)
  assert.deepEqual(t.cards.filter(c => c.individual).map(c => c.type), expected[t.id] || [])
  for (const c of t.cards) {
    assert.equal(mathCard(t.id, c.label), c)
    assert.equal(c.legacyOnly, c.type === 'zerlegung_entdecken')
    assert.ok(c.competencies.length)
    for (const ref of c.competencies) {
      assert.ok(data.competencies.some(entry => entry.ref === ref), ref)
      assert.ok(ref.startsWith(t.grade <= 2 || c.review ? 'M1/2 ' : 'M3/4 '), ref)
    }
    assert.equal(supports(t.grade, t.title, c.type), c.individual)
    assert.equal(supports(t.grade, t.id, c.type), c.individual)
    if (!c.individual) continue
    const sheet = generate({ grade: t.grade, thema: t.id, selectedTaskTypes: [c.type], taskDemandPlans: { [c.type]: levels } })
    assert.deepEqual(sheet.tasks[0].items.map(mathTaskDemandLevel), levels)
  }
}
assert.equal(supports(2, 'k1_zr10_zerlegung', 'kopfrechnen'), false)
assert.equal(supports(1, 'k1_zr20_mit_uebergang', 'kopfrechnen'), false)
assert.equal(supports(1, 'unbekannt', 'kopfrechnen'), false)
assert.deepEqual(report([]).competencies.filter(c => c.cards.length), [])
console.log('PASS registry, curriculum links, legacy visibility, 46 individual AB plans and exclusions')
