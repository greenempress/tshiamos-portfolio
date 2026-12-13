import { useEffect, useState } from 'react'
import { getProfile, saveProfile, validationError, type Profile } from '../api/admin'

export function ProfilePage() {
  const [displayName, setDisplayName] = useState('')
  const [headline, setHeadline] = useState('')
  const [biography, setBiography] = useState('')
  const [linksJson, setLinksJson] = useState('[]')
  const [status, setStatus] = useState<'draft' | 'published'>('draft')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    void getProfile()
      .then((data) => {
        if (!active) return
        if (data) {
          setDisplayName(data.display_name)
          setHeadline(data.headline ?? '')
          setBiography(data.biography ?? '')
          setLinksJson(JSON.stringify(data.public_contact_links, null, 2))
          setStatus(data.status as 'draft' | 'published')
        }
      })
      .catch((caught: unknown) => setError(caught instanceof Error ? caught.message : 'Profile could not be loaded.'))
      .finally(() => active && setLoading(false))
    return () => { active = false }
  }, [])

  const save = async (event: React.FormEvent) => {
    event.preventDefault()
    setSaving(true)
    setError('')
    setMessage('')
    try {
      let links: unknown
      try { links = JSON.parse(linksJson) } catch { throw validationError('Contact links must be valid JSON.') }
      if (!Array.isArray(links) || links.some((link) => !link || typeof link !== 'object')) {
        throw validationError('Contact links must be a JSON array.')
      }
      await saveProfile({
        id: 1,
        display_name: displayName,
        headline: headline || null,
        biography: biography || null,
        public_contact_links: links as Profile['public_contact_links'],
        status,
      })
      setMessage('Profile saved successfully.')
    } catch (caught: unknown) {
      setError(caught instanceof Error ? caught.message : 'Profile could not be saved.')
    } finally {
      setSaving(false)
    }
  }

  if (loading) return <p role="status">Loading profile…</p>

  return (
    <div className="mx-auto max-w-3xl">
      <p className="section-kicker">Content</p>
      <h1 className="mt-3 text-4xl font-semibold">Profile</h1>
      {error && <p className="mt-5 rounded-lg bg-red-50 px-4 py-3 text-red-800" role="alert">{error}</p>}
      {message && <p className="mt-5 rounded-lg bg-emerald-50 px-4 py-3 text-emerald-800" role="status">{message}</p>}
      <form className="mt-8 space-y-5" onSubmit={(event) => void save(event)}>
        <label className="block text-sm font-semibold">Display name
          <input className="mt-2 min-h-12 w-full rounded-xl border border-[#CBC2DF] px-4" value={displayName} onChange={(event) => setDisplayName(event.target.value)} required />
        </label>
        <label className="block text-sm font-semibold">Headline
          <input className="mt-2 min-h-12 w-full rounded-xl border border-[#CBC2DF] px-4" value={headline} onChange={(event) => setHeadline(event.target.value)} />
        </label>
        <label className="block text-sm font-semibold">Biography
          <textarea className="mt-2 min-h-32 w-full rounded-xl border border-[#CBC2DF] px-4 py-3" value={biography} onChange={(event) => setBiography(event.target.value)} />
        </label>
        <label className="block text-sm font-semibold">Status
          <select className="mt-2 min-h-12 w-full rounded-xl border border-[#CBC2DF] px-4" value={status} onChange={(event) => setStatus(event.target.value as 'draft' | 'published')}>
            <option value="draft">Draft</option>
            <option value="published">Published</option>
          </select>
        </label>
        <label className="block text-sm font-semibold">Contact links JSON
          <textarea className="mt-2 min-h-40 w-full rounded-xl border border-[#CBC2DF] px-4 py-3 font-mono text-sm" value={linksJson} onChange={(event) => setLinksJson(event.target.value)} />
        </label>
        <button className="primary-button" disabled={saving} type="submit">{saving ? 'Saving…' : 'Save profile'}</button>
      </form>
    </div>
  )
}
