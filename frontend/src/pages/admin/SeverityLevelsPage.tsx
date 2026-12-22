import { useEffect, useState, type FormEvent } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { AdminPage } from '@/components/AdminPage'
import { SeverityBadge } from '@/components/Badges'
import { Banner, Loading, StatusMessage } from '@/components/Feedback'
import { FieldError, FormErrorSummary, labelClass } from '@/components/FormParts'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { api, ApiError, type SeverityInput } from '@/lib/api'
import { PAGING_RULES, UPDATE_CADENCES } from '@/lib/labels'
import type { PagingRule, SeverityLevel, UpdateCadence } from '@/lib/types'
import { cn } from '@/lib/utils'

const FIELD_LABELS: Record<string, string> = {
  definition: 'Definition', example: 'Example', pagingRule: 'Paging rule', updateCadence: 'Update cadence', postmortemRequired: 'Postmortem',
}
const FIELD_TARGET: Record<string, string> = {
  definition: 'sev-definition', example: 'sev-example', pagingRule: 'sev-paging', updateCadence: 'sev-cadence', postmortemRequired: 'sev-pm-required',
}
const cell = 'border-b px-2 py-2 align-top max-sm:block max-sm:border-0 max-sm:px-0 max-sm:py-0.5'
const head = 'border-b px-2 py-1.5 font-semibold'
const selectClass = 'h-8 w-full max-w-[420px] rounded-lg border border-input bg-card px-2'

/** design.html Screen 5 — Admin › Severity levels, with the edit form for one level (T-ADM-020, AC-04.1). */
export function SeverityLevelsPage() {
  const { level } = useParams()
  const navigate = useNavigate()
  const [levels, setLevels] = useState<SeverityLevel[] | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [saved, setSaved] = useState<string | null>(null)

  useEffect(() => {
    api.listSeverityLevels().then(
      (list) => setLevels([...list].sort((a, b) => a.rank - b.rank)),
      (e: Error) => setError(e.message),
    )
  }, [])

  const editing = levels?.find((l) => l.level === level) ?? null

  return (
    <AdminPage title="Severity levels" crumbs={[{ to: '/admin', label: 'Admin' }, { label: 'Severity levels' }]}>
      <Banner tone="info">
        Description and example are shown to people declaring an incident. Paging, cadence and postmortem rules are used by On-call,
        Communication and Postmortem.
      </Banner>
      <StatusMessage message={saved} />
      {error && <Banner tone="err" role="alert" title="Severity levels could not be loaded.">{error}</Banner>}
      {!levels && !error && <Loading label="Loading severity levels…" />}
      {levels && (
        <table className="w-full border-collapse text-sm max-sm:block">
          <thead className="max-sm:sr-only">
            <tr className="text-left text-muted-foreground">
              <th scope="col" className={head}>Level</th>
              <th scope="col" className={head}>Definition</th>
              <th scope="col" className={head}>Example</th>
              <th scope="col" className={head}>Page</th>
              <th scope="col" className={head}>Update cadence</th>
              <th scope="col" className={head}>Postmortem</th>
              <th scope="col" className={head}><span className="sr-only">Actions</span></th>
            </tr>
          </thead>
          <tbody className="max-sm:block">
            {levels.map((l) => {
              const current = l.level === level
              return (
                <tr
                  key={l.level}
                  aria-current={current ? 'true' : undefined}
                  className={cn(
                    'max-sm:mb-3 max-sm:block max-sm:rounded-lg max-sm:border max-sm:bg-card max-sm:p-3',
                    current && 'bg-[var(--sev3-b)] shadow-[inset_4px_0_0_var(--primary)]',
                  )}
                >
                  <td className={cell}>
                    <SeverityBadge level={l.level} />
                    {current && <span className="ml-1 text-xs font-semibold">Editing</span>}
                  </td>
                  <td className={cell}>{l.definition}</td>
                  <td className={cell}><span className="sm:sr-only">Example: </span>{l.example}</td>
                  <td className={cell}><span className="sm:sr-only">Page: </span>{l.pagingRuleLabel}</td>
                  <td className={cell}><span className="sm:sr-only">Update cadence: </span>{l.updateCadenceLabel}</td>
                  <td className={cell}><span className="sm:sr-only">Postmortem: </span>{l.postmortemRequired ? 'Required' : 'Optional'}</td>
                  <td className={`${cell} max-sm:pt-2`}>
                    <Link
                      to={`/admin/severity-levels/${l.level}`}
                      onClick={() => setSaved(null)}
                      className="touch inline-flex min-h-8 items-center justify-center rounded-lg border border-[var(--input)] px-3 text-foreground no-underline hover:bg-muted max-sm:w-full"
                    >
                      Edit <span className="sr-only">{l.level}</span>
                    </Link>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      )}
      {level && levels && !editing && <Banner tone="err" role="alert" title="This severity level does not exist." />}
      {editing && (
        <SeverityEditForm
          key={editing.level}
          level={editing}
          onSaved={(updated) => {
            setLevels((ls) => ls!.map((l) => (l.level === updated.level ? updated : l)))
            setSaved(`${updated.level} was saved.`)
            navigate('/admin/severity-levels')
          }}
        />
      )}
    </AdminPage>
  )
}

function SeverityEditForm({ level, onSaved }: { level: SeverityLevel; onSaved: (l: SeverityLevel) => void }) {
  const [form, setForm] = useState<SeverityInput>({
    definition: level.definition, example: level.example, pagingRule: level.pagingRule,
    updateCadence: level.updateCadence, postmortemRequired: level.postmortemRequired,
  })
  const [fields, setFields] = useState<Record<string, string>>({})
  const [saveError, setSaveError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)
  const set = <K extends keyof SeverityInput>(key: K, value: SeverityInput[K]) => setForm((f) => ({ ...f, [key]: value }))

  async function onSubmit(e: FormEvent) {
    e.preventDefault()
    setSaving(true)
    setFields({})
    setSaveError(null)
    try {
      onSaved(await api.updateSeverityLevel(level.level, form))
    } catch (err) {
      if (err instanceof ApiError && Object.keys(err.fields).length > 0) setFields(err.fields)
      else setSaveError(err instanceof Error ? err.message : 'Saving failed.')
      setSaving(false)
    }
  }

  const titleId = 'sev-edit-title'
  return (
    <section className="mt-4 rounded-lg border bg-card p-4" aria-labelledby={titleId}>
      <h2 id={titleId} className="mb-3 text-base font-semibold">
        Edit <SeverityBadge level={level.level} />
      </h2>
      <form onSubmit={onSubmit} noValidate aria-label={`Edit ${level.level}`}>
        <FormErrorSummary fields={fields} labels={FIELD_LABELS} targets={FIELD_TARGET} />
        {saveError && <Banner tone="err" role="alert" title="Nothing was saved.">{saveError}</Banner>}
        <div className="mb-3">
          <label htmlFor="sev-definition" className={labelClass}>Definition (shown at declaration)</label>
          <textarea id="sev-definition" rows={2} value={form.definition} onChange={(e) => set('definition', e.target.value)}
            className="w-full max-w-[420px] rounded-lg border border-input bg-card px-2.5 py-1.5 text-sm"
            aria-invalid={fields.definition ? true : undefined} aria-describedby={fields.definition ? 'sev-definition-err' : undefined} />
          <FieldError id="sev-definition-err" message={fields.definition} />
        </div>
        <div className="mb-3">
          <label htmlFor="sev-example" className={labelClass}>Example (shown at declaration)</label>
          <Input id="sev-example" className="max-w-[420px] bg-card" value={form.example} onChange={(e) => set('example', e.target.value)}
            aria-invalid={fields.example ? true : undefined} aria-describedby={fields.example ? 'sev-example-err' : undefined} />
          <FieldError id="sev-example-err" message={fields.example} />
        </div>
        <div className="grid max-w-[620px] gap-x-4 sm:grid-cols-2">
          <div className="mb-3">
            <label htmlFor="sev-paging" className={labelClass}>Paging rule</label>
            {/* ASSUMPTION (KI-ADM-3, spec silent): only the requirement.md §7 values are offered. */}
            <select id="sev-paging" className={selectClass} value={form.pagingRule} onChange={(e) => set('pagingRule', e.target.value as PagingRule)}
              aria-describedby="sev-paging-hint">
              {PAGING_RULES.map((p) => <option key={p.value} value={p.value}>{p.label}</option>)}
            </select>
            <div id="sev-paging-hint" className="mt-0.5 text-xs text-muted-foreground">Paging = in-app, email and Slack DM.</div>
          </div>
          <div className="mb-3">
            <label htmlFor="sev-cadence" className={labelClass}>Update cadence</label>
            <select id="sev-cadence" className={selectClass} value={form.updateCadence} onChange={(e) => set('updateCadence', e.target.value as UpdateCadence)}>
              {UPDATE_CADENCES.map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}
            </select>
          </div>
        </div>
        <fieldset className="mb-3 max-w-xs rounded-lg border p-3">
          <legend className="px-1 text-sm font-semibold">Postmortem</legend>
          <label className="mr-4 inline-flex items-center gap-2 text-sm">
            <input id="sev-pm-required" type="radio" name="postmortem" checked={form.postmortemRequired}
              onChange={() => set('postmortemRequired', true)} className="size-4 accent-[var(--primary)]" /> Required
          </label>
          <label className="inline-flex items-center gap-2 text-sm">
            <input type="radio" name="postmortem" checked={!form.postmortemRequired}
              onChange={() => set('postmortemRequired', false)} className="size-4 accent-[var(--primary)]" /> Optional
          </label>
        </fieldset>
        <div className="flex flex-wrap gap-2">
          <Button type="submit" className="min-h-8" disabled={saving}>Save {level.level}</Button>
          <Link to="/admin/severity-levels" className="touch inline-flex min-h-8 items-center rounded-lg border border-[var(--input)] px-3 text-sm text-foreground no-underline hover:bg-muted">
            Cancel
          </Link>
        </div>
      </form>
    </section>
  )
}
