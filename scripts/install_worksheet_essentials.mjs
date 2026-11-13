// Install only completed, reviewed cutouts; catalogue registration is a separate step.
import fs from 'node:fs';import path from 'node:path';import sharp from 'sharp';
const root=path.resolve('scratch/moss-worksheet-essentials'),symbolsRoot=path.resolve('scratch/worksheet-symbols');
const config=JSON.parse(fs.readFileSync('scripts/moss-worksheet-essentials.json','utf8'));
const manifest=JSON.parse(fs.readFileSync(path.join(root,'manifest.json'),'utf8'));
const symbols=JSON.parse(fs.readFileSync(path.join(symbolsRoot,'manifest.json'),'utf8'));
const completed=config.subjects.map(([id])=>{const e=manifest.findLast(e=>e.id===id&&e.status==='rendered');if(!e?.processing?.hasAlpha)throw Error('Incomplete cutout '+id);return e});
if(completed.length!==16||symbols.length!==16)throw Error('Expected 16 objects and 16 symbols');
const additions=[];
for(let i=0;i<completed.length;i++){
 const e=completed[i];const file=path.join(root,e.id+'.png');const metadata=await sharp(file).metadata();if(metadata.width!==1024||metadata.height!==1024||!metadata.hasAlpha)throw Error('Invalid image '+e.id);
 const target=path.resolve('public/illustrations/moss');fs.mkdirSync(target,{recursive:true});
 for(const suffix of ['.png','-thumb.webp'])fs.copyFileSync(path.join(root,e.id+suffix),path.join(target,e.id+suffix));
 const category=i<10?'Schulmaterial':i<13?'Pflanzen & Natur':'Alltag & Dinge';
 additions.push({id:e.id.replace(/^\d+-/,''),title:e.title,category,tags:[e.title,category,'Einzelobjekt','transparent',...({lupe:['Untersuchen','Forschen'],gluehbirne:['Idee','Tipp','Nachdenken'],sanduhr:['Zeit','Warten'],puzzleteil:['Knobeln','Zuordnen'],sprechblase:['Sprechen','Dialog','Deutsch']}[e.id.replace(/^\d+-/,'')]||[])],src:'/illustrations/moss/'+e.id+'.png'});
}
const vectorTarget=path.resolve('public/illustrations/symbols');fs.mkdirSync(vectorTarget,{recursive:true});
for(const e of symbols){for(const suffix of ['.svg','.png','-thumb.webp'])fs.copyFileSync(path.join(symbolsRoot,e.id+suffix),path.join(vectorTarget,e.id+suffix));const {method,rasterCopy,editableVector,...asset}=e;additions.push(asset)}
const provenance=completed.map(({id,title,prompt,negative,seed,promptId,width,height,processing})=>({id,title,prompt,negative,seed,promptId,width,height,processing,source:'Generated locally with MOSS-Image-SFT; transparent matte prepared after rendering'}));
fs.writeFileSync('public/illustrations/moss/essentials-provenance.json',JSON.stringify(provenance,null,2));
fs.writeFileSync(path.join(vectorTarget,'provenance.json'),JSON.stringify(symbols,null,2));
fs.writeFileSync('scratch/worksheet-essentials-review/new-catalogue-entries.json',JSON.stringify(additions,null,2));
console.log(JSON.stringify({installedObjects:completed.length,installedVectors:symbols.length,entries:additions.length}));
