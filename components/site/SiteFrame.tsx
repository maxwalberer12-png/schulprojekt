import type { ReactNode } from 'react'
import styles from './site.module.css'
import { siteConfig } from '@/lib/site/config'

import { SiteNavigation } from './SiteNavigation'
import { SiteMotion } from './SiteMotion'
export function SiteFrame({children,context='learn',motion=true}: {children: ReactNode;context?:'learn'|'configure';motion?:boolean}) {
  return <div className={`site-root ${styles.root}`} data-site-context={context}>
    {context==='learn'&&motion&&<SiteMotion/>}
    <a className="skip" href="#inhalt">Zum Inhalt</a>
    <header className="site-header"><a href="/" className="brand" aria-label="Schul-Assistent Startseite">{siteConfig.brand}<small>PILOT</small></a>
      <SiteNavigation/>
      <a className="account-link" href="/login">Anmelden ↗</a>
      <details className="mobile-nav"><summary>Menü</summary><SiteNavigation mobile/></details>
    </header>
    <main id="inhalt" tabIndex={-1}>{children}</main>
    {context==='learn'&&<section className="closing"><p className="eyebrow">VOM VORHABEN ZUM ARBEITSBLATT</p><h2>Dein nächstes Blatt<br/>beginnt hier.</h2><a className="button light" href={siteConfig.generatorPath}>Generator öffnen <span aria-hidden="true">↗</span></a><p>Bestehender Pilotzugang · Für die Grundschule</p></section>}
    <footer className="site-footer"><div><a className="brand" href="/">Schul-Assistent</a><p>Material vorbereiten. Lernen begleiten.</p><p className="muted">Ein Projekt in der Pilotphase.</p></div><nav aria-label="Service"><a href="/hilfe">Hilfe</a><a href="/kontakt">Kontakt</a><a href="/login">Anmelden</a><a href="/registrieren">Registrieren</a></nav><nav aria-label="Rechtliches"><a href="/impressum">Impressum · Entwurf</a><a href="/datenschutz">Datenschutz · Entwurf</a><a href="/nutzungsbedingungen">Nutzungsbedingungen · Entwurf</a></nav><p className="footer-note">Rechtliche Angaben werden vor einem öffentlichen Start vervollständigt. Keine Eingabe von Schülerdaten erforderlich.</p></footer>
  </div>
}
