import type { SupabaseClient } from '@supabase/supabase-js'
export type AuthMode = 'login' | 'register' | 'reset' | 'update' | 'logout' | 'email'
export type AuthFields = {email:string;password:string;confirmation:string;pilot:string}
export const AUTH_CONFIGURATION_ERROR = 'Die Anmeldung ist noch nicht konfiguriert. Bitte versuche es später erneut oder wende dich an deine Pilot-Ansprechperson.'
const destinations = new Set(['/konto','/dashboard','/dashboard/tool/aufgaben-differenziert','/passwort-zuruecksetzen'])
export function safeNext(value: string | null | undefined) { return value && destinations.has(value) ? value : '/konto' }
export function validateAuth(mode:AuthMode, f:AuthFields) {
  if (['login','register','reset','email'].includes(mode) && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email.trim())) return 'Bitte gib eine gültige E-Mail-Adresse ein.'
  if (mode==='login' && !f.password) return 'Bitte gib dein Passwort ein.'
  if (mode==='register' || mode==='update') {
    if (f.password.length<8) return 'Das neue Passwort muss mindestens 8 Zeichen lang sein.'
    if (f.password!==f.confirmation) return 'Die Passwörter stimmen nicht überein.'
  }
  if (mode==='register' && f.pilot.trim().toUpperCase()!=='PILOT-2026') return 'Ungültiger Schul-Zugangscode. Bitte wende dich an deine Schulleitung.'
  return ''
}
export async function performAuth(client:Pick<SupabaseClient,'auth'>,mode:AuthMode,f:AuthFields,origin:string):Promise<{error?:string;success?:string;redirect?:string}> {
  const validation = validateAuth(mode,f)
  if(validation) return {error:validation}
  try {
    if(mode==='logout') {
      const {error}=await client.auth.signOut()
      return error?{error:'Abmelden fehlgeschlagen. Bitte versuche es erneut.'}:{redirect:'/login'}
    }
    if(mode==='login') {
      const {data,error}=await client.auth.signInWithPassword({email:f.email.trim(),password:f.password})
      return error||!data.session?{error:'Anmeldung nicht möglich. Prüfe E-Mail, Passwort und Kontobestätigung oder versuche es später erneut.'}:{redirect:'/konto'}
    }
    if(mode==='register') {
      const {data,error}=await client.auth.signUp({email:f.email.trim(),password:f.password,options:{emailRedirectTo:origin+'/auth/callback?next=/konto',data:{schul_code:f.pilot.trim().toUpperCase()}}})
      if(error) return {error:'Registrierung nicht möglich. Bitte prüfe deine Angaben oder versuche es später erneut.'}
      if(data.session) return {redirect:'/konto'}
      return {success:'Wenn die Registrierung möglich ist, erhältst du eine E-Mail zur Bestätigung. Prüfe auch deinen Spamordner. Du kannst dich danach anmelden.'}
    }
    if(mode==='reset') {
      const {error}=await client.auth.resetPasswordForEmail(f.email.trim(),{redirectTo:origin+'/auth/callback?next=/passwort-zuruecksetzen'})
      return error?{error:'Die Anfrage konnte nicht verarbeitet werden. Bitte versuche es später erneut.'}:{success:'Wenn ein passendes Konto existiert, erhältst du eine E-Mail mit den nächsten Schritten. Prüfe auch deinen Spamordner.'}
    }
    if(mode==='email') {
      const {error}=await client.auth.updateUser({email:f.email.trim()},{emailRedirectTo:origin+'/auth/callback?next=/konto'})
      return error?{error:'Die E-Mail-Änderung konnte nicht angefordert werden. Bitte versuche es erneut.'}:{success:'Änderung angefordert. Prüfe die Bestätigungsnachrichten an deiner bisherigen und neuen E-Mail-Adresse. Bis zur Bestätigung kann die bisherige Adresse weiter gelten.'}
    }
    const {error}=await client.auth.updateUser({password:f.password})
    return error?{error:'Das Passwort konnte nicht geändert werden. Fordere bei Bedarf einen neuen Rücksetzlink an.'}:{success:'Dein Passwort wurde geändert. Du kannst jetzt zu deinem Konto zurückkehren.'}
  } catch { return {error:'Der Dienst ist gerade nicht erreichbar. Bitte prüfe deine Verbindung und versuche es erneut.'} }
}
