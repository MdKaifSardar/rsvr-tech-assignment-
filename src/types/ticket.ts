export type TicketStatus = 'Open' | 'In progress' | 'Resolved'

export type TicketFilter = 'All' | TicketStatus

export interface Ticket {
  id: number
  title: string
  status: TicketStatus
}

export interface FailedSave {
  targetStatus: TicketStatus
  message: string
}

export const TICKET_STATUSES: readonly TicketStatus[] = [
  'Open',
  'In progress',
  'Resolved',
]

export const TICKET_FILTERS: readonly TicketFilter[] = [
  'All',
  'Open',
  'In progress',
  'Resolved',
]
