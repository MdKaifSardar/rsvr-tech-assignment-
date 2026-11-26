import './App.css'
import { FilterBar } from './components/FilterBar'
import { TicketList } from './components/TicketList'
import { useTickets } from './hooks/useTickets'

export function App() {
  const {
    filteredTickets,
    filter,
    setFilter,
    statusCounts,
    isLoading,
    loadError,
    savingIds,
    failedSaves,
    announcement,
    reloadTickets,
    changeTicketStatus,
    retryTicketStatus,
  } = useTickets()

  return (
    <div className="page">
      <main className="dashboard" aria-labelledby="dashboard-title">
        <header className="dashboard-header">
          <div>
            <h1 id="dashboard-title">Support Ticket Dashboard</h1>
            <p className="dashboard-subtitle">
              Track ticket statuses, filter by state, and retry failed updates.
            </p>
          </div>
        </header>

        <div className="sr-only" aria-live="polite">
          {announcement}
        </div>

        {isLoading ? (
          <div className="loading-state" role="status" aria-live="polite">
            <span className="spinner" aria-hidden="true" />
            <span>Loading support tickets...</span>
          </div>
        ) : loadError ? (
          <div className="error-state" role="alert">
            <p>{loadError}</p>
            <button
              type="button"
              className="retry-btn"
              onClick={() => void reloadTickets()}
            >
              Retry loading
            </button>
          </div>
        ) : (
          <>
            <FilterBar
              activeFilter={filter}
              counts={statusCounts}
              onFilterChange={setFilter}
            />
            <TicketList
              tickets={filteredTickets}
              activeFilter={filter}
              savingIds={savingIds}
              failedSaves={failedSaves}
              onStatusChange={(id, status) => void changeTicketStatus(id, status)}
              onRetry={(id) => void retryTicketStatus(id)}
              onResetFilter={() => setFilter('All')}
            />
          </>
        )}
      </main>
    </div>
  )
}

export default App
