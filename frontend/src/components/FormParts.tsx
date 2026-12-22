import { useEffect, useRef } from 'react'

export const labelClass = 'mb-1 block text-sm font-semibold'
export const fieldClass = 'max-w-[420px] bg-card'

export function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null
  return (
    <div id={id} className="mt-0.5 text-xs font-semibold text-[var(--sev1-t)]">
      <span aria-hidden="true">✕ </span>
      {message}
    </div>
  )
}

/** Error summary after a failed save (design.html Screen 3): announced, focused, links to each field. */
export function FormErrorSummary({
  fields, labels, targets,
}: { fields: Record<string, string>; labels: Record<string, string>; targets: Record<string, string> }) {
  const ref = useRef<HTMLDivElement>(null)
  const keys = Object.keys(fields)
  useEffect(() => {
    if (keys.length) ref.current?.focus()
  }, [keys.length, fields])
  if (keys.length === 0) return null
  return (
    <div ref={ref} tabIndex={-1} role="alert" className="mb-3 flex gap-2 rounded-lg bg-[var(--err)] p-3 text-sm text-[var(--sev1-t)]">
      <span aria-hidden="true">✕</span>
      <div>
        <b className="block">
          {keys.length === 1 ? '1 field needs attention.' : `${keys.length} fields need attention.`} Nothing was saved.
        </b>
        <ul>
          {keys.map((k) => (
            <li key={k}>
              <a
                href={`#${targets[k] ?? k}`}
                className="text-[var(--sev1-t)] underline"
                onClick={(e) => {
                  e.preventDefault()
                  document.getElementById(targets[k] ?? k)?.focus()
                }}
              >
                {labels[k] ?? k} — {fields[k]}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}
