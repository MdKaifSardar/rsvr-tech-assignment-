import {
  TICKET_STATUSES,
  type FailedSave,
  type Ticket,
  type TicketStatus,
} from '../types/ticket'

interface TicketRowProps {
  ticket: Ticket
  isSaving: boolean
  failedSave?: FailedSave
  onStatusChange: (ticketId: number, nextStatus: TicketStatus) => void
  onRetry: (ticketId: number) => void
}

function getStatusClassName(status: TicketStatus): string {
  switch (status) {
    case 'Open':
      return 'status-badge status-open'
    case 'In progress':
      return 'status-badge status-in-progress'
    case 'Resolved':
      return 'status-badge status-resolved'
  }
}

export function TicketRow({
  ticket,
  isSaving,
  failedSave,
  onStatusChange,
  onRetry,
}: TicketRowProps) {
  const selectId = `ticket-status-${ticket.id}`

  return (
    <li className="ticket-card">
      <div className="ticket-main">
        <div className="ticket-info">
          <span className="ticket-id">#{ticket.id}</span>
          <h2 className="ticket-title">{ticket.title}</h2>
        </div>

        <div className="ticket-controls">
          <span className={getStatusClassName(ticket.status)}>
            {ticket.status}
          </span>

          <div className="select-wrapper">
            <label htmlFor={selectId} className="sr-only">
              Change status for ticket #{ticket.id}: {ticket.title}
            </label>
            <select
              id={selectId}
              className="status-select"
              value={ticket.status}
              disabled={isSaving}
              onChange={(event) =>
                onStatusChange(ticket.id, event.target.value as TicketStatus)
              }
            >
              {TICKET_STATUSES.map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>
            {isSaving && (
              <span className="saving-indicator" role="status">
                Saving...
              </span>
            )}
          </div>
        </div>
      </div>

      {failedSave && (
        <div className="ticket-error" role="alert">
          <p className="ticket-error-text">
            Could not update status to <strong>{failedSave.targetStatus}</strong>.{' '}
            {failedSave.message}
          </p>
          <button
            type="button"
            className="retry-btn"
            disabled={isSaving}
            aria-label={`Retry updating ticket #${ticket.id} to ${failedSave.targetStatus}`}
            onClick={() => onRetry(ticket.id)}
          >
            Retry
          </button>
        </div>
      )}
    </li>
  )
}
