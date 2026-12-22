import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { SeverityOptions } from '@/components/SeverityOptions'
import type { SeverityLevel } from '@/lib/types'
import { mockApi, priya, renderApp, severityLevels, signedInAs } from '@/test/utils'

describe('Severity levels (T-ADM-020, T-ADM-021)', () => {
  it('TC-ADM-039 — Admin edits a severity level', async () => {
    const levels: SeverityLevel[] = severityLevels.map((l) => ({ ...l }))
    const { calls } = mockApi({
      ...signedInAs(priya),
      'GET /api/severity-levels': () => levels,
      'PATCH /api/admin/severity-levels/SEV3': (body) => {
        Object.assign(levels[2], body)
        return levels[2]
      },
    })
    renderApp('/admin/severity-levels')
    await userEvent.click(await screen.findByRole('link', { name: 'Edit SEV3' }))
    const form = await screen.findByRole('form', { name: 'Edit SEV3' })
    const sev3Row = screen.getAllByRole('row').find((r) => r.textContent?.includes('SEV3'))!
    expect(sev3Row).toHaveAttribute('aria-current', 'true')
    const example = within(form).getByLabelText('Example (shown at declaration)')
    await userEvent.clear(example)
    await userEvent.type(example, 'Report export slow for one team')
    await userEvent.click(within(form).getByRole('button', { name: 'Save SEV3' }))
    expect(calls.find((c) => c.method === 'PATCH')?.body).toMatchObject({ example: 'Report export slow for one team' })
    expect(await screen.findByRole('status')).toHaveTextContent('SEV3 was saved.')
    const rows = screen.getAllByRole('row')
    expect(rows.find((r) => r.textContent?.includes('SEV3'))).toHaveTextContent('Report export slow for one team')
    expect(rows.find((r) => r.textContent?.includes('SEV1'))).toHaveTextContent('Checkout unavailable for all users')
    expect(rows.find((r) => r.textContent?.includes('SEV2'))).toHaveTextContent('Payments failing in one region')
    expect(rows.find((r) => r.textContent?.includes('SEV4'))).toHaveTextContent('Internal dashboard broken')
  })

  it('TC-ADM-040 — description and example shown on the declare form for every level', async () => {
    const levels = severityLevels.map((l) => (l.level === 'SEV3' ? { ...l, example: 'Report export slow for one team' } : l))
    let selected = ''
    const view = render(<SeverityOptions levels={levels} value={selected} onChange={(v) => (selected = v)} />)
    const group = screen.getByRole('group', { name: /Severity/ })
    for (const [glyph, l] of [['◆', levels[0]], ['▲', levels[1]], ['●', levels[2]], ['○', levels[3]]] as const) {
      const radio = within(group).getByRole('radio', { name: new RegExp(l.level) })
      const label = radio.closest('label')!
      expect(label).toHaveTextContent(`${glyph} ${l.level}`)
      expect(label).toHaveTextContent(l.definition)
      expect(label).toHaveTextContent(`Example: ${l.example}`)
      await userEvent.click(radio)
      expect(selected).toBe(l.level)
    }
    expect(within(group).getByText('Example: Report export slow for one team')).toBeInTheDocument()
    view.unmount()
  })
})
