import { createClient } from '@/lib/supabase/client'
export function getSiteAuthClient() {
  if(!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) return null
  try {return createClient()} catch {return null}
}
