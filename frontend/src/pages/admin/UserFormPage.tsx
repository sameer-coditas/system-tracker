import { useEffect, useMemo, useState, type FormEvent } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { AdminPage } from '@/components/AdminPage'
import { Glyph } from '@/components/Badges'
import { ConfirmDialog } from '@/components/ConfirmDialog'
import { Banner, Loading } from '@/components/Feedback'
import { FieldError, fieldClass, FormErrorSummary, labelClass } from '@/components/FormParts'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { api, ApiError, type UserInput } from '@/lib/api'
import { ROLE_DESCRIPTION, ROLE_GLYPH, ROLE_LABEL, ROLES } from '@/lib/labels'
import { timeZones } from '@/lib/time'
import type { AdminUser, Role, Team } from '@/lib/types'

const FIELD_LABELS: Record<string, string> = { name: 'Name', email: 'Email', timezone: 'Time zone', role: 'Global role', teamIds: 'Teams' }
const FIELD_TARGET: Record<string, string> = { name: 'user-name', email: 'user-email', timezone: 'user-tz', role: 'user-role-admin', teamIds: 'user-teams' }

/** design.html Screen 3 — Add user / Edit user (T-ADM-018, AC-03.1). */
export function UserFormPage() {
  const { id } = useParams()
  const isNew = !id
  const navigate = useNavigate()
  const [user, setUser] = useState<AdminUser | null>(null)
  const [teams, setTeams] = useState<Team[] | null>(null)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [form, setForm] = useState<UserInput>({ name: '', email: '', timezone: '', role: '', teamIds: [] })
  const [fields, setFields] = useState<Record<string, string>>({})
  const [saveError, setSaveError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)
  const [confirmOpen, setConfirmOpen] = useState(false)
  const zones = useMemo(() => timeZones(), [])

  useEffect(() => {
    const loads: Promise<unknown>[] = [api.listTeams().then(setTeams)]
    if (id) {
      loads.push(
        api.listUsers().then((list) => {
          const found = list.find((u) => u.id === id)
          if (!found) throw new Error('This user does not exist.')
          setUser(found)
          setForm({ name: found.name, email: found.email, timezone: found.timezone, role: found.role, teamIds: found.teams.map((t) => t.id) })
        }),
      )
    }
    Promise.all(loads).catch((e: Error) => setLoadError(e.message))
  }, [id])

  const set = <K extends keyof UserInput>(key: K, value: UserInput[K]) => setForm((f) => ({ ...f, [key]: value }))

  async function onSubmit(e: FormEvent) {
    e.preventDefault()
    setSaving(true)
    setFields({})
    setSaveError(null)
    try {
      if (isNew) {
        const created = await api.createUser(form)
        navigate('/admin/users', { state: { saved: `${created.name} was added.` } })
      } else {
        const updated = await api.updateUser(id!, form)
        navigate('/admin/users', { state: { saved: `Changes to ${updated.name} were saved.` } })
      }
    } catch (err) {
      if (err instanceof ApiError && Object.keys(err.fields).length > 0) setFields(err.fields)
      else setSaveError(err instanceof Error ? err.message : 'Saving failed.')
    } finally {
      setSaving(false)
    }
  }

  async function onDeactivate() {
    try {
      const updated = await api.deactivateUser(id!)
      navigate('/admin/users', { state: { saved: `${updated.name} was deactivated.` } })
    } catch (err) {
      setConfirmOpen(false)
      setSaveError(err instanceof Error ? err.message : 'Deactivation failed.')
    }
  }

  const title = isNew ? 'Add user' : `Edit user — ${user?.name ?? ''}`
  const crumbs = [{ to: '/admin', label: 'Admin' }, { to: '/admin/users', label: 'Users' }, { label: isNew ? 'Add user' : user?.name ?? 'User' }]
  const ready = teams && (isNew || user)
  const firstName = (user?.name ?? form.name).split(' ')[0] || 'the user'
  // Keep a zone the server already stores, even if this browser does not list it.
  const zoneOptions = form.timezone && !zones.includes(form.timezone) ? [form.timezone, ...zones] : zones

  return (
    <AdminPage title={loadError || !ready ? (isNew ? 'Add user' : 'Edit user') : title} crumbs={crumbs}>
      {loadError && (
        <Banner tone="err" role="alert" title="This user could not be loaded.">
          {loadError}
        </Banner>
      )}
      {!ready && !loadError && <Loading />}
      {ready && (
        <form onSubmit={onSubmit} noValidate aria-label={title}>
          <FormErrorSummary fields={fields} labels={FIELD_LABELS} targets={FIELD_TARGET} />
          {saveError && (
            <Banner tone="err" role="alert" title="Nothing was saved.">
              {saveError}
            </Banner>
          )}
          <div className="grid gap-x-6 md:grid-cols-2">
            <div>
              <div className="mb-3">
                <label htmlFor="user-name" className={labelClass}>Name</label>
                <Input id="user-name" className={fieldClass} autoComplete="off" value={form.name} onChange={(e) => set('name', e.target.value)}
                  aria-invalid={fields.name ? true : undefined} aria-describedby={fields.name ? 'user-name-err' : undefined} />
                <FieldError id="user-name-err" message={fields.name} />
              </div>
              <div className="mb-3">
                <label htmlFor="user-email" className={labelClass}>Email</label>
                <Input id="user-email" type="email" className={fieldClass} autoComplete="off" value={form.email} onChange={(e) => set('email', e.target.value)}
                  aria-invalid={fields.email ? true : undefined} aria-describedby={fields.email ? 'user-email-err' : undefined} />
                <FieldError id="user-email-err" message={fields.email} />
              </div>
              <div className="mb-3">
                <label htmlFor="user-tz" className={labelClass}>Time zone</label>
                <select id="user-tz" className={`${fieldClass} h-8 rounded-lg border border-input bg-card px-2`} value={form.timezone}
                  onChange={(e) => set('timezone', e.target.value)}
                  aria-invalid={fields.timezone ? true : undefined}
                  aria-describedby={fields.timezone ? 'user-tz-err user-tz-hint' : 'user-tz-hint'}>
                  <option value="">Choose a time zone</option>
                  {zoneOptions.map((z) => <option key={z} value={z}>{z}</option>)}
                </select>
                <FieldError id="user-tz-err" message={fields.timezone} />
                <div id="user-tz-hint" className="mt-0.5 text-xs text-muted-foreground">All times are shown to {firstName} in this zone.</div>
              </div>
            </div>
            <div>
              <fieldset className="mb-3 max-w-lg rounded-lg border p-3" aria-describedby={fields.role ? 'user-role-err' : undefined}>
                <legend className="px-1 text-sm font-semibold">Global role (one only)</legend>
                {ROLES.map((r) => (
                  <label key={r} className="my-1 flex cursor-pointer items-start gap-2 text-sm">
                    <input id={`user-role-${r}`} type="radio" name="role" value={r} checked={form.role === r}
                      onChange={() => set('role', r as Role)} className="mt-1 size-4 accent-[var(--primary)]" />
                    <span>
                      <span className="font-semibold"><Glyph>{ROLE_GLYPH[r]}</Glyph> {ROLE_LABEL[r]}</span>
                      <small className="block text-muted-foreground">{ROLE_DESCRIPTION[r]}</small>
                    </span>
                  </label>
                ))}
                <FieldError id="user-role-err" message={fields.role} />
              </fieldset>
              <fieldset id="user-teams" className="mb-3 max-w-lg rounded-lg border p-3">
                <legend className="px-1 text-sm font-semibold">Teams</legend>
                {teams!.length === 0 && <p className="text-sm text-muted-foreground">No teams yet.</p>}
                {teams!.map((t) => (
                  <label key={t.id} className="my-1 flex cursor-pointer items-center gap-2 text-sm">
                    <input type="checkbox" className="size-4 accent-[var(--primary)]" checked={form.teamIds.includes(t.id)}
                      onChange={(e) => set('teamIds', e.target.checked ? [...form.teamIds, t.id] : form.teamIds.filter((x) => x !== t.id))} />
                    {t.name}
                  </label>
                ))}
              </fieldset>
            </div>
          </div>
          {!isNew && (
            <Banner tone="info">A role change applies on {firstName}'s next request — no sign-out needed.</Banner>
          )}
          <div className="flex flex-wrap items-center gap-2">
            <Button type="submit" className="min-h-8" disabled={saving}>{isNew ? 'Add user' : 'Save changes'}</Button>
            <Link to="/admin/users" className="touch inline-flex min-h-8 items-center rounded-lg border border-[var(--input)] px-3 text-sm text-foreground no-underline hover:bg-muted">
              Cancel
            </Link>
            <span className="flex-1" />
            {!isNew && user?.active && (
              <Button type="button" variant="outline" className="min-h-8 border-[var(--sev1-t)] text-[var(--sev1-t)]" onClick={() => setConfirmOpen(true)}>
                <Glyph>⊘</Glyph> Deactivate user
              </Button>
            )}
          </div>
          {!isNew && user && (
            <ConfirmDialog
              open={confirmOpen}
              onOpenChange={setConfirmOpen}
              title={`Deactivate ${user.name}?`}
              description={`${user.name} will not be able to sign in.`}
              confirmLabel="Deactivate"
              onConfirm={onDeactivate}
            />
          )}
        </form>
      )}
    </AdminPage>
  )
}
