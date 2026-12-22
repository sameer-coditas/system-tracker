import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import type { AdminUser } from '@/lib/types'
import { adminUsers, mockApi, priya, renderApp, severityLevels, signedInAs, signedOut, teams } from '@/test/utils'

const baseRoutes = (users: AdminUser[]) => ({
  ...signedInAs(priya),
  'GET /api/admin/users': () => users,
  'GET /api/teams': () => teams,
})

describe('Users list and user form (T-ADM-018)', () => {
  it('TC-ADM-026 — Admin creates a user', async () => {
    const users = [...adminUsers]
    const lena: AdminUser = {
      id: 'u-lena', name: 'Lena Brooks', email: 'lena.brooks@example.com', timezone: 'Europe/London',
      role: 'responder', active: true, teams: [{ id: 't-web', name: 'Web', isLead: false }],
    }
    const { calls } = mockApi({
      ...baseRoutes(users),
      'POST /api/admin/users': () => {
        users.push(lena)
        return { status: 201, body: lena }
      },
    })
    renderApp('/admin/users')
    await userEvent.click(await screen.findByRole('link', { name: 'Add user' }))
    expect(await screen.findByRole('heading', { level: 1, name: 'Add user' })).toBeInTheDocument()
    // No role is preselected for a new user (UX-ADM-15).
    for (const r of screen.getAllByRole('radio')) expect(r).not.toBeChecked()
    await userEvent.type(screen.getByLabelText('Name'), 'Lena Brooks')
    await userEvent.type(screen.getByLabelText('Email'), 'lena.brooks@example.com')
    await userEvent.selectOptions(screen.getByLabelText('Time zone'), 'Europe/London')
    await userEvent.click(screen.getByRole('radio', { name: /Responder/ }))
    await userEvent.click(screen.getByRole('checkbox', { name: 'Web' }))
    await userEvent.click(screen.getByRole('button', { name: 'Add user' }))

    expect(calls.find((c) => c.method === 'POST' && c.path === '/api/admin/users')?.body).toEqual({
      name: 'Lena Brooks', email: 'lena.brooks@example.com', timezone: 'Europe/London', role: 'responder', teamIds: ['t-web'],
    })
    const row = (await screen.findByRole('cell', { name: 'Lena Brooks' })).closest('tr')!
    expect(screen.getByRole('status')).toHaveTextContent('Lena Brooks was added.')
    expect(row).toHaveTextContent('Responder')
    expect(row).toHaveTextContent('Europe/London')
    expect(row).toHaveTextContent('Web')
    expect(row).toHaveTextContent('Active')
  })

  it('TC-ADM-027 — user form validation errors are shown next to the field and nothing is stored', async () => {
    mockApi({
      ...baseRoutes(adminUsers),
      'POST /api/admin/users': () => ({
        status: 400,
        body: {
          error: 'Validation failed',
          fields: {
            email: 'Enter a full email address, for example name@example.com',
            timezone: 'Choose a valid time zone',
            role: 'Choose one global role: Admin, Responder or Viewer',
          },
        },
      }),
    })
    renderApp('/admin/users/new')
    await userEvent.type(await screen.findByLabelText('Name'), 'Lena Brooks')
    await userEvent.type(screen.getByLabelText('Email'), 'lena@')
    await userEvent.click(screen.getByRole('button', { name: 'Add user' }))

    const summary = await screen.findByRole('alert')
    expect(summary).toHaveTextContent('3 fields need attention. Nothing was saved.')
    const email = screen.getByLabelText('Email')
    expect(email).toHaveAttribute('aria-invalid', 'true')
    expect(email).toHaveAccessibleDescription('Enter a full email address, for example name@example.com')
    expect(screen.getByLabelText('Time zone')).toHaveAccessibleDescription(/Choose a valid time zone/)
    expect(screen.getByRole('group', { name: /Global role/ })).toHaveAccessibleDescription('Choose one global role: Admin, Responder or Viewer')
    expect(screen.getByRole('heading', { level: 1, name: 'Add user' })).toBeInTheDocument()
  })

  it("TC-ADM-028 — Admin edits a user's role and time zone", async () => {
    const users = adminUsers.map((u) => ({ ...u }))
    const { calls } = mockApi({
      ...baseRoutes(users),
      'PATCH /api/admin/users/u-jordan': (body) => {
        const j = users.find((u) => u.id === 'u-jordan')!
        Object.assign(j, body)
        return j
      },
    })
    renderApp('/admin/users')
    await userEvent.click(await screen.findByRole('link', { name: 'Edit Jordan Lee' }))
    expect(await screen.findByRole('heading', { level: 1, name: 'Edit user — Jordan Lee' })).toBeInTheDocument()
    expect(screen.getByRole('radio', { name: /Viewer/ })).toBeChecked()
    await userEvent.click(screen.getByRole('radio', { name: /Responder/ }))
    await userEvent.selectOptions(screen.getByLabelText('Time zone'), 'America/New_York')
    await userEvent.click(screen.getByRole('button', { name: 'Save changes' }))
    expect(calls.find((c) => c.method === 'PATCH')?.body).toMatchObject({ role: 'responder', timezone: 'America/New_York' })
    const row = (await screen.findByRole('cell', { name: 'Jordan Lee' })).closest('tr')!
    expect(screen.getByRole('status')).toHaveTextContent('Changes to Jordan Lee were saved.')
    expect(row).toHaveTextContent('Responder')
    expect(row).toHaveTextContent('America/New_York')
  })

  it('TC-ADM-029 — Admin deactivates a user after confirming; the user stays listed as Inactive', async () => {
    const users = adminUsers.map((u) => ({ ...u }))
    const { calls } = mockApi({
      ...baseRoutes(users),
      'POST /api/admin/users/u-sam/deactivate': () => {
        const s = users.find((u) => u.id === 'u-sam')!
        s.active = false
        return s
      },
    })
    const view = renderApp('/admin/users/u-sam')
    await userEvent.click(await screen.findByRole('button', { name: 'Deactivate user' }))
    const dialog = await screen.findByRole('dialog', { name: 'Deactivate Sam Ortiz?' })
    expect(dialog).toHaveTextContent('Sam Ortiz will not be able to sign in.')
    // The safe choice has focus first (UX-ADM-01).
    expect(within(dialog).getByRole('button', { name: 'Cancel' })).toHaveFocus()
    expect(calls.some((c) => c.path.endsWith('/deactivate'))).toBe(false)
    await userEvent.click(within(dialog).getByRole('button', { name: 'Deactivate' }))
    await waitFor(() => expect(calls.some((c) => c.path === '/api/admin/users/u-sam/deactivate')).toBe(true))
    const row = (await screen.findByRole('cell', { name: 'Sam Ortiz' })).closest('tr')!
    expect(row).toHaveTextContent('Inactive')
    expect(screen.getByRole('cell', { name: 'Tom Reyes' }).closest('tr')).toHaveTextContent('Inactive')
    view.unmount()

    // Sam's next sign-in attempt lands on sign-in with the deactivated message.
    mockApi({ ...signedOut, 'GET /api/auth/config': () => ({ passwordFallback: false, ssoProtocol: 'oidc' }) })
    renderApp('/sign-in?error=deactivated')
    const alert = await screen.findByRole('alert')
    expect(alert).toHaveTextContent('Your account is deactivated')
    expect(alert).not.toHaveTextContent('Sign-in did not complete')
  })

  it('TC-ADM-059 — role, active state and severity are readable from text and glyphs, not colour alone', async () => {
    mockApi({ ...baseRoutes(adminUsers), 'GET /api/severity-levels': () => severityLevels })
    const view = renderApp('/admin/users')
    const priyaRow = (await screen.findByText('priya.nair@example.com')).closest('tr')!
    expect(priyaRow).toHaveTextContent('★ Admin')
    expect(priyaRow).toHaveTextContent('✓ Active')
    expect(screen.getByText('jordan.lee@example.com').closest('tr')).toHaveTextContent('👁 Viewer')
    expect(screen.getByText('tom.reyes@example.com').closest('tr')).toHaveTextContent('⊘ Inactive')
    expect(screen.getByText('alex.chen@example.com').closest('tr')).toHaveTextContent('⚒ Responder')
    view.unmount()
    renderApp('/admin/severity-levels')
    for (const label of ['◆ SEV1', '▲ SEV2', '● SEV3', '○ SEV4']) {
      expect(await screen.findByText((_, el) => el?.tagName === 'SPAN' && el.textContent === label)).toBeInTheDocument()
    }
  })

  it('signed-out users opening an admin form are sent to sign-in', async () => {
    mockApi({ ...signedOut, 'GET /api/auth/config': () => ({ passwordFallback: false, ssoProtocol: 'oidc' }) })
    renderApp('/admin/users/new')
    await waitFor(() => expect(screen.getByTestId('location')).toHaveTextContent('/sign-in?next=%2Fadmin%2Fusers%2Fnew'))
  })
})
