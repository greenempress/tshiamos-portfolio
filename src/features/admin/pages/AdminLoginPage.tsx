import { useEffect, useState } from 'react'
import { Navigate, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../../auth/useAuth'

export function AdminLoginPage() {
  const { session, isAdmin, isAdminLoading, loading, signIn, error } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [from] = useState(() => (location.state as { from?: string } | null)?.from ?? '/admin')

  useEffect(() => {
    if (session && isAdmin && !isAdminLoading) navigate(from, { replace: true })
  }, [from, isAdmin, isAdminLoading, navigate, session])

  if (loading) {
    return (
      <main className="admin admin-access-page flex min-h-screen items-center justify-center">
        <p role="status">Checking your session…</p>
      </main>
    )
  }
  if (session && isAdmin && !isAdminLoading) return <Navigate replace to="/admin" />
  if (session && !isAdmin && !isAdminLoading) {
    return (
      <main className="admin admin-access-page flex min-h-screen items-center justify-center px-6">
        <div className="admin-access-card rounded-2xl border border-[#DDD8EA] bg-white p-8 text-center">
          <h1 className="text-2xl font-semibold">Administrator access required</h1>
          <p className="mt-3 text-[#69627B]">This account is not authorized for the admin area.</p>
        </div>
      </main>
    )
  }

  const submit = async (event: React.FormEvent) => {
    event.preventDefault()
    setSubmitting(true)
    try {
      await signIn(email.trim(), password)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <main className="admin flex min-h-screen items-center justify-center px-6">
      <form
        className="admin-login-card w-full max-w-md rounded-3xl border border-[#DDD8EA] bg-white p-7 shadow-[0_20px_60px_rgba(71,57,101,.08)] sm:p-9"
        onSubmit={(event) => void submit(event)}
      >
        <p className="section-kicker">Private area</p>
        <h1 className="mt-3 text-3xl font-semibold">Administrator login</h1>
        {error && (
          <p
            className="mt-5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
            role="alert"
          >
            {error}
          </p>
        )}
        <label className="mt-6 block text-sm font-semibold text-[#4D465F]" htmlFor="admin-email">
          Email
        </label>
        <input
          className="mt-2 min-h-12 w-full rounded-xl border border-[#CBC2DF] px-4"
          id="admin-email"
          name="email"
          onChange={(event) => setEmail(event.target.value)}
          required
          type="email"
          value={email}
        />
        <label className="mt-5 block text-sm font-semibold text-[#4D465F]" htmlFor="admin-password">
          Password
        </label>
        <input
          className="mt-2 min-h-12 w-full rounded-xl border border-[#CBC2DF] px-4"
          id="admin-password"
          name="password"
          onChange={(event) => setPassword(event.target.value)}
          required
          type="password"
          value={password}
        />
        <button className="primary-button mt-6 w-full" disabled={submitting} type="submit">
          {submitting ? 'Signing in…' : 'Sign in'}
        </button>
      </form>
    </main>
  )
}
