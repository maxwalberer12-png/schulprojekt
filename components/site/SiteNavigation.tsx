'use client'
import { usePathname } from 'next/navigation'
import { SiteAccountLink } from './SiteAccountLink'
const primary = [['/funktionen','Funktionen'],['/beispiele','Beispiele'],['/arbeitsblatt','Themen'],['/werkzeuge/korrektur','Korrektur'],['/lernraum','Lernraum'],['/schulen','Schulen'],['/preise','Pilot & Preise'],['/hilfe','Hilfe']]
export function SiteNavigation({mobile=false}:{mobile?:boolean}) {
  const pathname=usePathname()
  return <nav className={mobile?undefined:'desktop-nav'} aria-label={mobile?'Mobile Hauptnavigation':'Hauptnavigation'}>{primary.map(([href,label])=><a key={href} href={href} aria-current={pathname===href?'page':undefined}>{label}</a>)}{mobile&&<><SiteAccountLink/><a href="/dashboard/tool/aufgaben-differenziert">Zum Generator</a></>}</nav>
}
