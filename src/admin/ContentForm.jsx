import { useEffect, useState } from 'react'
import { contentTypes } from '../../shared/contentTypes'
import Button from '../components/Button'
import { api } from './api'
import { ErrorNotice, inputClass, PhotoPicker } from './ui'
import { uploadPhoto } from './uploadPhoto'

function Field({ field, value, error, onChange }) {
  const id = `field-${field.name}`
  const noteId = `${id}-note`
  const note = error || field.help
  const common = {
    id,
    'aria-invalid': Boolean(error),
    'aria-describedby': note ? noteId : undefined,
  }
  const onText = (e) => onChange(e.target.value)

  let control
  if (field.type === 'boolean') {
    control = (
      <label htmlFor={id} className="flex items-center gap-3 font-semibold text-sm">
        <input {...common} type="checkbox" checked={Boolean(value)} onChange={(e) => onChange(e.target.checked)} className="h-5 w-5 accent-primary" />
        {field.label}
      </label>
    )
  } else if (field.type === 'textarea') {
    control = <textarea {...common} rows={5} maxLength={field.max} value={value ?? ''} onChange={onText} className={inputClass} />
  } else if (field.type === 'select') {
    control = (
      <select {...common} value={value ?? ''} onChange={onText} className={inputClass}>
        <option value="">Choose…</option>
        {field.options.map((option) => <option key={option}>{option}</option>)}
      </select>
    )
  } else {
    control = (
      <input
        {...common}
        type={field.type}
        maxLength={field.max}
        placeholder={field.type === 'url' ? 'https://' : undefined}
        value={value ?? ''}
        onChange={onText}
        className={`${inputClass} [color-scheme:dark]`}
      />
    )
  }

  return (
    <div className={field.type === 'textarea' || field.type === 'boolean' ? 'sm:col-span-2' : ''}>
      {field.type !== 'boolean' && (
        <label htmlFor={id} className="block mb-1.5 text-sm font-semibold">
          {field.label}
          {!field.required && <span className="font-normal text-ink-muted"> (optional)</span>}
        </label>
      )}
      {control}
      {note && <p id={noteId} className={`mt-1.5 text-sm ${error ? 'text-secondary' : 'text-ink-muted'}`}>{note}</p>}
    </div>
  )
}

export default function ContentForm({ type, item, onSaved, onCancel, onDirtyChange }) {
  const { fields, singular } = contentTypes[type]
  const [values, setValues] = useState(item ?? {})
  const [dirty, setDirty] = useState(false)
  const [error, setError] = useState(null)
  const [uploading, setUploading] = useState(false)
  const [saving, setSaving] = useState(false)
  const published = Boolean(item?.published)
  const fieldErrors = error?.fields ?? {}

  useEffect(() => {
    onDirtyChange(dirty)
    if (!dirty) return undefined
    const warn = (e) => e.preventDefault()
    window.addEventListener('beforeunload', warn)
    return () => {
      window.removeEventListener('beforeunload', warn)
      onDirtyChange(false)
    }
  }, [dirty, onDirtyChange])

  const set = (name, value) => {
    setValues((current) => ({ ...current, [name]: value }))
    setDirty(true)
  }

  const pickPhoto = async (file) => {
    setUploading(true)
    setError(null)
    try {
      set('image_key', await uploadPhoto(file))
    } catch (e) {
      setError(e)
    } finally {
      setUploading(false)
    }
  }

  const save = async (publish) => {
    setSaving(true)
    setError(null)
    const body = { ...values, published: publish }
    try {
      onSaved(await (item ? api.update(`${type}/${item.id}`, body) : api.create(type, body)))
    } catch (e) {
      setError(e)
      setSaving(false)
      const firstInvalid = fields.find((f) => e.fields?.[f.name])
      if (firstInvalid) document.getElementById(`field-${firstInvalid.name}`)?.focus()
    }
  }

  const busy = saving || uploading
  return (
    <form
      noValidate
      onSubmit={(e) => {
        e.preventDefault()
        if (!busy) save(true)
      }}
      className="max-w-3xl"
    >
      <h1 className="text-2xl md:text-3xl font-bold mb-6">{item ? `Edit ${singular}` : `New ${singular}`}</h1>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        {fields.map((field) => (
          <Field key={field.name} field={field} value={values[field.name]} error={fieldErrors[field.name]} onChange={(value) => set(field.name, value)} />
        ))}
      </div>

      <div className="mt-6">
        <p className="mb-1.5 text-sm font-semibold">Photo</p>
        <div className="flex flex-wrap items-center gap-4">
          {values.image_key && (
            <img src={`/media/${values.image_key}`} alt="Current selection" className="h-28 w-44 rounded-lg object-cover border border-white/15" />
          )}
          <PhotoPicker label={values.image_key ? 'Replace photo' : 'Choose photo'} busy={uploading} onPick={pickPhoto} invalid={Boolean(fieldErrors.image_key)} describedBy="photo-note" />
        </div>
        <p id="photo-note" className={`mt-1.5 text-sm ${fieldErrors.image_key ? 'text-secondary' : 'text-ink-muted'}`}>
          {fieldErrors.image_key || `${values.image_key ? '' : 'Needed before you can publish. '}Wide photos work best.`}
        </p>
      </div>

      <div className="mt-8 space-y-4">
        <ErrorNotice error={error} />
        <div className="flex flex-wrap gap-3">
          <Button type="submit" disabled={busy}>{saving ? 'Saving…' : published ? 'Save changes' : 'Publish'}</Button>
          <Button type="button" variant="outline" disabled={busy} onClick={() => save(false)}>
            {published ? 'Unpublish' : 'Save as draft'}
          </Button>
          <Button type="button" variant="ghost" disabled={saving} onClick={onCancel}>Cancel</Button>
        </div>
      </div>
    </form>
  )
}
