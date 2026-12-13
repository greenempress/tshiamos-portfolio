import { supabase } from '../../../lib/supabase'
import type { Tables, TablesInsert, TablesUpdate } from '../../../types/database'

export type Profile = Tables<'portfolio_profile'>
export type Project = Tables<'projects'>
export type Skill = Tables<'skills'>
export type BlogPost = Tables<'blog_posts'>
export type Asset = Tables<'portfolio_assets'>

export type ProfileInput = TablesUpdate<'portfolio_profile'>
export type ProjectInput = TablesInsert<'projects'>
export type SkillInput = TablesInsert<'skills'>
export type BlogPostInput = TablesInsert<'blog_posts'>

export function validationError(message: string): Error {
  return new Error(message)
}

export function validateSlug(value: string): string {
  const slug = value.trim().toLowerCase()
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) {
    throw validationError(
      'Use a lowercase slug containing letters, numbers, and single hyphens.',
    )
  }
  return slug
}

export function validateRequired(value: string, label: string): string {
  const trimmed = value.trim()
  if (!trimmed) throw validationError(`${label} is required.`)
  return trimmed
}

export async function getProfile(): Promise<Profile | null> {
  const { data, error } = await supabase
    .from('portfolio_profile')
    .select('*')
    .eq('id', 1)
    .maybeSingle()
  if (error) throw error
  return data
}

export async function saveProfile(input: ProfileInput): Promise<Profile> {
  const displayName = validateRequired(input.display_name ?? '', 'Display name')
  const { data, error } = await supabase
    .from('portfolio_profile')
    .upsert({ ...input, id: 1, display_name: displayName })
    .select('*')
    .single()
  if (error) throw error
  return data
}

export async function getProjects(): Promise<Project[]> {
  const { data, error } = await supabase
    .from('projects')
    .select('*')
    .order('display_order', { ascending: true })
  if (error) throw error
  return data
}

export async function getProjectSkills(projectId: string): Promise<string[]> {
  const { data, error } = await supabase
    .from('project_skills')
    .select('skill_id')
    .eq('project_id', projectId)
  if (error) throw error
  return data.map((item) => item.skill_id)
}

export async function saveProject(input: ProjectInput, skillIds: string[]): Promise<Project> {
  const title = validateRequired(input.title, 'Project title')
  const slug = validateSlug(input.slug)
  const payload: ProjectInput = { ...input, title, slug }
  const { data, error } = await supabase
    .from('projects')
    .upsert(payload)
    .select('*')
    .single()
  if (error) throw error

  const replace = await supabase.from('project_skills').delete().eq('project_id', data.id)
  if (replace.error) throw replace.error
  if (skillIds.length > 0) {
    const insert = await supabase
      .from('project_skills')
      .insert(skillIds.map((skill_id) => ({ project_id: data.id, skill_id })))
    if (insert.error) throw insert.error
  }
  return data
}

export async function deleteProject(project: Project): Promise<void> {
  if (project.cover_asset_id) {
    const clear = await supabase
      .from('projects')
      .update({ cover_asset_id: null })
      .eq('id', project.id)
    if (clear.error) throw clear.error
  }

  const removed = await supabase.from('projects').delete().eq('id', project.id)
  if (removed.error) throw removed.error

  if (project.cover_asset_id) {
    await deleteAsset(project.cover_asset_id)
  }
}

export async function getSkills(): Promise<Skill[]> {
  const { data, error } = await supabase
    .from('skills')
    .select('*')
    .order('display_order', { ascending: true })
  if (error) throw error
  return data
}

export async function saveSkill(input: SkillInput): Promise<Skill> {
  const name = validateRequired(input.name, 'Skill name')
  const { data, error } = await supabase
    .from('skills')
    .upsert({ ...input, name })
    .select('*')
    .single()
  if (error) throw error
  return data
}

export async function deleteSkill(id: string): Promise<void> {
  const { error } = await supabase.from('skills').delete().eq('id', id)
  if (error) throw error
}

export async function getPosts(): Promise<BlogPost[]> {
  const { data, error } = await supabase
    .from('blog_posts')
    .select('*')
    .order('updated_at', { ascending: false })
  if (error) throw error
  return data
}

export async function savePost(input: BlogPostInput): Promise<BlogPost> {
  const title = validateRequired(input.title, 'Post title')
  const slug = validateSlug(input.slug)
  const articleContent = validateRequired(input.article_content, 'Article content')
  const { data, error } = await supabase
    .from('blog_posts')
    .upsert({ ...input, title, slug, article_content: articleContent })
    .select('*')
    .single()
  if (error) throw error
  return data
}

export async function deletePost(id: string): Promise<void> {
  const { error } = await supabase.from('blog_posts').delete().eq('id', id)
  if (error) throw error
}

export async function getAssets(): Promise<Asset[]> {
  const { data, error } = await supabase
    .from('portfolio_assets')
    .select('*')
    .order('created_at', { ascending: false })
  if (error) throw error
  return data
}

export async function uploadPortfolioImage(
  file: File,
  altText: string,
  onProgress?: (percent: number) => void,
): Promise<Asset> {
  if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
    throw validationError('Choose a JPEG, PNG, or WebP image.')
  }
  if (file.size > 5 * 1024 * 1024) {
    throw validationError('Images must be 5 MiB or smaller.')
  }
  const cleanAltText = validateRequired(altText, 'Alt text')
  onProgress?.(10)

  const extension =
    file.type === 'image/jpeg' ? 'jpg' : file.type === 'image/png' ? 'png' : 'webp'
  const path = `projects/${crypto.randomUUID()}.${extension}`
  const uploaded = await supabase.storage.from('portfolio-images').upload(path, file, {
    cacheControl: '3600',
    upsert: false,
  })
  if (uploaded.error) throw uploaded.error
  onProgress?.(75)

  const { data, error } = await supabase
    .from('portfolio_assets')
    .insert({ storage_path: path, alt_text: cleanAltText })
    .select('*')
    .single()
  if (error) {
    await supabase.storage.from('portfolio-images').remove([path])
    throw error
  }
  onProgress?.(100)
  return data
}

export async function deleteAsset(id: string): Promise<void> {
  const { data: asset, error: lookupError } = await supabase
    .from('portfolio_assets')
    .select('*')
    .eq('id', id)
    .maybeSingle()
  if (lookupError) throw lookupError
  if (!asset) return

  const { error: deleteRowError } = await supabase
    .from('portfolio_assets')
    .delete()
    .eq('id', id)
  if (deleteRowError) throw deleteRowError

  const { error: deleteStorageError } = await supabase.storage
    .from('portfolio-images')
    .remove([asset.storage_path])
  if (deleteStorageError) throw deleteStorageError
}
