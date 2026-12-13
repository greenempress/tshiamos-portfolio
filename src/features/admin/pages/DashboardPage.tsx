import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { getPosts, getProfile, getProjects, getSkills, type BlogPost, type Profile, type Project } from '../api/admin'

export function DashboardPage() {
  const [counts, setCounts] = useState<{ projects: number; skills: number; posts: number } | null>(null)
  const [profileName, setProfileName] = useState('')
  const [error, setError] = useState('')
  const [content, setContent] = useState<{ profile: Profile | null; projects: Project[]; posts: BlogPost[] } | null>(null)

  useEffect(() => {
    let active = true
    void Promise.all([getProfile(), getProjects(), getSkills(), getPosts()])
      .then(([profile, projects, skills, posts]) => {
        if (!active) return
        setProfileName(profile?.display_name ?? 'Not configured')
        setContent({ profile, projects, posts })
        setCounts({ projects: projects.length, skills: skills.length, posts: posts.length })
      })
      .catch((caught: unknown) => {
        if (active) setError(caught instanceof Error ? caught.message : 'Dashboard data could not be loaded.')
      })
    return () => {
      active = false
    }
  }, [])

  const drafts = [
    ...(content?.projects ?? []).filter((item) => item.status === 'draft').map((item) => ({ id: item.id, title: item.title, kind: 'Project', to: '/admin/projects' })),
    ...(content?.posts ?? []).filter((item) => item.status === 'draft').map((item) => ({ id: item.id, title: item.title, kind: 'Blog post', to: '/admin/posts' })),
  ]
  const links = content?.profile?.public_contact_links
  const checklist: [string, boolean][] = [
    ['Publish your profile', content?.profile?.status === 'published'],
    ['Add a short biography', Boolean(content?.profile?.biography)],
    ['Add contact links', Array.isArray(links) && links.length > 0],
    ['Publish three projects', (content?.projects ?? []).filter((item) => item.status === 'published').length >= 3],
    ['Publish your first post', (content?.posts ?? []).some((item) => item.status === 'published')],
  ]

  return (
    <div className="mx-auto max-w-5xl">
      <p className="section-kicker">Administration</p>
      <h1 className="mt-3 text-4xl font-semibold tracking-tight">Dashboard</h1>
      {error && <p className="mt-6 rounded-lg bg-red-50 px-4 py-3 text-red-800" role="alert">{error}</p>}
      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <article className="rounded-2xl border border-[#DDD8EA] bg-white p-5">
          <p className="text-sm text-[#69627B]">Profile</p>
          <p className="mt-2 font-semibold">{profileName || 'Loading…'}</p>
        </article>
        {[
          ['Projects', counts?.projects, '/admin/projects'],
          ['Skills', counts?.skills, '/admin/skills'],
          ['Blog posts', counts?.posts, '/admin/posts'],
        ].map(([label, count, to]) => (
          <Link className="rounded-2xl border border-[#DDD8EA] bg-white p-5 hover:border-[#9B83D5]" key={String(label)} to={String(to)}>
            <p className="text-sm text-[#69627B]">{String(label)}</p>
            <p className="mt-2 text-3xl font-semibold">{count ?? '…'}</p>
          </Link>
        ))}
      </div>
      {content && (
        <div className="mt-8 grid gap-6 lg:grid-cols-2">
          <section aria-labelledby="drafts-heading" className="admin-panel">
            <h2 className="text-xl" id="drafts-heading">Continue editing</h2>
            {drafts.length === 0 && <p className="mt-4">No drafts waiting.</p>}
            <ul className="mt-4 space-y-3">
              {drafts.slice(0, 5).map((draft) => (
                <li key={draft.id}>
                  <Link className="admin-row" to={draft.to}>
                    <span>{draft.title}</span>
                    <span>{draft.kind} draft</span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
          <section aria-labelledby="checklist-heading" className="admin-panel admin-checklist">
            <h2 className="text-xl" id="checklist-heading">Portfolio checklist</h2>
            <ul className="mt-4 space-y-3">
              {checklist.map(([label, done]) => (
                <li key={label}>{done ? '✓' : '○'} {label}<span className="sr-only">{done ? ' (done)' : ' (to do)'}</span></li>
              ))}
            </ul>
          </section>
        </div>
      )}
    </div>
  )
}
