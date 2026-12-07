import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { getPublishedPosts, type PortfolioPost } from '../api/posts'
import { getPublishedProfile, type PortfolioProfile } from '../api/profile'
import { getPublishedProjects, type PortfolioProject } from '../api/projects'
import { getPublishedSkills, type PortfolioSkill } from '../api/skills'
import { ErrorState, LoadingState } from '../components/ContentState'
import { PageMetadata } from '../components/PageMetadata'

type ContentState<T> = { status: 'loading' } | { status: 'error' } | { status: 'loaded'; data: T }

export function HomePage() {
  const [profile, setProfile] = useState<ContentState<PortfolioProfile | null>>({
    status: 'loading',
  })
  const [projects, setProjects] = useState<ContentState<PortfolioProject[]>>({
    status: 'loading',
  })
  const [skills, setSkills] = useState<ContentState<PortfolioSkill[]>>({ status: 'loading' })
  const [posts, setPosts] = useState<ContentState<PortfolioPost[]>>({ status: 'loading' })

  useEffect(() => {
    let isCurrent = true

    void getPublishedProfile()
      .then((data) => {
        if (isCurrent) setProfile({ status: 'loaded', data })
      })
      .catch((error: unknown) => {
        console.error('Unable to load published profile.', error)
        if (isCurrent) setProfile({ status: 'error' })
      })

    void getPublishedProjects()
      .then((data) => {
        if (isCurrent) setProjects({ status: 'loaded', data })
      })
      .catch((error: unknown) => {
        console.error('Unable to load published projects.', error)
        if (isCurrent) setProjects({ status: 'error' })
      })

    void getPublishedSkills()
      .then((data) => {
        if (isCurrent) setSkills({ status: 'loaded', data })
      })
      .catch((error: unknown) => {
        console.error('Unable to load published skills.', error)
        if (isCurrent) setSkills({ status: 'error' })
      })

    void getPublishedPosts(3)
      .then((data) => {
        if (isCurrent) setPosts({ status: 'loaded', data })
      })
      .catch((error: unknown) => {
        console.error('Unable to load published writing.', error)
        if (isCurrent) setPosts({ status: 'error' })
      })

    return () => {
      isCurrent = false
    }
  }, [])

  const loadedProfile = profile.status === 'loaded' ? profile.data : null
  const emailLink = loadedProfile?.public_contact_links.find((link) =>
    link.url.startsWith('mailto:'),
  )

  return (
    <div className="home-page">
      <PageMetadata
        title="Tshiamo's Portfolio"
        description="Explore portfolio projects, technical skills, writing and contact information."
      />
      <section
        aria-labelledby="welcome-heading"
        className="relative isolate min-h-[32rem] overflow-hidden border-b border-[#E5E0F0] py-16 sm:min-h-[38rem] sm:py-20 lg:flex lg:items-center"
      >
        <div
          aria-hidden="true"
          className="absolute -top-24 right-[-8rem] h-80 w-80 rounded-full bg-[#D8CCF1]/60 blur-3xl"
        />
        <div className="relative grid w-full items-center gap-12 lg:grid-cols-[minmax(0,1.25fr)_minmax(18rem,.75fr)]">
          <div>
            {profile.status === 'loading' && <LoadingState label="Loading introduction…" />}
            {profile.status === 'error' && (
              <ErrorState label="The introduction could not be loaded." />
            )}

            {loadedProfile && (
              <>
                <p className="section-kicker">Hello, I’m</p>
                <h1
                  className="mt-5 max-w-3xl text-5xl leading-[0.98] font-semibold tracking-[-0.055em] text-[#242033] sm:text-7xl lg:text-[5.5rem]"
                  id="welcome-heading"
                >
                  {loadedProfile.display_name}
                </h1>
                {loadedProfile.headline && (
                  <p className="mt-6 max-w-2xl text-xl leading-8 font-medium text-[#7656B5] sm:text-2xl">
                    {loadedProfile.headline}
                  </p>
                )}
              </>
            )}

            {!loadedProfile && profile.status === 'loaded' && (
              <h1
                className="max-w-3xl text-5xl leading-[0.98] font-semibold tracking-[-0.055em] text-[#242033] sm:text-7xl"
                id="welcome-heading"
              >
                A portfolio, ready for its story.
              </h1>
            )}

            {loadedProfile?.biography && (
              <p className="mt-7 max-w-xl text-lg leading-8 text-[#69627B]">
                {loadedProfile.biography}
              </p>
            )}

            <div className="mt-9 flex flex-wrap gap-3">
              <Link className="primary-button" to="/projects">
                View projects
              </Link>
              {emailLink ? (
                <a className="secondary-button" href={emailLink.url}>
                  Contact me
                </a>
              ) : (
                <a className="secondary-button" href="#about">
                  About me
                </a>
              )}
            </div>
          </div>

          <div aria-hidden="true" className="relative hidden min-h-96 lg:block">
            <div className="absolute top-8 right-8 h-72 w-72 rounded-[3rem] border border-white/70 bg-gradient-to-br from-[#EEE8FA] to-[#CFC1EC] shadow-[0_24px_70px_rgba(118,86,181,.18)] rotate-3" />
            <div className="absolute right-44 bottom-2 h-36 w-36 rounded-[2rem] border border-[#E4DDF2] bg-white/75 backdrop-blur-md shadow-lg -rotate-6" />
            <div className="absolute top-0 right-0 h-20 w-20 rounded-full border border-[#C7B7E6] bg-white/70" />
          </div>
        </div>
      </section>

      {projects.status === 'loading' && (
        <section className="page-section" aria-label="Selected projects">
          <LoadingState label="Loading selected projects…" />
        </section>
      )}
      {projects.status === 'error' && (
        <section className="page-section" aria-label="Selected projects">
          <ErrorState label="Selected projects could not be loaded." />
        </section>
      )}
      {projects.status === 'loaded' && projects.data.length > 0 && (
        <section className="page-section" aria-labelledby="selected-projects-heading">
          <div className="section-heading-row">
            <div>
              <p className="section-kicker">Selected work</p>
              <h2
                className="mt-3 text-3xl font-semibold tracking-tight text-[#242033] sm:text-4xl"
                id="selected-projects-heading"
              >
                Projects with purpose
              </h2>
            </div>
            <Link className="text-link" to="/projects">
              View all projects
            </Link>
          </div>

          <ul className="mt-8 grid gap-5 lg:grid-cols-3">
            {projects.data.slice(0, 3).map((project, index) => (
              <li key={project.id}>
                <article className="project-card">
                  <div aria-hidden="true" className="project-card-visual" data-index={index}>
                    <span>{String(index + 1).padStart(2, '0')}</span>
                  </div>
                  <div className="p-6">
                    <h3 className="text-xl font-semibold text-[#242033]">{project.title}</h3>
                    {project.summary && (
                      <p className="mt-3 leading-7 text-[#69627B]">{project.summary}</p>
                    )}
                  </div>
                </article>
              </li>
            ))}
          </ul>
        </section>
      )}

      {loadedProfile && (
        <section className="page-section" id="about" aria-labelledby="about-heading">
          <div className="grid gap-8 lg:grid-cols-[.7fr_1.3fr]">
            <div>
              <p className="section-kicker">About</p>
              <h2
                className="mt-3 text-3xl font-semibold tracking-tight text-[#242033] sm:text-4xl"
                id="about-heading"
              >
                A little context
              </h2>
            </div>
            {loadedProfile.biography ? (
              <p className="max-w-2xl text-xl leading-9 text-[#69627B]">
                {loadedProfile.biography}
              </p>
            ) : (
              <p className="text-[#69627B]">No biography is published yet.</p>
            )}
          </div>
        </section>
      )}

      {skills.status === 'loading' && (
        <section className="page-section" aria-label="Technical skills">
          <LoadingState label="Loading skills…" />
        </section>
      )}
      {skills.status === 'error' && (
        <section className="page-section" aria-label="Technical skills">
          <ErrorState label="Technical skills could not be loaded." />
        </section>
      )}
      {skills.status === 'loaded' && skills.data.length > 0 && (
        <section className="page-section" aria-labelledby="skills-heading">
          <p className="section-kicker">Technical skills</p>
          <h2
            className="mt-3 text-3xl font-semibold tracking-tight text-[#242033] sm:text-4xl"
            id="skills-heading"
          >
            Tools and strengths
          </h2>
          <ul className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {skills.data.map((skill) => (
              <li
                className="rounded-2xl border border-[#DDD8EA] bg-white px-5 py-5 text-sm font-semibold text-[#4D465F]"
                key={skill.id}
              >
                {skill.name}
              </li>
            ))}
          </ul>
        </section>
      )}

      {posts.status === 'loading' && (
        <section className="page-section" aria-label="Latest writing">
          <LoadingState label="Loading latest writing…" />
        </section>
      )}
      {posts.status === 'error' && (
        <section className="page-section" aria-label="Latest writing">
          <ErrorState label="Latest writing could not be loaded." />
        </section>
      )}
      {posts.status === 'loaded' && posts.data.length > 0 && (
        <section className="page-section" aria-labelledby="writing-heading">
          <div className="section-heading-row">
            <div>
              <p className="section-kicker">Latest writing</p>
              <h2
                className="mt-3 text-3xl font-semibold tracking-tight text-[#242033] sm:text-4xl"
                id="writing-heading"
              >
                From the notebook
              </h2>
            </div>
            <Link className="text-link" to="/writing">
              View all writing
            </Link>
          </div>
          <ul className="mt-8 divide-y divide-[#DDD8EA] border-y border-[#DDD8EA]">
            {posts.data.map((post) => (
              <li key={post.id} className="py-7">
                <article>
                  <h3 className="text-xl font-semibold text-[#242033]">{post.title}</h3>
                  {post.excerpt && (
                    <p className="mt-2 max-w-2xl leading-7 text-[#69627B]">{post.excerpt}</p>
                  )}
                </article>
              </li>
            ))}
          </ul>
        </section>
      )}

      {loadedProfile && (
        <section className="page-section" aria-labelledby="contact-heading">
          <div className="contact-panel">
            <p className="section-kicker">Contact</p>
            <h2
              className="mt-3 max-w-2xl text-3xl font-semibold tracking-tight text-[#242033] sm:text-5xl"
              id="contact-heading"
            >
              Let’s start a conversation.
            </h2>
            {loadedProfile.public_contact_links.length > 0 && (
              <div className="mt-7 flex flex-wrap gap-3">
                {loadedProfile.public_contact_links.map((link) => (
                  <a
                    className="secondary-button"
                    href={link.url}
                    key={`${link.label}-${link.url}`}
                    rel={link.url.startsWith('https://') ? 'noopener noreferrer' : undefined}
                    target={link.url.startsWith('https://') ? '_blank' : undefined}
                  >
                    {link.label}
                  </a>
                ))}
              </div>
            )}
          </div>
        </section>
      )}
    </div>
  )
}
