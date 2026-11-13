// Regression for useful worksheet additions, not just a larger declared catalogue.
import fs from 'node:fs';import path from 'node:path';import assert from 'node:assert/strict';import sharp from 'sharp';import ts from 'typescript';
const m={exports:{}};new Function('module','exports',ts.transpileModule(fs.readFileSync('lib/illustrationLibrary.ts','utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS}}).outputText)(m,m.exports);
const assets=m.exports.ILLUSTRATION_LIBRARY;
const subjects=JSON.parse(fs.readFileSync('scripts/moss-worksheet-essentials.json','utf8')).subjects;
const symbols=JSON.parse(fs.readFileSync('scratch/worksheet-symbols/manifest.json','utf8'));
assert.equal(subjects.length,16);assert.equal(symbols.length,16);assert.equal(assets.length,52,'All 32 additions must be available in the actual library');
const added=[...subjects.map(([file,title])=>({id:file.replace(/^\d+-/,''),title,src:'/illustrations/moss/'+file+'.png'})),...symbols];
for(const expected of added){
 const asset=assets.find(a=>a.id===expected.id);assert(asset,'Missing actual catalogue entry '+expected.id);assert.equal(asset.src,expected.src);assert.equal(asset.title,expected.title);
 assert(asset.tags.includes('transparent'));assert(asset.category&&asset.tags.length>=3);
 const file=path.join('public',asset.src);assert(fs.existsSync(file));
 const {data,info}=await sharp(file).ensureAlpha().raw().toBuffer({resolveWithObject:true});assert.equal(info.width,1024);assert.equal(info.height,1024);
 let clear=0,visible=0;for(let i=3;i<data.length;i+=4){if(data[i]===0)clear++;if(data[i]>128)visible++}
 assert(clear>info.width*info.height*.25,asset.id+' transparent background');assert(visible>info.width*info.height*.01,asset.id+' visible motif');
 for(const [x,y]of [[0,0],[1023,0],[0,1023],[1023,1023]])assert.equal(data[(y*info.width+x)*4+3],0,asset.id+' corners');
 const thumbnail=file.replace(/\.(png|svg)$/,'-thumb.webp');assert((await sharp(thumbnail).metadata()).hasAlpha,asset.id+' transparent thumbnail');
 if(asset.src.endsWith('.svg')){const source=fs.readFileSync(file,'utf8');assert(!/<(image|script|foreignObject)\b|https?:\/\/(?!www.w3.org)/i.test(source),'real self-contained vector, not embedded raster');assert(source.includes('viewBox="0 0 256 256"'));}
}
assert.equal(assets.filter(a=>a.category==='Pfeile & Verbindungen').length,10);
assert.equal(assets.filter(a=>a.category==='Symbole & Markierungen').length,6);
assert.equal(new Set(assets.map(a=>a.id)).size,52);
console.log('PASS 32 real new library entries: 16 transparent MOSS objects, 10 vector arrows and 6 vector symbols; alpha, corners, thumbnails, source identity and categories');
