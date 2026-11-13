import fs from 'node:fs'
import crypto from 'node:crypto'
const manifest='C:/Users/maxwa/AppData/Local/hermes/cache/scratch/site-polish-protected.json'
const entries=Object.entries(JSON.parse(fs.readFileSync(manifest,'utf8').replace(/^\uFEFF/,'')))
const changed=entries.flatMap(([file,expected])=>{const bytes=fs.readFileSync(file),actual=crypto.createHash('sha256').update(bytes).digest('hex');return actual===expected?[]:[{file,expected,actual,modified:fs.statSync(file).mtime.toISOString()}]})
const response=await fetch('http://localhost:3000');await response.arrayBuffer()
const report={at:new Date().toISOString(),protected:{checked:entries.length,changed},developmentHTTP:response.status}
fs.writeFileSync('scratch/site-motion/final-integrity.json',JSON.stringify(report,null,2));console.log(JSON.stringify(report,null,2))
