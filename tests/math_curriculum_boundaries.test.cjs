const fs=require('node:fs'),path=require('node:path'),Module=require('node:module'),ts=require('typescript')
const assert=require('node:assert/strict'),root=path.resolve(__dirname,'..'),resolve=Module._resolveFilename
Module._resolveFilename=function(name,...args){return resolve.call(this,name.startsWith('@/')?path.join(root,name.slice(2)):name,...args)}
for(const ext of ['.ts','.tsx'])require.extensions[ext]=(m,f)=>m._compile(ts.transpileModule(fs.readFileSync(f,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,jsx:ts.JsxEmit.ReactJSX,esModuleInterop:true,target:ts.ScriptTarget.ES2020}}).outputText,f)
const {generateUniversalMathArbeitsblatt,getTopicConfig}=require('../lib/generators/mathe/universalMathGenerator.ts')
const {generateEinmaleinsTask}=require('../lib/generators/mathe/klasse2Generator.ts')
const {computeWrittenDivisionSteps}=require('../lib/generators/mathe/grade34Generator.ts')
const React=require('react'),{renderToStaticMarkup:render}=require('react-dom/server')
const {parseEinmaleinsItemData,EinmaleinsCard}=require('../components/ArbeitsblattPreview.tsx')
const {MATH_TOPIC_ROUTES,resolveMathTopicRoute,TASK_TYPES_KLASSE_1_2,TASK_TYPES_KLASSE_3_4}=require('../lib/curriculum/mathe/mathTopicRoutes.ts')
const originalRandom=Math.random,divisors=new Set(),restDivisors=new Set(),factors=new Set()
let checked=0
try {
 for(let run=1;run<=200;run++) {
  let seed=run;Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
  for(const count of [1,3,6,12,24]) {
   const sheet=generateUniversalMathArbeitsblatt({basicTables:{rows:[1,2,3,4,5,6,7,8,9,10],factorMax:10},grade:2,thema:'k2_einmaleins_kern',selectedTaskTypes:['einmaleins'],tasksPerLevel:count})
   const task=sheet.tasks[0]
   assert.equal(task.items.length,count)
   assert(task.items.every(x=>x.rows>0&&x.cols>0),'Routine multiplication must exclude zero factors')
   for(const x of task.items){
    assert(Number.isInteger(x.rows)&&x.rows>0&&x.rows<=10)
    assert(Number.isInteger(x.cols)&&x.cols>0&&x.cols<=10)
    assert.equal(x.product,x.rows*x.cols)
    assert.equal(parseEinmaleinsItemData(x).product,x.product)
    factors.add(x.rows);factors.add(x.cols);checked++
   }
  }
  for(const mode of ['kern','quadrat','tausch'])for(const x of generateEinmaleinsTask(12,mode).items){
   assert(x.rows>0&&x.cols>0,'Specialised modes retain their intended factors')
   if(mode==='kern')assert([1,2,5,10].includes(x.rows))
   if(mode==='quadrat')assert.equal(x.rows,x.cols)
   if(mode==='tausch')assert.notEqual(x.rows,x.cols)
  }
  const task=generateUniversalMathArbeitsblatt({basicTables:{rows:[1,2,3,4,5,6,7,8,9,10],factorMax:10},grade:4,thema:'k4_schriftlich_division',selectedTaskTypes:['schriftlich_division'],tasksPerLevel:24}).tasks[0]
  assert.equal(task.items.length,24)
  assert.deepEqual([...new Set(task.items.slice(0,10).map(x=>x.num2))].sort((a,b)=>a-b),[1,2,3,4,5,6,7,8,9,10])
  for(const x of task.items){
   const {num1:n,num2:d,result:q,rest:r,divSteps:steps}=x
   divisors.add(d);if(r>0)restDivisors.add(d)
   assert(d>=1&&d<=10);assert.equal(n,q*d+r);assert(r>=0&&r<d)
   if(d===1)assert.equal(r,0)
   assert.equal(Number(steps.map(s=>s.quotientDigit).join('')),q)
   for(const s of steps){assert(s.quotientDigit>=0&&s.quotientDigit<=9);assert.equal(s.subtrahend,s.quotientDigit*d);assert.equal(s.partialDividend-s.subtrahend,s.remainder);assert(s.remainder<d)}
   assert.equal(steps.at(-1).remainder,r);checked++
  }
 }
}finally{Math.random=originalRandom}
assert.equal(factors.size,10)
assert.equal(divisors.size,10)
assert.deepEqual([...restDivisors].sort((a,b)=>a-b),[2,3,4,5,6,7,8,9,10])
// Quotient zero digits must survive when dividing by 10.
assert.equal(computeWrittenDivisionSteps(1007,10).steps.map(s=>s.quotientDigit).join(''),'100')
for(const [rows,cols] of [[0,7],[7,0],[0,0],[10,10]]) {
 const data={prefix:'a)',rows,cols,product:rows*cols}
 for(const bw of ['color','bw']){
  const pupil=render(React.createElement(EinmaleinsCard,{data,colorMode:bw}))
  const solution=render(React.createElement(EinmaleinsCard,{data,colorMode:bw,isSolution:true}))
  assert(pupil.includes(`>${rows}</span>`)&&pupil.includes(`>${cols}</span>`))
  assert(!pupil.includes('NaN')&&!solution.includes('NaN'))
  assert(solution.includes(`>${rows*cols}</div>`),'Solution must retain zero instead of treating it as missing')
 }
}
console.log(`Curriculum boundaries passed: ${checked} generated items, 200 seeded variants, zero rendering and division steps`)

// --- TASK-008: Curriculum Boundaries & Routing Audit Tests ---

// (a) Competency-area section id status audit in LEHRPLAN_ABGLEICH.md
const lehrplanMd = fs.readFileSync(path.resolve(root, 'faecher/mathe/LEHRPLAN_ABGLEICH.md'), 'utf8')
const m12Source = JSON.parse(fs.readFileSync(path.resolve(root, 'scratch/lehrplan-abgleich/m12-source.json'), 'utf8'))
const m34Source = JSON.parse(fs.readFileSync(path.resolve(root, 'scratch/lehrplan-abgleich/m34-source.json'), 'utf8'))

// Verify doc contains no unqualified claim of full coverage (Vollabdeckung / vollständig abgedeckt without Teil / begrenzt / Beleg / keine qualifier)
const lines = lehrplanMd.split('\n')
for (const line of lines) {
  if (/vollabdeckung|vollst(ä|ae)ndig/i.test(line)) {
    assert(
      /kein|nicht|teil|begrenzt|beleg/i.test(line),
      'Unqualified full-coverage claim found: ' + line
    )
  }
}

const m12Sections = Object.keys(m12Source.anchors)
const m34Sections = Object.keys(m34Source.anchors)

// Split lehrplanMd into M1/2 and M3/4 units using '## ' headings
const mdSections = lehrplanMd.split(/^## /m)
const m12Parts = []
const m34Parts = []
for (const sec of mdSections) {
  const firstLine = sec.split('\n')[0].trim()
  if (firstLine.endsWith('M1/2')) {
    m12Parts.push(sec)
  } else if (firstLine.endsWith('M3/4')) {
    m34Parts.push(sec)
  }
}

const m12Text = m12Parts.join('\n')
const m34Text = m34Parts.join('\n')
assert(m12Text.length > 0, 'LEHRPLAN_ABGLEICH.md must contain non-empty M1/2 unit sections')
assert(m34Text.length > 0, 'LEHRPLAN_ABGLEICH.md must contain non-empty M3/4 unit sections')

for (const secId of m12Sections) {
  const escaped = secId.replace(/\./g, '\\.')
  const pat = new RegExp('^\\|\\s*' + escaped + '(?:/\\d+)?(?:\\s[^|]*)?\\|\\s*(Belegt|Teilweise|Offen)', 'm')
  assert(pat.test(m12Text), 'M1/2 competency section ' + secId + ' must appear in LEHRPLAN_ABGLEICH.md with explicit status (Belegt/Teilweise/Offen)')
}

for (const secId of m34Sections) {
  const escaped = secId.replace(/\./g, '\\.')
  const pat = new RegExp('^\\|\\s*' + escaped + '(?:/\\d+)?(?:\\s[^|]*)?\\|\\s*(Belegt|Teilweise|Offen)', 'm')
  assert(pat.test(m34Text), 'M3/4 competency section ' + secId + ' must appear in LEHRPLAN_ABGLEICH.md with explicit status (Belegt/Teilweise/Offen)')
}

const m12MissingPoints = []
for (const row of m12Source.rows) {
  const pt = row.section + '/' + row.number
  const escaped = pt.replace(/\./g, '\\.')
  const pat = new RegExp('^\\|\\s*' + escaped + '(?:\\s[^|]*)?\\|\\s*(Belegt|Teilweise|Offen)', 'm')
  if (!pat.test(m12Text)) {
    m12MissingPoints.push(pt)
  }
}

const m34MissingPoints = []
for (const row of m34Source.rows) {
  const pt = row.section + '/' + row.number
  const escaped = pt.replace(/\./g, '\\.')
  const pat = new RegExp('^\\|\\s*' + escaped + '(?:\\s[^|]*)?\\|\\s*(Belegt|Teilweise|Offen)', 'm')
  if (!pat.test(m34Text)) {
    m34MissingPoints.push(pt)
  }
}

assert(
  m12MissingPoints.length === 0,
  'M1/2 competency points missing from LEHRPLAN_ABGLEICH.md with explicit status: ' + m12MissingPoints.join(', ')
)
assert(
  m34MissingPoints.length === 0,
  'M3/4 competency points missing from LEHRPLAN_ABGLEICH.md with explicit status: ' + m34MissingPoints.join(', ')
)

// (b) For every route in MATH_TOPIC_ROUTES
const k12TypeSet = new Set(TASK_TYPES_KLASSE_1_2.map(t => t.id))
const k34TypeSet = new Set(TASK_TYPES_KLASSE_3_4.map(t => t.id))

for (const route of MATH_TOPIC_ROUTES) {
  assert(Array.isArray(route.types) && route.types.length > 0, 'Route ' + route.id + ' must define types array')
  if (route.defaultSelectedTypes) {
    for (const dt of route.defaultSelectedTypes) {
      assert(route.types.includes(dt), 'Route ' + route.id + ': defaultSelectedType ' + dt + ' not in route.types')
    }
  }
  if (route.grade <= 2) {
    for (const t of route.types) {
      const isCrossGrade = k34TypeSet.has(t) && !k12TypeSet.has(t)
      assert(!isCrossGrade, 'Route ' + route.id + ' (grade ' + route.grade + ') contains cross-grade task type ' + t + ' from grade 3/4')
    }
  } else {
    for (const t of route.types) {
      const isCrossGrade = k12TypeSet.has(t) && !k34TypeSet.has(t)
      assert(!isCrossGrade, 'Route ' + route.id + ' (grade ' + route.grade + ') contains cross-grade task type ' + t + ' from grade 1/2')
    }
  }
}

// Test-owned explicit fixture mapping of documented route chip aliases to actual generator task.type.
// For all other chips (148/157), expected task.type === chip.
const ROUTE_CHIP_TO_GENERATOR_TYPE_EXCEPTIONS = Object.freeze({
  // Grade 1 exceptions:
  // 'geometrie_muster' routes to pattern continuation task generator producing 'geometrie_muster_fortsetzen'
  geometrie_muster: 'geometrie_muster_fortsetzen',
  // Grade 1 word problem chip routes to primary grade story problems ('rechengeschichten')
  sachaufgaben: 'rechengeschichten',

  // Grade 2 exceptions:
  // Grade 2 mental arithmetic chip dispatches to shared generator task type 'kopfrechnen'
  kopfrechnen_k2: 'kopfrechnen',
  // Grade 2 money comparison chip dispatches to shared generator task type 'geld_vergleich'
  geld_vergleich_k2: 'geld_vergleich',
  // Grade 2 word problem chip routes to primary grade story problems ('rechengeschichten')
  sachaufgaben_k2: 'rechengeschichten',

  // Grade 3 exceptions:
  // Grade 3 axial symmetry chip dispatches to shared geometry generator task type 'achsensymmetrie'
  achsensymmetrie_k3: 'achsensymmetrie',
  // Grade 3 word problem chip routes to story problems ('rechengeschichten')
  sachaufgaben_k3: 'rechengeschichten',

  // Grade 4 exceptions:
  // Grade 4 written multiplication chip dispatches to standard written arithmetic generator ('schriftlich')
  schriftlich_multiplikation: 'schriftlich',
  // Grade 4 written division chip dispatches to standard written arithmetic generator ('schriftlich')
  schriftlich_division: 'schriftlich',
})

function getExpectedTaskTypeForRouteChip(chip) {
  return ROUTE_CHIP_TO_GENERATOR_TYPE_EXCEPTIONS[chip] ?? chip
}

// (c) User-selected task-type list passed to generateUniversalMathArbeitsblatt
// is never overwritten/reduced by defaults, preserving explicit singletons, multi-selections,
// and requested order.
for (const route of MATH_TOPIC_ROUTES) {
  const resolved = resolveMathTopicRoute(route.grade, route.id)
  assert(resolved, 'resolveMathTopicRoute failed for route ' + route.id + ' grade ' + route.grade)
  const topicConfig = getTopicConfig(route.grade, route.id)
  const defaults = topicConfig.defaultTaskTypes || []

  // Assert all available UI chips for this route belong strictly to route.types (no foreign/bleed chips)
  assert(
    topicConfig.availableTaskTypes && topicConfig.availableTaskTypes.length > 0,
    'Route ' + route.id + ' must have non-empty availableTaskTypes'
  )
  assert.deepEqual(
    [...topicConfig.availableTaskTypes].sort(),
    [...route.types].sort(),
    'Available task chips for route ' + route.id + ' must strictly match route.types'
  )

  // 1. Singleton selection verification: exactly 1 section generated; does not collapse to multi-item defaults
  // Strict identity assertion using independent test-owned fixture mapping
  const routeSingletons = new Map()
  for (const t of route.types) {
    const sheet = generateUniversalMathArbeitsblatt({basicTables:{rows:[1,2,3,4,5,6,7,8,9,10],factorMax:10},
      grade: route.grade,
      thema: route.id,
      selectedTaskTypes: [t],
      tasksPerLevel: 2,
    })
    assert(
      Array.isArray(sheet.tasks) && sheet.tasks.length === 1,
      'Route ' + route.id + ' with singleton [' + t + '] must generate exactly 1 task section, got ' + (sheet.tasks ? sheet.tasks.length : 0)
    )
    const generatedTask = sheet.tasks[0]
    const expectedType = getExpectedTaskTypeForRouteChip(t)
    assert.equal(
      generatedTask.type,
      expectedType,
      'Route ' + route.id + ' singleton [' + t + '] must generate task.type ' + expectedType + ', got ' + generatedTask.type
    )
    routeSingletons.set(t, { type: generatedTask.type, title: generatedTask.title })
    if (defaults.length > 1) {
      assert(
        sheet.tasks.length < defaults.length,
        'Route ' + route.id + ' singleton selection must not be replaced by multi-type defaults (' + defaults.join(',') + ')'
      )
    }
  }

  // Distinctness check across distinct route types: no two distinct types produce identical (type, title) signature
  const signatures = new Set()
  for (const [t, info] of routeSingletons.entries()) {
    const sig = info.type + '::' + info.title
    assert(!signatures.has(sig), 'Route ' + route.id + ' distinct type ' + t + ' produced collided task signature ' + sig)
    signatures.add(sig)
  }

  // 2. Multi-selection & reversed order: selection order preserved across sections
  if (route.types.length >= 2) {
    const forwardSelection = route.types.slice(0, Math.min(3, route.types.length))
    const reverseSelection = [...forwardSelection].reverse()

    const forwardSheet = generateUniversalMathArbeitsblatt({basicTables:{rows:[1,2,3,4,5,6,7,8,9,10],factorMax:10},
      grade: route.grade,
      thema: route.id,
      selectedTaskTypes: forwardSelection,
      tasksPerLevel: 2,
    })
    const reverseSheet = generateUniversalMathArbeitsblatt({basicTables:{rows:[1,2,3,4,5,6,7,8,9,10],factorMax:10},
      grade: route.grade,
      thema: route.id,
      selectedTaskTypes: reverseSelection,
      tasksPerLevel: 2,
    })

    assert.equal(
      forwardSheet.tasks.length,
      forwardSelection.length,
      'Forward selection length mismatch for route ' + route.id
    )
    assert.equal(
      reverseSheet.tasks.length,
      reverseSelection.length,
      'Reverse selection length mismatch for route ' + route.id
    )

    // Hardening: Verify forward and reverse sheets match each requested task type's expected identity independently
    for (let i = 0; i < forwardSelection.length; i++) {
      const expectedFwd = routeSingletons.get(forwardSelection[i])
      const actualFwd = forwardSheet.tasks[i]
      assert.equal(actualFwd.type, expectedFwd.type, 'Forward task[' + i + '] type mismatch for route ' + route.id)
      assert.equal(actualFwd.title, expectedFwd.title, 'Forward task[' + i + '] title mismatch for route ' + route.id)

      const expectedRev = routeSingletons.get(reverseSelection[i])
      const actualRev = reverseSheet.tasks[i]
      assert.equal(actualRev.type, expectedRev.type, 'Reverse task[' + i + '] type mismatch for route ' + route.id)
      assert.equal(actualRev.title, expectedRev.title, 'Reverse task[' + i + '] title mismatch for route ' + route.id)
    }

    const forwardTitles = forwardSheet.tasks.map(task => task.title)
    const reverseTitles = reverseSheet.tasks.map(task => task.title)
    assert.deepEqual(
      reverseTitles,
      [...forwardTitles].reverse(),
      'Reversed selection must preserve inverse task order without default reordering for route ' + route.id
    )
  }
}

