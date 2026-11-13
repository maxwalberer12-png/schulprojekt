const fs=require('node:fs'),assert=require('node:assert/strict'),ts=require('typescript');const m={exports:{}};new Function('module','exports',ts.transpileModule(fs.readFileSync('lib/illustrationLibrary.ts','utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS}}).outputText)(m,m.exports);
const {constrainIllustration,resizeIllustration}=m.exports;
assert.equal(constrainIllustration({id:'i',assetId:'a',page:'0:0',x:100,y:100,size:150}).rotation,0,'Legacy placements default to zero rotation');
for(const rotation of [-1000,-180,-135,-90,-45,0,45,90,135,180,1000,NaN,Infinity])for(const x of [-100,45.5,600,1000])for(const y of [-100,38,900,1200])for(const size of [48,150,500,10000]){
 const a=constrainIllustration({id:'i',assetId:'a',page:'0:0',x,y,size,rotation});assert(Number.isFinite(a.rotation));assert(a.rotation>=-180&&a.rotation<=180);
 const f=Math.abs(Math.cos(a.rotation*Math.PI/180))+Math.abs(Math.sin(a.rotation*Math.PI/180)),extra=a.size*(f-1)/2;
 assert(a.x-extra>=45.5-1e-7&&a.x+a.size+extra<=748.5+1e-7,JSON.stringify(a));assert(a.y-extra>=38-1e-7&&a.y+a.size+extra<=1070+1e-7,JSON.stringify(a));
}
assert.equal(typeof resizeIllustration,'function');
const a={id:'i',assetId:'a',page:'0:0',x:250,y:250,size:150,rotation:90};
const b=resizeIllustration(a,-20,20);assert.equal(b.size,170);assert.equal(b.x,230);assert.equal(b.y,250);
console.log('PASS rotation defaults, finite normalization, rotated printable bounds and local-axis corner resize');
