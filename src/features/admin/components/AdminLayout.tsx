import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { useAuth } from '../../auth/useAuth'

const links = [
  { to: '/admin', label: 'Overview', end: true },
  { to: '/admin/profile', label: 'Profile' },
  { to: '/admin/projects', label: 'Projects' },
  { to: '/admin/skills', label: 'Skills' },
  { to: '/admin/posts', label: 'Blog posts' },
]

export function AdminLayout() {
  const { signOut } = useAuth()
  const navigate = useNavigate()

  const logout = async () => {
    try {
      await signOut()
      navigate('/admin/login', { replace: true })
    } catch {
      // The auth context exposes the provider error; retain the admin layout.
    }
  }

  return (
    <div className="min-h-screen bg-[#F8F7FC] text-[#242033] lg:grid lg:grid-cols-[15rem_minmax(0,1fr)]">
      <aside className="border-b border-[#E5E0F0] bg-white px-5 py-5 lg:border-r lg:border-b-0 lg:px-6 lg:py-8">
        <NavLink className="text-sm font-bold tracking-[0.14em] text-[#242033] uppercase" to="/">
          Portfolio
        </NavLink>
        <nav aria-label="Admin navigation" className="mt-5 flex gap-2 overflow-x-auto lg:mt-10 lg:flex-col">
          {links.map((link) => (
            <NavLink
              className="min-w-max rounded-lg px-3 py-2 text-sm font-semibold text-[#69627B] aria-[current=page]:bg-[#EEE8FA] aria-[current=page]:text-[#66469F]"
              {...(link.end ? { end: true } : {})}
              key={link.to}
              to={link.to}
            >
              {link.label}
            </NavLink>
          ))}
        </nav>
        <button className="secondary-button mt-6 w-full" onClick={() => void logout()} type="button">
          Log out
        </button>
      </aside>
      <main className="min-w-0 px-5 py-8 sm:px-8 lg:px-10" id="admin-content">
        <Outlet />
      </main>
    </div>
  )
}
