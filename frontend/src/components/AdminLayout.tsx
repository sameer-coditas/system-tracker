import { NavLink, Outlet } from 'react-router'
import { useCurrentUser } from '@/auth/AuthContext'
import { cn } from '@/lib/utils'
import { ForbiddenPage } from '@/pages/ForbiddenPage'

type Entry = { to: string; label: string; owner?: string; tag?: string }
// AC-03.3. Entries marked with an owner are screens built by that module; this module hosts the navigation only.
// "Integrations" (02) is not listed: Plan §8 adds it only once the Spec owner confirms it (UX-ADM-14, KI-ADM-2).
const GROUPS: { title: string; entries: Entry[] }[] = [
  { title: 'Access', entries: [{ to: '/admin/users', label: 'Users' }, { to: '/admin/teams', label: 'Teams' }] },
  {
    title: 'Incident rules',
    entries: [
      { to: '/admin/severity-levels', label: 'Severity levels' },
      { to: '/admin/cadences-templates', label: 'Update cadences & templates', owner: '07' },
    ],
  },
  {
    title: 'Operations',
    entries: [
      { to: '/admin/rotas', label: 'On-call rotas', owner: '06' },
      { to: '/admin/services', label: 'Services', owner: '03' },
      { to: '/admin/data-retention', label: 'Data retention', owner: '11' },
    ],
  },
  { title: 'Records', entries: [{ to: '/admin/audit-log', label: 'Audit log', tag: 'v1' }] },
]

/** Admin console shell (T-ADM-017). Non-Admins get the 403 page and no Admin data is requested (AC-03.4). */
export function AdminLayout() {
  const user = useCurrentUser()
  if (user.role !== 'admin') return <ForbiddenPage />
  return (
    <div className="flex flex-col sm:flex-row">
      <nav aria-label="Admin" className="border-b bg-[#FAFBFC] p-3 text-sm sm:min-h-[calc(100svh-49px)] sm:w-56 sm:shrink-0 sm:border-r sm:border-b-0">
        {GROUPS.map((g) => (
          <div key={g.title} className="mb-1">
            <h2 className="mt-2 mb-1 text-[11px] font-semibold tracking-wide text-muted-foreground uppercase">{g.title}</h2>
            <ul className="flex flex-wrap gap-1 sm:block">
              {g.entries.map((e) => (
                <li key={e.to}>
                  <NavLink
                    to={e.to}
                    className={({ isActive }) =>
                      cn(
                        'touch flex items-center gap-1 rounded-md px-2 py-1.5 text-foreground no-underline hover:bg-muted',
                        isActive && 'bg-[var(--sev3-b)] font-semibold text-[var(--sev3-t)] shadow-[inset_3px_0_0_var(--primary)]',
                      )
                    }
                  >
                    {e.label}
                    {e.owner && <span className="text-[11px] text-muted-foreground">· {e.owner}</span>}
                    {e.tag && <span className="rounded border border-muted-foreground px-1 text-[10px] font-bold text-muted-foreground">{e.tag}</span>}
                  </NavLink>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </nav>
      <div className="min-w-0 flex-1">
        <Outlet />
      </div>
    </div>
  )
}
