import type {
  FailedSave,
  Ticket,
  TicketFilter,
  TicketStatus,
} from '../types/ticket'
import { TicketRow } from './TicketRow'

interface TicketListProps {
  tickets: Ticket[]
  activeFilter: TicketFilter
  savingIds: Record<number, boolean>
  failedSaves: Record<number, FailedSave>
  onStatusChange: (ticketId: number, nextStatus: TicketStatus) => void
  onRetry: (ticketId: number) => void
  onResetFilter: () => void
}

export function TicketList({
  tickets,
  activeFilter,
  savingIds,
  failedSaves,
  onStatusChange,
  onRetry,
  onResetFilter,
}: TicketListProps) {
  if (tickets.length === 0) {
    return (
      <div className="empty-state" role="status">
        <p className="empty-state-title">
          No tickets found
          {activeFilter !== 'All' ? ` for "${activeFilter}"` : ''}.
        </p>
        <p className="empty-state-subtitle">
          Try selecting a different status filter to view other tickets.
        </p>
        {activeFilter !== 'All' && (
          <button
            type="button"
            className="secondary-btn"
            onClick={onResetFilter}
          >
            Show all tickets
          </button>
        )}
      </div>
    )
  }

  return (
    <ul className="ticket-list" aria-label="Support tickets">
      {tickets.map((ticket) => (
        <TicketRow
          key={ticket.id}
          ticket={ticket}
          isSaving={Boolean(savingIds[ticket.id])}
          failedSave={failedSaves[ticket.id]}
          onStatusChange={onStatusChange}
          onRetry={onRetry}
        />
      ))}
    </ul>
  )
}
