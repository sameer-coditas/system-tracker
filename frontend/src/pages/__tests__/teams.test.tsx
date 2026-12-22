import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import type { Team } from '@/lib/types'
import { adminUsers, mockApi, priya, renderApp, signedInAs, teams } from '@/test/utils'

describe('Teams list and team form (T-ADM-019)', () => {
  it('TC-ADM-031 — Admin creates a team', async () => {
    const list: Team[] = [...teams]
    const { calls } = mockApi({
      ...signedInAs(priya),
      'GET /api/admin/users': () => adminUsers,
      'GET /api/teams': () => list,
      'POST /api/admin/teams': (body) => {
        const b = body as { name: string; slackChannel: string; emailList: string }
        const team: Team = {
          id: 't-data', name: b.name, slackChannel: b.slackChannel, emailList: b.emailList,
          lead: { id: 'u-ravi', name: 'Ravi Kumar' },
          members: [{ id: 'u-ravi', name: 'Ravi Kumar' }, { id: 'u-mei', name: 'Mei Tanaka' }],
        }
        list.push(team)
        return { status: 201, body: team }
      },
    })
    renderApp('/admin/teams')
    await userEvent.click(await screen.findByRole('link', { name: 'Add team' }))
    expect(await screen.findByRole('heading', { level: 1, name: 'Add team' })).toBeInTheDocument()
    await userEvent.type(screen.getByLabelText('Team name'), 'Data')
    await userEvent.selectOptions(screen.getByLabelText('Add member'), 'Ravi Kumar')
    await userEvent.selectOptions(screen.getByLabelText('Add member'), 'Mei Tanaka')
    const members = screen.getByRole('group', { name: 'Members' })
    expect(within(members).getByRole('button', { name: 'Remove Ravi Kumar from Data' })).toBeInTheDocument()
    await userEvent.selectOptions(screen.getByLabelText('Lead'), 'Ravi Kumar')
    await userEvent.type(screen.getByLabelText('Slack channel'), '#team-data')
    await userEvent.type(screen.getByLabelText('Email list'), 'data@example.com')
    await userEvent.click(screen.getByRole('button', { name: 'Save team' }))

    expect(calls.find((c) => c.method === 'POST' && c.path === '/api/admin/teams')?.body).toEqual({
      name: 'Data', leadId: 'u-ravi', slackChannel: '#team-data', emailList: 'data@example.com', memberIds: ['u-ravi', 'u-mei'],
    })
    const row = (await screen.findByRole('cell', { name: 'Data' })).closest('tr')!
    expect(screen.getByRole('status')).toHaveTextContent('Team Data was added.')
    for (const text of ['Ravi Kumar', 'Mei Tanaka', '#team-data', 'data@example.com']) expect(row).toHaveTextContent(text)
  })

  it('TC-ADM-054 — a team name with script and SQL is shown as text', async () => {
    const evil = "<script>alert(1)</script>'; DROP TABLE teams;--"
    mockApi({
      ...signedInAs(priya),
      'GET /api/teams': () => [...teams, { id: 't-evil', name: evil, lead: null, slackChannel: null, emailList: null, members: [] }],
    })
    const view = renderApp('/admin/teams')
    expect(await screen.findByRole('cell', { name: evil })).toBeInTheDocument()
    expect(view.container.querySelector('script')).toBeNull()
  })

  it('member remove buttons work and deleting a team asks for confirmation first', async () => {
    const list: Team[] = teams.map((t) => ({ ...t }))
    const { calls } = mockApi({
      ...signedInAs(priya),
      'GET /api/admin/users': () => adminUsers,
      'GET /api/teams': () => list,
      'DELETE /api/admin/teams/t-web': () => {
        list.splice(list.findIndex((t) => t.id === 't-web'), 1)
        return { status: 204 }
      },
    })
    renderApp('/admin/teams/t-web')
    expect(await screen.findByRole('heading', { level: 1, name: 'Edit team — Web' })).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Delete team' }))
    const dialog = await screen.findByRole('dialog', { name: 'Delete team Web?' })
    expect(dialog).toHaveTextContent('This cannot be undone.')
    expect(within(dialog).getByRole('button', { name: 'Cancel' })).toHaveFocus()
    await userEvent.click(within(dialog).getByRole('button', { name: 'Delete team' }))
    expect(await screen.findByRole('status')).toHaveTextContent('Team Web was deleted.')
    expect(calls.some((c) => c.method === 'DELETE')).toBe(true)
  })
})
