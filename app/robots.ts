import type { MetadataRoute } from 'next'
import { siteConfig } from '@/lib/site/config'

export default function robots(): MetadataRoute.Robots {
  const baseUrl = (siteConfig.url || 'https://example.invalid').replace(/\/+$/, '')

  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: ['/api/', '/dashboard/', '/konto/', '/auth/'],
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
  }
}
