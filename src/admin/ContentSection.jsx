import { useEffect, useState } from 'react'
import { Plus } from 'lucide-react'
import { contentTypes } from '../../shared/contentTypes'
import Button from '../components/Button'
import { formatDate } from '../lib/dates'
import { api } from './api'
import ContentForm from './ContentForm'
import { ErrorNotice } from './ui'

/** The list of one content type, and the form for adding or editing an item. */
export default function ContentSection({ type, confirmLeave, onDirtyChange }) {
  const { label, singular, titleField, dateField } = contentTypes[type]
  const [items, setItems] = useState(null)
  const [error, setError] = useState(null)
  const [editing, setEditing] = useState(null) // null, 'new' or an item
  const [notice, setNotice] = useState('')

  const load = () => {
    setError(null)
    return api.get(type).then(setItems, setError)
  }
  useEffect(() => {
    load()
  }, [type])

  const open = (target) => {
    setNotice('')
    setEditing(target)
    window.scrollTo(0, 0)
  }

  const remove = async (item) => {
    if (!window.confirm(`Delete "${item[titleField]}"? This cannot be undone.`)) return
    setNotice('')
    setError(null)
    try {
      await api.remove(`${type}/${item.id}`)
      setItems((current) => current.filter((i) => i.id !== item.id))
      setNotice(`Deleted "${item[titleField]}".`)
    } catch (e) {
      setError(e)
    }
  }

  if (editing) {
    return (
      <ContentForm
        type={type}
        item={editing === 'new' ? null : editing}
        onDirtyChange={onDirtyChange}
        onCancel={() => confirmLeave() && setEditing(null)}
        onSaved={(saved) => {
          setEditing(null)
          setNotice(
            saved.published
              ? `"${saved[titleField]}" is published. It shows on the site within about a minute.`
              : `"${saved[titleField]}" is saved as a draft. Visitors can't see it.`,
          )
          load()
        }}
      />
    )
  }

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <h1 className="text-2xl md:text-3xl font-bold">{label}</h1>
        <Button onClick={() => open('new')} className="px-4 py-2.5 text-sm">
          <Plus size={18} /> Add {singular}
        </Button>
      </div>

      <div className="space-y-4 mb-4 empty:hidden">
        {notice && <p role="status" className="rounded-lg border border-success/50 bg-success/10 px-4 py-3 text-sm">{notice}</p>}
        <ErrorNotice error={error} />
      </div>

      {!items && !error && <p className="text-ink-muted">Loading…</p>}
      {!items && error && <Button variant="outline" onClick={load}>Try again</Button>}
      {items?.length === 0 && <p className="text-ink-muted">Nothing here yet. Add your first {singular}.</p>}
      {items?.length > 0 && (
        <ul className="divide-y divide-white/10 rounded-card border border-white/10 bg-surface-container">
          {items.map((item) => (
            <li key={item.id} className="flex flex-wrap items-center gap-4 p-4">
              {item.image_key ? (
                <img src={`/media/${item.image_key}`} alt="" loading="lazy" className="h-14 w-20 rounded-lg object-cover" />
              ) : (
                <div className="h-14 w-20 rounded-lg bg-surface-container-high" />
              )}
              <div className="min-w-0 flex-1 basis-40">
                <p className="font-semibold truncate">{item[titleField]}</p>
                <p className="text-sm text-ink-muted">
                  <span className={item.published ? 'text-success' : 'text-ink'}>{item.published ? 'Published' : 'Draft'}</span>
                  {dateField && ` · ${formatDate(item[dateField])}`}
                  {item.featured ? ' · Featured' : ''}
                </p>
              </div>
              <div className="flex gap-2">
                <Button variant="outline" className="px-4 py-2 text-sm" aria-label={`Edit ${item[titleField]}`} onClick={() => open(item)}>Edit</Button>
                <Button variant="ghost" className="px-4 py-2 text-sm" aria-label={`Delete ${item[titleField]}`} onClick={() => remove(item)}>Delete</Button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </>
  )
}
