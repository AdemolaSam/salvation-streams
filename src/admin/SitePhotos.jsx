import { useEffect, useState } from 'react'
import { imageSlots } from '../../shared/imageSlots'
import Button from '../components/Button'
import { defaultPhotos } from '../data/sitePhotos'
import { api } from './api'
import { ErrorNotice, inputClass, PhotoPicker } from './ui'
import { uploadPhoto } from './uploadPhoto'

function PhotoCard({ slot, photo, onChange }) {
  const [alt, setAlt] = useState(photo?.alt ?? '')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(null)
  const [notice, setNotice] = useState('')

  const run = async (action, message) => {
    setBusy(true)
    setError(null)
    setNotice('')
    try {
      const saved = await action()
      onChange(slot.id, saved)
      setAlt(saved?.alt ?? '')
      setNotice(message)
    } catch (e) {
      setError(e)
    } finally {
      setBusy(false)
    }
  }

  // A new photo needs its own description, so the old one is not carried over.
  const replace = (file) =>
    run(async () => api.update(`photos/${slot.id}`, { image_key: await uploadPhoto(file), alt: '' }), 'Photo replaced.')
  const saveAlt = () => run(() => api.update(`photos/${slot.id}`, { image_key: photo.image_key, alt }), 'Description saved.')
  const reset = () => {
    if (window.confirm(`Go back to the original photo for "${slot.label}"? Your uploaded photo will be deleted.`)) {
      run(() => api.remove(`photos/${slot.id}`), 'Original photo restored.')
    }
  }

  const altId = `alt-${slot.id}`
  return (
    <li className="flex flex-col rounded-card border border-white/10 bg-surface-container overflow-hidden">
      <img src={photo ? `/media/${photo.image_key}` : defaultPhotos[slot.id]} alt={photo?.alt || slot.label} loading="lazy" className="h-44 w-full object-cover" />
      <div className="flex flex-col gap-4 p-4 flex-1">
        <div>
          <h2 className="font-body text-base font-semibold tracking-normal">{slot.label}</h2>
          <p className="text-sm text-ink-muted">{photo ? 'Your photo' : 'Original photo'} · {slot.shape} works best</p>
        </div>
        {photo && (
          <div>
            <label htmlFor={altId} className="block mb-1.5 text-sm font-semibold">
              Description <span className="font-normal text-ink-muted">(read aloud to blind visitors)</span>
            </label>
            <input id={altId} value={alt} maxLength={200} onChange={(e) => setAlt(e.target.value)} className={inputClass} placeholder="What does the photo show?" />
          </div>
        )}
        <ErrorNotice error={error} />
        {notice && <p role="status" className="text-sm text-success">{notice}</p>}
        <div className="flex flex-wrap gap-2 mt-auto">
          <PhotoPicker label="Replace" busy={busy} onPick={replace} />
          {photo && alt !== photo.alt && <Button className="px-4 py-2.5 text-sm" disabled={busy} onClick={saveAlt}>Save description</Button>}
          {photo && <Button variant="ghost" className="px-4 py-2.5 text-sm" disabled={busy} onClick={reset}>Use original</Button>}
        </div>
      </div>
    </li>
  )
}

export default function SitePhotos() {
  const [photos, setPhotos] = useState(null)
  const [error, setError] = useState(null)

  const load = () => {
    setError(null)
    api.get('photos').then((rows) => setPhotos(Object.fromEntries(rows.map((row) => [row.slot, row]))), setError)
  }
  useEffect(load, [])

  return (
    <>
      <h1 className="text-2xl md:text-3xl font-bold mb-2">Site photos</h1>
      <p className="text-ink-muted mb-6">Changes show on the site within about a minute.</p>
      {error && (
        <div className="space-y-4">
          <ErrorNotice error={error} />
          <Button variant="outline" onClick={load}>Try again</Button>
        </div>
      )}
      {!photos && !error && <p className="text-ink-muted">Loading…</p>}
      {photos && (
        <ul className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
          {imageSlots.map((slot) => (
            <PhotoCard key={slot.id} slot={slot} photo={photos[slot.id]} onChange={(id, saved) => setPhotos((current) => ({ ...current, [id]: saved }))} />
          ))}
        </ul>
      )}
    </>
  )
}
