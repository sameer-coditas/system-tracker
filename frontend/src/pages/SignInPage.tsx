import { useEffect, useRef, useState, type FormEvent } from 'react'
import { Navigate, useNavigate, useSearchParams } from 'react-router'
import { useAuth } from '@/auth/AuthContext'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Banner, Loading } from '@/components/Feedback'
import { api, ApiError, safeNext } from '@/lib/api'
import type { AuthConfig } from '@/lib/types'

// Errors returned by the SSO callback as ?error=<code> (AC-01.1, AC-03.1). Separate states (UX-ADM-11).
const SSO_ERRORS: Record<string, { title: string; body: string }> = {
  sso_failed: { title: 'Sign-in did not complete.', body: "Your organization's sign-in was cancelled or failed. Try again." },
  deactivated: { title: 'Your account is deactivated.', body: 'Ask a System Tracker Admin to reactivate it.' },
  // ASSUMPTION (OP-3): SSO identities without a System Tracker user are refused until group mapping is decided.
  no_account: { title: 'There is no System Tracker account for this sign-in.', body: 'Ask a System Tracker Admin to add you.' },
}

/** design.html Screens 1 and 9 (T-ADM-016). */
export function SignInPage() {
  const { state, setUser } = useAuth()
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const next = safeNext(params.get('next'))
  const ssoError = SSO_ERRORS[params.get('error') ?? '']

  const [config, setConfig] = useState<AuthConfig | null>(null)
  const [configError, setConfigError] = useState(false)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [formError, setFormError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const errorRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    api.authConfig().then(setConfig, () => setConfigError(true))
  }, [])

  useEffect(() => {
    if (formError) errorRef.current?.focus()
  }, [formError])

  if (state.status === 'signedIn') return <Navigate to={next} replace />

  async function onSubmit(e: FormEvent) {
    e.preventDefault()
    setSubmitting(true)
    setFormError(null)
    try {
      const { user } = await api.signInWithPassword(email, password, next)
      setUser(user)
      navigate(next, { replace: true })
    } catch (err) {
      setFormError(err instanceof ApiError ? err.message : 'Sign-in failed. Try again.')
    } finally {
      setSubmitting(false)
    }
  }

  const ssoHref = `/api/auth/sso/start?next=${encodeURIComponent(next)}`

  return (
    <main id="main" className="flex min-h-svh items-center justify-center bg-background p-4">
      <div className="w-full max-w-[360px] rounded-lg border bg-card p-6">
        <h1 className="text-lg font-bold">System Tracker</h1>
        <p className="mt-1 mb-4 text-muted-foreground">Sign in to continue.</p>
        {ssoError && (
          <Banner tone="err" role="alert" title={ssoError.title}>
            {ssoError.body}
          </Banner>
        )}
        <a
          href={ssoHref}
          className="touch flex min-h-11 w-full items-center justify-center rounded-lg bg-primary px-3 font-semibold text-primary-foreground no-underline hover:bg-[var(--primary-hover)]"
        >
          Sign in with SSO
        </a>
        {state.status === 'loading' || (!config && !configError) ? (
          <Loading label="Loading sign-in options…" />
        ) : null}
        {config?.passwordFallback && (
          <>
            <div className="my-4 flex items-center gap-2 text-xs text-muted-foreground before:h-px before:flex-1 before:bg-border after:h-px after:flex-1 after:bg-border">
              or use email and password
            </div>
            <form onSubmit={onSubmit} noValidate aria-label="Email and password sign-in">
              <div className="mb-3">
                <label htmlFor="signin-email" className="mb-1 block text-sm font-semibold">
                  Work email
                </label>
                <Input
                  id="signin-email"
                  type="email"
                  autoComplete="username"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  aria-invalid={formError ? true : undefined}
                  aria-describedby={formError ? 'signin-error' : undefined}
                  required
                />
              </div>
              <div className="mb-3">
                <label htmlFor="signin-password" className="mb-1 block text-sm font-semibold">
                  Password
                </label>
                <Input
                  id="signin-password"
                  type="password"
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  aria-invalid={formError ? true : undefined}
                  aria-describedby={formError ? 'signin-error' : undefined}
                  required
                />
              </div>
              <Button type="submit" variant="outline" className="min-h-11 w-full" disabled={submitting}>
                Sign in
              </Button>
              {formError && (
                <div id="signin-error" ref={errorRef} tabIndex={-1} role="alert" className="mt-2 text-sm font-semibold text-[var(--sev1-t)]">
                  <span aria-hidden="true">✕</span> {formError}
                </div>
              )}
            </form>
          </>
        )}
      </div>
    </main>
  )
}
