import type { SeverityLevel, SeverityLevelId } from '@/lib/types'
import { SeverityBadge } from './Badges'

/**
 * Severity choice for the declare-incident form (T-ADM-021, AC-04.2, design.html Screen 6).
 * Rendered by 04-incident-management; shows each level's definition and example.
 */
export function SeverityOptions({
  levels, value, onChange, name = 'severity', legend = 'Severity', required = true, describedBy,
}: {
  levels: SeverityLevel[]
  value: string
  onChange: (level: SeverityLevelId) => void
  name?: string
  legend?: string
  required?: boolean
  describedBy?: string
}) {
  return (
    <fieldset className="mb-3 max-w-xl rounded-lg border p-3" aria-describedby={describedBy}>
      <legend className="px-1 text-sm font-semibold">
        {legend} {required && <span className="font-normal text-muted-foreground">(required)</span>}
      </legend>
      {[...levels].sort((a, b) => a.rank - b.rank).map((l) => (
        <label key={l.level} className="my-1 flex cursor-pointer items-start gap-2 rounded-md p-1 text-sm">
          <input
            type="radio"
            name={name}
            value={l.level}
            checked={value === l.level}
            onChange={() => onChange(l.level)}
            required={required}
            className="mt-1 size-4 accent-[var(--primary)]"
          />
          <span>
            <SeverityBadge level={l.level} /> {l.definition}
            <small className="block text-muted-foreground">Example: {l.example}</small>
          </span>
        </label>
      ))}
    </fieldset>
  )
}
