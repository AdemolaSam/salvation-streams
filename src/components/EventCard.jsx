import { MapPin } from 'lucide-react'
import { brand } from '../data/siteContent'
import { dayOf, monthOf } from '../lib/dates'
import Button from './Button'
import Card from './Card'
import SmartImage from './SmartImage'

export default function EventCard({ event: e, past = false }) {
  return (
    <Card className="group overflow-hidden h-full flex flex-col">
      <div className="h-48 relative overflow-hidden">
        <SmartImage src={e.image} alt={`${e.title} in ${e.city}, ${e.country}`} className="w-full h-full transition-transform duration-700 ease-enter group-hover:scale-110" />
        <div className="absolute inset-0 bg-gradient-to-t from-navy/50 to-transparent" />
        <span className="absolute top-4 left-4 bg-primary text-white text-xs font-heading font-semibold px-2.5 py-1 rounded-full">
          {e.type}
        </span>
        <div className="absolute top-4 right-4 bg-surface-container-high rounded-lg px-3 py-1.5 text-center shadow-sm">
          <div className="font-heading font-bold text-primary leading-none">{dayOf(e.start_date)}</div>
          <div className="text-[10px] font-semibold uppercase text-ink-muted">{monthOf(e.start_date)}</div>
        </div>
      </div>
      <div className="p-6 flex flex-col flex-grow">
        <div className="flex items-center gap-1.5 text-ink-muted text-sm mb-2">
          <MapPin size={14} /> {e.city}, {e.country}
        </div>
        <h3 className="font-bold text-lg mb-3">{e.title}</h3>
        <p className="text-ink-muted text-sm mb-6 flex-grow">{e.description}</p>
        {!past && (
          <div className="flex gap-3 mt-auto">
            {e.rsvp_url && (
              <Button href={e.rsvp_url} target="_blank" rel="noreferrer" variant="primary" className="flex-1 px-4 py-2.5 text-sm">RSVP</Button>
            )}
            <Button href="#" variant="outline" className="flex-1 px-4 py-2.5 text-sm">
              Book {brand.pastorName.split(' ').slice(-1)}
            </Button>
          </div>
        )}
      </div>
    </Card>
  )
}
