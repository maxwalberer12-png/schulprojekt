// Precise, original vector worksheet symbols. No model-generated lettering.
import fs from 'node:fs';import path from 'node:path';import sharp from 'sharp';
const output=path.resolve(process.argv[2]||'scratch/worksheet-symbols');fs.mkdirSync(output,{recursive:true});
const arrow='<path d="M30 128H226 M174 76L226 128L174 180"/>';
const double='<path d="M30 128H226 M78 80L30 128L78 176 M178 80L226 128L178 176"/>';
const curve='<path d="M38 198C38 90 128 38 218 112 M164 112H218V58"/>';
const definitions=[
 ['pfeil-rechts','Pfeil rechts','Pfeile & Verbindungen',['Pfeil','Richtung','rechts','Verbinden'],arrow],
 ['pfeil-links','Pfeil links','Pfeile & Verbindungen',['Pfeil','Richtung','links','Verbinden'],`<g transform="rotate(180 128 128)">${arrow}</g>`],
 ['pfeil-oben','Pfeil oben','Pfeile & Verbindungen',['Pfeil','Richtung','oben'],`<g transform="rotate(-90 128 128)">${arrow}</g>`],
 ['pfeil-unten','Pfeil unten','Pfeile & Verbindungen',['Pfeil','Richtung','unten'],`<g transform="rotate(90 128 128)">${arrow}</g>`],
 ['doppelpfeil-waagerecht','Doppelpfeil waagerecht','Pfeile & Verbindungen',['Pfeil','Doppelpfeil','waagerecht','Vergleichen'],double],
 ['doppelpfeil-senkrecht','Doppelpfeil senkrecht','Pfeile & Verbindungen',['Pfeil','Doppelpfeil','senkrecht'],`<g transform="rotate(90 128 128)">${double}</g>`],
 ['bogenpfeil-rechts','Bogenpfeil rechts','Pfeile & Verbindungen',['Pfeil','Bogen','gebogen','rechts','Rechenweg'],curve],
 ['bogenpfeil-links','Bogenpfeil links','Pfeile & Verbindungen',['Pfeil','Bogen','gebogen','links','Rechenweg'],`<g transform="translate(256 0) scale(-1 1)">${curve}</g>`],
 ['winkelpfeil','Winkelpfeil rechts','Pfeile & Verbindungen',['Pfeil','Winkel','rechts','Zuordnen'],'<path d="M48 210V96H222 M174 48L222 96L174 144"/>'],
 ['pfeil-gestrichelt','Pfeil gestrichelt','Pfeile & Verbindungen',['Pfeil','gestrichelt','Verbinden'],'<path d="M30 128H216" stroke-dasharray="18 16"/><path d="M174 76L226 128L174 180"/>'],
 ['haken','Häkchen','Symbole & Markierungen',['richtig','fertig','Haken','Kontrolle'],'<path d="M42 132L100 190L218 62" stroke="#477552" stroke-width="16"/>'],
 ['kreuz','Kreuz','Symbole & Markierungen',['falsch','Kreuz','Kontrolle'],'<path d="M62 62L194 194 M194 62L62 194" stroke="#a54e42" stroke-width="16"/>'],
 ['ausrufezeichen','Ausrufezeichen','Symbole & Markierungen',['wichtig','Achtung','Hinweis'],'<path d="M128 36V152" stroke-width="18"/><circle cx="128" cy="204" r="10" fill="#374151" stroke="none"/>'],
 ['fragezeichen','Fragezeichen','Symbole & Markierungen',['Frage','nachdenken','Hilfe'],'<path d="M78 78C78 20 180 20 180 82C180 118 128 120 128 160" stroke-width="14"/><circle cx="128" cy="208" r="9" fill="#374151" stroke="none"/>'],
 ['stern','Stern','Symbole & Markierungen',['Stern','Zusatzaufgabe','Belohnung'],'<path d="M128 24L158 89L230 98L177 148L190 222L128 186L66 222L79 148L26 98L98 89Z" fill="#e9be65"/>'],
 ['herz','Herz','Symbole & Markierungen',['Herz','Lob','Lieblingsaufgabe'],'<path d="M128 222C105 200 30 150 30 89C30 26 103 20 128 73C153 20 226 26 226 89C226 150 151 200 128 222Z" fill="#d78378"/>']
];
const manifest=[];
for(const [id,title,category,tags,body] of definitions){
 const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024" viewBox="0 0 256 256"><title>${title}</title><g fill="none" stroke="#374151" stroke-width="8" stroke-linecap="round" stroke-linejoin="round">${body}</g></svg>`;
 fs.writeFileSync(path.join(output,id+'.svg'),svg);
 await sharp(Buffer.from(svg)).png().toFile(path.join(output,id+'.png'));
 await sharp(Buffer.from(svg)).resize(192,192).webp({quality:90}).toFile(path.join(output,id+'-thumb.webp'));
 manifest.push({id,title,category,tags:[...tags,'Einzelobjekt','transparent','Vektorgrafik'],src:'/illustrations/symbols/'+id+'.svg',method:'original-geometric-svg',rasterCopy:id+'.png',editableVector:true});
}
fs.writeFileSync(path.join(output,'manifest.json'),JSON.stringify(manifest,null,2));
console.log('Created '+manifest.length+' original SVG symbols with transparent PNG and WebP copies');
