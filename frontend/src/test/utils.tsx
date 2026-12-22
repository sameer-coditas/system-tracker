import { render } from '@testing-library/react'
import { MemoryRouter, Route, Routes, useLocation } from 'react-router'
import { vi } from 'vitest'
import { AppRoutes } from '@/App'
import { AuthProvider } from '@/auth/AuthContext'
import type { AdminUser, Me, SeverityLevel, Team } from '@/lib/types'

export type Reply = { status: number; body?: unknown }
export type Handler = (body: unknown, url: URL) => Reply | unknown
export type Call = { method: string; path: string; body: unknown }

/** Stubs global fetch. Keys are "METHOD /api/path" (path without query). */
export function mockApi(routes: Record<string, Handler>) {
  const calls: Call[] = []
  const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = new URL(String(input), 'http://localhost')
    const method = (init?.method ?? 'GET').toUpperCase()
    const body = init?.body ? JSON.parse(String(init.body)) : undefined
    calls.push({ method, path: url.pathname, body })
    const handler = routes[`${method} ${url.pathname}`]
    if (!handler) return new Response(JSON.stringify({ error: 'Not found' }), { status: 404 })
    const out = handler(body, url)
    const reply: Reply =
      out && typeof out === 'object' && 'status' in (out as object) && typeof (out as Reply).status === 'number'
        ? (out as Reply)
        : { status: 200, body: out }
    if (reply.status === 204) return new Response(null, { status: 204 })
    return new Response(JSON.stringify(reply.body ?? null), {
      status: reply.status,
      headers: { 'Content-Type': 'application/json' },
    })
  })
  vi.stubGlobal('fetch', fetchMock)
  return { calls, fetchMock }
}

function LocationProbe() {
  const loc = useLocation()
  return <div data-testid="location">{loc.pathname + loc.search}</div>
}

export function renderApp(path: string) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <AuthProvider>
        <AppRoutes />
        <Routes>
          <Route path="*" element={<LocationProbe />} />
        </Routes>
      </AuthProvider>
    </MemoryRouter>,
  )
}

// ---- Fixtures (test-cases.md §2) ----
export const priya: Me = { id: 'u-priya', name: 'Priya Nair', email: 'priya.nair@example.com', role: 'admin', timezone: 'Asia/Kolkata' }
export const alex: Me = { id: 'u-alex', name: 'Alex Chen', email: 'alex.chen@example.com', role: 'responder', timezone: 'Asia/Kolkata' }
export const jordan: Me = { id: 'u-jordan', name: 'Jordan Lee', email: 'jordan.lee@example.com', role: 'viewer', timezone: 'Asia/Kolkata' }

const t = (id: string, name: string, isLead = false) => ({ id, name, isLead })
export const adminUsers: AdminUser[] = [
  { ...alex, active: true, teams: [t('t-pay', 'Payments')] },
  { ...jordan, active: true, teams: [] },
  { id: 'u-mei', name: 'Mei Tanaka', email: 'mei.tanaka@example.com', role: 'responder', timezone: 'Asia/Kolkata', active: true, teams: [t('t-pay', 'Payments', true)] },
  { ...priya, active: true, teams: [] },
  { id: 'u-ravi', name: 'Ravi Kumar', email: 'ravi.kumar@example.com', role: 'responder', timezone: 'Asia/Kolkata', active: true, teams: [t('t-plat', 'Platform', true)] },
  { id: 'u-sam', name: 'Sam Ortiz', email: 'sam.ortiz@example.com', role: 'responder', timezone: 'Asia/Kolkata', active: true, teams: [t('t-web', 'Web', true), t('t-plat', 'Platform')] },
  { id: 'u-tom', name: 'Tom Reyes', email: 'tom.reyes@example.com', role: 'responder', timezone: 'Europe/London', active: false, teams: [] },
]

export const teams: Team[] = [
  { id: 't-pay', name: 'Payments', lead: { id: 'u-mei', name: 'Mei Tanaka' }, slackChannel: '#team-payments', emailList: 'payments@example.com', members: [{ id: 'u-mei', name: 'Mei Tanaka' }, { id: 'u-alex', name: 'Alex Chen' }] },
  { id: 't-plat', name: 'Platform', lead: { id: 'u-ravi', name: 'Ravi Kumar' }, slackChannel: '#team-platform', emailList: 'platform@example.com', members: [{ id: 'u-ravi', name: 'Ravi Kumar' }, { id: 'u-sam', name: 'Sam Ortiz' }] },
  { id: 't-web', name: 'Web', lead: { id: 'u-sam', name: 'Sam Ortiz' }, slackChannel: '#team-web', emailList: 'web@example.com', members: [{ id: 'u-sam', name: 'Sam Ortiz' }] },
]

export const severityLevels: SeverityLevel[] = [
  { level: 'SEV1', rank: 1, definition: 'Critical: core service down or data loss/security breach affecting many customers', example: 'Checkout unavailable for all users', pagingRule: 'immediate_all_hours', pagingRuleLabel: 'Primary on-call immediately, all hours', updateCadence: 'every_30_min', updateCadenceMinutes: 30, updateCadenceLabel: 'Every 30 min', postmortemRequired: true },
  { level: 'SEV2', rank: 2, definition: 'Major: significant degradation or a key feature down for a subset of users', example: 'Payments failing in one region', pagingRule: 'immediate_all_hours', pagingRuleLabel: 'Primary on-call immediately, all hours', updateCadence: 'every_60_min', updateCadenceMinutes: 60, updateCadenceLabel: 'Every 60 min', postmortemRequired: true },
  { level: 'SEV3', rank: 3, definition: 'Minor: limited impact, workaround exists', example: 'Report export slow', pagingRule: 'business_hours', pagingRuleLabel: 'Business hours', updateCadence: 'on_status_change', updateCadenceMinutes: null, updateCadenceLabel: 'On status change', postmortemRequired: false },
  { level: 'SEV4', rank: 4, definition: 'Low: cosmetic or internal-only, no customer impact', example: 'Internal dashboard broken', pagingRule: 'no_page', pagingRuleLabel: 'No page', updateCadence: 'on_status_change', updateCadenceMinutes: null, updateCadenceLabel: 'On status change', postmortemRequired: false },
]

export const signedInAs = (me: Me) => ({ 'GET /api/me': () => me })
export const signedOut = { 'GET /api/me': () => ({ status: 401, body: { error: 'Not signed in' } }) }
