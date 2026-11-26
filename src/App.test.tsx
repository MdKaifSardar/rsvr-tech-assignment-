import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it } from 'vitest'
import { App } from './App'
import { resetMockApi } from './api/ticketsApi'

describe('Support Ticket Dashboard', () => {
  beforeEach(() => {
    resetMockApi()
  })

  it('shows loading state initially and then renders the three starting tickets', async () => {
    render(<App />)

    expect(screen.getByText(/loading support tickets/i)).toBeInTheDocument()

    expect(
      await screen.findByText('Invoice PDF fails to download'),
    ).toBeInTheDocument()
    expect(screen.getByText('Update billing contact')).toBeInTheDocument()
    expect(screen.getByText('Duplicate confirmation email')).toBeInTheDocument()
  })

  it('filters tickets by status and shows an empty state when no tickets match', async () => {
    const user = userEvent.setup()
    render(<App />)

    await screen.findByText('Invoice PDF fails to download')

    // Filter by Open -> only #101 should be visible
    await user.click(screen.getByRole('button', { name: /open/i }))
    expect(screen.getByText('Invoice PDF fails to download')).toBeInTheDocument()
    expect(screen.queryByText('Update billing contact')).not.toBeInTheDocument()

    // Trigger first save (fails predictably), then retry (succeeds) to move #101 to Resolved
    const select = screen.getByLabelText(/change status for ticket #101/i)
    await user.selectOptions(select, 'Resolved')

    const retryBtn = await screen.findByRole('button', {
      name: /retry updating ticket #101 to resolved/i,
    })
    await user.click(retryBtn)

    // #101 is now Resolved, so the "Open" filter should show the empty state
    expect(
      await screen.findByText(/no tickets found for "Open"/i),
    ).toBeInTheDocument()

    // Clicking "Show all tickets" restores the full list with #101 updated
    await user.click(screen.getByRole('button', { name: /show all tickets/i }))
    expect(screen.getByText('Invoice PDF fails to download')).toBeInTheDocument()
    expect(
      screen.getByLabelText(/change status for ticket #101/i),
    ).toHaveValue('Resolved')
  })

  it('fails the first save predictably, keeps the last saved status visible, and succeeds on retry', async () => {
    const user = userEvent.setup()
    render(<App />)

    await screen.findByText('Invoice PDF fails to download')

    const ticketCard = screen
      .getByText('Invoice PDF fails to download')
      .closest('li')
    expect(ticketCard).not.toBeNull()
    const card = within(ticketCard!)

    const select = card.getByLabelText(/change status for ticket #101/i)
    expect(select).toHaveValue('Open')

    // First save attempt fails
    await user.selectOptions(select, 'In progress')

    const alert = await card.findByRole('alert')
    expect(alert).toHaveTextContent(/could not update status to in progress/i)

    // Last successfully saved status remains visible in both badge and select
    expect(select).toHaveValue('Open')
    expect(card.getByText('Open', { selector: 'span' })).toBeInTheDocument()

    // Retry succeeds and updates the ticket status
    const retryBtn = card.getByRole('button', {
      name: /retry updating ticket #101 to in progress/i,
    })
    await user.click(retryBtn)

    await waitFor(() => {
      expect(select).toHaveValue('In progress')
    })
    expect(card.queryByRole('alert')).not.toBeInTheDocument()
    expect(
      card.getByText('In progress', { selector: 'span' }),
    ).toBeInTheDocument()
  })
})
