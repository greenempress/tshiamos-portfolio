import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../../auth/useAuth'

export function ProtectedAdminRoute() {
  const { session, loading, isAdmin, isAdminLoading } = useAuth()
  const location = useLocation()

  if (loading || isAdminLoading) {
    return (
      <main className="admin admin-access-page flex min-h-screen items-center justify-center">
        <p className="text-[#69627B]" role="status">
          Checking administrator access…
        </p>
      </main>
    )
  }

  if (!session) {
    return <Navigate replace to="/admin/login" state={{ from: location.pathname }} />
  }

  if (!isAdmin) {
    return (
      <main className="admin admin-access-page flex min-h-screen items-center justify-center px-6">
        <div className="admin-access-card max-w-lg rounded-2xl border border-[#DDD8EA] bg-white p-8 text-center">
          <h1 className="text-2xl font-semibold text-[#242033]">Administrator access required</h1>
          <p className="mt-3 text-[#69627B]">
            This account is signed in but is not authorized to manage the portfolio.
          </p>
        </div>
      </main>
    )
  }

  return <Outlet />
}
