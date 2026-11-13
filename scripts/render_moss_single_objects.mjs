// Sequential native MOSS batch; originals remain untouched for review.
import fs from 'node:fs';import path from 'node:path';import Module,{createRequire} from 'node:module';
const require=createRequire(import.meta.url),ts=require('typescript'),resolve=Module._resolveFilename;
Module._resolveFilename=function(name,...args){return resolve.call(this,name.startsWith('@/')?path.join(process.cwd(),name.slice(2)):name,...args)};
require.extensions['.ts']=(m,f)=>m._compile(ts.transpileModule(fs.readFileSync(f,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,esModuleInterop:true,target:ts.ScriptTarget.ES2020}}).outputText,f);
const {submitComfyPrompt,pollComfyHistory}=require('../lib/comfyImageClient.ts');const sharp=require('sharp');
const config=process.argv[2]?JSON.parse(fs.readFileSync(process.argv[2],'utf8')):null;
const out=path.resolve(config?.output||'scratch/moss-single-objects');fs.mkdirSync(out,{recursive:true});
const subjects=config?.subjects||[
 ['06-apfel','Apfel','one single red apple with one short brown stem, no leaves, clear recognizable apple silhouette'],
 ['07-bleistift','Bleistift','one single yellow wooden graphite pencil, diagonal orientation from bottom left to top right, sharpened tip, plain unmarked yellow barrel, no eraser'],
 ['08-schulranzen','Schulranzen','one single closed blue school backpack, front three quarter view, one front pocket, simple rounded school bag shape, no dangling accessories'],
 ['09-blatt','Blatt','one single green maple leaf with a short stem, recognizable five lobed outline, simple visible leaf veins'],
 ['10-schmetterling','Schmetterling','one single orange butterfly viewed from above, two symmetrical pairs of wings, one slender body and exactly two antennae, wings open, simple dark wing outlines']
];
const manifestFile=path.join(out,'manifest.json');const manifest=fs.existsSync(manifestFile)?JSON.parse(fs.readFileSync(manifestFile,'utf8')):[];
for(let i=0;i<subjects.length;i++){
 const [id,title,subject]=subjects[i];if(manifest.find(x=>x.id===id&&x.status==='rendered'))continue;
 const prompt=`Original primary school textbook illustration. ${subject}. Exactly ONE isolated object in the entire image, large centered complete silhouette with generous empty margins. Clean friendly hand-drawn educational clipart, confident medium charcoal outlines, restrained warm natural colors, flat color fills with very subtle shading inside the object only. Pure uniform solid white background (#ffffff). No ground, no floor, no cast shadow, no scenery, no decoration, no frame, no other objects. No text, no letters, no numbers, no watermark. Not photorealistic, not 3D. Object fully visible and not cropped.`;
 const negative='multiple objects, duplicate, extra object, background scenery, floor, cast shadow, text, letters, words, watermark, logo, photograph, 3d render, cropped, border';
 const seed=(config?.seedBase||10112026)+i;const controller=new AbortController();const timer=setTimeout(()=>controller.abort(),1800000);
 let entry={id,title,seed,prompt,negative,status:'submitting'};manifest.push(entry);const save=()=>fs.writeFileSync(manifestFile,JSON.stringify(manifest,null,2));save();
 try{entry.promptId=await submitComfyPrompt('http://127.0.0.1:8188','single-object-library',prompt,negative,seed,controller.signal);entry.status='rendering';save();console.log('Rendering '+title+' '+entry.promptId);
 const image=await pollComfyHistory('http://127.0.0.1:8188',entry.promptId,controller.signal,1790000);entry.source=image;
 const res=await fetch('http://127.0.0.1:8188/view?'+new URLSearchParams(image),{signal:controller.signal});if(!res.ok)throw Error('download '+res.status);
 const bytes=Buffer.from(await res.arrayBuffer());const meta=await sharp(bytes).metadata();if(meta.width!==1024||meta.height!==1024)throw Error('Unexpected dimensions');
 fs.writeFileSync(path.join(out,id+'-original.png'),bytes);entry.status='rendered';entry.width=meta.width;entry.height=meta.height;save();console.log('Rendered '+title);
 }catch(error){entry.status='failed';entry.error=String(error);save();throw error}finally{clearTimeout(timer)}
}
console.log('COMPLETE '+manifest.filter(x=>x.status==='rendered').length+' originals at '+out);
