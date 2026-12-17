import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { useAuth } from '../../auth/useAuth'
import { AdminLayout } from './AdminLayout'

vi.mock('../../auth/useAuth', () => ({
  useAuth: vi.fn(),
}))

afterEach(() => {
  cleanup()
  vi.clearAllMocks()
})

function renderAdminLayout() {
  return render(
    <MemoryRouter initialEntries={['/admin']}>
      <Routes>
        <Route element={<AdminLayout />} path="/admin">
          <Route element={<p>Overview content</p>} index />
          <Route element={<p>Profile content</p>} path="profile" />
          <Route element={<p>Projects content</p>} path="projects" />
          <Route element={<p>Skills content</p>} path="skills" />
          <Route element={<p>Posts content</p>} path="posts" />
        </Route>
      </Routes>
    </MemoryRouter>,
  )
}

describe('AdminLayout', () => {
  it('exposes existing content routes through an accessible mobile menu', async () => {
    vi.mocked(useAuth).mockReturnValue({
      user: null,
      session: null,
      loading: false,
      isAdmin: true,
      isAdminLoading: false,
      error: null,
      signIn: vi.fn(),
      signOut: vi.fn(),
    })

    renderAdminLayout()

    const menuButton = screen.getByRole('button', { name: 'Open admin navigation' })
    expect(menuButton).toHaveAttribute('aria-expanded', 'false')
    fireEvent.click(menuButton)
    expect(menuButton).toHaveAttribute('aria-expanded', 'true')

    fireEvent.click(screen.getByRole('link', { name: 'Profile & contact' }))

    expect(await screen.findByText('Profile content')).toBeInTheDocument()
    expect(menuButton).toHaveAttribute('aria-expanded', 'false')
    expect(screen.getByRole('link', { name: 'Projects & media' })).toHaveAttribute(
      'href',
      '/admin/projects',
    )
    expect(screen.getByRole('link', { name: 'Skills & technologies' })).toHaveAttribute(
      'href',
      '/admin/skills',
    )
  })

  it('shows a logout failure instead of hiding it', async () => {
    vi.mocked(useAuth).mockReturnValue({
      user: null,
      session: null,
      loading: false,
      isAdmin: true,
      isAdminLoading: false,
      error: null,
      signIn: vi.fn(),
      signOut: vi.fn().mockRejectedValue(new Error('Sign-out unavailable')),
    })

    renderAdminLayout()
    fireEvent.click(screen.getByRole('button', { name: 'Log out' }))

    expect(await screen.findByRole('alert')).toHaveTextContent('Sign-out unavailable')
  })
})
