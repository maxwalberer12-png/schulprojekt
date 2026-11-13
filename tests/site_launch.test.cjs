const assert=require('node:assert/strict'),{spawnSync}=require('node:child_process')
const env={...process.env};for(const key of Object.keys(env))if(key.startsWith('SITE_')||key.startsWith('NEXT_PUBLIC_SUPABASE_'))delete env[key]
const advisory=spawnSync(process.execPath,['scripts/site-launch-audit.mjs','--env-only'],{env,encoding:'utf8'})
assert.equal(advisory.status,0);assert(advisory.stdout.includes('SITE_OWNER_NAME'));assert(advisory.stdout.includes('NEXT_PUBLIC_SUPABASE_URL'))
const strict=spawnSync(process.execPath,['scripts/site-launch-audit.mjs','--strict','--env-only'],{env,encoding:'utf8'})
assert.equal(strict.status,1);assert(strict.stdout.includes('NICHT STARTBEREIT'))
console.log('PASS launch audit: missing settings listed; strict mode prevents launch')
