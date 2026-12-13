import { cleanup, render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { useAuth } from '../../auth/useAuth'
import { ProtectedAdminRoute } from './ProtectedAdminRoute'

vi.mock('../../auth/useAuth', () => ({
  useAuth: vi.fn(),
}))

afterEach(() => {
  cleanup()
  vi.clearAllMocks()
})

function renderRoute() {
  return render(
    <MemoryRouter initialEntries={['/admin']}>
      <Routes>
        <Route element={<ProtectedAdminRoute />}>
          <Route element={<div>Admin content</div>} path="/admin" />
        </Route>
        <Route element={<div>Login page</div>} path="/admin/login" />
      </Routes>
    </MemoryRouter>,
  )
}

describe('ProtectedAdminRoute', () => {
  it('redirects unauthenticated users to login', () => {
    vi.mocked(useAuth).mockReturnValue({
      session: null,
      loading: false,
      isAdmin: false,
      isAdminLoading: false,
    } as ReturnType<typeof useAuth>)

    renderRoute()
    expect(screen.getByText('Login page')).toBeInTheDocument()
  })

  it('blocks authenticated non-administrators', () => {
    vi.mocked(useAuth).mockReturnValue({
      session: { user: { id: 'user-1' } },
      loading: false,
      isAdmin: false,
      isAdminLoading: false,
    } as unknown as ReturnType<typeof useAuth>)

    renderRoute()
    expect(screen.getByText('Administrator access required')).toBeInTheDocument()
  })

  it('allows authorized administrators', () => {
    vi.mocked(useAuth).mockReturnValue({
      session: { user: { id: 'admin-1' } },
      loading: false,
      isAdmin: true,
      isAdminLoading: false,
    } as unknown as ReturnType<typeof useAuth>)

    renderRoute()
    expect(screen.getByText('Admin content')).toBeInTheDocument()
  })
})
