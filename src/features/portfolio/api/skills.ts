import { supabase } from '../../../lib/supabase'
import type { Tables } from '../../../types/database'

export type PortfolioSkill = Pick<Tables<'skills'>, 'id' | 'name' | 'display_order'>

export async function getPublishedSkills(): Promise<PortfolioSkill[]> {
  const { data, error } = await supabase
    .from('skills')
    .select('id, name, display_order')
    .eq('status', 'published')
    .order('display_order', { ascending: true })

  if (error) {
    throw error
  }

  return data
}
