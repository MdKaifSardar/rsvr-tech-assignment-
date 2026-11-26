import { useCallback, useEffect, useMemo, useState } from 'react'
import { fetchTickets, updateTicketStatus } from '../api/ticketsApi'
import type {
  FailedSave,
  Ticket,
  TicketFilter,
  TicketStatus,
} from '../types/ticket'

export function useTickets() {
  const [tickets, setTickets] = useState<Ticket[]>([])
  const [filter, setFilter] = useState<TicketFilter>('All')
  const [isLoading, setIsLoading] = useState(true)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [savingIds, setSavingIds] = useState<Record<number, boolean>>({})
  const [failedSaves, setFailedSaves] = useState<Record<number, FailedSave>>({})
  const [announcement, setAnnouncement] = useState('')

  const loadTickets = useCallback(async () => {
    setIsLoading(true)
    setLoadError(null)
    try {
      const data = await fetchTickets()
      setTickets(data)
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Failed to load support tickets.'
      setLoadError(message)
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    let isCancelled = false

    fetchTickets()
      .then((data) => {
        if (!isCancelled) {
          setTickets(data)
        }
      })
      .catch((err) => {
        if (!isCancelled) {
          const message =
            err instanceof Error
              ? err.message
              : 'Failed to load support tickets.'
          setLoadError(message)
        }
      })
      .finally(() => {
        if (!isCancelled) {
          setIsLoading(false)
        }
      })

    return () => {
      isCancelled = true
    }
  }, [])

  const changeTicketStatus = useCallback(
    async (ticketId: number, nextStatus: TicketStatus) => {
      const current = tickets.find((t) => t.id === ticketId)
      if (!current) return

      // Clear any previous failed save for this ticket
      setFailedSaves((prev) => {
        if (!prev[ticketId]) return prev
        const next = { ...prev }
        delete next[ticketId]
        return next
      })

      if (current.status === nextStatus) {
        return
      }

      setSavingIds((prev) => ({ ...prev, [ticketId]: true }))

      try {
        const updated = await updateTicketStatus(ticketId, nextStatus)
        setTickets((prev) =>
          prev.map((ticket) => (ticket.id === ticketId ? updated : ticket)),
        )
        setAnnouncement(
          `Ticket #${ticketId} status updated to ${updated.status}.`,
        )
      } catch (err) {
        const message =
          err instanceof Error ? err.message : 'Failed to save status change.'
        setFailedSaves((prev) => ({
          ...prev,
          [ticketId]: { targetStatus: nextStatus, message },
        }))
      } finally {
        setSavingIds((prev) => {
          const next = { ...prev }
          delete next[ticketId]
          return next
        })
      }
    },
    [tickets],
  )

  const retryTicketStatus = useCallback(
    async (ticketId: number) => {
      const failed = failedSaves[ticketId]
      if (!failed) return
      await changeTicketStatus(ticketId, failed.targetStatus)
    },
    [failedSaves, changeTicketStatus],
  )

  const filteredTickets = useMemo(() => {
    if (filter === 'All') return tickets
    return tickets.filter((ticket) => ticket.status === filter)
  }, [tickets, filter])

  const statusCounts = useMemo<Record<TicketFilter, number>>(() => {
    const counts: Record<TicketFilter, number> = {
      All: tickets.length,
      Open: 0,
      'In progress': 0,
      Resolved: 0,
    }
    for (const ticket of tickets) {
      counts[ticket.status] += 1
    }
    return counts
  }, [tickets])

  return {
    tickets,
    filteredTickets,
    filter,
    setFilter,
    statusCounts,
    isLoading,
    loadError,
    savingIds,
    failedSaves,
    announcement,
    reloadTickets: loadTickets,
    changeTicketStatus,
    retryTicketStatus,
  }
}
