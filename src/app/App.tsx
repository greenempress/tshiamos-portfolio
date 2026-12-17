import { BrowserRouter, Link, NavLink, Outlet, Route, Routes, useLocation } from 'react-router-dom'
import { useEffect } from 'react'
import { CV_PDF_URL, HomePage } from '../features/portfolio/pages/HomePage'
import { ProjectsPage } from '../features/portfolio/pages/ProjectsPage'
import { WritingPage } from '../features/portfolio/pages/WritingPage'
import { usePointerDepth } from './usePointerDepth'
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
  const { pathname, hash } = useLocation()

  useEffect(() => {
    if (hash) {
      const target = document.getElementById(hash.slice(1))
      if (target) {
        target.scrollIntoView?.({ behavior: 'auto', block: 'start' })
        return
      }
    }

    window.scrollTo({ top: 0, behavior: 'auto' })
  }, [pathname, hash])

  return null
}

function SiteLayout() {
  const { pathname } = useLocation()
  usePointerDepth()

  return (
    <div className="site">
      <div aria-hidden="true" className="scroll-progress" />
      <div aria-hidden="true" className="ambient" />
      <a className="skip-link" href="#main-content">
        Skip to content
      </a>
      <header className="site-header">
        <div className="site-width site-header-inner">
          <Link aria-label="Portfolio home" className="wordmark" to="/">
            Tshiamo<span aria-hidden="true">.</span>
          </Link>
          <nav aria-label="Main navigation">
            <ul className="nav-list">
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
              <li>
                <Link className="nav-link" to="/#contact">
                  Contact
                </Link>
              </li>
              <li>
                {CV_PDF_URL ? (
                  <a className="nav-cv" download href={CV_PDF_URL}>
                    CV
                    <span aria-hidden="true">PDF</span>
                  </a>
                ) : (
                  <span
                    aria-disabled="true"
                    aria-label="CV, coming soon"
                    className="nav-cv"
                    title="CV coming soon"
                  >
                    CV
                    <span aria-hidden="true">Soon</span>
                  </span>
                )}
              </li>
            </ul>
          </nav>
        </div>
      </header>
      <main className="site-width site-main" id="main-content" tabIndex={-1}>
        <div className="route" key={pathname}>
          <Outlet />
        </div>
      </main>
      <footer className="site-footer">
        <div className="site-width">
          <p className="footer-name">Tshiamo Tshephe</p>
          <p>Made with curiosity.</p>
        </div>
      </footer>
    </div>
  )
}

function NotFoundPage() {
  return (
    <section aria-labelledby="not-found-heading" className="page">
      <PageMetadata
        title="Page not found | Tshiamo's Portfolio"
        description="The requested portfolio page could not be found."
      />
      <p className="section-kicker">404</p>
      <h1 className="page-title" id="not-found-heading">
        Page not found
      </h1>
      <p className="page-note">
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
