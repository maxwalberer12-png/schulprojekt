import fs from 'node:fs';import path from 'node:path';import sharp from 'sharp';
const output=path.resolve('scratch/worksheet-essentials-review');fs.mkdirSync(output,{recursive:true});
const symbolsRoot=path.resolve('scratch/worksheet-symbols'),mossRoot=path.resolve('scratch/moss-worksheet-essentials');
const symbols=JSON.parse(fs.readFileSync(path.join(symbolsRoot,'manifest.json'),'utf8'));
const includeMoss=process.argv.includes('--with-moss');
const moss=includeMoss?JSON.parse(fs.readFileSync(path.join(mossRoot,'manifest.json'),'utf8')).filter(e=>e.status==='rendered'):[];
if(includeMoss&&moss.length!==16)throw Error('Expected all sixteen completed MOSS originals');
const entries=[...symbols.map(e=>({...e,file:path.join(symbolsRoot,e.id+'.png')})),...moss.map(e=>({...e,file:path.join(mossRoot,e.id+'.png')}))];
const cols=4,tile=250,rows=Math.ceil(entries.length/cols),width=cols*tile,height=rows*280;
const bg=Buffer.alloc(width*height*3);for(let y=0;y<height;y++)for(let x=0;x<width;x++){const v=((x/16|0)+(y/16|0))%2?228:250;const i=(y*width+x)*3;bg[i]=bg[i+1]=bg[i+2]=v}
const layers=[];
for(let i=0;i<entries.length;i++){const e=entries[i],left=(i%cols)*tile,top=Math.floor(i/cols)*280;layers.push({input:await sharp(e.file).resize(220,220).png().toBuffer(),left:left+15,top:top+5});layers.push({input:Buffer.from(`<svg width="250" height="40"><rect width="250" height="40" fill="white"/><text x="125" y="27" text-anchor="middle" font-size="16" font-family="sans-serif">${e.title.replaceAll('&','&amp;')}</text></svg>`),left,top:top+235})}
const file=path.join(output,includeMoss?'contact-sheet.png':'symbols-contact-sheet.png');await sharp(bg,{raw:{width,height,channels:3}}).composite(layers).png().toFile(file);fs.writeFileSync(path.join(output,'review-inventory.json'),JSON.stringify(entries.map(({file,...e})=>e),null,2));console.log(JSON.stringify({count:entries.length,file}));
