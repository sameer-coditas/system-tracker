import { cn } from '@/lib/utils'
import { ROLE_GLYPH, ROLE_LABEL, SEVERITY_GLYPH } from '@/lib/labels'
import type { Role, SeverityLevelId } from '@/lib/types'

/** Glyph is decorative (aria-hidden); the word carries the meaning (NFR-09, UX-ADM-10). */
export function Glyph({ children }: { children: string }) {
  return <span aria-hidden="true">{children}</span>
}

export function RoleBadge({ role }: { role: Role }) {
  return (
    <span className="inline-block rounded-md border border-[var(--sev4-br)] bg-[var(--sev4-b)] px-1.5 text-xs font-semibold whitespace-nowrap text-[var(--sev4-t)]">
      <Glyph>{ROLE_GLYPH[role]}</Glyph> {ROLE_LABEL[role]}
    </span>
  )
}

export function ActiveState({ active }: { active: boolean }) {
  return active ? (
    <span className="whitespace-nowrap"><Glyph>✓</Glyph> Active</span>
  ) : (
    <span className="whitespace-nowrap text-muted-foreground"><Glyph>⊘</Glyph> Inactive</span>
  )
}

const SEV_CLASS: Record<SeverityLevelId, string> = {
  SEV1: 'text-[var(--sev1-t)] bg-[var(--sev1-b)] border-[var(--sev1-br)]',
  SEV2: 'text-[var(--sev2-t)] bg-[var(--sev2-b)] border-[var(--sev2-br)]',
  SEV3: 'text-[var(--sev3-t)] bg-[var(--sev3-b)] border-[var(--sev3-br)]',
  SEV4: 'text-[var(--sev4-t)] bg-[var(--sev4-b)] border-[var(--sev4-br)]',
}

export function SeverityBadge({ level, className }: { level: SeverityLevelId; className?: string }) {
  return (
    <span className={cn('inline-block rounded-md border px-1.5 text-xs font-semibold whitespace-nowrap', SEV_CLASS[level], className)}>
      <Glyph>{SEVERITY_GLYPH[level]}</Glyph> {level}
    </span>
  )
}
