import { useEffect, useState } from 'react'
import { supabase } from '../../../lib/supabase'
import {
  deleteAsset,
  deleteProject,
  getAssets,
  getProjects,
  getProjectSkills,
  getSkills,
  saveProject,
  uploadPortfolioImage,
  type Asset,
  type Project,
  type Skill,
} from '../api/admin'

const emptyProject = {
  id: undefined as string | undefined,
  slug: '',
  title: '',
  summary: '',
  description: '',
  started_on: '',
  completed_on: '',
  display_order: 0,
  cover_asset_id: null as string | null,
  status: 'draft' as 'draft' | 'published',
}

export function ProjectsAdminPage() {
  const [projects, setProjects] = useState<Project[]>([])
  const [skills, setSkills] = useState<Skill[]>([])
  const [assets, setAssets] = useState<Asset[]>([])
  const [form, setForm] = useState(emptyProject)
  const [selectedSkills, setSelectedSkills] = useState<string[]>([])
  const [editingAssetUrl, setEditingAssetUrl] = useState('')
  const [imageFile, setImageFile] = useState<File | null>(null)
  const [previewUrl, setPreviewUrl] = useState('')
  const [altText, setAltText] = useState('')
  const [uploadProgress, setUploadProgress] = useState(0)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  const load = async () => {
    setLoading(true)
    setError('')
    try {
      const [projectData, skillData, assetData] = await Promise.all([
        getProjects(),
        getSkills(),
        getAssets(),
      ])
      setProjects(projectData)
      setSkills(skillData)
      setAssets(assetData)
    } catch (caught: unknown) {
      setError(caught instanceof Error ? caught.message : 'Projects could not be loaded.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    void load()
  }, [])

  const edit = async (project: Project) => {
    setForm({
      id: project.id,
      slug: project.slug,
      title: project.title,
      summary: project.summary ?? '',
      description: project.description ?? '',
      started_on: project.started_on ?? '',
      completed_on: project.completed_on ?? '',
      display_order: project.display_order,
      cover_asset_id: project.cover_asset_id,
      status: project.status as 'draft' | 'published',
    })
    setSelectedSkills(await getProjectSkills(project.id))
    setImageFile(null)
    setPreviewUrl('')
    setAltText('')
    if (project.cover_asset_id) {
      const asset = assets.find((item) => item.id === project.cover_asset_id)
      if (asset) {
        const signed = await supabase.storage
          .from('portfolio-images')
          .createSignedUrl(asset.storage_path, 3600)
        setEditingAssetUrl(signed.data?.signedUrl ?? '')
      }
    } else {
      setEditingAssetUrl('')
    }
  }

  const reset = () => {
    setForm(emptyProject)
    setSelectedSkills([])
    setEditingAssetUrl('')
    setImageFile(null)
    setPreviewUrl('')
    setAltText('')
    setUploadProgress(0)
  }

  const chooseImage = (file: File | undefined) => {
    setImageFile(file ?? null)
    if (previewUrl) URL.revokeObjectURL(previewUrl)
    setPreviewUrl(file ? URL.createObjectURL(file) : '')
  }

  const save = async (event: React.FormEvent) => {
    event.preventDefault()
    setSaving(true)
    setError('')
    setMessage('')
    try {
      let coverAssetId = form.cover_asset_id
      if (imageFile) {
        const uploaded = await uploadPortfolioImage(imageFile, altText, setUploadProgress)
        coverAssetId = uploaded.id
      }
      if (form.status === 'published' && !coverAssetId) {
        throw new Error('A cover image is required before a project can be published.')
      }
      const payload = {
          ...(form.id ? { id: form.id } : {}),
          slug: form.slug,
          title: form.title,
          summary: form.summary || null,
          description: form.description || null,
          started_on: form.started_on || null,
          completed_on: form.completed_on || null,
          display_order: form.display_order,
          cover_asset_id: coverAssetId,
          status: form.status,
        }
      const saved = await saveProject(payload, selectedSkills)
      if (imageFile && form.cover_asset_id && form.cover_asset_id !== saved.cover_asset_id) {
        await deleteAsset(form.cover_asset_id)
      }
      setMessage(form.id ? 'Project updated successfully.' : 'Project created successfully.')
      await load()
      reset()
    } catch (caught: unknown) {
      setError(caught instanceof Error ? caught.message : 'Project could not be saved.')
    } finally {
      setSaving(false)
    }
  }

  const remove = async (project: Project) => {
    if (!window.confirm(`Delete "${project.title}"? This cannot be undone.`)) return
    setError('')
    setMessage('')
    try {
      await deleteProject(project)
      setMessage('Project deleted successfully.')
      await load()
      if (form.id === project.id) reset()
    } catch (caught: unknown) {
      setError(caught instanceof Error ? caught.message : 'Project could not be deleted.')
    }
  }

  if (loading) return <p role="status">Loading projects…</p>

  return (
    <div className="mx-auto max-w-6xl">
      <p className="section-kicker">Content</p>
      <h1 className="mt-3 text-4xl font-semibold">Projects</h1>
      {error && <p className="mt-5 rounded-lg bg-red-50 px-4 py-3 text-red-800" role="alert">{error}</p>}
      {message && <p className="mt-5 rounded-lg bg-emerald-50 px-4 py-3 text-emerald-800" role="status">{message}</p>}
      <div className="mt-8 grid gap-8 xl:grid-cols-[minmax(18rem,.7fr)_minmax(25rem,1.3fr)]">
        <section>
          {projects.length === 0 && <p className="text-[#69627B]">No projects have been added.</p>}
          <ul className="space-y-3">
            {projects.map((project) => (
              <li className="rounded-xl border border-[#DDD8EA] bg-white p-4" key={project.id}>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-semibold">{project.title}</p>
                    <p className="mt-1 text-xs uppercase tracking-wide text-[#69627B]">{project.status}</p>
                  </div>
                  <div className="flex gap-2">
                    <button className="text-link" onClick={() => void edit(project)} type="button">Edit</button>
                    <button className="text-link text-red-700" onClick={() => void remove(project)} type="button">Delete</button>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </section>
        <form className="space-y-4 rounded-2xl border border-[#DDD8EA] bg-white p-5" onSubmit={(event) => void save(event)}>
          <h2 className="text-xl font-semibold">{form.id ? 'Edit project' : 'Create project'}</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="text-sm font-semibold">Title<input className="mt-2 min-h-12 w-full rounded-lg border border-[#CBC2DF] px-3" value={form.title} onChange={(event) => setForm({ ...form, title: event.target.value })} required /></label>
            <label className="text-sm font-semibold">Slug<input className="mt-2 min-h-12 w-full rounded-lg border border-[#CBC2DF] px-3" value={form.slug} onChange={(event) => setForm({ ...form, slug: event.target.value })} required /></label>
            <label className="text-sm font-semibold">Started date<input className="mt-2 min-h-12 w-full rounded-lg border border-[#CBC2DF] px-3" type="date" value={form.started_on} onChange={(event) => setForm({ ...form, started_on: event.target.value })} /></label>
            <label className="text-sm font-semibold">Completed date<input className="mt-2 min-h-12 w-full rounded-lg border border-[#CBC2DF] px-3" type="date" value={form.completed_on} onChange={(event) => setForm({ ...form, completed_on: event.target.value })} /></label>
          </div>
          <label className="block text-sm font-semibold">Summary<textarea className="mt-2 min-h-20 w-full rounded-lg border border-[#CBC2DF] px-3 py-2" value={form.summary} onChange={(event) => setForm({ ...form, summary: event.target.value })} /></label>
          <label className="block text-sm font-semibold">Description<textarea className="mt-2 min-h-28 w-full rounded-lg border border-[#CBC2DF] px-3 py-2" value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} /></label>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="text-sm font-semibold">Display order<input className="mt-2 min-h-12 w-full rounded-lg border border-[#CBC2DF] px-3" type="number" min="0" value={form.display_order} onChange={(event) => setForm({ ...form, display_order: Number(event.target.value) })} /></label>
            <label className="text-sm font-semibold">Status<select className="mt-2 min-h-12 w-full rounded-lg border border-[#CBC2DF] px-3" value={form.status} onChange={(event) => setForm({ ...form, status: event.target.value as 'draft' | 'published' })}><option value="draft">Draft</option><option value="published">Published</option></select></label>
          </div>
          <fieldset>
            <legend className="text-sm font-semibold">Skills</legend>
            <div className="mt-2 flex flex-wrap gap-2">
              {skills.map((skill) => (
                <label className="rounded-lg border border-[#DDD8EA] px-3 py-2 text-sm" key={skill.id}>
                  <input className="mr-2" type="checkbox" checked={selectedSkills.includes(skill.id)} onChange={(event) => setSelectedSkills((current) => event.target.checked ? [...current, skill.id] : current.filter((id) => id !== skill.id))} />
                  {skill.name}
                </label>
              ))}
            </div>
          </fieldset>
          <div className="rounded-xl border border-dashed border-[#BFB3D8] p-4">
            <label className="block text-sm font-semibold">Cover image<input className="mt-2 block w-full text-sm" type="file" accept="image/jpeg,image/png,image/webp" onChange={(event) => chooseImage(event.target.files?.[0])} /></label>
            <label className="mt-3 block text-sm font-semibold">Alt text<input className="mt-2 min-h-12 w-full rounded-lg border border-[#CBC2DF] px-3" value={altText} onChange={(event) => setAltText(event.target.value)} /></label>
            {previewUrl ? <img className="mt-3 max-h-48 rounded-lg object-cover" src={previewUrl} alt="New cover preview" /> : editingAssetUrl ? <img className="mt-3 max-h-48 rounded-lg object-cover" src={editingAssetUrl} alt="Current cover" /> : null}
            {uploadProgress > 0 && <p className="mt-2 text-sm" role="status">Upload progress: {uploadProgress}%</p>}
          </div>
          <div className="flex gap-3">
            <button className="primary-button" disabled={saving} type="submit">{saving ? 'Saving…' : 'Save project'}</button>
            {form.id && <button className="secondary-button" onClick={reset} type="button">Cancel edit</button>}
          </div>
        </form>
      </div>
    </div>
  )
}
