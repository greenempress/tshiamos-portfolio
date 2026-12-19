import { useState } from 'react'
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom'
import { useAuth } from '../../auth/useAuth'

const links = [
  { to: '/admin', label: 'Overview', end: true },
  { to: '/admin/profile', label: 'Profile & contact' },
  { to: '/admin/projects', label: 'Projects & media' },
  { to: '/admin/skills', label: 'Skills & technologies' },
  { to: '/admin/posts', label: 'Blog posts' },
]

export function AdminLayout() {
  const { signOut, error: authError } = useAuth()
  const navigate = useNavigate()
  const [menuOpen, setMenuOpen] = useState(false)
  const [logoutError, setLogoutError] = useState('')

  const logout = async () => {
    setLogoutError('')
    try {
      await signOut()
      navigate('/admin/login', { replace: true })
    } catch (caught: unknown) {
      setLogoutError(
        caught instanceof Error ? caught.message : 'Unable to log out. Please try again.',
      )
    }
  }

  return (
    <div className="admin admin-shell">
      <aside className="admin-side">
        <div className="admin-side-header">
          <Link aria-label="Portfolio admin overview" className="admin-brand" to="/admin">
            <span aria-hidden="true" className="admin-brand-mark">
              T
            </span>
            <span>
              <strong>Tshiamo</strong>
              <small>Portfolio studio</small>
            </span>
          </Link>
          <button
            aria-controls="admin-navigation"
            aria-expanded={menuOpen}
            aria-label={menuOpen ? 'Close admin navigation' : 'Open admin navigation'}
            className="admin-menu-toggle"
            onClick={() => setMenuOpen((open) => !open)}
            type="button"
          >
            <span aria-hidden="true">{menuOpen ? '×' : '☰'}</span>
          </button>
        </div>

        <nav
          aria-label="Admin navigation"
          className={`admin-nav${menuOpen ? ' is-open' : ''}`}
          id="admin-navigation"
        >
          <p className="admin-nav-label">Workspace</p>
          {links.map((link) => (
            <NavLink
              className="admin-link"
              {...(link.end ? { end: true } : {})}
              key={link.to}
              onClick={() => setMenuOpen(false)}
              to={link.to}
            >
              <span aria-hidden="true" className="admin-link-indicator" />
              {link.label}
            </NavLink>
          ))}
        </nav>

        <div className="admin-side-footer">
          <Link className="admin-public-link" to="/">
            View public portfolio <span aria-hidden="true">↗</span>
          </Link>
          <button
            className="secondary-button admin-logout"
            onClick={() => void logout()}
            type="button"
          >
            Log out
          </button>
        </div>
      </aside>

      <main className="admin-main" id="admin-content">
        {(logoutError || authError) && (
          <p className="admin-alert admin-alert-error" role="alert">
            {logoutError || authError}
          </p>
        )}
        <Outlet />
      </main>
    </div>
  )
}
