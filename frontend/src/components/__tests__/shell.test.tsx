import { screen, waitFor, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { adminUsers, alex, jordan, mockApi, priya, renderApp, signedInAs, signedOut } from '@/test/utils'

describe('App shell, Admin console and 403 page (T-ADM-017)', () => {
  it('TC-ADM-009 — unauthenticated page requests are redirected to sign-in with no data shown', async () => {
    for (const path of ['/', '/incidents', '/incidents/INC-2026-0042', '/admin/users']) {
      const { calls } = mockApi({
        ...signedOut,
        'GET /api/auth/config': () => ({ passwordFallback: false, ssoProtocol: 'oidc' }),
        'GET /api/admin/users': () => adminUsers,
      })
      const view = renderApp(path)
      await waitFor(() =>
        expect(screen.getByTestId('location')).toHaveTextContent(`/sign-in?next=${encodeURIComponent(path)}`),
      )
      expect(await screen.findByRole('link', { name: 'Sign in with SSO' })).toBeInTheDocument()
      expect(screen.queryByText('Priya Nair')).not.toBeInTheDocument()
      expect(calls.some((c) => c.path.startsWith('/api/admin'))).toBe(false)
      view.unmount()
    }
  })

  it('TC-ADM-015 — a Responder sees no Admin controls and no admin API is called from the UI', async () => {
    const { calls } = mockApi({ ...signedInAs(alex), 'GET /api/admin/users': () => adminUsers })
    renderApp('/admin/users/new')
    expect(await screen.findByRole('heading', { level: 1, name: "You don't have access to this page" })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /Save/ })).not.toBeInTheDocument()
    expect(calls.some((c) => c.path.startsWith('/api/admin'))).toBe(false)
  })

  it('TC-ADM-022 — the Declare incident button is hidden for a Viewer (OP-1 provisional reading)', async () => {
    mockApi(signedInAs(jordan))
    renderApp('/')
    expect(await screen.findByRole('heading', { level: 1, name: 'Home' })).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: 'Declare incident' })).not.toBeInTheDocument()
    mockApi(signedInAs(alex))
    // A Responder does see it.
    const view = renderApp('/')
    await screen.findAllByRole('heading', { level: 1, name: 'Home' })
    expect(within(view.container).getByRole('link', { name: 'Declare incident' })).toBeInTheDocument()
  })

  it('TC-ADM-035 — Admin console navigation entries', async () => {
    mockApi({ ...signedInAs(priya), 'GET /api/admin/users': () => adminUsers })
    renderApp('/admin')
    await waitFor(() => expect(screen.getByTestId('location')).toHaveTextContent('/admin/users'))
    const adminNav = await screen.findByRole('navigation', { name: 'Admin' })
    const links = within(adminNav).getAllByRole('link')
    const names = links.map((l) => l.textContent?.replace(/\s+/g, ' ').trim())
    for (const entry of ['Users', 'Teams', 'Severity levels', 'Update cadences & templates', 'On-call rotas', 'Services', 'Data retention']) {
      expect(names.some((n) => n?.startsWith(entry))).toBe(true)
    }
    expect(within(adminNav).getByRole('link', { name: /^Users/ })).toHaveAttribute('aria-current', 'page')
    expect(within(adminNav).getByRole('link', { name: /^On-call rotas/ })).toHaveAttribute('href', '/admin/rotas')
    expect(within(adminNav).getByRole('link', { name: /^Services/ })).toHaveAttribute('href', '/admin/services')
    expect(within(adminNav).getByRole('link', { name: /^Update cadences & templates/ })).toHaveAttribute('href', '/admin/cadences-templates')
    expect(within(adminNav).getByRole('link', { name: /^Data retention/ })).toHaveAttribute('href', '/admin/data-retention')
    // Main navigation shows Admin for an Admin.
    expect(within(screen.getByRole('navigation', { name: 'Main' })).getByRole('link', { name: 'Admin' })).toBeInTheDocument()
  })

  it('TC-ADM-036 — non-Admins cannot reach Admin pages', async () => {
    for (const me of [alex, jordan]) {
      const { calls } = mockApi({ ...signedInAs(me), 'GET /api/admin/users': () => adminUsers })
      const view = renderApp('/admin/users')
      expect(await screen.findByRole('heading', { level: 1, name: "You don't have access to this page" })).toBeInTheDocument()
      expect(screen.getByText('You need the Admin role to open this page.')).toBeInTheDocument()
      expect(screen.getByText((_, el) => el?.tagName === 'P' && el.textContent === `Your role is ${me.role === 'viewer' ? 'Viewer' : 'Responder'}.`)).toBeInTheDocument()
      expect(within(screen.getByRole('navigation', { name: 'Main' })).queryByRole('link', { name: 'Admin' })).not.toBeInTheDocument()
      expect(screen.queryByText('jordan.lee@example.com')).not.toBeInTheDocument()
      expect(calls.some((c) => c.path.startsWith('/api/admin'))).toBe(false)
      view.unmount()
    }
  })
})
