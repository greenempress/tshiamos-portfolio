import { supabase } from '../../../lib/supabase'
import type { Tables } from '../../../types/database'

export type PortfolioProject = Pick<Tables<'projects'>, 'id' | 'slug' | 'title' | 'summary'>

export async function getPublishedProjects(): Promise<PortfolioProject[]> {
  const { data, error } = await supabase
    .from('projects')
    .select('id, slug, title, summary')
    .eq('status', 'published')
    .order('display_order', { ascending: true })

  if (error) {
    throw error
  }

  return data
}
