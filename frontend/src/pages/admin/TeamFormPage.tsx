import { useEffect, useState, type FormEvent } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { AdminPage } from '@/components/AdminPage'
import { ConfirmDialog } from '@/components/ConfirmDialog'
import { Banner, Loading } from '@/components/Feedback'
import { FieldError, fieldClass, FormErrorSummary, labelClass } from '@/components/FormParts'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { api, ApiError, type TeamInput } from '@/lib/api'
import type { AdminUser, Team } from '@/lib/types'

const FIELD_LABELS: Record<string, string> = { name: 'Team name', leadId: 'Lead', slackChannel: 'Slack channel', emailList: 'Email list', memberIds: 'Members' }
const FIELD_TARGET: Record<string, string> = { name: 'team-name', leadId: 'team-lead', slackChannel: 'team-slack', emailList: 'team-email', memberIds: 'team-add-member' }
const selectClass = `${fieldClass} h-8 w-full rounded-lg border border-input bg-card px-2`

/** design.html Screen 4 — Add team / Edit team (T-ADM-019, AC-03.2). */
export function TeamFormPage() {
  const { id } = useParams()
  const isNew = !id
  const navigate = useNavigate()
  const [team, setTeam] = useState<Team | null>(null)
  const [users, setUsers] = useState<AdminUser[] | null>(null)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [form, setForm] = useState<TeamInput>({ name: '', leadId: null, slackChannel: '', emailList: '', memberIds: [] })
  const [fields, setFields] = useState<Record<string, string>>({})
  const [saveError, setSaveError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)
  const [confirmOpen, setConfirmOpen] = useState(false)

  useEffect(() => {
    const loads: Promise<unknown>[] = [api.listUsers().then((l) => setUsers([...l].sort((a, b) => a.name.localeCompare(b.name))))]
    if (id) {
      loads.push(
        api.listTeams().then((list) => {
          const found = list.find((t) => t.id === id)
          if (!found) throw new Error('This team does not exist.')
          setTeam(found)
          setForm({
            name: found.name, leadId: found.lead?.id ?? null, slackChannel: found.slackChannel ?? '',
            emailList: found.emailList ?? '', memberIds: found.members.map((m) => m.id),
          })
        }),
      )
    }
    Promise.all(loads).catch((e: Error) => setLoadError(e.message))
  }, [id])

  const set = <K extends keyof TeamInput>(key: K, value: TeamInput[K]) => setForm((f) => ({ ...f, [key]: value }))
  const nameOf = (uid: string) => users?.find((u) => u.id === uid)?.name ?? team?.members.find((m) => m.id === uid)?.name ?? uid
  const teamLabel = form.name.trim() || team?.name || 'this team'
  const candidates = (users ?? []).filter((u) => u.active && !form.memberIds.includes(u.id))
  // ASSUMPTION (spec silent): the lead can be any active user (Spec §6 only says "lead is a user").
  const leadOptions = (users ?? []).filter((u) => u.active || u.id === form.leadId)

  async function onSubmit(e: FormEvent) {
    e.preventDefault()
    setSaving(true)
    setFields({})
    setSaveError(null)
    try {
      if (isNew) {
        const created = await api.createTeam(form)
        navigate('/admin/teams', { state: { saved: `Team ${created.name} was added.` } })
      } else {
        const updated = await api.updateTeam(id!, form)
        navigate('/admin/teams', { state: { saved: `Team ${updated.name} was saved.` } })
      }
    } catch (err) {
      if (err instanceof ApiError && Object.keys(err.fields).length > 0) setFields(err.fields)
      else setSaveError(err instanceof Error ? err.message : 'Saving failed.')
    } finally {
      setSaving(false)
    }
  }

  async function onDelete() {
    try {
      await api.deleteTeam(id!)
      navigate('/admin/teams', { state: { saved: `Team ${team?.name ?? ''} was deleted.` } })
    } catch (err) {
      setConfirmOpen(false)
      setSaveError(err instanceof Error ? err.message : 'Delete failed.')
    }
  }

  const title = isNew ? 'Add team' : `Edit team — ${team?.name ?? ''}`
  const ready = users && (isNew || team)

  return (
    <AdminPage
      title={ready ? title : isNew ? 'Add team' : 'Edit team'}
      crumbs={[{ to: '/admin', label: 'Admin' }, { to: '/admin/teams', label: 'Teams' }, { label: isNew ? 'Add team' : team?.name ?? 'Team' }]}
    >
      {loadError && <Banner tone="err" role="alert" title="This team could not be loaded.">{loadError}</Banner>}
      {!ready && !loadError && <Loading />}
      {ready && (
        <form onSubmit={onSubmit} noValidate aria-label={title}>
          <FormErrorSummary fields={fields} labels={FIELD_LABELS} targets={FIELD_TARGET} />
          {saveError && <Banner tone="err" role="alert" title="Nothing was changed.">{saveError}</Banner>}
          <div className="grid max-w-3xl gap-x-6 md:grid-cols-2">
            <div className="mb-3">
              <label htmlFor="team-name" className={labelClass}>Team name</label>
              <Input id="team-name" className={fieldClass} value={form.name} onChange={(e) => set('name', e.target.value)}
                aria-invalid={fields.name ? true : undefined} aria-describedby={fields.name ? 'team-name-err' : undefined} />
              <FieldError id="team-name-err" message={fields.name} />
            </div>
            <div className="mb-3">
              <label htmlFor="team-lead" className={labelClass}>Lead</label>
              <select id="team-lead" className={selectClass} value={form.leadId ?? ''} onChange={(e) => set('leadId', e.target.value || null)}
                aria-invalid={fields.leadId ? true : undefined} aria-describedby={fields.leadId ? 'team-lead-err' : undefined}>
                <option value="">No lead</option>
                {leadOptions.map((u) => <option key={u.id} value={u.id}>{u.name}</option>)}
              </select>
              <FieldError id="team-lead-err" message={fields.leadId} />
            </div>
            <div className="mb-3">
              <label htmlFor="team-slack" className={labelClass}>Slack channel</label>
              <Input id="team-slack" className={fieldClass} placeholder="#team-name" value={form.slackChannel} onChange={(e) => set('slackChannel', e.target.value)}
                aria-invalid={fields.slackChannel ? true : undefined} aria-describedby={fields.slackChannel ? 'team-slack-err' : undefined} />
              <FieldError id="team-slack-err" message={fields.slackChannel} />
            </div>
            <div className="mb-3">
              <label htmlFor="team-email" className={labelClass}>Email list</label>
              <Input id="team-email" type="email" className={fieldClass} value={form.emailList} onChange={(e) => set('emailList', e.target.value)}
                aria-invalid={fields.emailList ? true : undefined} aria-describedby={fields.emailList ? 'team-email-err' : undefined} />
              <FieldError id="team-email-err" message={fields.emailList} />
            </div>
          </div>
          <fieldset className="mb-3 max-w-xl rounded-lg border p-3">
            <legend className="px-1 text-sm font-semibold">Members</legend>
            {form.memberIds.length === 0 && <p className="mb-2 text-sm text-muted-foreground">No members yet.</p>}
            <ul className="mb-2 flex flex-wrap gap-1.5">
              {form.memberIds.map((mid) => (
                <li key={mid} className="inline-flex items-center gap-1 rounded-full bg-[var(--sev4-b)] py-0.5 pr-0.5 pl-2.5 text-xs text-[var(--sev4-t)]">
                  {nameOf(mid)}
                  <button
                    type="button"
                    aria-label={`Remove ${nameOf(mid)} from ${teamLabel}`}
                    className="touch inline-flex min-h-6 min-w-6 items-center justify-center rounded-full hover:bg-[var(--sev4-br)]"
                    onClick={() => set('memberIds', form.memberIds.filter((x) => x !== mid))}
                  >
                    <span aria-hidden="true">✕</span>
                  </button>
                </li>
              ))}
            </ul>
            <label htmlFor="team-add-member" className={labelClass}>Add member</label>
            <select id="team-add-member" className={selectClass} value=""
              onChange={(e) => e.target.value && set('memberIds', [...form.memberIds, e.target.value])}>
              <option value="">{candidates.length ? 'Choose a person' : 'Everyone active is already a member'}</option>
              {candidates.map((u) => <option key={u.id} value={u.id}>{u.name}</option>)}
            </select>
            <FieldError id="team-members-err" message={fields.memberIds} />
          </fieldset>
          <div className="flex flex-wrap items-center gap-2">
            <Button type="submit" className="min-h-8" disabled={saving}>Save team</Button>
            <Link to="/admin/teams" className="touch inline-flex min-h-8 items-center rounded-lg border border-[var(--input)] px-3 text-sm text-foreground no-underline hover:bg-muted">
              Cancel
            </Link>
            <span className="flex-1" />
            {!isNew && (
              <Button type="button" variant="outline" className="min-h-8 border-[var(--sev1-t)] text-[var(--sev1-t)]" onClick={() => setConfirmOpen(true)}>
                Delete team
              </Button>
            )}
          </div>
          {!isNew && team && (
            <ConfirmDialog
              open={confirmOpen}
              onOpenChange={setConfirmOpen}
              title={`Delete team ${team.name}?`}
              description="This cannot be undone. Members keep their accounts."
              confirmLabel="Delete team"
              onConfirm={onDelete}
            />
          )}
        </form>
      )}
    </AdminPage>
  )
}
