import { useEffect, useState } from 'react'
import { getProfile, saveProfile, validationError, type Profile } from '../api/admin'

export function ProfilePage() {
  const [displayName, setDisplayName] = useState('')
  const [headline, setHeadline] = useState('')
  const [biography, setBiography] = useState('')
  const [links, setLinks] = useState<{ label: string; url: string }[]>([])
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
          setLinks(data.public_contact_links as { label: string; url: string }[])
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
      const filled = links
        .map((link) => ({ label: link.label.trim(), url: link.url.trim() }))
        .filter((link) => link.label || link.url)
      if (filled.some((link) => !link.label || !/^(https:\/\/|mailto:)/i.test(link.url))) {
        throw validationError('Each link needs a label and an address starting with https:// or mailto:.')
      }
      await saveProfile({
        id: 1,
        display_name: displayName,
        headline: headline || null,
        biography: biography || null,
        public_contact_links: filled as Profile['public_contact_links'],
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
        <fieldset className="space-y-3">
          <legend className="text-sm font-semibold">Contact links</legend>
          {links.map((link, index) => (
            <div className="flex flex-wrap gap-3" key={index}>
              <input aria-label={`Link ${index + 1} label`} className="min-h-12 flex-1 px-4" placeholder="GitHub" value={link.label} onChange={(event) => setLinks(links.map((item, i) => (i === index ? { ...item, label: event.target.value } : item)))} />
              <input aria-label={`Link ${index + 1} address`} className="min-h-12 flex-[3] px-4" placeholder="https://… or mailto:…" value={link.url} onChange={(event) => setLinks(links.map((item, i) => (i === index ? { ...item, url: event.target.value } : item)))} />
              <button className="secondary-button" onClick={() => setLinks(links.filter((_, i) => i !== index))} type="button">Remove</button>
            </div>
          ))}
          <button className="secondary-button" onClick={() => setLinks([...links, { label: '', url: '' }])} type="button">Add a link</button>
        </fieldset>
        <button className="primary-button" disabled={saving} type="submit">{saving ? 'Saving…' : 'Save profile'}</button>
      </form>
    </div>
  )
}
