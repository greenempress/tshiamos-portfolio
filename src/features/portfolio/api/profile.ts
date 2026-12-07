import { supabase } from '../../../lib/supabase'
import type { Tables } from '../../../types/database'

export type PublicContactLink = {
  label: string
  url: string
}

export type PortfolioProfile = Pick<
  Tables<'portfolio_profile'>,
  'display_name' | 'headline' | 'biography'
> & {
  public_contact_links: PublicContactLink[]
}

function isPublicContactLink(value: unknown): value is PublicContactLink {
  if (!value || typeof value !== 'object') {
    return false
  }

  const link = value as Record<string, unknown>
  return (
    typeof link.label === 'string' &&
    link.label.trim().length > 0 &&
    typeof link.url === 'string' &&
    (link.url.startsWith('https://') || link.url.startsWith('mailto:'))
  )
}

export async function getPublishedProfile(): Promise<PortfolioProfile | null> {
  const { data, error } = await supabase
    .from('portfolio_profile')
    .select('display_name, headline, biography, public_contact_links')
    .eq('status', 'published')
    .maybeSingle()

  if (error) {
    throw error
  }

  if (!data) {
    return null
  }

  const contactLinks = Array.isArray(data.public_contact_links)
    ? data.public_contact_links.filter(isPublicContactLink)
    : []

  return {
    ...data,
    public_contact_links: contactLinks,
  }
}
