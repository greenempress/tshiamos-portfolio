import { useEffect, useState } from 'react'
import { deletePost, getPosts, savePost, type BlogPost } from '../api/admin'

const blank = { id: undefined as string | undefined, slug: '', title: '', excerpt: '', article_content: '', status: 'draft' as 'draft' | 'published' }

export function PostsAdminPage() {
  const [posts, setPosts] = useState<BlogPost[]>([])
  const [form, setForm] = useState(blank)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  const load = async () => {
    setLoading(true)
    try { setPosts(await getPosts()) } catch (caught) { setError(caught instanceof Error ? caught.message : 'Posts could not be loaded.') } finally { setLoading(false) }
  }
  useEffect(() => { void load() }, [])

  const save = async (event: React.FormEvent) => {
    event.preventDefault(); setSaving(true); setError(''); setMessage('')
    try {
      const payload = { ...(form.id ? { id: form.id } : {}), slug: form.slug, title: form.title, excerpt: form.excerpt || null, article_content: form.article_content, status: form.status }
      await savePost(payload)
      setMessage(form.id ? 'Post updated successfully.' : 'Post created successfully.')
      setForm(blank); await load()
    } catch (caught) { setError(caught instanceof Error ? caught.message : 'Post could not be saved.') } finally { setSaving(false) }
  }

  const remove = async (post: BlogPost) => {
    if (!window.confirm(`Delete "${post.title}"?`)) return
    try { await deletePost(post.id); setMessage('Post deleted successfully.'); await load(); if (form.id === post.id) setForm(blank) } catch (caught) { setError(caught instanceof Error ? caught.message : 'Post could not be deleted.') }
  }

  if (loading) return <p role="status">Loading posts…</p>
  return (
    <div className="mx-auto max-w-6xl">
      <p className="section-kicker">Content</p><h1 className="mt-3 text-4xl font-semibold">Blog posts</h1>
      {error && <p className="mt-5 rounded-lg bg-red-50 px-4 py-3 text-red-800" role="alert">{error}</p>}
      {message && <p className="mt-5 rounded-lg bg-emerald-50 px-4 py-3 text-emerald-800" role="status">{message}</p>}
      <div className="mt-8 grid gap-8 xl:grid-cols-[minmax(18rem,.7fr)_minmax(25rem,1.3fr)]">
        <ul className="space-y-3">{posts.length === 0 && <li className="text-[#69627B]">No posts have been added.</li>}
          {posts.map((post) => <li className="rounded-xl border border-[#DDD8EA] bg-white p-4" key={post.id}><div className="flex justify-between gap-3"><div><p className="font-semibold">{post.title}</p><p className="text-xs text-[#69627B]">{post.status}</p></div><div className="flex gap-3"><button className="text-link" onClick={() => setForm({ id: post.id, slug: post.slug, title: post.title, excerpt: post.excerpt ?? '', article_content: post.article_content, status: post.status as 'draft' | 'published' })} type="button">Edit</button><button className="text-link text-red-700" onClick={() => void remove(post)} type="button">Delete</button></div></div></li>)}
        </ul>
        <form className="space-y-4 rounded-2xl border border-[#DDD8EA] bg-white p-5" onSubmit={(event) => void save(event)}>
          <h2 className="text-xl font-semibold">{form.id ? 'Edit post' : 'Create post'}</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="text-sm font-semibold">Title<input className="mt-2 min-h-12 w-full rounded-lg border border-[#CBC2DF] px-3" value={form.title} onChange={(event) => setForm({ ...form, title: event.target.value })} required /></label>
            <label className="text-sm font-semibold">Slug<input className="mt-2 min-h-12 w-full rounded-lg border border-[#CBC2DF] px-3" value={form.slug} onChange={(event) => setForm({ ...form, slug: event.target.value })} required /></label>
          </div>
          <label className="block text-sm font-semibold">Excerpt<textarea className="mt-2 min-h-24 w-full rounded-lg border border-[#CBC2DF] px-3 py-2" value={form.excerpt} onChange={(event) => setForm({ ...form, excerpt: event.target.value })} /></label>
          <label className="block text-sm font-semibold">Article content<textarea className="mt-2 min-h-64 w-full rounded-lg border border-[#CBC2DF] px-3 py-2" value={form.article_content} onChange={(event) => setForm({ ...form, article_content: event.target.value })} required /></label>
          <label className="block text-sm font-semibold">Status<select className="mt-2 min-h-12 w-full rounded-lg border border-[#CBC2DF] px-3" value={form.status} onChange={(event) => setForm({ ...form, status: event.target.value as 'draft' | 'published' })}><option value="draft">Draft</option><option value="published">Published</option></select></label>
          <button className="primary-button" disabled={saving} type="submit">{saving ? 'Saving…' : 'Save post'}</button>
        </form>
      </div>
    </div>
  )
}
