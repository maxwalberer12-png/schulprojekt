import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { AuthPage } from '@/components/site/AuthPage'
import { createClient } from '@/lib/supabase/server'

export const metadata: Metadata = {
  title: 'Konto & Zugang | Schul-Assistent',
  description: 'Konto und Pilotzugang zum Schul-Assistenten.',
  keywords: ['Konto', 'Pilot'],
  robots: { index: false, follow: false },
  referrer: 'no-referrer',
}

export default async function Page() {
  const allowDevAuthBypass =
    process.env.NODE_ENV === 'development' &&
    process.env.ALLOW_DEV_AUTH_BYPASS === 'true'

  if (!allowDevAuthBypass) {
    const supabase = createClient()
    const {
      data: { user },
      error,
    } = await supabase.auth.getUser()
    if (error || !user) {
      redirect('/login?next=%2Fkonto')
    }
  }

  return <AuthPage mode="login" account />
}