import { useCallback, useEffect, useRef, useState } from 'react'
import { Link, Navigate, useParams } from 'react-router-dom'
import { contentTypes } from '../../shared/contentTypes'
import { settings } from '../../shared/settings'
import { brand } from '../data/siteContent'
import { api } from './api'
import ContentSection from './ContentSection'
import SettingsForm from './SettingsForm'
import SitePhotos from './SitePhotos'

const sections = [
  ...Object.entries(contentTypes).map(([id, { label }]) => ({ id, label })),
  { id: 'photos', label: 'Site photos' },
  ...Object.entries(settings).map(([id, { label }]) => ({ id, label })),
]

export default function AdminApp() {
  const { section = 'events' } = useParams()
  const [email, setEmail] = useState('')
  const dirty = useRef(false)

  const onDirtyChange = useCallback((value) => {
    dirty.current = value
  }, [])
  const confirmLeave = () => !dirty.current || window.confirm('Leave without saving your changes?')

  useEffect(() => {
    document.title = `Admin | ${brand.name}`
    const robots = document.createElement('meta')
    robots.name = 'robots'
    robots.content = 'noindex'
    document.head.append(robots)
    // Each section reports its own sign-in problems, so a failure here needs no message.
    api.get('me').then((me) => setEmail(me.email), () => {})
    return () => robots.remove()
  }, [])

  if (!sections.some((s) => s.id === section)) return <Navigate to="/admin" replace />

  return (
    <div className="min-h-screen bg-surface">
      <header className="border-b border-white/10 bg-surface-container">
        <div className="max-w-container mx-auto px-4 md:px-10">
          <div className="flex items-center justify-between gap-4 py-4">
            <img src={brand.logo} alt={brand.name} width="617" height="160" className="h-9 w-auto" />
            <div className="flex items-center gap-4 text-sm min-w-0">
              <span className="hidden sm:block truncate text-ink-muted">{email}</span>
              <a href="/" target="_blank" rel="noreferrer" className="shrink-0 hover:text-primary">View site</a>
              <a href="/cdn-cgi/access/logout" className="shrink-0 hover:text-primary">Sign out</a>
            </div>
          </div>
          <nav aria-label="Admin sections" className="flex gap-1 overflow-x-auto no-scrollbar">
            {sections.map((s) => (
              <Link
                key={s.id}
                to={`/admin/${s.id}`}
                aria-current={s.id === section ? 'page' : undefined}
                onClick={(e) => {
                  if (s.id === section || !confirmLeave()) e.preventDefault()
                }}
                className={`shrink-0 border-b-2 px-3 py-3 text-sm font-semibold transition-colors ${
                  s.id === section ? 'border-primary text-ink' : 'border-transparent text-ink-muted hover:text-ink'
                }`}
              >
                {s.label}
              </Link>
            ))}
          </nav>
        </div>
      </header>
      <main className="max-w-container mx-auto px-4 md:px-10 py-8">
        {section === 'photos' && <SitePhotos />}
        {Object.hasOwn(settings, section) && <SettingsForm key={section} name={section} onDirtyChange={onDirtyChange} />}
        {Object.hasOwn(contentTypes, section) && (
          <ContentSection key={section} type={section} confirmLeave={confirmLeave} onDirtyChange={onDirtyChange} />
        )}
      </main>
    </div>
  )
}
