import { redirect } from 'next/navigation'
import { siteConfig } from '@/lib/site/config'

interface GeneratorRedirectPageProps {
  searchParams?: {
    fach?: string | string[]
  }
}

export default function GeneratorRedirectPage({
  searchParams,
}: GeneratorRedirectPageProps) {
  const rawFach = searchParams?.fach
  const fach = Array.isArray(rawFach) ? rawFach[0] : rawFach

  if (fach && fach.trim().length > 0) {
    redirect(`${siteConfig.generatorPath}?fach=${encodeURIComponent(fach.trim())}`)
  }

  redirect(siteConfig.generatorPath)
}
