import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { getPosts, getProfile, getProjects, getSkills } from '../api/admin'

export function DashboardPage() {
  const [counts, setCounts] = useState<{ projects: number; skills: number; posts: number } | null>(null)
  const [profileName, setProfileName] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    void Promise.all([getProfile(), getProjects(), getSkills(), getPosts()])
      .then(([profile, projects, skills, posts]) => {
        if (!active) return
        setProfileName(profile?.display_name ?? 'Not configured')
        setCounts({ projects: projects.length, skills: skills.length, posts: posts.length })
      })
      .catch((caught: unknown) => {
        if (active) setError(caught instanceof Error ? caught.message : 'Dashboard data could not be loaded.')
      })
    return () => {
      active = false
    }
  }, [])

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
    </div>
  )
}
