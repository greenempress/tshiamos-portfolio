import { BrowserRouter, Link, Outlet, Route, Routes } from 'react-router-dom'
import { HomePage } from '../features/portfolio/pages/HomePage'

function SiteLayout() {
  return (
    <div className="min-h-screen bg-stone-50 text-stone-900">
      <a className="skip-link" href="#main-content">
        Skip to content
      </a>
      <header className="border-b border-stone-200 bg-stone-50/90">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-5 sm:px-10">
          <Link
            aria-label="Portfolio home"
            className="text-sm font-semibold tracking-[0.16em] text-stone-900 uppercase"
            to="/"
          >
            Portfolio
          </Link>
          <nav aria-label="Main navigation">
            <ul className="flex items-center gap-6 text-sm text-stone-600">
              <li>
                <Link className="nav-link" to="/">
                  Home
                </Link>
              </li>
              <li>
                <Link className="nav-link" to="/projects">
                  Projects
                </Link>
              </li>
            </ul>
          </nav>
        </div>
      </header>
      <main
        className="mx-auto flex min-h-[calc(100vh-9rem)] max-w-6xl flex-col px-6 py-16 sm:px-10 sm:py-24"
        id="main-content"
      >
        <Outlet />
      </main>
      <footer className="border-t border-stone-200 px-6 py-6 text-center text-xs text-stone-500 sm:px-10">
        Portfolio
      </footer>
    </div>
  )
}

function ProjectsPage() {
  return (
    <section aria-labelledby="projects-heading" className="m-auto w-full max-w-2xl">
      <p className="mb-4 text-sm font-medium tracking-[0.18em] text-emerald-800 uppercase">
        Selected work
      </p>
      <h1 className="text-4xl font-semibold tracking-tight sm:text-6xl" id="projects-heading">
        Projects
      </h1>
      <p className="mt-6 max-w-xl text-lg leading-8 text-stone-600">
        No projects have been added yet.
      </p>
    </section>
  )
}

function NotFoundPage() {
  return (
    <section aria-labelledby="not-found-heading" className="m-auto w-full max-w-2xl">
      <p className="mb-4 text-sm font-medium tracking-[0.18em] text-emerald-800 uppercase">404</p>
      <h1 className="text-4xl font-semibold tracking-tight sm:text-6xl" id="not-found-heading">
        Page not found
      </h1>
      <p className="mt-6 text-lg leading-8 text-stone-600">
        This page does not exist. Return to the{' '}
        <Link className="text-link" to="/">
          home page
        </Link>
        .
      </p>
    </section>
  )
}

export function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<SiteLayout />}>
          <Route element={<HomePage />} index />
          <Route element={<ProjectsPage />} path="projects" />
          <Route element={<NotFoundPage />} path="*" />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}
