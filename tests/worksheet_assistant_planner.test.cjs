const assert = require('node:assert/strict')
const path = require('node:path')
const ts = require('typescript')
const fs = require('node:fs')

const ROOT = path.resolve(__dirname, '..')

function loadTsModule(relPath) {
  const fullPath = path.join(ROOT, relPath)
  const src = fs.readFileSync(fullPath, 'utf8')
  const { outputText } = ts.transpileModule(src, {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2020,
      esModuleInterop: true,
    },
    fileName: fullPath,
  })
  const mod = { exports: {} }
  const customRequire = id => {
    if (id.startsWith('./') || id.startsWith('../')) {
      const resolved = path.resolve(path.dirname(fullPath), id)
      if (fs.existsSync(resolved + '.ts')) return loadTsModule(path.relative(ROOT, resolved + '.ts'))
    }
    if (id.startsWith('@/')) {
      const resolved = path.join(ROOT, id.slice(2))
      if (fs.existsSync(resolved + '.ts')) return loadTsModule(path.relative(ROOT, resolved + '.ts'))
    }
    return require(id)
  }
  const fn = new Function('require', 'module', 'exports', outputText)
  fn(customRequire, mod, mod.exports)
  return mod.exports
}

const planner = loadTsModule('lib/worksheetAssistantPlanner.ts')

const defaultState = {
  grade: 1,
  topicId: 'k1_zr10_zerlegung',
  activeCardKeys: ['schuettelboxen'],
  demandPlans: { schuettelboxen: ['AB_I', 'AB_I', 'AB_I', 'AB_I', 'AB_II'] },
}

// 1. Grade 3 Schriftliche Addition + counts + style
const r1 = planner.buildLocalAssistantPlan(
  'Klasse 3 Schriftliche Addition: 4 leichte, 2 mit Übertrag, 1 Knobel, Stil Illustriert',
  defaultState
)
assert.equal(r1.confident, true)
assert.equal(r1.plan.grade, 3)
assert.equal(r1.plan.topicId, 'k3_zr1000_schriftlich')
assert.ok(r1.plan.cardKeys.includes('schriftlich_addition'))
assert.deepEqual(r1.plan.demandPlans.schriftlich_addition, ['AB_I', 'AB_I', 'AB_I', 'AB_I', 'AB_II', 'AB_II', 'AB_III'])
assert.equal(r1.plan.graphicStyle, 'illustrated')

// 2. Grade 4 Bruchteile + row density
const r2 = planner.buildLocalAssistantPlan(
  'Klasse 4 Bruchteile von Größen, 4 leichte und 2 mittlere, 2 pro Zeile',
  defaultState
)
assert.equal(r2.confident, true)
assert.equal(r2.plan.grade, 4)
assert.equal(r2.plan.topicId, 'k4_groessen_gewichte')
assert.ok(r2.plan.cardKeys.includes('bruchteile_groessen_k4'))
assert.equal(r2.plan.rowDensity, 2)

// 3. Additive follow-up command on current sheet
const r3 = planner.buildLocalAssistantPlan(
  'Noch 2 leichte Aufgaben dazu und Titel: Mathe-Test 1a',
  defaultState
)
assert.equal(r3.confident, true)
assert.equal(r3.plan.demandPlans.schuettelboxen.length, 7)
assert.equal(r3.plan.documentTitle, 'Mathe-Test 1a')

// 4. Sanitizer rejects hallucinated topic/cards
const sanitized = planner.sanitizeAssistantPlan(
  {
    grade: 3,
    topicId: 'k3_zr1000_schriftlich',
    cardKeys: ['schriftlich_addition', 'halluzinierte_karte'],
    demandPlans: {
      schriftlich_addition: ['AB_I', 'FAKE_LEVEL', 'AB_II'],
      halluzinierte_karte: ['AB_I'],
    },
    rowDensity: 2,
  },
  defaultState
)
assert.deepEqual(sanitized.cardKeys, ['schriftlich_addition'])
assert.deepEqual(sanitized.demandPlans.schriftlich_addition, ['AB_I', 'AB_II'])
assert.equal(sanitized.demandPlans.halluzinierte_karte, undefined)

// 5. Cross-subject routing: Deutsch, HSU & Englisch
const rDe = planner.buildLocalAssistantPlan('Deutsch Klasse 2 Wortarten: Nomen, Verben & Adjektive', defaultState)
assert.equal(rDe.confident, true)
assert.equal(rDe.plan.subject, 'Deutsch')
assert.equal(rDe.plan.grade, 2)
assert.equal(rDe.plan.topicId, 'k2_de_wortarten')

const rHsu = planner.buildLocalAssistantPlan('HSU Klasse 3 Teile einer Blütenpflanze', defaultState)
assert.equal(rHsu.confident, true)
assert.equal(rHsu.plan.subject, 'Sachunterricht (HSU)')
assert.equal(rHsu.plan.grade, 3)
assert.equal(rHsu.plan.topicId, 'pflanze')

const rEn = planner.buildLocalAssistantPlan('Englisch Klasse 4 Animals Suchsel', defaultState)
assert.equal(rEn.confident, true)
assert.equal(rEn.plan.subject, 'Englisch')
assert.equal(rEn.plan.grade, 4)
assert.equal(rEn.plan.topicId, 'animals')
assert.deepEqual(rEn.plan.cardKeys, ['Suchsel lösen'])

// 6. Upgraded teacher prompts: Probearbeit, AB levels, compounds, Listening/Dialogues, relative edits & clarification
const rProbe = planner.buildLocalAssistantPlan('Erstelle eine Probearbeit Mathe Klasse 3 zur schriftlichen Addition mit 4 leichten und 2 schweren Aufgaben', defaultState)
assert.equal(rProbe.plan.showNotenraster, true)
assert.deepEqual(rProbe.plan.cardKeys, ['schriftlich_addition'])
assert.deepEqual(rProbe.plan.demandPlans.schriftlich_addition, ['AB_I', 'AB_I', 'AB_I', 'AB_I', 'AB_III', 'AB_III'])

const rGedicht = planner.buildLocalAssistantPlan('Mach mir ein Arbeitsblatt zu Gedichten in Klasse 3 auf AB III', defaultState)
assert.equal(rGedicht.plan.subject, 'Deutsch')
assert.equal(rGedicht.plan.topicId, 'k3_de_literatur_gedicht')
assert.equal(rGedicht.plan.cardLevels.literatur_gedicht_3, 'AB III')

const rFahrrad = planner.buildLocalAssistantPlan('HSU Klasse 3 Fahrradteile beschriften', defaultState)
assert.equal(rFahrrad.plan.subject, 'Sachunterricht (HSU)')
assert.equal(rFahrrad.plan.topicId, 'verkehr34')
assert.deepEqual(rFahrrad.plan.cardKeys, ['Schaubilder beschriften'])

const rWasser = planner.buildLocalAssistantPlan('Erstelle eine Klassenarbeit zum Wasserkreislauf mit Lückentext und Schaubild', defaultState)
assert.equal(rWasser.plan.showNotenraster, true)
assert.equal(rWasser.plan.topicId, 'wasser34')
assert.deepEqual(rWasser.plan.cardKeys, ['Schaubilder beschriften', 'Sachtext-Lückentext'])

const rEnListen = planner.buildLocalAssistantPlan('Englisch Klasse 4 Hörverstehen zum Thema In Town', defaultState)
assert.equal(rEnListen.plan.topicId, 'in_town')
assert.deepEqual(rEnListen.plan.cardKeys, ['Hörverstehen (Teacher Listening)'])

const rEnDlg = planner.buildLocalAssistantPlan('Englisch Klasse 3 Mini-Dialoge zu Animals', defaultState)
assert.equal(rEnDlg.plan.topicId, 'animals')
assert.deepEqual(rEnDlg.plan.cardKeys, ['Mini-Dialoge (en-GB)'])

const rVerliebt = planner.buildLocalAssistantPlan('Mach ein Blatt zu den verliebten Zahlen für die 1. Klasse mit 2 Aufgaben pro Zeile', defaultState)
assert.equal(rVerliebt.plan.topicId, 'k1_zr10_zerlegung')
assert.deepEqual(rVerliebt.plan.cardKeys, ['schuettelboxen'])
assert.equal(rVerliebt.plan.rowDensity, 2)

const rRel = planner.buildLocalAssistantPlan('Mach die Aufgaben einfacher und weniger', {
  subject: 'Mathematik',
  grade: 3,
  topicId: 'k3_zr1000_schriftlich',
  activeCardKeys: ['schriftlich_addition'],
  demandPlans: { schriftlich_addition: ['AB_I', 'AB_I', 'AB_II', 'AB_II', 'AB_III', 'AB_III'] },
})
assert.equal(rRel.plan.topicId, undefined)
assert.deepEqual(rRel.plan.demandPlans.schriftlich_addition, ['AB_I', 'AB_I', 'AB_I'])

const rUnclear = planner.buildLocalAssistantPlan('Hallo ich weiß noch nicht genau was ich will', defaultState)
assert.equal(rUnclear.confident, false)
assert.equal(rUnclear.needsClarification, true)
assert.equal(Object.keys(rUnclear.plan).length, 0)

console.log('PASS worksheet_assistant_planner (Mathe G1-G4, Deutsch, HSU, Englisch, Probearbeit, relative edits & sanitizer)')
