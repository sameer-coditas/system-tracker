import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { api, ApiError } from '@/lib/api'
import type { Me } from '@/lib/types'

type AuthState =
  | { status: 'loading' }
  | { status: 'signedOut' }
  | { status: 'error'; message: string }
  | { status: 'signedIn'; user: Me }

type AuthContextValue = {
  state: AuthState
  setUser: (user: Me) => void
  refresh: () => Promise<void>
  signOut: () => Promise<void>
}

const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AuthState>({ status: 'loading' })

  const refresh = useCallback(async () => {
    try {
      const user = await api.me()
      setState({ status: 'signedIn', user })
    } catch (e) {
      if (e instanceof ApiError && e.status === 401) setState({ status: 'signedOut' })
      else setState({ status: 'error', message: e instanceof Error ? e.message : 'Something went wrong.' })
    }
  }, [])

  useEffect(() => {
    void refresh()
  }, [refresh])

  const value = useMemo<AuthContextValue>(
    () => ({
      state,
      refresh,
      setUser: (user) => setState({ status: 'signedIn', user }),
      signOut: async () => {
        try {
          await api.signOut()
        } finally {
          setState({ status: 'signedOut' })
        }
      },
    }),
    [state, refresh],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

// eslint-disable-next-line react/only-export-components
export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider')
  return ctx
}

/** The signed-in user. Only call below <RequireAuth>. */
// eslint-disable-next-line react/only-export-components
export function useCurrentUser(): Me {
  const { state } = useAuth()
  if (state.status !== 'signedIn') throw new Error('useCurrentUser used while signed out')
  return state.user
}
