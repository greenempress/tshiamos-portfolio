import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { getPublishedPosts, type PortfolioPost } from '../api/posts'
import { getPublishedProfile, type PortfolioProfile } from '../api/profile'
import { getPublishedProjects, type PortfolioProject } from '../api/projects'
import { getPublishedSkills, type PortfolioSkill } from '../api/skills'
import { AnimatedName } from '../components/AnimatedName'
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
      <section aria-labelledby="welcome-heading" className="hero">
        <div className="hero-copy">
          {profile.status === 'loading' && <LoadingState label="Loading introduction…" />}
          {profile.status === 'error' && <ErrorState label="The introduction could not be loaded." />}

          {profile.status === 'loaded' && (
            <>
              <p className="hero-hello">Hello, I’m</p>
              <AnimatedName
                text={loadedProfile?.display_name ?? 'A portfolio, ready for its story.'}
              />
              <p className="hero-statement">
                <span>Curious by nature,</span> <em>creative in code.</em>
              </p>
              {loadedProfile?.headline && <p className="hero-intro">{loadedProfile.headline}</p>}
            </>
          )}

          <div className="hero-actions">
            <Link className="primary-button" to="/projects">
              Explore my projects
            </Link>
            {emailLink ? (
              <a className="secondary-button" href={emailLink.url}>
                Contact me
              </a>
            ) : (
              loadedProfile && (
                <a className="secondary-button" href="#contact">
                  Contact me
                </a>
              )
            )}
          </div>
        </div>

        <figure className="hero-portrait">
          <div className="portal">
            <div aria-hidden="true" className="portal-aura" />
            <div className="portal-window">
              <img
                alt="Portrait of Tshiamo Tshephe"
                height="934"
                src="/portrait.webp"
                width="828"
              />
            </div>
            <div aria-hidden="true" className="orbit orbit-one">
              <i />
            </div>
            <div aria-hidden="true" className="orbit orbit-two">
              <i />
            </div>
            <span aria-hidden="true" className="chip chip-one">
              {'</>'} code
            </span>
            <span aria-hidden="true" className="chip chip-two">
              ✦ curiosity
            </span>
          </div>
          <figcaption>Software, curiosity and a little wandering between disciplines.</figcaption>
        </figure>
      </section>

      <div aria-hidden="true" className="ribbon">
        <div>
          {[0, 1].map((copy) => (
            <p key={copy}>Create ✦ Explore ✦ Build ✦ Learn ✦ Imagine ✦&nbsp;</p>
          ))}
        </div>
      </div>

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
                className="section-title"
                id="selected-projects-heading"
              >
                Projects with purpose
              </h2>
            </div>
            <Link className="text-link" to="/projects">
              View all projects
            </Link>
          </div>

          <ul className="project-list">
            {projects.data.slice(0, 3).map((project, index) => (
              <li key={project.id}>
                <article className="project-card reveal">
                  <div aria-hidden="true" className="project-card-visual" data-index={index}>
                    <span>{String(index + 1).padStart(2, '0')}</span>
                  </div>
                  <div className="project-card-body">
                    <h3 className="item-title">{project.title}</h3>
                    {project.summary && (
                      <p className="mt-3 leading-7 text-muted">{project.summary}</p>
                    )}
                  </div>
                </article>
              </li>
            ))}
          </ul>
        </section>
      )}

      {loadedProfile && (
        <section className="page-section about-band" id="about" aria-labelledby="about-heading">
          <div className="grid gap-8 lg:grid-cols-[.7fr_1.3fr]">
            <div>
              <p className="section-kicker">About</p>
              <h2
                className="section-title"
                id="about-heading"
              >
                A little context
              </h2>
            </div>
            {loadedProfile.biography ? (
              <p className="about-text">
                {loadedProfile.biography}
              </p>
            ) : (
              <p className="text-muted">No biography is published yet.</p>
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
            className="section-title"
            id="skills-heading"
          >
            Tools and strengths
          </h2>
          <ul className="skill-cloud">
            {skills.data.map((skill) => (
              <li className="reveal" key={skill.id}>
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
                className="section-title"
                id="writing-heading"
              >
                From the notebook
              </h2>
            </div>
            <Link className="text-link" to="/writing">
              View all writing
            </Link>
          </div>
          <ul className="post-list">
            {posts.data.map((post) => (
              <li key={post.id}>
                <article className="reveal">
                  <h3 className="item-title">{post.title}</h3>
                  {post.excerpt && (
                    <p className="mt-2 max-w-2xl leading-7 text-muted">{post.excerpt}</p>
                  )}
                </article>
              </li>
            ))}
          </ul>
        </section>
      )}

      {loadedProfile && (
        <section className="page-section" id="contact" aria-labelledby="contact-heading">
          <div className="contact-panel">
            <p className="section-kicker">Contact</p>
            <h2
              className="section-title"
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
