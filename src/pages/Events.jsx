import { useState } from 'react'
import { SlidersHorizontal } from 'lucide-react'
import Section from '../components/Section'
import Reveal from '../components/Reveal'
import SitePhoto from '../components/SitePhoto'
import EventCard from '../components/EventCard'
import { CardSkeletons, LoadError } from '../components/ContentStatus'
import { useContent } from '../data/ContentProvider'
import { splitEvents } from '../lib/dates'
import { contentTypes } from '../../shared/contentTypes'

const activityTypes = ['All Types', ...contentTypes.events.fields.find((f) => f.name === 'type').options]

function EventGrid({ events, past }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
      {events.map((e, i) => (
        <Reveal key={e.id} delay={(i % 3) * 90} className="h-full">
          <EventCard event={e} past={past} />
        </Reveal>
      ))}
    </div>
  )
}

export default function Events() {
  const { status, events } = useContent()
  const [country, setCountry] = useState('All Countries')
  const [type, setType] = useState('All Types')

  const countries = ['All Countries', ...new Set(events.map((e) => e.country))]
  const filtered = events.filter(
    (e) => (country === 'All Countries' || e.country === country) && (type === 'All Types' || e.type === type),
  )
  const { upcoming, past } = splitEvents(filtered)

  return (
    <>
      <section className="relative min-h-[420px] flex items-center overflow-hidden">
        <SitePhoto
          slot="events-header"
          alt="Large outdoor crusade gathering at dusk"
          className="absolute inset-0 w-full h-full scale-105"
        />
        <div className="absolute inset-0 bg-navy/80" />
        <div className="absolute inset-0 bg-grid-dark opacity-70" aria-hidden="true" />
        <div className="absolute -bottom-32 -right-16 w-[26rem] h-[26rem] bg-primary/30 blur-3xl rounded-full pointer-events-none" aria-hidden="true" />
        <div className="relative z-10 max-w-container mx-auto px-4 md:px-10 text-center w-full">
          <p className="font-heading text-xs md:text-sm font-semibold uppercase tracking-[0.24em] text-secondary mb-5 animate-fade-up">
            Missions &amp; Gatherings
          </p>
          <h1 className="text-white text-4xl md:text-6xl font-bold mb-4 animate-fade-up" style={{ animationDelay: '80ms' }}>
            Global Missions &amp; Events
          </h1>
          <p className="text-white/85 text-lg max-w-2xl mx-auto animate-fade-up" style={{ animationDelay: '160ms' }}>
            Join us across the globe as we bring hope, healing, and the message of living water to communities in
            need. Find an upcoming event near you.
          </p>
        </div>
      </section>

      {/* Filters */}
      <div className="bg-surface-container border-b border-white/15">
        <div className="max-w-container mx-auto px-4 md:px-10 py-6 flex flex-wrap items-end gap-4">
          <div className="flex flex-col gap-1">
            <label className="text-xs font-heading font-semibold text-ink-muted uppercase" htmlFor="country">Country</label>
            <select
              id="country"
              value={country}
              onChange={(e) => setCountry(e.target.value)}
              className="bg-surface-container text-ink border border-white/15 rounded-lg px-3 py-2 text-sm min-w-[180px] transition-colors focus:border-primary"
            >
              {countries.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          <div className="flex flex-col gap-1">
            <label className="text-xs font-heading font-semibold text-ink-muted uppercase" htmlFor="type">Activity Type</label>
            <select
              id="type"
              value={type}
              onChange={(e) => setType(e.target.value)}
              className="bg-surface-container text-ink border border-white/15 rounded-lg px-3 py-2 text-sm min-w-[180px] transition-colors focus:border-primary"
            >
              {activityTypes.map((t) => <option key={t} value={t}>{t}</option>)}
            </select>
          </div>
          <div className="flex items-center gap-2 text-primary font-heading font-semibold text-sm ml-auto">
            <SlidersHorizontal size={16} />
            {status === 'ready' && `${filtered.length} event${filtered.length !== 1 ? 's' : ''} found`}
          </div>
        </div>
      </div>

      <Section className="bg-surface">
        <span className="eyebrow mb-3">Get Involved</span>
        <h2 className="text-3xl md:text-5xl font-bold mb-2">Upcoming Events</h2>
        <p className="text-ink-muted text-lg mb-10">Join our mission in the coming months.</p>

        {status === 'loading' && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6"><CardSkeletons count={3} /></div>
        )}
        {status === 'error' && <LoadError what="events" />}
        {status === 'ready' && upcoming.length === 0 && (
          <p className="text-ink-muted">
            {filtered.length < events.length ? 'No upcoming events match your filters.' : 'No upcoming events right now. Check back soon.'}
          </p>
        )}
        <EventGrid events={upcoming} />
      </Section>

      {past.length > 0 && (
        <Section className="bg-surface-container">
          <h2 className="text-3xl md:text-4xl font-bold mb-10">Past Events</h2>
          <EventGrid events={past} past />
        </Section>
      )}
    </>
  )
}
