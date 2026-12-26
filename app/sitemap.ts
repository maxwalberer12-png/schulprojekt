import type { MetadataRoute } from 'next'
import { siteConfig } from '@/lib/site/config'
import { PUBLIC_TOPIC_CATALOG } from '@/lib/site/publicCatalog'

const CORE_ROUTES: {
  path: string
  changeFrequency: MetadataRoute.Sitemap[number]['changeFrequency']
  priority: number
}[] = [
  { path: '/', changeFrequency: 'weekly', priority: 1 },
  { path: '/funktionen', changeFrequency: 'monthly', priority: 0.9 },
  { path: '/beispiele', changeFrequency: 'monthly', priority: 0.9 },
  { path: '/preise', changeFrequency: 'monthly', priority: 0.8 },
  { path: '/hilfe', changeFrequency: 'monthly', priority: 0.7 },
  { path: '/kontakt', changeFrequency: 'monthly', priority: 0.6 },
  { path: '/schulen', changeFrequency: 'monthly', priority: 0.8 },
  { path: '/arbeitsblatt', changeFrequency: 'weekly', priority: 0.9 },
  { path: '/werkzeuge/notenschluessel', changeFrequency: 'monthly', priority: 0.9 },
  { path: '/werkzeuge/lineatur', changeFrequency: 'monthly', priority: 0.9 },
  { path: '/werkzeuge/vertretung', changeFrequency: 'monthly', priority: 0.9 },
  { path: '/werkzeuge/wochenplan', changeFrequency: 'monthly', priority: 0.9 },
  { path: '/werkzeuge/eigene-woerter', changeFrequency: 'monthly', priority: 0.9 },
  { path: '/werkzeuge/korrektur', changeFrequency: 'monthly', priority: 0.9 },
  { path: '/lernraum', changeFrequency: 'monthly', priority: 0.9 },
]

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = (siteConfig.url || 'https://example.invalid').replace(/\/+$/, '')

  const staticEntries: MetadataRoute.Sitemap = CORE_ROUTES.map((route) => ({
    url: `${baseUrl}${route.path}`,
    changeFrequency: route.changeFrequency,
    priority: route.priority,
  }))

  const topicEntries: MetadataRoute.Sitemap = PUBLIC_TOPIC_CATALOG.map((entry) => ({
    url: `${baseUrl}/arbeitsblatt/${entry.slug}`,
    changeFrequency: 'monthly',
    priority: 0.7,
  }))

  return [...staticEntries, ...topicEntries]
}
