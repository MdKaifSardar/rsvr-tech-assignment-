import { TICKET_FILTERS, type TicketFilter } from '../types/ticket'

interface FilterBarProps {
  activeFilter: TicketFilter
  counts: Record<TicketFilter, number>
  onFilterChange: (filter: TicketFilter) => void
}

export function FilterBar({
  activeFilter,
  counts,
  onFilterChange,
}: FilterBarProps) {
  return (
    <div
      className="filter-bar"
      role="group"
      aria-label="Filter tickets by status"
    >
      {TICKET_FILTERS.map((filterOption) => {
        const isActive = activeFilter === filterOption
        return (
          <button
            key={filterOption}
            type="button"
            className={`filter-btn ${isActive ? 'is-active' : ''}`}
            aria-pressed={isActive}
            onClick={() => onFilterChange(filterOption)}
          >
            <span>{filterOption}</span>
            <span className="filter-count" aria-hidden="true">
              {counts[filterOption]}
            </span>
          </button>
        )
      })}
    </div>
  )
}
