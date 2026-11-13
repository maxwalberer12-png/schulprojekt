import fs from 'node:fs';import assert from 'node:assert/strict';import sharp from 'sharp';
const ids=['06-apfel','07-bleistift','08-schulranzen','09-blatt','10-schmetterling',...JSON.parse(fs.readFileSync('scripts/moss-animal-library.json','utf8')).subjects.map(s=>s[0])];
assert.equal(ids.length,20);
for(const id of ids){
 const file='public/illustrations/moss/'+id+'.png';assert(fs.existsSync(file),'Missing new asset '+id);
 const {data,info}=await sharp(file).ensureAlpha().raw().toBuffer({resolveWithObject:true});assert.equal(info.width,1024);assert.equal(info.height,1024);
 let transparent=0,opaque=0;for(let i=3;i<data.length;i+=4){if(data[i]===0)transparent++;if(data[i]===255)opaque++}
 assert(transparent>info.width*info.height*.25,id+' needs transparent background');assert(opaque>info.width*info.height*.025,id+' needs visible object');
 for(const [x,y] of [[0,0],[1023,0],[0,1023],[1023,1023]])assert.equal(data[(y*info.width+x)*4+3],0,id+' transparent corner');
 const thumb=await sharp(file.replace('.png','-thumb.webp')).metadata();assert(thumb.hasAlpha,id+' thumbnail transparency');
}
const catalogue=fs.readFileSync('lib/illustrationLibrary.ts','utf8');for(const id of ids)assert(catalogue.includes('/'+id+'.png'),'Not catalogued '+id);
console.log('PASS twenty 1024px PNGs, real transparent alpha, visible foreground, transparent thumbnails and catalogue entries');
