import assert from 'node:assert/strict'
import { test } from 'node:test'
import { dayOf, formatDate, monthOf, splitEvents } from '../src/lib/dates.js'

test('formats the stored day whatever the time zone', () => {
  assert.equal(`${dayOf('2026-09-02')} ${monthOf('2026-09-02')}`, '02 Sep')
  assert.equal(formatDate('2026-10-01'), 'October 1, 2026')
})

test('keeps an event upcoming until its last day is over', () => {
  const events = [
    { id: 'later', start_date: '2027-03-01' },
    { id: 'today', start_date: '2027-01-10' },
    { id: 'running', start_date: '2027-01-08', end_date: '2027-01-11' },
    { id: 'over', start_date: '2027-01-09' },
  ]
  const { upcoming, past } = splitEvents(events, '2027-01-10')
  assert.deepEqual(upcoming.map((e) => e.id), ['running', 'today', 'later'])
  assert.deepEqual(past.map((e) => e.id), ['over'])
})
