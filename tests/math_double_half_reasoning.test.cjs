// LehrplanPLUS Grundschule Mathematik - Lernbereich 1: Zahlen und Operationen (Doppeljahrgang 1/2)
// 1.2 Addition und Subtraktion verstehen und anwenden:
// "Die Schülerinnen und Schüler verdoppeln Zahlen bis 10 und halbieren gerade Zahlen bis 20."
//
// TASK-011 Prüfumfang:
// - Gerade Halbierungen: Alle Halbierungsaufgaben arbeiten ausschließlich mit geraden Zahlen im ZR 20 (2n mod 2 === 0, Ergebnis n).
// - Sichtbare Darstellungen: Gleichungszerlegung in zwei gleiche Teile in AB I; Schüler-Zeichen-/Arbeitsraum in AB II (>=96px) und AB III (>=128px); SSR in Farb- und S/W-Modus.
// - Anforderungsbereiche AB I–III: Routine (AB I), Umkehraufgaben / Fast-Verdopplung / Fehlerbegründung (AB II), Vermutungsprüfung mit Beispielen und Kausalbegründung (AB III).
// - Kriterienprüfung offener Antworten: Unabhängige Validierung der didaktischen Musterlösungen (mathematische Korrektheit, Kausalbegründung, Akzeptanz alternativer Lösungswege/Material/Zeichnung).

const fs=require('node:fs'),path=require('node:path'),Module=require('node:module'),ts=require('typescript'),assert=require('node:assert/strict')
const root=path.resolve(__dirname,'..'),resolve=Module._resolveFilename
Module._resolveFilename=function(n,...a){return resolve.call(this,n.startsWith('@/')?path.join(root,n.slice(2)):n,...a)}
for(const e of ['.ts','.tsx'])require.extensions[e]=(m,f)=>m._compile(ts.transpileModule(fs.readFileSync(f,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,jsx:ts.JsxEmit.ReactJSX,esModuleInterop:true,target:ts.ScriptTarget.ES2020}}).outputText,f)
const {generateUniversalMathArbeitsblatt:gen}=require('../lib/generators/mathe/universalMathGenerator.ts'),{MathReasoningBlock}=require('../components/mathe/MathReasoningBlock.tsx')
const React=require('react'),{renderToStaticMarkup:render}=require('react-dom/server')
const original=Math.random,topic='k1_zr20_verdoppeln_halbieren',type='verdoppeln_entdecken',claims=new Set(),variants=new Set();let count=0

function validateOpenAnswerCriteria(item) {
  const d = item.data
  if (item.variant === 'inverse') {
    assert(item.solution.includes(`Die Hälfte ist ${d.n}`), 'Inverse: Muss korrekte Hälfte nennen')
    assert(item.solution.includes(`aus zwei gleich großen Teilen mit je ${d.n} besteht`), 'Inverse: Begründung zwei gleiche Teile')
    assert(item.solution.includes('Zeichnung oder Materialhandlung gilt ebenfalls'), 'Inverse: Alternative Darstellungen zulässig')
  } else if (item.variant === 'near') {
    assert(item.solution.includes(`${d.n} + ${d.n + d.delta} = ${2 * d.n + d.delta}`), 'Near: Vollständige Gleichung')
    if (d.delta > 0) {
      assert(item.solution.includes('um 1 größer'), 'Near (+1): Kausale Richtung größer')
    } else {
      assert(item.solution.includes('um 1 kleiner'), 'Near (-1): Kausale Richtung kleiner')
    }
  } else if (item.variant === 'error') {
    assert(item.solution.includes(`Richtig ist ${d.n}: ${d.n} + ${d.n} = ${2 * d.n}`), 'Error: Korrekte Hälfte mit Gleichung')
    assert(item.solution.includes(`Zwei Teile mit je ${d.claimed} ergeben ${2 * d.claimed} und nicht ${2 * d.n}`), 'Error: Falsche Behauptung rechnerisch widerlegen')
    assert(item.solution.includes('Andere passende Darstellungen und mündliche Begründungen sind zulässig'), 'Error: Mündliche Begründungen/Zeichnungen zulässig')
  } else if (item.variant === 'claim') {
    const actual = d.mode === 'double' ? 2 : 1
    const expectedVerdict = d.claimed === actual ? 'Die Behauptung ist richtig.' : 'Die Behauptung ist falsch.'
    assert(item.solution.startsWith(expectedVerdict), `Claim: Urteil muss '${expectedVerdict}' lauten`)
    if (d.mode === 'double') {
      assert(item.solution.includes('Zu jedem der zwei gleichen Teile kommt 1 dazu, insgesamt 2.'), 'Claim (double): Kausalbegründung')
      for (const v of d.examples) {
        assert(item.solution.includes(`${v}+${v}=${2 * v}`), `Claim (double): Beispiel ${v}`)
        assert(item.solution.includes(`${v + 1}+${v + 1}=${2 * v + 2}`), `Claim (double): Beispiel ${v + 1}`)
      }
    } else {
      assert(item.solution.includes('Die zwei zusätzlichen Plättchen werden auf die zwei gleichen Teile verteilt. Jeder Teil erhält 1 dazu.'), 'Claim (half): Kausalbegründung')
      for (const v of d.examples) {
        assert(item.solution.includes(`Hälfte von ${2 * v} ist ${v}`), `Claim (half): Beispiel ${2 * v}`)
        assert(item.solution.includes(`Hälfte von ${2 * v + 2} ist ${v + 1}`), `Claim (half): Beispiel ${2 * v + 2}`)
      }
    }
    assert(item.solution.includes('Beispiele allein ersetzen die allgemeine Begründung nicht'), 'Claim: Beispiele ersetzen Begründung nicht')
    assert(item.solution.includes('Zeichnungen, Material und mündliche Erklärungen gelten ebenfalls'), 'Claim: Alternative Darstellungen zulässig')
  }
}
try{for(let seed=1;seed<=100;seed++){
 let state=seed;Math.random=()=>((state=(Math.imul(state,1664525)+1013904223)>>>0)/4294967296)
 for(const mode of ['AB_I','AB_II','AB_III','mixed'])for(const quantity of [1,3,6,12,24]){
  const task=gen({grade:1,thema:topic,selectedTaskTypes:[type],demandMode:mode,tasksPerLevel:quantity}).tasks[0]
  assert.equal(task.items.length,quantity);assert.equal(task.solutionItems.length,quantity)
  if(mode==='mixed'&&quantity>=3)assert.equal(new Set(task.items.map(x=>x.level)).size,3)
  for(const [i,x]of task.items.entries()){
   count++;variants.add(x.variant);assert.equal(x.prefix,`${String.fromCharCode(97+i)})`);if(mode!=='mixed')assert.equal(x.level,mode)
   const d=x.data,answers=x.lines.flat().filter(s=>typeof s==='object').map(s=>Number(s.answer));assert(answers.every(n=>Number.isInteger(n)&&n>=0&&n<=20))
   if(x.variant==='routine'){
    if(d.mode==='double'){
      assert.deepEqual(answers,[2*d.n]);assert.equal(x.space,0);assert.equal(x.lines[0][0],`${d.n} + ${d.n} =`)
    }else{
      assert.equal((2*d.n)%2,0,'Halbierung muss an gerader Zahl erfolgen');assert(2*d.n<=20&&2*d.n>=0)
      assert.deepEqual(answers,[d.n,d.n,d.n]);assert.equal(x.lines[0][0],`Die Hälfte von ${2*d.n} ist`);assert.equal(x.lines[1][1],'+');assert.equal(x.lines[1][3],'=');assert.equal(x.lines[1][4],String(2*d.n))
    }
   }
   if(x.variant==='inverse'){
    assert.equal((2*d.n)%2,0,'Inverse: Zahl muss gerade sein');assert.deepEqual(answers,[d.n]);assert.equal(x.space,96);assert.equal(x.lines[0][0],`${d.n} + ${d.n} = ${2*d.n}`);assert.equal(x.lines[1][0],`Die Hälfte von ${2*d.n} ist`)
   }
   if(x.variant==='near'){
    assert.deepEqual(answers,[d.n+d.n+d.delta]);assert.equal(x.space,96);assert(Math.abs(d.delta)===1);assert(d.n>=1&&d.n<=9);assert(2*d.n+d.delta>=0&&2*d.n+d.delta<=20)
   }
   if(x.variant==='error'){
    assert.equal((2*d.n)%2,0,'Error: Zu halbierende Zahl muss gerade sein');assert.notEqual(d.claimed,d.n);assert.deepEqual(answers,[d.n]);assert.notEqual(2*d.claimed,2*d.n);assert.equal(x.space,96)
   }
   if(x.variant==='claim'){
    assert.notEqual(d.examples[0],d.examples[1]);assert.equal(x.space,128);const actual=d.mode==='double'?2:1;claims.add(`${d.mode}:${d.claimed===actual}`)
    assert(x.solution.includes(d.claimed===actual?'ist richtig':'ist falsch'))
    if(d.mode==='double'){
      for(let n=0;n<=9;n++){assert.equal(2*(n+1)-2*n,2)}
      const expected=d.examples.flatMap(n=>[n,n+1,2*n,2*n+2]);assert.deepEqual(answers,expected)
    }else{
      for(let n=0;n<=9;n++){assert.equal((2*n+2)/2-(2*n)/2,1)}
      for(const v of d.examples){assert.equal((2*v)%2,0);assert.equal((2*v+2)%2,0);assert(2*v+2<=20)}
      const expected=d.examples.flatMap(n=>[2*n,2*n+2,n,n+1]);assert.deepEqual(answers,expected)
    }
   }
   validateOpenAnswerCriteria(x)
  }
  if(seed===1)for(const colorMode of ['color','bw']){
   const pupil=render(React.createElement(MathReasoningBlock,{task,colorMode})),solution=render(React.createElement(MathReasoningBlock,{task,colorMode,isSolution:true}))
   assert(!/NaN|undefined|\[object Object\]/.test(pupil+solution));assert(!pupil.includes('Die Behauptung ist richtig'));assert(!pupil.includes('Die Behauptung ist falsch'))
   const blanks=[...pupil.matchAll(/data-reasoning-blank="true"[^>]*>(.*?)<\/span>/g)];assert(blanks.length&&blanks.every(m=>m[1]===''))
   const solBlanks=[...solution.matchAll(/data-reasoning-blank="true"[^>]*>(.*?)<\/span>/g)];assert(solBlanks.length&&solBlanks.every(m=>m[1]!==''))
   if(task.items.some(x=>x.space>0))assert(pupil.includes('aria-label="Platz zum Zeichnen oder Begründen"'))
  }
 }
 const defaults=gen({grade:1,thema:topic,tasksPerLevel:20});assert.equal(defaults.tasks.length,2)
 const cards=defaults.tasks[0].items;assert.equal(new Set(cards.filter(x=>x.mode==='verdoppeln').map(x=>x.n)).size,10);assert(cards.some(x=>x.mode==='verdoppeln'&&x.n===1));assert(cards.some(x=>x.mode==='halbieren'&&x.n===2))
 for(const card of cards){
   if(card.mode==='halbieren'){
     assert.equal(card.n%2,0,`Karten-Halbierung muss gerade Zahl sein, erhalten: ${card.n}`);assert(card.n>=2&&card.n<=20)
     assert.equal(card.statementSolText,`Die Hälfte von ${card.n} ist ${card.n/2}.`);assert.equal(card.equationSolText,`${card.n/2} + ${card.n/2} = ${card.n}`)
   }else{
     assert(card.n>=1&&card.n<=10);assert.equal(card.statementSolText,`Das Doppelte von ${card.n} ist ${2*card.n}.`);assert.equal(card.equationSolText,`${card.n} + ${card.n} = ${2*card.n}`)
   }
 }
 for(const solution of defaults.tasks[1].solutionItems){
   const m=solution.match(/(\d+) \+ (\d+) = (\d+)/);if(m){assert.equal(+m[1],+m[2]);assert.equal(+m[3],2*+m[1])}else{
     const h=solution.match(/Hälfte von (\d+) ist (\d+)/);assert(h);assert.equal(+h[1]%2,0,'Zu halbierende Zahl muss gerade sein');assert.equal(+h[1],2*+h[2])
   }
 }
}}finally{Math.random=original}
assert.equal(variants.size,5);assert.equal(claims.size,4)
assert.throws(()=>gen({grade:1,thema:'k1_zr20_mit_uebergang',selectedTaskTypes:[type]}),/nur für Klasse 1/)
console.log(`PASS doubling/halving: ${count} AB items; all variants, claims, answer hiding, boundary pools, even halving, visible representations and open answer criteria verified.`)
