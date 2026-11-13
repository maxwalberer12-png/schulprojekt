// Structural holes in scissors handles are background, not white object details.
import fs from 'node:fs';import path from 'node:path';import sharp from 'sharp';
const root=path.resolve('scratch/moss-worksheet-essentials'),file=path.join(root,'26-schere.png');
const {data,info}=await sharp(file).ensureAlpha().raw().toBuffer({resolveWithObject:true});
const n=info.width*info.height,removed=[];
for(const [fractionX,fractionY]of [[.33,.79],[.66,.79]]){
 const start=Math.round(fractionY*info.height)*info.width+Math.round(fractionX*info.width);
 const nearWhite=i=>data[i*4+3]>0&&Math.min(data[i*4],data[i*4+1],data[i*4+2])>=242;
 if(!nearWhite(start))throw Error('Scissor-handle seed is not white; inspect image before adjusting');
 const seen=new Uint8Array(n),queue=new Int32Array(n);let head=0,tail=0;seen[start]=1;queue[tail++]=start;
 while(head<tail){const p=queue[head++],x=p%info.width,y=(p/info.width)|0;for(const q of [x?p-1:-1,x<info.width-1?p+1:-1,y?p-info.width:-1,y<info.height-1?p+info.width:-1])if(q>=0&&!seen[q]&&nearWhite(q)){seen[q]=1;queue[tail++]=q}}
 if(tail<1000||tail>n*.15)throw Error('Unexpected handle-hole size '+tail);
 for(let i=0;i<tail;i++)data[queue[i]*4+3]=0;
 removed.push(tail);
}
const image=sharp(data,{raw:info});const bytes=await image.png().toBuffer();fs.writeFileSync(file,bytes);await sharp(bytes).resize(192,192).webp({quality:88}).toFile(path.join(root,'26-schere-thumb.webp'));
const manifestFile=path.join(root,'manifest.json'),manifest=JSON.parse(fs.readFileSync(manifestFile,'utf8'));const entry=manifest.findLast(e=>e.id==='26-schere'&&e.status==='rendered');entry.processing.structuralHoles={method:'two-enclosed-handle-white-floods',threshold:242,removedPixels:removed};fs.writeFileSync(manifestFile,JSON.stringify(manifest,null,2));console.log('Cleared two structural handle holes '+JSON.stringify(removed));
