import type { ReactNode } from 'react'
import styles from './site.module.css'
import { siteConfig } from '@/lib/site/config'

import { SiteNavigation } from './SiteNavigation'
import { SiteAccountLink } from './SiteAccountLink'
import { SiteMotion } from './SiteMotion'
export function SiteFrame({children,context='learn',motion=true}: {children: ReactNode;context?:'learn'|'configure';motion?:boolean}) {
  return <div className={`site-root ${styles.root}`} data-site-context={context}>
    {context==='learn'&&motion&&<SiteMotion/>}
    <a className="skip" href="#inhalt">Zum Inhalt</a>
    <header className="site-header"><a href="/" className="brand" aria-label="Schul-Assistent Startseite">{siteConfig.brand}<small>PILOT</small></a>
      <SiteNavigation/>
      <SiteAccountLink className="account-link"/>
      <details className="mobile-nav"><summary>Menü</summary><SiteNavigation mobile/></details>
    </header>
    <main id="inhalt" tabIndex={-1}>{children}</main>
    {context==='learn'&&<section className="closing"><p className="eyebrow">VOM VORHABEN ZUM ARBEITSBLATT</p><h2>Dein nächstes Blatt<br/>beginnt hier.</h2><a className="button light" href={siteConfig.generatorPath}>Generator öffnen <span aria-hidden="true">↗</span></a><p>Ohne Anmeldung ausprobieren · Drucken &amp; PDF mit Konto</p></section>}
    <footer className="site-footer"><div><a className="brand" href="/">Schul-Assistent</a><p>Material vorbereiten. Lernen begleiten.</p><p className="muted">Ein Projekt in der Pilotphase.</p></div><nav aria-label="Werkzeuge"><a href="/arbeitsblatt">Themenkatalog</a><a href="/werkzeuge/eigene-woerter">Eigene Wörter</a><a href="/werkzeuge/korrektur">Korrekturhilfe</a><a href="/lernraum">Klassenraum Live</a><a href="/werkzeuge/notenschluessel">Notenschlüssel</a><a href="/werkzeuge/lineatur">Blanko-Lineatur</a><a href="/werkzeuge/vertretung">Vertretungspaket</a><a href="/werkzeuge/wochenplan">Wochenplan</a><a href="/schulen">Für Schulen</a></nav><nav aria-label="Service"><a href="/hilfe">Hilfe</a><a href="/kontakt">Kontakt</a><SiteAccountLink/></nav><nav aria-label="Rechtliches"><a href="/impressum">Impressum · Entwurf</a><a href="/datenschutz">Datenschutz · Entwurf</a><a href="/nutzungsbedingungen">Nutzungsbedingungen · Entwurf</a></nav><p className="footer-note">Rechtliche Angaben werden vor einem öffentlichen Start vervollständigt. Keine Eingabe von Schülerdaten erforderlich.</p></footer>
  </div>
}
