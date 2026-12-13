import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import type { Session, User } from '@supabase/supabase-js'
import { supabase } from '../../lib/supabase'
import { AuthContext } from './AuthContext'
import type { AuthContextValue } from './AuthContext'

interface AuthProviderProps {
  children: ReactNode
}

interface AuthState {
  user: User | null
  session: Session | null
  loading: boolean
  error: string | null
}

interface AdminState {
  isAdmin: boolean
  isAdminLoading: boolean
}

function getErrorMessage(error: unknown): string {
  return error instanceof Error ? error.message : 'Authentication failed. Please try again.'
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [state, setState] = useState<AuthState>({
    user: null,
    session: null,
    loading: true,
    error: null,
  })
  const [adminState, setAdminState] = useState<AdminState>({
    isAdmin: false,
    isAdminLoading: true,
  })
  const mounted = useRef(false)
  const authEventVersion = useRef(0)

  const refreshAdminStatus = useCallback(async (session: Session | null) => {
    if (!session) {
      setAdminState({ isAdmin: false, isAdminLoading: false })
      return
    }

    setAdminState((previous) => ({ ...previous, isAdminLoading: true }))
    const { data, error } = await supabase.rpc('is_admin')
    if (!mounted.current) return

    if (error) {
      setAdminState({ isAdmin: false, isAdminLoading: false })
      setState((previous) => ({
        ...previous,
        error: getErrorMessage(error),
      }))
      return
    }

    setAdminState({ isAdmin: data === true, isAdminLoading: false })
  }, [])

  useEffect(() => {
    let active = true
    mounted.current = true

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      authEventVersion.current += 1
      if (!active) return

      const user = session?.user ?? null
      setState((previous) => {
        if (
          previous.session === session &&
          previous.user === user &&
          !previous.loading &&
          previous.error === null
        ) {
          return previous
        }

        return { user, session, loading: false, error: null }
      })
      void refreshAdminStatus(session)
    })

    const initialEventVersion = authEventVersion.current
    void supabase.auth
      .getSession()
      .then(({ data, error }) => {
        if (!active || authEventVersion.current !== initialEventVersion) return

        if (error) {
          setState((previous) => ({
            ...previous,
            loading: false,
            error: getErrorMessage(error),
          }))
          return
        }

        const session = data.session
        setState((previous) => {
          const user = session?.user ?? null
          if (
            previous.session === session &&
            previous.user === user &&
            !previous.loading &&
            previous.error === null
          ) {
            return previous
          }

          return { user, session, loading: false, error: null }
        })
        void refreshAdminStatus(session)
      })
      .catch((error: unknown) => {
        if (!active || authEventVersion.current !== initialEventVersion) return

        setState((previous) => ({
          ...previous,
          loading: false,
          error: getErrorMessage(error),
        }))
        setAdminState({ isAdmin: false, isAdminLoading: false })
      })

    return () => {
      active = false
      mounted.current = false
      subscription.unsubscribe()
    }
  }, [refreshAdminStatus])

  const signIn = useCallback(async (email: string, password: string) => {
    setState((previous) => (previous.error === null ? previous : { ...previous, error: null }))

    try {
      const { error } = await supabase.auth.signInWithPassword({ email, password })
      if (error) throw error
    } catch (error: unknown) {
      if (mounted.current) {
        setState((previous) => ({ ...previous, error: getErrorMessage(error) }))
      }
      throw error
    }
  }, [])

  const signOut = useCallback(async () => {
    setState((previous) => (previous.error === null ? previous : { ...previous, error: null }))

    try {
      const { error } = await supabase.auth.signOut()
      if (error) throw error
    } catch (error: unknown) {
      if (mounted.current) {
        setState((previous) => ({ ...previous, error: getErrorMessage(error) }))
      }
      throw error
    }
  }, [])

  const value = useMemo<AuthContextValue>(
    () => ({ ...state, ...adminState, signIn, signOut }),
    [state, adminState, signIn, signOut],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
