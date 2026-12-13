import { useEffect, useState } from 'react'
import { deleteSkill, getSkills, saveSkill, type Skill } from '../api/admin'

const blank = { id: undefined as string | undefined, name: '', display_order: 0, status: 'draft' as 'draft' | 'published' }

export function SkillsAdminPage() {
  const [skills, setSkills] = useState<Skill[]>([])
  const [form, setForm] = useState(blank)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  const load = async () => {
    setLoading(true)
    try { setSkills(await getSkills()) } catch (caught) { setError(caught instanceof Error ? caught.message : 'Skills could not be loaded.') } finally { setLoading(false) }
  }
  useEffect(() => { void load() }, [])

  const save = async (event: React.FormEvent) => {
    event.preventDefault()
    setSaving(true); setError(''); setMessage('')
    try {
      const payload = { ...(form.id ? { id: form.id } : {}), name: form.name, display_order: form.display_order, status: form.status }
      await saveSkill(payload)
      setMessage(form.id ? 'Skill updated successfully.' : 'Skill created successfully.')
      setForm(blank)
      await load()
    } catch (caught) { setError(caught instanceof Error ? caught.message : 'Skill could not be saved.') } finally { setSaving(false) }
  }

  const remove = async (skill: Skill) => {
    if (!window.confirm(`Delete "${skill.name}"?`)) return
    try { await deleteSkill(skill.id); setMessage('Skill deleted successfully.'); await load(); if (form.id === skill.id) setForm(blank) } catch (caught) { setError(caught instanceof Error ? caught.message : 'Skill could not be deleted.') }
  }

  if (loading) return <p role="status">Loading skills…</p>
  return (
    <div className="mx-auto max-w-5xl">
      <p className="section-kicker">Content</p><h1 className="mt-3 text-4xl font-semibold">Skills</h1>
      {error && <p className="mt-5 rounded-lg bg-red-50 px-4 py-3 text-red-800" role="alert">{error}</p>}
      {message && <p className="mt-5 rounded-lg bg-emerald-50 px-4 py-3 text-emerald-800" role="status">{message}</p>}
      <div className="mt-8 grid gap-8 md:grid-cols-[1fr_20rem]">
        <ul className="space-y-3">{skills.length === 0 && <li className="text-[#69627B]">No skills have been added.</li>}
          {skills.map((skill) => <li className="flex items-center justify-between rounded-xl border border-[#DDD8EA] bg-white p-4" key={skill.id}><div><p className="font-semibold">{skill.name}</p><p className="text-xs text-[#69627B]">{skill.status}</p></div><div className="flex gap-3"><button className="text-link" onClick={() => setForm({ id: skill.id, name: skill.name, display_order: skill.display_order, status: skill.status as 'draft' | 'published' })} type="button">Edit</button><button className="text-link text-red-700" onClick={() => void remove(skill)} type="button">Delete</button></div></li>)}
        </ul>
        <form className="h-fit space-y-4 rounded-2xl border border-[#DDD8EA] bg-white p-5" onSubmit={(event) => void save(event)}>
          <h2 className="text-xl font-semibold">{form.id ? 'Edit skill' : 'Create skill'}</h2>
          <label className="block text-sm font-semibold">Name<input className="mt-2 min-h-12 w-full rounded-lg border border-[#CBC2DF] px-3" value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} required /></label>
          <label className="block text-sm font-semibold">Display order<input className="mt-2 min-h-12 w-full rounded-lg border border-[#CBC2DF] px-3" type="number" min="0" value={form.display_order} onChange={(event) => setForm({ ...form, display_order: Number(event.target.value) })} /></label>
          <label className="block text-sm font-semibold">Status<select className="mt-2 min-h-12 w-full rounded-lg border border-[#CBC2DF] px-3" value={form.status} onChange={(event) => setForm({ ...form, status: event.target.value as 'draft' | 'published' })}><option value="draft">Draft</option><option value="published">Published</option></select></label>
          <button className="primary-button w-full" disabled={saving} type="submit">{saving ? 'Saving…' : 'Save skill'}</button>
        </form>
      </div>
    </div>
  )
}
