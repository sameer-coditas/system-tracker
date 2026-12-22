import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'
import { Glyph } from './Badges'

type Tone = 'info' | 'warn' | 'err' | 'ok'
const TONE: Record<Tone, string> = {
  info: 'bg-[var(--info)]',
  warn: 'bg-[var(--warn)]',
  err: 'bg-[var(--err)] text-[var(--sev1-t)]',
  ok: 'bg-[var(--ok)]',
}
const ICON: Record<Tone, string> = { info: 'ℹ', warn: '⚠', err: '✕', ok: '✓' }

export function Banner({
  tone, title, children, role, id, className,
}: { tone: Tone; title?: ReactNode; children?: ReactNode; role?: 'alert' | 'status'; id?: string; className?: string }) {
  return (
    <div id={id} role={role} className={cn('mb-3 flex items-start gap-2 rounded-lg p-3 text-sm', TONE[tone], className)}>
      <Glyph>{ICON[tone]}</Glyph>
      <div>
        {title && <b className="block">{title}</b>}
        {children}
      </div>
    </div>
  )
}

/** Success message announced politely (UX-ADM-16). Always rendered so screen readers pick up changes. */
export function StatusMessage({ message }: { message?: string | null }) {
  return (
    <div role="status" className={message ? 'mb-3 flex gap-2 rounded-lg bg-[var(--ok)] p-3 text-sm' : 'sr-only'}>
      {message && (
        <>
          <Glyph>✓</Glyph>
          <span>{message}</span>
        </>
      )}
    </div>
  )
}

export function Loading({ label = 'Loading…' }: { label?: string }) {
  return (
    <p className="py-6 text-muted-foreground" aria-busy="true">
      {label}
    </p>
  )
}

export function EmptyState({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="p-8 text-center text-muted-foreground">
      <b className="mb-1 block text-base text-foreground">{title}</b>
      {children}
    </div>
  )
}
