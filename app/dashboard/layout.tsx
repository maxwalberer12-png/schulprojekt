import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import DashboardShell from '@/components/dashboard/DashboardShell'
import type { User } from '@supabase/supabase-js'

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const supabase = createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  let effectiveUser = user
  if (!effectiveUser && process.env.NODE_ENV === 'development') {
    effectiveUser = {
      id: 'dev-user-id',
      email: 'dev@schul-assistent.local',
      app_metadata: {},
      user_metadata: { name: 'Entwickler' },
      aud: 'authenticated',
      created_at: new Date().toISOString(),
    } as unknown as User
  }

  if (!effectiveUser) {
    redirect('/login')
  }

  return <DashboardShell user={effectiveUser}>{children}</DashboardShell>
}
