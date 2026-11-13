'use client'
import { usePathname } from 'next/navigation'
const primary = [['/funktionen','Funktionen'],['/beispiele','Beispiele'],['/preise','Pilot & Preise'],['/hilfe','Hilfe']]
export function SiteNavigation({mobile=false}:{mobile?:boolean}) {
  const pathname=usePathname()
  return <nav className={mobile?undefined:'desktop-nav'} aria-label={mobile?'Mobile Hauptnavigation':'Hauptnavigation'}>{primary.map(([href,label])=><a key={href} href={href} aria-current={pathname===href?'page':undefined}>{label}</a>)}{mobile&&<><a href="/login" aria-current={pathname==='/login'?'page':undefined}>Anmelden</a><a href="/registrieren">Registrieren</a><a href="/konto">Mein Konto</a><a href="/dashboard/tool/aufgaben-differenziert">Zum Generator</a></>}</nav>
}
