import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  getPosts,
  getProfile,
  getProjects,
  type BlogPost,
  type Profile,
  type Project,
} from '../api/admin'

type DashboardContent = {
  profile: Profile | null
  projects: Project[]
  posts: BlogPost[]
}

type DashboardState =
  | { status: 'loading' }
  | { status: 'error'; message: string }
  | { status: 'loaded'; content: DashboardContent }

const quickLinks = [
  {
    to: '/admin/profile',
    eyebrow: 'Profile',
    title: 'About & contact links',
    description: 'Update your public introduction, biography, and contact details.',
  },
  {
    to: '/admin/projects',
    eyebrow: 'Projects',
    title: 'Work & cover media',
    description: 'Manage featured work, project details, skills, and cover images.',
  },
  {
    to: '/admin/skills',
    eyebrow: 'Skills',
    title: 'Skills & technologies',
    description: 'Arrange the skills shown on your public homepage.',
  },
  {
    to: '/admin/posts',
    eyebrow: 'Writing',
    title: 'Blog posts',
    description: 'Create drafts and publish writing to your portfolio.',
  },
]

export function DashboardPage() {
  const [state, setState] = useState<DashboardState>({ status: 'loading' })

  useEffect(() => {
    let active = true
    void Promise.all([getProfile(), getProjects(), getPosts()])
      .then(([profile, projects, posts]) => {
        if (active) setState({ status: 'loaded', content: { profile, projects, posts } })
      })
      .catch((caught: unknown) => {
        if (active) {
          setState({
            status: 'error',
            message:
              caught instanceof Error ? caught.message : 'Dashboard data could not be loaded.',
          })
        }
      })
    return () => {
      active = false
    }
  }, [])

  const content = state.status === 'loaded' ? state.content : null
  const projects = content?.projects ?? []
  const posts = content?.posts ?? []
  const publishedProjects = projects.filter((item) => item.status === 'published').length
  const draftProjects = projects.filter((item) => item.status === 'draft').length
  const publishedPosts = posts.filter((item) => item.status === 'published').length
  const draftPosts = posts.filter((item) => item.status === 'draft').length
  const drafts = [
    ...projects
      .filter((item) => item.status === 'draft')
      .map((item) => ({ id: item.id, title: item.title, kind: 'Project', to: '/admin/projects' })),
    ...posts
      .filter((item) => item.status === 'draft')
      .map((item) => ({ id: item.id, title: item.title, kind: 'Blog post', to: '/admin/posts' })),
  ]
  const profileStatus =
    state.status === 'loading'
      ? 'Checking…'
      : state.status === 'error'
        ? 'Unavailable'
        : state.content.profile
          ? state.content.profile.status === 'published'
            ? 'Published'
            : 'Draft'
          : 'Not set up'

  return (
    <div className="admin-page">
      <header className="admin-page-header">
        <div>
          <p className="admin-eyebrow">Your workspace</p>
          <h1>Overview</h1>
          <p className="admin-page-intro">
            A clear view of your portfolio content and what needs attention.
          </p>
        </div>
        <span
          className={`admin-status-pill${content?.profile?.status === 'published' ? ' is-live' : ''}`}
        >
          <span aria-hidden="true" />
          Profile {profileStatus}
        </span>
      </header>

      {state.status === 'loading' && (
        <p className="admin-alert admin-alert-info" role="status">
          Loading your portfolio overview…
        </p>
      )}
      {state.status === 'error' && (
        <p className="admin-alert admin-alert-error" role="alert">
          {state.message}
        </p>
      )}

      <section aria-label="Content overview" className="admin-stats">
        <article className="admin-stat">
          <span className="admin-stat-icon" aria-hidden="true">
            ✦
          </span>
          <p>Published projects</p>
          <strong>
            {content ? publishedProjects : state.status === 'loading' ? '—' : 'Unavailable'}
          </strong>
          <Link to="/admin/projects">
            Manage projects <span aria-hidden="true">→</span>
          </Link>
        </article>
        <article className="admin-stat">
          <span className="admin-stat-icon is-muted" aria-hidden="true">
            ◌
          </span>
          <p>Draft projects</p>
          <strong>
            {content ? draftProjects : state.status === 'loading' ? '—' : 'Unavailable'}
          </strong>
          <Link to="/admin/projects">
            Continue editing <span aria-hidden="true">→</span>
          </Link>
        </article>
        <article className="admin-stat">
          <span className="admin-stat-icon" aria-hidden="true">
            ✎
          </span>
          <p>Published posts</p>
          <strong>
            {content ? publishedPosts : state.status === 'loading' ? '—' : 'Unavailable'}
          </strong>
          <Link to="/admin/posts">
            Manage writing <span aria-hidden="true">→</span>
          </Link>
        </article>
        <article className="admin-stat">
          <span className="admin-stat-icon is-muted" aria-hidden="true">
            ◌
          </span>
          <p>Draft posts</p>
          <strong>{content ? draftPosts : state.status === 'loading' ? '—' : 'Unavailable'}</strong>
          <Link to="/admin/posts">
            Continue editing <span aria-hidden="true">→</span>
          </Link>
        </article>
      </section>

      <section aria-labelledby="quick-links-heading" className="admin-section">
        <div className="admin-section-heading">
          <div>
            <p className="admin-eyebrow">Make an update</p>
            <h2 id="quick-links-heading">Quick access</h2>
          </div>
        </div>
        <div className="admin-quick-links">
          {quickLinks.map((item) => (
            <Link className="admin-quick-link" key={item.to} to={item.to}>
              <span className="admin-quick-eyebrow">{item.eyebrow}</span>
              <strong>{item.title}</strong>
              <span>{item.description}</span>
              <span aria-hidden="true" className="admin-quick-arrow">
                ↗
              </span>
            </Link>
          ))}
        </div>
      </section>

      <section aria-labelledby="drafts-heading" className="admin-panel admin-drafts">
        <div className="admin-section-heading">
          <div>
            <p className="admin-eyebrow">Pick up where you left off</p>
            <h2 id="drafts-heading">Drafts to continue</h2>
          </div>
          {drafts.length > 0 && <span className="admin-count">{drafts.length} drafts</span>}
        </div>
        {state.status === 'loading' && (
          <p className="admin-empty">Drafts will appear here when the content finishes loading.</p>
        )}
        {state.status === 'error' && (
          <p className="admin-empty">Drafts are unavailable until dashboard data can be loaded.</p>
        )}
        {state.status === 'loaded' && drafts.length === 0 && (
          <p className="admin-empty">
            You’re all caught up. New project and post drafts will appear here.
          </p>
        )}
        {drafts.length > 0 && (
          <ul className="admin-draft-list">
            {drafts.slice(0, 5).map((draft) => (
              <li key={`${draft.kind}-${draft.id}`}>
                <Link className="admin-draft-row" to={draft.to}>
                  <span>
                    <strong>{draft.title}</strong>
                    <small>{draft.kind} · Draft</small>
                  </span>
                  <span aria-hidden="true">→</span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  )
}
