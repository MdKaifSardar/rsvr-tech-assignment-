import type { Ticket, TicketStatus } from '../types/ticket'

const INITIAL_TICKETS: readonly Ticket[] = [
  { id: 101, title: 'Invoice PDF fails to download', status: 'Open' },
  { id: 102, title: 'Update billing contact', status: 'In progress' },
  { id: 103, title: 'Duplicate confirmation email', status: 'Resolved' },
]

let ticketsStore: Ticket[] = INITIAL_TICKETS.map((ticket) => ({ ...ticket }))

// Predictably fail the very first save attempt so reviewers can reproduce
// error handling and retry behavior on every fresh session.
let shouldFailNextSave = true

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

/**
 * Fetches the current list of support tickets asynchronously.
 */
export async function fetchTickets(delayMs = 450): Promise<Ticket[]> {
  await delay(delayMs)
  return ticketsStore.map((ticket) => ({ ...ticket }))
}

/**
 * Updates a ticket's status asynchronously.
 * The first save attempt in a session fails predictably; retries succeed.
 */
export async function updateTicketStatus(
  id: number,
  nextStatus: TicketStatus,
  delayMs = 350,
): Promise<Ticket> {
  await delay(delayMs)

  if (shouldFailNextSave) {
    shouldFailNextSave = false
    throw new Error('Network error: unable to save status change.')
  }

  const index = ticketsStore.findIndex((ticket) => ticket.id === id)
  if (index === -1) {
    throw new Error(`Ticket #${id} not found.`)
  }

  const updated: Ticket = { ...ticketsStore[index], status: nextStatus }
  ticketsStore[index] = updated
  return { ...updated }
}

/**
 * Resets the in-memory mock store and failure flag (used in tests).
 */
export function resetMockApi(): void {
  ticketsStore = INITIAL_TICKETS.map((ticket) => ({ ...ticket }))
  shouldFailNextSave = true
}
