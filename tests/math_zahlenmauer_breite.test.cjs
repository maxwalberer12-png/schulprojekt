const fs = require('node:fs'), path = require('node:path'), Module = require('node:module'), ts = require('typescript'), assert = require('node:assert/strict')
const root = path.resolve(__dirname, '..'), resolve = Module._resolveFilename
Module._resolveFilename = function(name, ...args) { return resolve.call(this, name.startsWith('@/') ? path.join(root, name.slice(2)) : name, ...args) }
require.extensions['.ts'] = (m, f) => m._compile(ts.transpileModule(fs.readFileSync(f, 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } }).outputText, f)
const { generateZahlenmauern } = require('../lib/generators/mathe/zahlenmauerGenerator.ts')
const { maxZahlenmauerRows, generateUniversalMathArbeitsblatt } = require('../lib/generators/mathe/universalMathGenerator.ts')
assert.deepEqual([10,20,100,1000].map(x => maxZahlenmauerRows(x)), [3,4,6,6])
assert.equal(maxZahlenmauerRows(100, false), 4)
for (const [max, size, carry] of [[10,3,true],[20,4,false],[20,4,true],[100,5,true],[100,6,true],[1000,6,true]]) {
  for (let n = 0; n < 100; n++) {
    const item = generateZahlenmauern(1,max,size,carry).items[0]
    assert.equal(item.layers.length,size)
    assert.equal(item.layers[0].length,size)
    item.layers.forEach((layer, r) => {
      assert.equal(layer.length,size-r)
      layer.forEach((value,c) => {
        assert(value > 0 && value <= max)
        if(r) {
          const a=item.layers[r-1][c], b=item.layers[r-1][c+1]
          assert.equal(value,a+b)
          if (!carry && a+b > 10) assert((a%10)+(b%10)<10)
        }
      })
    })
    if(size>3) assert.equal(item.missing.length,size*(size-1)/2)
  }
}
assert.throws(() => generateZahlenmauern(1,20,6), /Zahlenraum/)
const task=generateUniversalMathArbeitsblatt({grade:3,thema:'k3_zr1000_halbschriftlich',selectedTaskTypes:['zahlenmauern_k3'],tasksPerLevel:4,wallRows:6}).tasks[0]
assert(task.items.every(item => item.rows === 6 && item.layers.length === 6))
console.log('PASS: Zahlenmauern 3–6, Zahlenraum, Übertrag, Lösbarkeit und K3-Routing')
