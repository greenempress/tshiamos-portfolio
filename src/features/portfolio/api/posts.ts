import { supabase } from '../../../lib/supabase'
import type { Tables } from '../../../types/database'

export type PortfolioPost = Pick<
  Tables<'blog_posts'>,
  'id' | 'slug' | 'title' | 'excerpt' | 'published_at'
>

export async function getPublishedPosts(limit = 3): Promise<PortfolioPost[]> {
  const { data, error } = await supabase
    .from('blog_posts')
    .select('id, slug, title, excerpt, published_at')
    .eq('status', 'published')
    .order('published_at', { ascending: false })
    .limit(limit)

  if (error) {
    throw error
  }

  return data
}
