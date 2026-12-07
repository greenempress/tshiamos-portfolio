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
    <section aria-labelledby="projects-heading" className="m-auto w-full max-w-2xl">
      <PageMetadata
        title="Projects | Tshiamo's Portfolio"
        description="Explore published projects and selected work."
      />
      <p className="mb-4 text-sm font-medium tracking-[0.18em] text-emerald-800 uppercase">
        Selected work
      </p>
      <h1 className="text-4xl font-semibold tracking-tight sm:text-6xl" id="projects-heading">
        Projects
      </h1>

      {state.status === 'loading' && (
        <p className="mt-6 text-lg leading-8 text-stone-600" role="status">
          Loading projects…
        </p>
      )}

      {state.status === 'error' && (
        <div className="mt-6 space-y-4" role="alert">
          <p className="text-lg leading-8 text-stone-600">
            Projects could not be loaded. Please try again.
          </p>
          <button className="text-link" onClick={retryLoadingProjects} type="button">
            Try again
          </button>
        </div>
      )}

      {state.status === 'loaded' && state.projects.length === 0 && (
        <p className="mt-6 text-lg leading-8 text-stone-600">
          No published projects are available yet.
        </p>
      )}

      {state.status === 'loaded' && state.projects.length > 0 && (
        <ul className="mt-10 grid gap-5 sm:grid-cols-2">
          {state.projects.map((project) => (
            <li key={project.id}>
              <article className="h-full rounded-2xl border border-stone-200 bg-white/70 p-6 shadow-sm">
                <h2 className="text-xl font-semibold tracking-tight text-stone-900">
                  {project.title}
                </h2>
                {project.summary && (
                  <p className="mt-3 leading-7 text-stone-600">{project.summary}</p>
                )}
              </article>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
