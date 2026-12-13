import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import type { Session } from '@supabase/supabase-js'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { supabase } from '../../lib/supabase'
import { AuthProvider } from './AuthProvider'
import { useAuth } from './useAuth'

vi.mock('../../lib/supabase', () => ({
  supabase: {
    auth: {
      getSession: vi.fn(),
      onAuthStateChange: vi.fn(),
      signInWithPassword: vi.fn(),
      signOut: vi.fn(),
    },
    rpc: vi.fn(),
  },
}))

const user = {
  id: 'admin-user',
  app_metadata: {},
  user_metadata: {},
  aud: 'authenticated',
  created_at: '2025-01-01T00:00:00.000Z',
  email: 'admin@example.com',
}

const session: Session = {
  access_token: 'access-token',
  token_type: 'bearer',
  expires_in: 3600,
  expires_at: 1893456000,
  refresh_token: 'refresh-token',
  user,
}

let authListener: Parameters<typeof supabase.auth.onAuthStateChange>[0] | undefined

function AuthControls() {
  const { user: currentUser, session: currentSession, loading, error, signIn, signOut } = useAuth()

  return (
    <>
      <p>{loading ? 'Loading session' : 'Session loaded'}</p>
      <p>{currentUser?.email ?? 'Signed out'}</p>
      <p>{currentSession ? 'Session active' : 'No session'}</p>
      {error && <p role="alert">{error}</p>}
      <button
        onClick={() => {
          void signIn('admin@example.com', 'password').catch(() => undefined)
        }}
        type="button"
      >
        Sign in
      </button>
      <button
        onClick={() => {
          void signOut().catch(() => undefined)
        }}
        type="button"
      >
        Sign out
      </button>
    </>
  )
}

function renderAuthProvider() {
  return render(
    <AuthProvider>
      <AuthControls />
    </AuthProvider>,
  )
}

afterEach(() => {
  cleanup()
  vi.clearAllMocks()
  vi.restoreAllMocks()
})

beforeEach(() => {
  authListener = undefined
  vi.mocked(supabase.auth.getSession).mockResolvedValue({
    data: { session: null },
    error: null,
  })
  vi.mocked(supabase.auth.onAuthStateChange).mockImplementation((callback) => {
    authListener = callback
    return {
      data: {
        subscription: {
          id: 'auth-subscription',
          callback: () => undefined,
          unsubscribe: vi.fn(),
        },
      },
    }
  })
  vi.mocked(supabase.auth.signInWithPassword).mockResolvedValue({
    data: { user, session },
    error: null,
  })
  vi.mocked(supabase.auth.signOut).mockResolvedValue({ error: null })
  vi.mocked(supabase.rpc).mockResolvedValue({ data: true, error: null })
})

describe('AuthProvider', () => {
  it('loads the existing session and unsubscribes when unmounted', async () => {
    vi.mocked(supabase.auth.getSession).mockResolvedValue({
      data: { session },
      error: null,
    })
    const unsubscribe = vi.fn()
    vi.mocked(supabase.auth.onAuthStateChange).mockImplementation((callback) => {
      authListener = callback
      return {
        data: {
          subscription: {
            id: 'auth-subscription',
            callback: () => undefined,
            unsubscribe,
          },
        },
      }
    })

    const view = renderAuthProvider()

    expect(screen.getByText('Loading session')).toBeInTheDocument()
    expect(await screen.findByText('admin@example.com')).toBeInTheDocument()
    expect(supabase.auth.getSession).toHaveBeenCalledOnce()
    expect(supabase.auth.onAuthStateChange).toHaveBeenCalledOnce()

    view.unmount()

    expect(unsubscribe).toHaveBeenCalledOnce()
  })

  it('updates context after successful sign-in and sign-out', async () => {
    vi.mocked(supabase.auth.signInWithPassword).mockImplementation(async () => {
      act(() => authListener?.('SIGNED_IN', session))
      return { data: { user, session }, error: null }
    })
    vi.mocked(supabase.auth.signOut).mockImplementation(async () => {
      act(() => authListener?.('SIGNED_OUT', null))
      return { error: null }
    })

    renderAuthProvider()

    await screen.findByText('Signed out')
    fireEvent.click(screen.getByRole('button', { name: 'Sign in' }))

    expect(await screen.findByText('admin@example.com')).toBeInTheDocument()
    expect(supabase.auth.signInWithPassword).toHaveBeenCalledWith({
      email: 'admin@example.com',
      password: 'password',
    })

    fireEvent.click(screen.getByRole('button', { name: 'Sign out' }))

    expect(await screen.findByText('Signed out')).toBeInTheDocument()
    expect(supabase.auth.signOut).toHaveBeenCalledOnce()
  })

  it('exposes authentication failures to the consumer', async () => {
    vi.mocked(supabase.auth.signInWithPassword).mockRejectedValue(
      new Error('Invalid login credentials'),
    )

    renderAuthProvider()

    await screen.findByText('Signed out')
    fireEvent.click(screen.getByRole('button', { name: 'Sign in' }))

    expect(await screen.findByRole('alert')).toHaveTextContent('Invalid login credentials')
  })
})
