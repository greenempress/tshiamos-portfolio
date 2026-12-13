import { BrowserRouter, Link, NavLink, Outlet, Route, Routes, useLocation } from 'react-router-dom'
import { useEffect } from 'react'
import { HomePage } from '../features/portfolio/pages/HomePage'
import { ProjectsPage } from '../features/portfolio/pages/ProjectsPage'
import { WritingPage } from '../features/portfolio/pages/WritingPage'
import { PageMetadata } from '../features/portfolio/components/PageMetadata'
import { AdminLoginPage } from '../features/admin/pages/AdminLoginPage'
import { ProtectedAdminRoute } from '../features/admin/components/ProtectedAdminRoute'
import { AdminLayout } from '../features/admin/components/AdminLayout'
import { DashboardPage } from '../features/admin/pages/DashboardPage'
import { ProfilePage } from '../features/admin/pages/ProfilePage'
import { ProjectsAdminPage } from '../features/admin/pages/ProjectsAdminPage'
import { SkillsAdminPage } from '../features/admin/pages/SkillsAdminPage'
import { PostsAdminPage } from '../features/admin/pages/PostsAdminPage'

function RouteFocusManager() {
  const { pathname } = useLocation()

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' })
  }, [pathname])

  return null
}

function SiteLayout() {
  return (
    <div className="min-h-screen bg-[#F8F7FC] text-[#242033]">
      <a className="skip-link" href="#main-content">
        Skip to content
      </a>
      <header className="border-b border-[#E5E0F0] bg-[#F8F7FC]/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-5 sm:px-10">
          <Link
            aria-label="Portfolio home"
            className="text-sm font-semibold tracking-[0.16em] text-[#242033] uppercase"
            to="/"
          >
            Portfolio
          </Link>
          <nav aria-label="Main navigation">
            <ul className="flex items-center gap-3 text-sm text-[#69627B] sm:gap-6">
              <li>
                <NavLink className="nav-link" to="/">
                  Home
                </NavLink>
              </li>
              <li>
                <NavLink className="nav-link" to="/projects">
                  Projects
                </NavLink>
              </li>
              <li>
                <NavLink className="nav-link" to="/writing">
                  Writing
                </NavLink>
              </li>
            </ul>
          </nav>
        </div>
      </header>
      <main
        className="mx-auto min-h-[calc(100vh-9rem)] max-w-7xl px-6 sm:px-10"
        id="main-content"
        tabIndex={-1}
      >
        <Outlet />
      </main>
      <footer className="border-t border-[#E5E0F0] px-6 py-8 sm:px-10">
        <div className="mx-auto flex max-w-7xl flex-col gap-2 text-sm text-[#69627B] sm:flex-row sm:items-center sm:justify-between">
          <p>Portfolio</p>
          <p>Built with care for clarity and accessibility.</p>
        </div>
      </footer>
    </div>
  )
}

function NotFoundPage() {
  return (
    <section aria-labelledby="not-found-heading" className="m-auto w-full max-w-2xl">
      <PageMetadata
        title="Page not found | Tshiamo's Portfolio"
        description="The requested portfolio page could not be found."
      />
      <p className="mb-4 text-sm font-medium tracking-[0.18em] text-[#7656B5] uppercase">404</p>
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
      <RouteFocusManager />
      <Routes>
        <Route element={<AdminLoginPage />} path="/admin/login" />
        <Route element={<ProtectedAdminRoute />}>
          <Route element={<AdminLayout />} path="/admin">
            <Route element={<DashboardPage />} index />
            <Route element={<ProfilePage />} path="profile" />
            <Route element={<ProjectsAdminPage />} path="projects" />
            <Route element={<SkillsAdminPage />} path="skills" />
            <Route element={<PostsAdminPage />} path="posts" />
          </Route>
        </Route>
        <Route element={<SiteLayout />}>
          <Route element={<HomePage />} index />
          <Route element={<ProjectsPage />} path="projects" />
          <Route element={<WritingPage />} path="writing" />
          <Route element={<NotFoundPage />} path="*" />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}
