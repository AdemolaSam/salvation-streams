// Dates are stored as YYYY-MM-DD with no time, so format them in UTC. Otherwise
// visitors west of Greenwich would see the day before.
const format = (iso, options) =>
  new Intl.DateTimeFormat('en-US', { ...options, timeZone: 'UTC' }).format(new Date(`${iso}T00:00:00Z`))

export const dayOf = (iso) => iso.slice(8)
export const monthOf = (iso) => format(iso, { month: 'short' })
export const formatDate = (iso) => format(iso, { month: 'long', day: 'numeric', year: 'numeric' })

/** Today in the visitor's own time zone, as YYYY-MM-DD. */
function today() {
  const d = new Date()
  return [d.getFullYear(), d.getMonth() + 1, d.getDate()].map((n) => String(n).padStart(2, '0')).join('-')
}

/** Expects events newest first. Upcoming come back soonest first, past most recent first. */
export function splitEvents(events, now = today()) {
  const isUpcoming = (e) => (e.end_date || e.start_date) >= now
  return {
    upcoming: events.filter(isUpcoming).reverse(),
    past: events.filter((e) => !isUpcoming(e)),
  }
}
