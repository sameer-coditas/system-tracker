import { Link } from 'react-router'
import { useCurrentUser } from '@/auth/AuthContext'
import { ROLE_LABEL } from '@/lib/labels'

/** design.html Screen 8 — 403 for Admin URLs (AC-03.4, UX-ADM-22). */
export function ForbiddenPage() {
  const user = useCurrentUser()
  return (
    <main id="main" className="flex justify-center p-6">
      <div className="max-w-md text-center">
        <div aria-hidden="true" className="mb-2 text-4xl text-muted-foreground">⊘</div>
        <h1 className="mb-2 text-xl font-semibold">You don't have access to this page</h1>
        <p>You need the Admin role to open this page.</p>
        <p>
          Your role is <b>{ROLE_LABEL[user.role]}</b>.
        </p>
        <p className="mb-4 text-muted-foreground">If you need access, ask an Admin.</p>
        <Link to="/" className="touch inline-flex min-h-8 items-center rounded-lg bg-primary px-3 font-semibold text-primary-foreground no-underline">
          Go to Home
        </Link>
      </div>
    </main>
  )
}
