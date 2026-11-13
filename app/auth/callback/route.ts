import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { safeNext } from '@/lib/site/auth'
export const dynamic='force-dynamic'
export async function GET(request:NextRequest) {
  const url=new URL(request.url)
  const next=safeNext(url.searchParams.get('next'))
  if(process.env.NEXT_PUBLIC_SUPABASE_URL&&process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
    const code=url.searchParams.get('code')
    const token_hash=url.searchParams.get('token_hash'),type=url.searchParams.get('type')
    try {
      const client=createClient()
      if(code) {
        const {error}=await client.auth.exchangeCodeForSession(code)
        if(!error) return redirect(next)
      } else if(token_hash&&(type==='email'||type==='recovery'||type==='signup'||type==='email_change')) {
        const {error}=await client.auth.verifyOtp({token_hash,type})
        if(!error) return redirect(type==='recovery'?'/passwort-zuruecksetzen':next)
      }
    } catch { /* Never expose provider diagnostics, tokens, or codes. */ }
  }
  return redirect('/login?auth_error=link')
  function redirect(path:string) {
    // Relative HTTP Location preserves the browser's actual origin, including behind a proxy.
    // Next can normalize request.url to an internal localhost origin; never redirect to that host.
    const response=new NextResponse(null,{status:307,headers:{Location:path}})
    response.headers.set('Cache-Control','no-store')
    response.headers.set('Referrer-Policy','no-referrer')
    response.headers.set('X-Robots-Tag','noindex, nofollow')
    return response
  }
}
