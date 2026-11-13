import nextEnv from '@next/env'
// Match Next's production environment loading; never print configuration values.
// --env-only isolates unit tests from the developer's local configuration.
if(!process.argv.includes('--env-only')) nextEnv.loadEnvConfig(process.cwd(),false,{info(){},error(){console.error('Lokale Umgebung konnte nicht vollständig geladen werden (Werte verborgen).')}})
const required=['SITE_OWNER_NAME','SITE_OWNER_ADDRESS','SITE_CONTACT_EMAIL','SITE_URL','SITE_HOSTING_PROVIDER','SITE_HOSTING_REGION','SITE_SUPABASE_REGION','NEXT_PUBLIC_SUPABASE_URL','NEXT_PUBLIC_SUPABASE_ANON_KEY']
const missing=required.filter(key=>!process.env[key]?.trim())
const invalid=[]
for(const key of ['SITE_URL','NEXT_PUBLIC_SUPABASE_URL']) {
  if(!process.env[key])continue
  try {const url=new URL(process.env[key]);if(url.protocol!=='https:'||url.username||url.password||url.search||url.hash)invalid.push(key)}catch{invalid.push(key)}
}
if(process.env.SITE_CONTACT_EMAIL&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(process.env.SITE_CONTACT_EMAIL))invalid.push('SITE_CONTACT_EMAIL')
const confirmations=['SITE_LEGAL_REVIEWED','SITE_AUTH_URLS_VERIFIED','SITE_SMTP_VERIFIED','SITE_DPA_VERIFIED','SITE_ABUSE_PROTECTION_VERIFIED','SITE_ACCESSIBILITY_REVIEWED']
const pending=confirmations.filter(key=>process.env[key]!=='true')
const ready=!missing.length&&!invalid.length&&!pending.length
console.log('Website-Startprüfung: '+(ready?'Konfiguration vollständig – dokumentierte fachliche Prüfungen weiterhin erforderlich':'NICHT STARTBEREIT'))
if(missing.length)console.log('Fehlende Einstellungen: '+missing.join(', '))
if(invalid.length)console.log('Ungültiges Format (Werte verborgen): '+invalid.join(', '))
if(pending.length)console.log('Ausstehende Bestätigungen: '+pending.join(', '))
console.log('Details: docs/site-launch-checklist.md. Keine automatische Rechts- oder Sicherheitsfreigabe.')
if(!ready&&(process.argv.includes('--strict')||process.env.SITE_LAUNCH_STRICT==='true'))process.exitCode=1
