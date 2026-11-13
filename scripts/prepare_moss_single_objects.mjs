// Remove only border-connected near-white background; preserve enclosed white details.
import fs from 'node:fs';import path from 'node:path';import sharp from 'sharp';
const root=path.resolve(process.argv[2]||'scratch/moss-single-objects');const manifest=JSON.parse(fs.readFileSync(path.join(root,'manifest.json'),'utf8'));
const done=manifest.filter(e=>e.status==='rendered');
for(const entry of done){
 const {data,info}=await sharp(path.join(root,entry.id+'-original.png')).removeAlpha().raw().toBuffer({resolveWithObject:true});
 const {width:w,height:h}=info,n=w*h,mask=new Uint8Array(n),queue=new Int32Array(n);let head=0,tail=0;
 const isBg=p=>Math.min(data[p*3],data[p*3+1],data[p*3+2])>=242;
 const add=p=>{if(!mask[p]&&isBg(p)){mask[p]=1;queue[tail++]=p}};
 for(let x=0;x<w;x++){add(x);add((h-1)*w+x)}for(let y=0;y<h;y++){add(y*w);add(y*w+w-1)}
 while(head<tail){const p=queue[head++],x=p%w,y=(p/w)|0;if(x)add(p-1);if(x<w-1)add(p+1);if(y)add(p-w);if(y<h-1)add(p+w)}
 const rgba=Buffer.alloc(n*4);let visible=0;
 for(let p=0;p<n;p++){let alpha=mask[p]?0:255;const x=p%w,y=(p/w)|0;
 // Decontaminate the antialiased white matte immediately beside removed pixels.
 if(alpha&&((x&&mask[p-1])||(x<w-1&&mask[p+1])||(y&&mask[p-w])||(y<h-1&&mask[p+w]))){const minimum=Math.min(data[p*3],data[p*3+1],data[p*3+2]);alpha=Math.max(0,Math.min(255,Math.round((255-minimum)*255/48)))}
 for(let c=0;c<3;c++)rgba[p*4+c]=alpha?Math.max(0,Math.min(255,Math.round((data[p*3+c]-255*(1-alpha/255))/(alpha/255)))):0;
 rgba[p*4+3]=alpha;if(alpha===255)visible++;
 }
 if(tail<n*.25||visible<n*.025)throw Error('Invalid cutout '+entry.id);
 await sharp(rgba,{raw:{width:w,height:h,channels:4}}).png().toFile(path.join(root,entry.id+'.png'));
 await sharp(rgba,{raw:{width:w,height:h,channels:4}}).resize(192,192,{fit:'inside'}).webp({quality:88}).toFile(path.join(root,entry.id+'-thumb.webp'));
 entry.processing={method:'border-connected-white-matte-removal',backgroundThreshold:242,transparentPixels:tail,opaquePixels:visible,hasAlpha:true};
}
fs.writeFileSync(path.join(root,'manifest.json'),JSON.stringify(manifest,null,2));
const width=1250,height=Math.max(1,Math.ceil(done.length/5))*300,tile=250;
const bg=Buffer.alloc(width*height*3);for(let y=0;y<height;y++)for(let x=0;x<width;x++){const v=((x/16|0)+(y/16|0))%2?225:250;const i=(y*width+x)*3;bg[i]=bg[i+1]=bg[i+2]=v}
const composite=[];for(let i=0;i<done.length;i++){composite.push({input:await sharp(path.join(root,done[i].id+'.png')).resize(230,230).toBuffer(),left:(i%5)*tile+10,top:Math.floor(i/5)*300+10});composite.push({input:Buffer.from(`<svg width="250" height="40"><rect width="250" height="40" fill="white"/><text x="125" y="26" text-anchor="middle" font-size="18" font-family="sans-serif">${done[i].title}</text></svg>`),left:(i%5)*tile,top:Math.floor(i/5)*300+260})}
await sharp(bg,{raw:{width,height,channels:3}}).composite(composite).png().toFile(path.join(root,'contact-sheet.png'));console.log('Processed '+done.length+' transparent cutouts');
