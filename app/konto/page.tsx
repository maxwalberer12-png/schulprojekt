import type { Metadata } from 'next'
import {AuthPage} from '@/components/site/AuthPage'
export const metadata:Metadata={title:'Konto & Zugang | Schul-Assistent',description:'Konto und Pilotzugang zum Schul-Assistenten.',keywords:['Konto','Pilot'],robots:{index:false,follow:false},referrer:'no-referrer'}
export default function Page(){return <AuthPage mode="login" account/>}