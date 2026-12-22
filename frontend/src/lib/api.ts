// The single API client for the frontend. All calls go to /api (proxied to the backend in dev).
import type { AdminUser, AuthConfig, Me, Role, SeverityLevel, Team } from './types'

export class ApiError extends Error {
  status: number
  fields: Record<string, string>
  code?: string

  constructor(status: number, message: string, fields: Record<string, string> = {}, code?: string) {
    super(message)
    this.status = status
    this.fields = fields
    this.code = code
  }
}

async function request<T>(method: string, path: string, body?: unknown): Promise<T> {
  let res: Response
  try {
    res = await fetch(`/api${path}`, {
      method,
      credentials: 'include',
      headers: body === undefined ? { Accept: 'application/json' } : { Accept: 'application/json', 'Content-Type': 'application/json' },
      body: body === undefined ? undefined : JSON.stringify(body),
    })
  } catch {
    throw new ApiError(0, 'The server could not be reached. Check your connection and try again.')
  }
  if (res.status === 204) return undefined as T
  const data = await res.json().catch(() => null)
  if (!res.ok) {
    const err = (data ?? {}) as { error?: string; fields?: Record<string, string>; code?: string }
    throw new ApiError(res.status, err.error ?? `Request failed (${res.status})`, err.fields ?? {}, err.code)
  }
  return data as T
}

export type UserInput = { name: string; email: string; timezone: string; role: Role | ''; teamIds: string[] }
export type TeamInput = { name: string; leadId: string | null; slackChannel: string; emailList: string; memberIds: string[] }
export type SeverityInput = Pick<SeverityLevel, 'definition' | 'example' | 'pagingRule' | 'updateCadence' | 'postmortemRequired'>

export const api = {
  authConfig: () => request<AuthConfig>('GET', '/auth/config'),
  signInWithPassword: (email: string, password: string, next: string) =>
    request<{ user: Me }>('POST', '/auth/password', { email, password, next }),
  signOut: () => request<void>('POST', '/auth/sign-out'),
  me: () => request<Me>('GET', '/me'),

  listUsers: () => request<AdminUser[]>('GET', '/admin/users'),
  createUser: (input: UserInput) => request<AdminUser>('POST', '/admin/users', input),
  updateUser: (id: string, input: Partial<UserInput>) => request<AdminUser>('PATCH', `/admin/users/${encodeURIComponent(id)}`, input),
  deactivateUser: (id: string) => request<AdminUser>('POST', `/admin/users/${encodeURIComponent(id)}/deactivate`),

  listTeams: () => request<Team[]>('GET', '/teams'),
  createTeam: (input: TeamInput) => request<Team>('POST', '/admin/teams', input),
  updateTeam: (id: string, input: Partial<TeamInput>) => request<Team>('PATCH', `/admin/teams/${encodeURIComponent(id)}`, input),
  deleteTeam: (id: string) => request<void>('DELETE', `/admin/teams/${encodeURIComponent(id)}`),

  listSeverityLevels: () => request<SeverityLevel[]>('GET', '/severity-levels'),
  updateSeverityLevel: (level: string, input: Partial<SeverityInput>) =>
    request<SeverityLevel>('PATCH', `/admin/severity-levels/${encodeURIComponent(level)}`, input),
}

/** Only same-origin paths may be used as a post-sign-in destination (prevents open redirects). */
export function safeNext(next: string | null | undefined): string {
  if (!next || !next.startsWith('/') || next.startsWith('//') || next.startsWith('/\\')) return '/'
  if (next.startsWith('/sign-in')) return '/'
  return next
}
