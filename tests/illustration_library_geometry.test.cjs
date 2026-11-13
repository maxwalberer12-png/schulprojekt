const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),ts=require('typescript')
const file=path.resolve('lib/illustrationLibrary.ts'),m={exports:{}}
new Function('require','module','exports',ts.transpileModule(fs.readFileSync(file,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2020}}).outputText)(require,m,m.exports)
const {ILLUSTRATION_LIBRARY:assets,constrainIllustration,illustrationPageKeys}=m.exports
assert.equal(assets.length,52);assert.equal(new Set(assets.map(a=>a.id)).size,assets.length)
for(const a of assets){assert(fs.statSync(path.join('public',a.src)).size>0);assert(fs.statSync(path.join('public',a.src.replace(/\.(png|svg)$/,'-thumb.webp'))).size>0)}
assert.deepEqual(illustrationPageKeys(['0','0','a','0','a']),['0:0','0:1','a:0','0:2','a:1'])
for(const x of [-10000,0,45.5,200,794,10000,NaN,Infinity]) for(const y of [-10000,0,38,500,1122,10000,NaN,Infinity]) for(const size of [-500,0,48,150,500,5000,NaN,Infinity]){
 const a=constrainIllustration({id:'i',assetId:'a',page:'0:0',x,y,size})
 assert(Number.isFinite(a.x)&&Number.isFinite(a.y)&&Number.isFinite(a.size));assert(a.x>=45.5&&a.x+a.size<=748.5);assert(a.y>=38&&a.y+a.size<=1070);assert(a.size>=48&&a.size<=500)
}
assert(!fs.readFileSync('public/illustrations/moss/provenance.json','utf8').includes('C:\\\\Users'),'Public provenance contains no machine-specific user path')
console.log('PASS catalogue assets, thumbnails, unique IDs, stable page keys and finite printable bounds')
