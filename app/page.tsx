import type { Metadata } from 'next'
import { Fraunces, Oi } from 'next/font/google'
import { LandingNavbar } from '@/components/landing/LandingNavbar'
import { LandingHero } from '@/components/landing/LandingHero'
import { LandingHowItWorks } from '@/components/landing/LandingHowItWorks'
import { LandingFeatures } from '@/components/landing/LandingFeatures'
import { LandingFaq } from '@/components/landing/LandingFaq'
import { LandingFooter } from '@/components/landing/LandingFooter'
import styles from '@/components/landing/landing.module.css'

const oi = Oi({
  subsets: ['latin'],
  weight: '400',
  variable: '--font-oi',
  display: 'swap',
})

const fraunces = Fraunces({
  subsets: ['latin'],
  weight: ['500', '600', '700', '800', '900'],
  variable: '--font-fraunces',
  display: 'swap',
})

export const metadata: Metadata = {
  title: 'Blattwerk – Grundschul-Arbeitsblätter im Handumdrehen',
  description:
    'Erstelle druckfertige Grundschul-Arbeitsblätter samt Lösungsblatt – klar gegliedert, charmant und direkt bereit für DIN A4.',
  keywords: [
    'Blattwerk',
    'Grundschule',
    'Arbeitsblätter',
    'Lehrkräfte',
    'Eltern',
    'DIN A4',
  ],
  robots: { index: true, follow: true },
}

const GENERATOR_HREF = '/generator'

export default function LandingPage() {
  return (
    <div
      className={`${oi.variable} ${fraunces.variable} ${styles.landingRoot} min-h-screen`}
    >
      <LandingNavbar generatorHref={GENERATOR_HREF} />
      <main>
        <LandingHero generatorHref={GENERATOR_HREF} />
        <LandingHowItWorks />
        <LandingFeatures />
        <LandingFaq />
      </main>
      <LandingFooter generatorHref={GENERATOR_HREF} />
    </div>
  )
}
