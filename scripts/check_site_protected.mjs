import fs from 'node:fs'
import crypto from 'node:crypto'
const manifest=process.argv[2]||process.env.SITE_PROTECTED_MANIFEST
if(!manifest)throw Error('Pfad zum autorisierten SHA256-Manifest als Argument angeben.')
const entries=Object.entries(JSON.parse(fs.readFileSync(manifest,'utf8').replace(/^\uFEFF/,'')))
const changed=[]
for(const [file,expected] of entries) {
  if(!fs.existsSync(file)||crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex')!==expected)changed.push(file)
}
console.log(JSON.stringify({checked:entries.length,changed},null,2))
if(changed.length)process.exitCode=1
