import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router'
import { AdminPage } from '@/components/AdminPage'
import { Banner, EmptyState, Loading, StatusMessage } from '@/components/Feedback'
import { api } from '@/lib/api'
import type { Team } from '@/lib/types'

const cell = 'border-b px-2 py-2 align-top max-sm:block max-sm:border-0 max-sm:px-0 max-sm:py-0.5'
const head = 'border-b px-2 py-1.5 font-semibold'

/** design.html Screen 4 — Admin › Teams (T-ADM-019). */
export function TeamsPage() {
  const location = useLocation()
  const saved = (location.state as { saved?: string } | null)?.saved ?? null
  const [teams, setTeams] = useState<Team[] | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    api.listTeams().then(
      (list) => setTeams([...list].sort((a, b) => a.name.localeCompare(b.name))),
      (e: Error) => setError(e.message),
    )
  }, [])

  return (
    <AdminPage
      title="Teams"
      crumbs={[{ to: '/admin', label: 'Admin' }, { label: 'Teams' }]}
      actions={
        <Link to="/admin/teams/new" className="touch inline-flex min-h-8 items-center rounded-lg bg-primary px-3 text-sm font-semibold text-primary-foreground no-underline hover:bg-[var(--primary-hover)]">
          Add team
        </Link>
      }
    >
      <StatusMessage message={saved} />
      {error && <Banner tone="err" role="alert" title="Teams could not be loaded.">{error}</Banner>}
      {!teams && !error && <Loading label="Loading teams…" />}
      {teams && teams.length === 0 && <EmptyState title="No teams yet.">Create one with “Add team”.</EmptyState>}
      {teams && teams.length > 0 && (
        <table className="w-full border-collapse text-sm max-sm:block">
          <thead className="max-sm:sr-only">
            <tr className="text-left text-muted-foreground">
              <th scope="col" className={head}>Team</th>
              <th scope="col" className={head}>Lead</th>
              <th scope="col" className={head}>Members</th>
              <th scope="col" className={head}>Slack channel</th>
              <th scope="col" className={head}>Email list</th>
              <th scope="col" className={head}><span className="sr-only">Actions</span></th>
            </tr>
          </thead>
          <tbody className="max-sm:block">
            {teams.map((t) => (
              <tr key={t.id} className="max-sm:mb-3 max-sm:block max-sm:rounded-lg max-sm:border max-sm:bg-card max-sm:p-3">
                <td className={`${cell} font-semibold break-words`}>{t.name}</td>
                <td className={cell}>{t.lead ? <><span className="sm:sr-only">Lead: </span>{t.lead.name}</> : '—'}</td>
                <td className={cell}>
                  <span className="sm:sr-only">Members: </span>
                  {t.members.length === 0 ? 'No members' : t.members.map((m) => m.name).join(', ')}
                </td>
                <td className={`${cell} break-all`}>{t.slackChannel || '—'}</td>
                <td className={`${cell} break-all`}>{t.emailList || '—'}</td>
                <td className={`${cell} max-sm:pt-2`}>
                  <Link
                    to={`/admin/teams/${encodeURIComponent(t.id)}`}
                    className="touch inline-flex min-h-8 items-center justify-center rounded-lg border border-[var(--input)] px-3 text-foreground no-underline hover:bg-muted max-sm:w-full"
                  >
                    Edit <span className="sr-only">{t.name}</span>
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
