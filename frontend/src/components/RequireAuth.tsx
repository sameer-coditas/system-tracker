import { Navigate, Outlet, useLocation } from 'react-router'
import { useAuth } from '@/auth/AuthContext'
import { Banner, Loading } from './Feedback'

/** AC-01.3: pages are not shown signed out; the user goes to sign-in and comes back afterwards (UX-ADM-05). */
export function RequireAuth() {
  const { state, refresh } = useAuth()
  const location = useLocation()
  if (state.status === 'loading') return <Loading />
  if (state.status === 'error')
    return (
      <main className="p-6">
        <Banner tone="err" role="alert" title="System Tracker could not be reached.">
          {state.message}{' '}
          <button type="button" className="underline" onClick={() => void refresh()}>
            Try again
          </button>
        </Banner>
      </main>
    )
  if (state.status === 'signedOut') {
    const next = location.pathname + location.search
    return <Navigate to={`/sign-in?next=${encodeURIComponent(next)}`} replace />
  }
  return <Outlet />
}
