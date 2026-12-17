import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { getPublishedPosts, type PortfolioPost } from '../api/posts'
import { getPublishedProfile, type PortfolioProfile } from '../api/profile'
import { getPublishedProjects, type PortfolioProject } from '../api/projects'
import { getPublishedSkills, type PortfolioSkill } from '../api/skills'
import { AnimatedName } from '../components/AnimatedName'
import { ErrorState, LoadingState } from '../components/ContentState'
import { PageMetadata } from '../components/PageMetadata'

type ContentState<T> = { status: 'loading' } | { status: 'error' } | { status: 'loaded'; data: T }

export const CV_PDF_URL: string | null = null

function EnvelopeIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24">
      <path d="M3 5h18v14H3z" />
      <path d="m3 6 9 7 9-7" />
    </svg>
  )
}

function LinkedInIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24">
      <path d="M6.5 8.5V18M6.5 5.5v.01M10.5 18v-5.2c0-2.1 1.2-3.8 3.3-3.8 2 0 3.7 1.3 3.7 4V18M10.5 9.2V18" />
    </svg>
  )
}

function GitHubIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24">
      <path d="M9 19c-4.5 1.4-4.5-2.5-6.3-3m12.6 5v-3.4c0-1-.1-1.5-.4-2.1 2.5-.3 5.1-1.2 5.1-5.5 0-1.2-.4-2.2-1.1-3.1.1-.3.5-1.5-.1-3.1 0 0-.9-.3-3.2 1.2A11 11 0 0 0 12 4.7c-1.1 0-2.2.1-3.2.4-2.2-1.5-3.1-1.2-3.1-1.2-.6 1.6-.2 2.8-.1 3.1-.7.9-1.1 1.9-1.1 3.1 0 4.3 2.6 5.2 5.1 5.5-.3.6-.4 1.2-.4 2.1V21" />
    </svg>
  )
}

export function HomePage() {
  const { hash } = useLocation()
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

  const homepageContentLoading =
    profile.status === 'loading' ||
    projects.status === 'loading' ||
    skills.status === 'loading' ||
    posts.status === 'loading'

  useEffect(() => {
    if (hash !== '#contact' || homepageContentLoading) {
      return
    }

    document.getElementById('contact')?.scrollIntoView?.({ behavior: 'smooth', block: 'start' })
  }, [hash, homepageContentLoading])

  const loadedProfile = profile.status === 'loaded' ? profile.data : null
  const emailLink = loadedProfile?.public_contact_links.find((link) =>
    link.url.startsWith('mailto:'),
  )
  const linkedInLink = loadedProfile?.public_contact_links.find(
    (link) =>
      link.url.startsWith('https://') &&
      (/^https:\/\/(www\.)?linkedin\.com\//i.test(link.url) ||
        /\blinked[\s-]?in\b/i.test(link.label)),
  )
  const gitHubLink = loadedProfile?.public_contact_links.find(
    (link) =>
      link.url.startsWith('https://') &&
      (/^https:\/\/(www\.)?github\.com\//i.test(link.url) ||
        /\bgit[\s-]?hub\b/i.test(link.label)),
  )
  const missingContactLinks = [
    !emailLink && 'Email',
    !linkedInLink && 'LinkedIn',
    !gitHubLink && 'GitHub',
  ].filter((label): label is string => Boolean(label))

  return (
    <div className="home-page">
      <PageMetadata
        title="Tshiamo's Portfolio"
        description="Explore portfolio projects, technical skills, writing and contact information."
      />
      <section aria-labelledby="welcome-heading" className="hero">
        <div className="hero-copy">
          {profile.status === 'loading' && <LoadingState label="Loading introduction…" />}
          {profile.status === 'error' && (
            <ErrorState label="The introduction could not be loaded." />
          )}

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
              View My Work
            </Link>
            {CV_PDF_URL ? (
              <a className="secondary-button" download href={CV_PDF_URL}>
                Download CV
              </a>
            ) : (
              <button
                aria-disabled="true"
                aria-label="Download CV, coming soon"
                className="secondary-button cv-button"
                disabled
                title="CV coming soon"
                type="button"
              >
                Download CV
                <span aria-hidden="true" className="cv-status">
                  Soon
                </span>
              </button>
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
        <div className="ribbon-track">
          {[0, 1].map((group) => (
            <div className="ribbon-group" key={group}>
              {[0, 1, 2, 3].map((copy) => (
                <p className="ribbon-copy" key={copy}>
                  Create ✦ Explore ✦ Build ✦ Learn ✦ Imagine ✦&nbsp;
                </p>
              ))}
            </div>
          ))}
        </div>
      </div>

      <section className="page-section" aria-labelledby="selected-projects-heading">
        <div className="section-heading-row">
          <div>
            <p className="section-kicker">Selected work</p>
            <h2 className="section-title" id="selected-projects-heading">
              Projects with purpose
            </h2>
          </div>
          <Link className="text-link" to="/projects">
            View all projects
          </Link>
        </div>

        {projects.status === 'loading' && <LoadingState label="Loading selected projects…" />}
        {projects.status === 'error' && (
          <ErrorState label="Selected projects could not be loaded." />
        )}
        {projects.status === 'loaded' && projects.data.length === 0 && (
          <p className="page-note">No published projects are available yet.</p>
        )}
        {projects.status === 'loaded' && projects.data.length > 0 && (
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
        )}
      </section>

      {loadedProfile && (
        <section className="page-section about-band" id="about" aria-labelledby="about-heading">
          <div className="grid gap-8 lg:grid-cols-[.7fr_1.3fr]">
            <div>
              <p className="section-kicker">About</p>
              <h2 className="section-title" id="about-heading">
                A little context
              </h2>
            </div>
            {loadedProfile.biography ? (
              <p className="about-text">{loadedProfile.biography}</p>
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
          <h2 className="section-title" id="skills-heading">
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
              <h2 className="section-title" id="writing-heading">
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

      <section className="page-section" id="contact" aria-labelledby="contact-heading">
        <div className="contact-panel">
          <p className="section-kicker">Contact</p>
          <h2 className="section-title" id="contact-heading">
            Let’s start a conversation.
          </h2>
          {profile.status === 'loading' && <LoadingState label="Loading contact links…" />}
          {profile.status === 'error' && <ErrorState label="Contact links could not be loaded." />}
          {profile.status === 'loaded' && !loadedProfile && (
            <p className="contact-missing" role="status">
              Contact links have not been published yet.
            </p>
          )}
          {loadedProfile && (
            <>
              <div className="contact-cards">
                {emailLink && (
                  <a
                    aria-label={`Email: ${emailLink.label}`}
                    className="contact-card"
                    href={emailLink.url}
                  >
                    <span className="contact-card-icon">
                      <EnvelopeIcon />
                    </span>
                    <span>
                      <strong>Email</strong>
                      <small>Get in touch</small>
                    </span>
                  </a>
                )}
                {linkedInLink && (
                  <a
                    aria-label={`LinkedIn: ${linkedInLink.label}`}
                    className="contact-card"
                    href={linkedInLink.url}
                    rel="noopener noreferrer"
                    target="_blank"
                  >
                    <span className="contact-card-icon">
                      <LinkedInIcon />
                    </span>
                    <span>
                      <strong>LinkedIn</strong>
                      <small>Connect professionally</small>
                    </span>
                  </a>
                )}
                {gitHubLink && (
                  <a
                    aria-label={`GitHub: ${gitHubLink.label}`}
                    className="contact-card"
                    href={gitHubLink.url}
                    rel="noopener noreferrer"
                    target="_blank"
                  >
                    <span className="contact-card-icon">
                      <GitHubIcon />
                    </span>
                    <span>
                      <strong>GitHub</strong>
                      <small>Explore my work</small>
                    </span>
                  </a>
                )}
              </div>
              {missingContactLinks.length > 0 && (
                <p className="contact-missing" role="status">
                  Links not configured in the published profile: {missingContactLinks.join(', ')}.
                </p>
              )}
            </>
          )}
        </div>
      </section>
    </div>
  )
}
