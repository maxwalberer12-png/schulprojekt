// Unconfirmed operator details stay empty. Never infer identity or provider region from branding.
export const siteConfig = {
  brand: 'Schul-Assistent',
  generatorPath: '/dashboard/tool/aufgaben-differenziert',
  owner: process.env.SITE_OWNER_NAME || '',
  address: process.env.SITE_OWNER_ADDRESS || '',
  email: process.env.SITE_CONTACT_EMAIL || '',
  url: process.env.SITE_URL || '',
  hosting: process.env.SITE_HOSTING_PROVIDER || '',
  hostingRegion: process.env.SITE_HOSTING_REGION || '',
  authRegion: process.env.SITE_SUPABASE_REGION || '',
  legalReviewed: process.env.SITE_LEGAL_REVIEWED === 'true',
}
export const fieldOrMissing = (value: string) => value || 'Noch nicht hinterlegt – vor Veröffentlichung ergänzen.'
