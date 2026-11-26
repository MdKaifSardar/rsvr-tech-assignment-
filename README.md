# Support Ticket Dashboard

A small, accessible React + TypeScript support ticket dashboard built for the RSVR Technologies ReactJS Development internship assignment.

## Features

- **Mock Asynchronous API** (`src/api/ticketsApi.ts`): Loads the three starting tickets (`#101`, `#102`, `#103`) asynchronously with a loading state and handles async status updates.
- **Status Filtering & Empty State** (`src/components/FilterBar.tsx`, `src/components/TicketList.tsx`): Filter by `All`, `Open`, `In progress`, or `Resolved`, with a clear empty-state message and quick reset when a filter has no matching tickets.
- **Inline Status Updates & Keyboard Accessibility**: Native `<button>` and `<select>` controls with explicit `<label>`s, `aria-pressed`, `role="alert"`, `aria-live="polite"` announcements, and visible `:focus-visible` outlines.
- **Predictable Failure, Rollback & Retry**: On a failed save, the ticket continues displaying its **last successfully saved status**, surfaces an inline error with a **Retry** button, and updates both the ticket and active filter once the retry succeeds.

## Getting Started

### Prerequisites

- Node.js 18+ (tested with Node 22)
- npm 9+

### Run Locally

```bash
npm install
npm run dev
```

Open the local URL printed by Vite (typically `http://localhost:5173`).

### Run Tests & Build

```bash
npm test
npm run lint
npm run build
```

## How to Reproduce the Failed Save

The mock API (`src/api/ticketsApi.ts`) intentionally fails the **very first save attempt** in each fresh session (`shouldFailNextSave = true`), then succeeds on subsequent attempts.

1. Start the app (`npm run dev`) and wait for the loading indicator to finish.
2. You will see the three starting tickets (`#101`, `#102`, `#103`).
3. On any ticket (for example, `#101 Invoice PDF fails to download`), change its status dropdown from `Open` to `Resolved` (or `In progress`).
4. **Observed result:**
   - After a short async delay, an inline error banner appears: *"Could not update status to **Resolved**. Network error: unable to save status change."*
   - The ticket's status badge and dropdown **remain on `Open`** (the last successfully saved status).

## How to Verify the Retry (and Filter Sync)

1. To also verify filter synchronization, select the **`Open`** filter before or after triggering the failed save on `#101` (with target `Resolved`).
2. Tab to or click the **Retry** button inside the error banner on `#101`.
3. **Observed result:**
   - The error banner clears, `#101` updates to `Resolved`, and if the **`Open`** filter is active, `#101` leaves the `Open` view and the empty-state message (*"No tickets found for "Open"."*) appears.
   - Switching to **`All`** or **`Resolved`** shows `#101` with its updated `Resolved` status.

## Architecture Notes

- `src/types/ticket.ts`: Shared TypeScript types and status constants.
- `src/api/ticketsApi.ts`: In-memory mock async API with deterministic first-save failure and `resetMockApi()` for tests.
- `src/hooks/useTickets.ts`: Encapsulates loading, filtering, saving, error tracking (`failedSaves`), and retry logic without over-engineering.
- `src/components/`: Small, focused presentational components (`FilterBar`, `TicketList`, `TicketRow`).

## AI Tool Usage & Verification

- **What AI was used for:** Drafting initial component/test boilerplate and CSS layout structure.
- **What I checked myself:** Verified the state separation between persisted `tickets` and `failedSaves` so failed updates never leave optimistic/unsaved statuses visible, tested keyboard-only navigation (`Tab`, `Arrow` keys, `Enter`/`Space`), and ran `npm test`, `npm run lint`, and `npm run build`.
