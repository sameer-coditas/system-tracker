import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { mockApi, renderApp, signedOut } from '@/test/utils'

const config = (passwordFallback: boolean) => ({
  'GET /api/auth/config': () => ({ passwordFallback, ssoProtocol: 'oidc' }),
})

describe('Sign-in screen (T-ADM-016)', () => {
  it('TC-ADM-001 — Sign in with SSO starts the SSO flow and keeps the requested page', async () => {
    mockApi({ ...signedOut, ...config(false) })
    renderApp('/sign-in?next=%2Fincidents%2FINC-2026-0042')
    const sso = await screen.findByRole('link', { name: 'Sign in with SSO' })
    expect(sso).toHaveAttribute('href', '/api/auth/sso/start?next=%2Fincidents%2FINC-2026-0042')
  })

  it('TC-ADM-003 — SSO cancelled or failed shows a plain error', async () => {
    mockApi({ ...signedOut, ...config(false) })
    renderApp('/sign-in?error=sso_failed')
    const alert = await screen.findByRole('alert')
    expect(alert).toHaveTextContent('Sign-in did not complete.')
    expect(alert).toHaveTextContent('Try again.')
    expect(screen.getByRole('link', { name: 'Sign in with SSO' })).toBeInTheDocument()
  })

  it('TC-ADM-005 — email+password form shown when the fallback is enabled, and signs in', async () => {
    const { calls } = mockApi({
      ...signedOut,
      ...config(true),
      'POST /api/auth/password': () => ({
        user: { id: 'u-sam', name: 'Sam Ortiz', email: 'sam.ortiz@example.com', role: 'responder', timezone: 'Asia/Kolkata' },
      }),
    })
    renderApp('/sign-in?next=%2Fincidents')
    expect(await screen.findByRole('link', { name: 'Sign in with SSO' })).toBeInTheDocument()
    const email = await screen.findByLabelText('Work email')
    const password = screen.getByLabelText('Password')
    expect(email).toHaveAttribute('autocomplete', 'username')
    expect(password).toHaveAttribute('autocomplete', 'current-password')
    await userEvent.type(email, 'sam.ortiz@example.com')
    await userEvent.type(password, 'correct-horse')
    await userEvent.click(screen.getByRole('button', { name: 'Sign in' }))
    await waitFor(() => expect(screen.getByTestId('location')).toHaveTextContent('/incidents'))
    expect(calls.find((c) => c.path === '/api/auth/password')?.body).toEqual({
      email: 'sam.ortiz@example.com',
      password: 'correct-horse',
      next: '/incidents',
    })
    expect(await screen.findByText('Sam Ortiz')).toBeInTheDocument()
  })

  it('TC-ADM-006 — SSO only when the fallback is disabled', async () => {
    mockApi({ ...signedOut, ...config(false) })
    renderApp('/sign-in')
    expect(await screen.findByRole('link', { name: 'Sign in with SSO' })).toBeInTheDocument()
    expect(screen.queryByLabelText('Work email')).not.toBeInTheDocument()
    expect(screen.queryByLabelText('Password')).not.toBeInTheDocument()
  })

  it('TC-ADM-007 — wrong password and unknown email give the same generic message', async () => {
    mockApi({
      ...signedOut,
      ...config(true),
      'POST /api/auth/password': () => ({ status: 401, body: { error: 'Email or password is not correct.' } }),
    })
    renderApp('/sign-in')
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
    for (const email of ['sam.ortiz@example.com', 'nobody@example.com']) {
      const emailInput = await screen.findByLabelText('Work email')
      await userEvent.clear(emailInput)
      await userEvent.type(emailInput, email)
      await userEvent.clear(screen.getByLabelText('Password'))
      await userEvent.type(screen.getByLabelText('Password'), 'wrong')
      await userEvent.click(screen.getByRole('button', { name: 'Sign in' }))
      const alert = await screen.findByRole('alert')
      expect(alert).toHaveTextContent('Email or password is not correct.')
      expect(screen.getByLabelText('Work email')).toHaveAttribute('aria-describedby', alert.id)
    }
    expect(screen.getByTestId('location')).toHaveTextContent('/sign-in')
  })
})
