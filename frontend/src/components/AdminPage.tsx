import type { ReactNode } from 'react'
import { Link } from 'react-router'

/** Common frame for Admin pages: breadcrumb nav (UX-ADM-13), <main> and a single <h1> (UX-ADM-22). */
export function AdminPage({
  title, crumbs, actions, children,
}: { title: string; crumbs: { to?: string; label: string }[]; actions?: ReactNode; children: ReactNode }) {
  return (
    <main id="main" className="min-w-0 p-4 sm:px-6">
      <nav aria-label="Breadcrumb" className="mb-1 text-xs text-muted-foreground">
        <ol className="flex flex-wrap gap-1">
          {crumbs.map((c, i) => (
            <li key={c.label} className="flex gap-1">
              {i > 0 && <span aria-hidden="true">›</span>}
              {c.to ? (
                <Link to={c.to} className="text-muted-foreground underline-offset-2 hover:underline">
                  {c.label}
                </Link>
              ) : (
                <span aria-current="page">{c.label}</span>
              )}
            </li>
          ))}
        </ol>
      </nav>
      <div className="mb-3 flex flex-wrap items-center gap-2">
        <h1 className="text-lg font-semibold">{title}</h1>
        <span className="flex-1" />
        {actions}
      </div>
      {children}
    </main>
  )
}
