const fs=require('node:fs'),assert=require('node:assert/strict'),ts=require('typescript');const m={exports:{}};new Function('module','exports',ts.transpileModule(fs.readFileSync('lib/illustrationLibrary.ts','utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS}}).outputText)(m,m.exports);
const {constrainIllustration,resizeIllustration,illustrationDimensions,scaleIllustration,illustrationResizeCursor}=m.exports;
assert.equal(typeof illustrationDimensions,'function','Rectangular dimensions must preserve legacy square placements');
const near=(a,b,label)=>assert(Math.abs(a-b)<1e-5,`${label}: ${a} != ${b}`);
const handles={nw:[-1,-1],n:[0,-1],ne:[1,-1],e:[1,0],se:[1,1],s:[0,1],sw:[-1,1],w:[-1,0]};
const anchor=(p,h)=>{const {width:w,height:v}=illustrationDimensions(p),[hx,hy]=handles[h],a=(p.rotation||0)*Math.PI/180,c=Math.cos(a),s=Math.sin(a);return [p.x+w/2-c*hx*w/2+s*hy*v/2,p.y+v/2-s*hx*w/2-c*hy*v/2]};
const within=p=>{const {width:w,height:h}=illustrationDimensions(p),a=p.rotation*Math.PI/180,c=Math.abs(Math.cos(a)),s=Math.abs(Math.sin(a)),ex=(c*w+s*h-w)/2,ey=(s*w+c*h-h)/2;assert(w>=48-1e-6&&w<=500+1e-6&&h>=48-1e-6&&h<=500+1e-6,JSON.stringify(p));assert(p.x-ex>=45.5-1e-6&&p.x+w+ex<=748.5+1e-6&&p.y-ey>=38-1e-6&&p.y+h+ey<=1070+1e-6,JSON.stringify(p))};
const legacy={id:'i',assetId:'a',page:'0:0',x:250,y:250,size:150};assert.deepEqual(illustrationDimensions(legacy),{width:150,height:150});
let cases=0;
for(const rotation of [0,30,45,90,135,-45,-90,179])for(const [handle,[hx,hy]] of Object.entries(handles)){
 const base=constrainIllustration({...legacy,width:160,height:100,rotation}),a=rotation*Math.PI/180,c=Math.cos(a),s=Math.sin(a),lx=hx*24,ly=hy*15;
 const result=resizeIllustration(base,c*lx-s*ly,s*lx+c*ly,handle),d=illustrationDimensions(result),fixed=anchor(base,handle),next=anchor(result,handle);
 near(fixed[0],next[0],`${handle} opposite anchor x`);near(fixed[1],next[1],`${handle} opposite anchor y`);near(result.rotation,base.rotation,'rotation preserved');
 if(!hy){near(d.width,184,'side width');near(d.height,100,'side height unchanged')}else if(!hx){near(d.width,160,'top/bottom width unchanged');near(d.height,115,'top/bottom height')}else{near(d.width/d.height,1.6,'corners preserve current aspect ratio');assert(d.width>160&&d.height>100)}within(result);cases++;
}
for(const rotation of [-135,-90,-45,0,30,45,90,135,179])for(const [width,height] of [[48,48],[150,150],[500,48],[48,500],[500,500],[NaN,Infinity]])for(const handle of Object.keys(handles))for(const delta of [-100000,100000,NaN,Infinity]){
 const base=constrainIllustration({...legacy,x:-500,y:1200,width,height,rotation}),out=resizeIllustration(base,delta,delta,handle);within(out);const a=anchor(base,handle),b=anchor(out,handle);near(a[0],b[0],'clamped anchor x');near(a[1],b[1],'clamped anchor y');cases++;
}
const stretched=constrainIllustration({...legacy,width:300,height:100});const scaled=scaleIllustration(stretched,150);near(scaled.width,150,'slider width');near(scaled.height,50,'slider keeps stretched ratio');const smallest=scaleIllustration(stretched,48);near(smallest.width,144,'minimum proportional width');near(smallest.height,48,'minimum height');
assert.equal(illustrationResizeCursor('e',0),'ew-resize');assert.equal(illustrationResizeCursor('e',90),'ns-resize');assert.equal(illustrationResizeCursor('se',90),'nesw-resize');
const old=resizeIllustration({...legacy,rotation:90},-20,20);near(old.size,170,'default SE legacy size');near(old.x,230,'legacy x');near(old.y,250,'legacy y');
console.log(`PASS ${cases} eight-handle geometry cases: corners proportional, independent side axes, rotated opposite anchors, limits/finite inputs, legacy sizes, slider ratio and rotated cursors`);
