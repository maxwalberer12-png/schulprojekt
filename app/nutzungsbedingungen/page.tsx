import type { Metadata } from 'next'
import { PublicPage, pageTitles } from '@/components/site/PublicPage'
export const metadata: Metadata = {title: pageTitles['nutzungsbedingungen']+' | Schul-Assistent', description: 'Arbeitsblätter für die Grundschule: Funktionen, Beispiele und Informationen zum Pilot.', keywords: ['Grundschule','Arbeitsblätter','Pilot'], robots: {index:false,follow:false}}
export default function Page(){return <PublicPage slug="nutzungsbedingungen"/>}