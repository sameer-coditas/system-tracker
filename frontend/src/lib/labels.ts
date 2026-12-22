import type { Role, SeverityLevelId } from './types'

export const ROLE_LABEL: Record<Role, string> = { admin: 'Admin', responder: 'Responder', viewer: 'Viewer' }
export const ROLE_GLYPH: Record<Role, string> = { admin: '★', responder: '⚒', viewer: '👁' }
export const ROLE_DESCRIPTION: Record<Role, string> = {
  admin: "Configures the tool. Only role that can change an incident's severity after declaration.",
  responder: 'Declares and works incidents, sets initial severity, requests severity changes.',
  viewer: 'Read-only. Can manage own subscriptions.',
}
export const ROLES: Role[] = ['admin', 'responder', 'viewer']

export const SEVERITY_GLYPH: Record<SeverityLevelId, string> = { SEV1: '◆', SEV2: '▲', SEV3: '●', SEV4: '○' }

export const PAGING_RULES = [
  { value: 'immediate_all_hours', label: 'Primary on-call immediately, all hours' },
  { value: 'business_hours', label: 'Business hours' },
  { value: 'no_page', label: 'No page' },
] as const

export const UPDATE_CADENCES = [
  { value: 'every_30_min', label: 'Every 30 min' },
  { value: 'every_60_min', label: 'Every 60 min' },
  { value: 'on_status_change', label: 'On status change' },
] as const
