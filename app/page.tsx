import type { Metadata } from 'next'
import { Caprasimo, Fraunces } from 'next/font/google'
import { SmoothScrollProvider } from '@/components/landing/SmoothScrollProvider'
import { LandingNavbar } from '@/components/landing/LandingNavbar'
import { LandingHero } from '@/components/landing/LandingHero'
import { WorksheetShowcase } from '@/components/landing/WorksheetShowcase'
import { LandingHowItWorks } from '@/components/landing/LandingHowItWorks'
import { OwlFaqSection } from '@/components/landing/OwlFaqSection'
import { LandingPricing } from '@/components/landing/LandingPricing'
import { LandingFooter } from '@/components/landing/LandingFooter'
import styles from '@/components/landing/landing.module.css'

const caprasimo = Caprasimo({
  subsets: ['latin'],
  weight: '400',
  variable: '--font-caprasimo',
  display: 'swap',
})

const fraunces = Fraunces({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800'],
  variable: '--font-fraunces',
  display: 'swap',
})

export const metadata: Metadata = {
  title: 'Blattwerk – Druckfertige Grundschul-Arbeitsblätter',
  description:
    'Erstelle saubere, druckfertige Grundschul-Arbeitsblätter für Mathematik, Deutsch, Englisch und HSU – inklusive Lösungsblatt im DIN-A4-Format.',
  keywords: [
    'Blattwerk',
    'Grundschule',
    'Arbeitsblätter',
    'Mathematik',
    'Deutsch',
    'Englisch',
    'HSU',
    'DIN A4',
  ],
  robots: { index: true, follow: true },
}

const GENERATOR_HREF = '/generator'

export default function LandingPage() {
  return (
    <SmoothScrollProvider>
      <div
        className={`${caprasimo.variable} ${fraunces.variable} ${styles.landingRoot} min-h-screen`}
      >
        <LandingNavbar generatorHref={GENERATOR_HREF} />
        <main>
          <LandingHero generatorHref={GENERATOR_HREF} />
          <WorksheetShowcase />
          <LandingHowItWorks />
          <OwlFaqSection />
          <LandingPricing generatorHref={GENERATOR_HREF} />
        </main>
        <LandingFooter generatorHref={GENERATOR_HREF} />
      </div>
    </SmoothScrollProvider>
  )
}
