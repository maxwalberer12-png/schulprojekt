'use client'
import { useEffect, useRef, useState, type FormEvent } from 'react'
import { useRouter } from 'next/navigation'
import { getSiteAuthClient } from '@/lib/site/browserAuth'
import { AUTH_CONFIGURATION_ERROR, performAuth, safeNext, validateAuth, type AuthMode } from '@/lib/site/auth'

export function AuthPanel({initialMode,account=false}: {initialMode:AuthMode;account?:boolean}) {
  const router=useRouter()
  const [mode,setMode]=useState<AuthMode>(initialMode)
  const [email,setEmail]=useState(''), [password,setPassword]=useState(''), [confirmation,setConfirmation]=useState(''), [pilot,setPilot]=useState('')
  const [visible,setVisible]=useState(false),[busy,setBusy]=useState(false),[error,setError]=useState(''),[success,setSuccess]=useState('')
  const [sessionState,setSessionState]=useState<'loading'|'signed-in'|'signed-out'|'unavailable'>(account||initialMode==='update'?'loading':'signed-out')
  const [userEmail,setUserEmail]=useState('')
  const errorSummary=useRef<HTMLDivElement>(null)
  useEffect(()=>{if(error)errorSummary.current?.focus()},[error])
  useEffect(()=>{
    let active=true
    const client=getSiteAuthClient()
    if(!client){setError(AUTH_CONFIGURATION_ERROR);setSessionState('unavailable');return}
    const query=new URLSearchParams(window.location.search)
    if(query.has('auth_error')) setError('Der Bestätigungslink ist ungültig oder abgelaufen. Bitte fordere einen neuen Link an.')
    if(!account&&initialMode!=='update') return
    async function check(){
      try {
        const {data,error:authError}=await client!.auth.getUser()
        if(!active)return
        if(authError||!data.user){setSessionState('signed-out');return}
        setUserEmail(data.user.email||'Keine E-Mail-Adresse vorhanden');setSessionState('signed-in')
      } catch {if(active){setError('Deine Sitzung konnte nicht geprüft werden. Bitte versuche es später erneut.');setSessionState('unavailable')}}
    }
    void check()
    const {data:{subscription}}=client.auth.onAuthStateChange((_event,session)=>{
      if(!active)return
      if(!session){setSessionState('signed-out');setUserEmail('')}
    })
    return ()=>{active=false;subscription.unsubscribe()}
  },[account,initialMode])
  function changeMode(next:AuthMode){setMode(next);setError('');setSuccess('');setPassword('');setConfirmation('');setPilot('')}
  async function submit(event?:FormEvent,action=mode) {
    event?.preventDefault()
    if(busy)return
    setError('');setSuccess('')
    const fields={email,password,confirmation,pilot}
    const invalid=validateAuth(action,fields)
    if(invalid){setError(invalid);return}
    const client=getSiteAuthClient()
    if(!client){setError(AUTH_CONFIGURATION_ERROR);return}
    setBusy(true)
    try {
      // Sensitive account changes require a server-validated current user, never just local session data.
      if(action==='update'||action==='email') {
        const {data,error:sessionError}=await client.auth.getUser()
        if(sessionError||!data.user){setSessionState('signed-out');setError('Bitte melde dich erneut an oder fordere einen neuen Rücksetzlink an.');return}
      }
      const result=await performAuth(client,action,fields,window.location.origin)
      if(result.error)setError(result.error)
      if(result.success){setSuccess(result.success);setPassword('');setConfirmation('')}
      if(result.redirect){
        const destination=action==='login'?safeNext(new URLSearchParams(window.location.search).get('next')):result.redirect
        router.push(destination);router.refresh()
      }
    } catch {setError('Der Dienst ist gerade nicht erreichbar. Bitte versuche es erneut.')} finally {setBusy(false)}
  }
  const status=<>{error&&<div ref={errorSummary} tabIndex={-1} className="auth-status auth-error" role="alert">{error}</div>}{success&&<div className="auth-status" role="status">{success}</div>}</>
  if(sessionState==='loading')return <div className="auth-card" role="status">Deine Sitzung wird geprüft …</div>
  if((account||initialMode==='update')&&sessionState!=='signed-in') return <div className="auth-card">{status}<p>{sessionState==='unavailable'?'Kontofunktionen sind gerade nicht verfügbar.':'Bitte melde dich an, um dein Konto zu verwalten. Zum Zurücksetzen deines Passworts kannst du einen E-Mail-Link anfordern.'}</p><a href="/login">Zur Anmeldung →</a><br/><a href="/passwort-vergessen">Neuen Rücksetzlink anfordern →</a></div>
  return <div className="auth-card" aria-busy={busy}>
    {account&&<><h2>Dein Zugang</h2><p className="account-email">Angemeldet als <strong>{userEmail}</strong></p><p className="hint">Sitzung geprüft. Deine gespeicherten Arbeitsblätter findest du direkt im Arbeitsblatt-Editor unter „Meine Arbeitsblätter“.</p><a href="/dashboard">Zum Lichttisch &amp; Arbeitsblatt-Archiv →</a><br/><a href="/passwort-zuruecksetzen">Passwort ändern →</a><br/><button className="visibility" type="button" disabled={busy} onClick={()=>{changeMode('email')}}>E-Mail-Adresse ändern</button><button className="button" type="button" disabled={busy} onClick={()=>void submit(undefined,'logout')}>{busy?'Bitte warten …':'Abmelden'}</button></>}
    {status}
    {(!account||mode==='email')&&<form onSubmit={e=>void submit(e)}>
      {initialMode==='login'&&<div className="actions" aria-label="Zugangsart"><button type="button" className="visibility" aria-pressed={mode==='login'} onClick={()=>changeMode('login')} disabled={busy}>Anmelden</button></div>}
      {['login','register','reset','email'].includes(mode)&&<><label htmlFor="site-email">{mode==='email'?'Neue E-Mail-Adresse':'E-Mail-Adresse'}</label><input id="site-email" name="email" type="email" required autoComplete="email" value={email} disabled={busy} onChange={e=>setEmail(e.target.value)}/></>}
      {['login','register','update'].includes(mode)&&<><label htmlFor="site-password">{mode==='update'?'Neues Passwort':'Passwort'}</label><div className="password-row"><input id="site-password" name="password" type={visible?'text':'password'} required minLength={mode==='login'?undefined:8} autoComplete={mode==='login'?'current-password':'new-password'} value={password} disabled={busy} onChange={e=>setPassword(e.target.value)} aria-describedby={mode==='login'?undefined:'password-hint'}/><button type="button" className="visibility" aria-label={visible?'Passwörter verbergen':'Passwörter anzeigen'} aria-pressed={visible} onClick={()=>setVisible(!visible)}>{visible?'Verbergen':'Anzeigen'}</button></div></>}
      {['register','update'].includes(mode)&&<><p id="password-hint" className="hint">Mindestens 8 Zeichen. Verwende ein eigenes, langes Passwort.</p><label htmlFor="site-confirmation">Passwort wiederholen</label><input id="site-confirmation" name="confirmation" type={visible?'text':'password'} required minLength={8} autoComplete="new-password" value={confirmation} disabled={busy} onChange={e=>setConfirmation(e.target.value)}/></>}
      {mode==='register'&&<><label htmlFor="site-pilot">Schul-Zugangscode</label><input id="site-pilot" name="pilot" required value={pilot} disabled={busy} onChange={e=>setPilot(e.target.value)}/><p className="hint">Den Pilotcode erhältst du von deiner Schulleitung.</p><p className="hint">Die Verarbeitung deiner Kontodaten ist im Datenschutzentwurf beschrieben. Auch die Nutzungsbedingungen sind noch ein Entwurf. Beide Texte sind noch nicht für einen öffentlichen Start freigegeben.</p><div className="auth-legal-links"><a href="/datenschutz">Datenschutzentwurf ↗</a><a href="/nutzungsbedingungen">Nutzungsbedingungen · Entwurf ↗</a></div></>}
      <button className="button" type="submit" disabled={busy||sessionState==='unavailable'}>{busy?'Bitte warten …':({login:'Anmelden',register:'Pilotkonto erstellen',reset:'Rücksetzlink anfordern',update:'Neues Passwort speichern',email:'E-Mail-Änderung anfordern',logout:'Abmelden'} as Record<AuthMode,string>)[mode]}</button>
      {mode==='login'&&<><a href="/passwort-vergessen">Passwort vergessen?</a><br/><a href="/kontakt">Pilotzugang auf Einladung anfragen →</a></>}
      {mode==='register'&&<a href="/login">Bereits ein Konto? Anmelden →</a>}
      {mode==='reset'&&<a href="/login">Zurück zur Anmeldung →</a>}
      {(mode==='update'||mode==='email')&&<a href="/konto">Zum Konto →</a>}
    </form>}
    {account&&<><p className="hint">Verwende auch im Konto-Archiv keine personenbezogenen Schülerdaten.</p><a className="visibility" href="/api/account/export" download="schul-assistent-datenexport.json">Meine Daten exportieren (JSON)</a><br/><a href="/kontakt">Kontolöschung oder Auskunft anfragen →</a></>}
  </div>
}
