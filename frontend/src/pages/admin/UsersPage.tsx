import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router'
import { AdminPage } from '@/components/AdminPage'
import { ActiveState, RoleBadge } from '@/components/Badges'
import { Banner, EmptyState, Loading, StatusMessage } from '@/components/Feedback'
import { api } from '@/lib/api'
import type { AdminUser } from '@/lib/types'

const addButton =
  'touch inline-flex min-h-8 items-center rounded-lg bg-primary px-3 text-sm font-semibold text-primary-foreground no-underline hover:bg-[var(--primary-hover)]'

// Small screens: each row becomes a card (design.html Screen 9, UX-ADM-03); one DOM for both layouts.
const cell = 'border-b px-2 py-2 align-top max-sm:block max-sm:border-0 max-sm:px-0 max-sm:py-0.5'

/** design.html Screen 2 — Admin › Users (T-ADM-018). */
export function UsersPage() {
  const location = useLocation()
  const saved = (location.state as { saved?: string } | null)?.saved ?? null
  const [users, setUsers] = useState<AdminUser[] | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    api.listUsers().then(
      (list) => setUsers([...list].sort((a, b) => a.name.localeCompare(b.name))),
      (e: Error) => setError(e.message),
    )
  }, [])

  const activeCount = users?.filter((u) => u.active).length ?? 0

  return (
    <AdminPage
      title="Users"
      crumbs={[{ to: '/admin', label: 'Admin' }, { label: 'Users' }]}
      actions={
        <Link to="/admin/users/new" className={addButton}>
          Add user
        </Link>
      }
    >
      <StatusMessage message={saved} />
      {error && (
        <Banner tone="err" role="alert" title="Users could not be loaded.">
          {error}
        </Banner>
      )}
      {!users && !error && <Loading label="Loading users…" />}
      {users && users.length === 0 && <EmptyState title="No users yet.">Add the first user with “Add user”.</EmptyState>}
      {users && users.length > 0 && (
        <table className="w-full border-collapse text-sm max-sm:block">
          <caption className="mb-2 text-left text-xs text-muted-foreground max-sm:block">
            {users.length} users · {activeCount} active
          </caption>
          <thead className="max-sm:sr-only">
            <tr className="text-left text-muted-foreground">
              <th scope="col" className="border-b px-2 py-1.5 font-semibold">Name</th>
              <th scope="col" className="border-b px-2 py-1.5 font-semibold">Email</th>
              <th scope="col" className="border-b px-2 py-1.5 font-semibold">Global role</th>
              <th scope="col" className="border-b px-2 py-1.5 font-semibold">Teams</th>
              <th scope="col" className="border-b px-2 py-1.5 font-semibold">Time zone</th>
              <th scope="col" className="border-b px-2 py-1.5 font-semibold">State</th>
              <th scope="col" className="border-b px-2 py-1.5"><span className="sr-only">Actions</span></th>
            </tr>
          </thead>
          <tbody className="max-sm:block">
            {users.map((u) => (
              <tr key={u.id} className="max-sm:mb-3 max-sm:block max-sm:rounded-lg max-sm:border max-sm:bg-card max-sm:p-3">
                <td className={`${cell} font-semibold sm:font-normal`}>{u.name}</td>
                <td className={`${cell} break-all`}>{u.email}</td>
                <td className={cell}><RoleBadge role={u.role} /></td>
                <td className={cell}>
                  {u.teams.length === 0
                    ? <span aria-label="No teams">—</span>
                    : [...u.teams].sort((a, b) => Number(b.isLead) - Number(a.isLead)).map((t) => `${t.name}${t.isLead ? ' (lead)' : ''}`).join(', ')}
                </td>
                <td className={cell}>{u.timezone}</td>
                <td className={cell}><ActiveState active={u.active} /></td>
                <td className={`${cell} max-sm:pt-2`}>
                  <Link
                    to={`/admin/users/${encodeURIComponent(u.id)}`}
                    className="touch inline-flex min-h-8 items-center justify-center rounded-lg border border-[var(--input)] px-3 text-foreground no-underline hover:bg-muted max-sm:w-full"
                  >
                    Edit <span className="sr-only">{u.name}</span>
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </AdminPage>
  )
}
