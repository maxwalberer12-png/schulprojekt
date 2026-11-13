'use client'
import { useEffect, useState } from 'react'
import { getSiteAuthClient } from '@/lib/site/browserAuth'

/** Navigation only: server-side authorization remains mandatory. */
export function SiteAccountLink({className}:{className?:string}) {
  const [signedIn,setSignedIn]=useState(false)
  useEffect(()=>{
    const client=getSiteAuthClient()
    if(!client)return
    let active=true
    let changed=false
    const {data:{subscription}}=client.auth.onAuthStateChange((_event,session)=>{
      changed=true
      if(active)setSignedIn(Boolean(session?.user))
    })
    void client.auth.getUser().then(({data,error})=>{
      if(active&&!changed)setSignedIn(!error&&Boolean(data.user))
    }).catch(()=>{if(active&&!changed)setSignedIn(false)})
    return ()=>{active=false;subscription.unsubscribe()}
  },[])
  return <a className={className} href={signedIn?'/konto':'/login'}>{signedIn?'Mein Konto':'Anmelden'}{className==='account-link'?' ↗':''}</a>
}
