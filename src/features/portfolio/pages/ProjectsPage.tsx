import { useCallback, useEffect, useState } from 'react'
import { getPublishedProjects, type PortfolioProject } from '../api/projects'
import { PageMetadata } from '../components/PageMetadata'

type ProjectsState =
  { status: 'loading' } | { status: 'error' } | { status: 'loaded'; projects: PortfolioProject[] }

export function ProjectsPage() {
  const [state, setState] = useState<ProjectsState>({ status: 'loading' })

  const fetchProjects = useCallback(async (): Promise<ProjectsState> => {
    try {
      const projects = await getPublishedProjects()
      return { status: 'loaded', projects }
    } catch (error) {
      console.error('Unable to load published projects.', error)
      return { status: 'error' }
    }
  }, [])

  const retryLoadingProjects = useCallback(() => {
    setState({ status: 'loading' })
    void fetchProjects().then(setState)
  }, [fetchProjects])

  useEffect(() => {
    let isCurrent = true
    void fetchProjects().then((result) => {
      if (isCurrent) {
        setState(result)
      }
    })

    return () => {
      isCurrent = false
    }
  }, [fetchProjects])

  return (
    <section aria-labelledby="projects-heading" className="page">
      <PageMetadata
        title="Projects | Tshiamo's Portfolio"
        description="Explore published projects and selected work."
      />
      <p className="section-kicker">
        Selected work
      </p>
      <h1 className="page-title" id="projects-heading">
        Projects
      </h1>

      {state.status === 'loading' && (
        <p className="page-note" role="status">
          Loading projects…
        </p>
      )}

      {state.status === 'error' && (
        <div className="mt-6 space-y-4" role="alert">
          <p className="page-note">
            Projects could not be loaded. Please try again.
          </p>
          <button className="text-link" onClick={retryLoadingProjects} type="button">
            Try again
          </button>
        </div>
      )}

      {state.status === 'loaded' && state.projects.length === 0 && (
        <p className="page-note">
          No published projects are available yet.
        </p>
      )}

      {state.status === 'loaded' && state.projects.length > 0 && (
        <ul className="project-list">
          {state.projects.map((project) => (
            <li key={project.id}>
              <article className="project-card reveal">
                <div aria-hidden="true" className="project-card-visual">
                  <span>{project.title.charAt(0)}</span>
                </div>
                <div className="project-card-body">
                <h2 className="item-title">
                  {project.title}
                </h2>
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
  )
}
