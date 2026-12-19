import { useEffect, useState } from 'react'
import { settings } from '../../shared/settings'
import Button from '../components/Button'
import { api } from './api'
import { ErrorNotice, Field } from './ui'

const fieldId = (path) => `setting-${path.replaceAll('.', '-')}`
const panelClass = 'rounded-card border border-white/10 bg-surface-container p-5 md:p-6'

function ListEditor({ name, list, intro, items, errors, onChange }) {
  const { label, singular, max, fields, fixed, total } = list
  const update = (i, field, value) => onChange(items.map((item, j) => (j === i ? { ...item, [field]: value } : item)))
  const remove = (i) => onChange(items.filter((_, j) => j !== i))
  const sum = total && items.reduce((s, item) => s + (Number(item[total]) || 0), 0)

  return (
    <section className={panelClass}>
      <h2 className="font-body text-lg font-semibold tracking-normal mb-1">{label}</h2>
      <p className="text-sm text-ink-muted mb-5">
        {intro}
        {total && ` Now: ${sum}%.`}
      </p>
      {errors[name] && <p className="mb-4 text-sm text-secondary" role="alert">{errors[name]}</p>}
      <ol className="space-y-5">
        {items.map((item, i) => (
          <li key={item.id ?? i} className="rounded-lg border border-white/10 p-4">
            <div className="flex items-center justify-between gap-4 mb-4">
              <h3 className="font-body text-sm font-semibold tracking-normal">
                {fixed ? fixed.find(([id]) => id === item.id)?.[1] : <span className="capitalize">{singular} {i + 1}</span>}
              </h3>
              {!fixed && (
                <button type="button" onClick={() => remove(i)} className="text-sm text-ink-muted underline hover:text-primary">
                  Remove
                </button>
              )}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {fields.map((field) => {
                const path = `${name}.${i}.${field.name}`
                return (
                  <Field key={field.name} id={fieldId(path)} field={field} value={item[field.name]} error={errors[path]} onChange={(value) => update(i, field.name, value)} />
                )
              })}
            </div>
          </li>
        ))}
      </ol>
      {!fixed && items.length < max && (
        <Button type="button" variant="outline" className="mt-5 px-4 py-2.5 text-sm" onClick={() => onChange([...items, {}])}>
          Add {singular}
        </Button>
      )}
    </section>
  )
}

function lastSaved({ updated_at, updated_by }) {
  if (!updated_at) return 'Not saved yet. The site shows the values below until you save.'
  const when = new Date(updated_at).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' })
  return `Last saved by ${updated_by} on ${when}.`
}

/** The admin form for one entry in shared/settings.js, laid out by its `layout`. */
export default function SettingsForm({ name, onDirtyChange }) {
  const definition = settings[name]
  const byName = Object.fromEntries(definition.fields.map((f) => [f.name, f]))
  const [saved, setSaved] = useState(null)
  const [values, setValues] = useState(null)
  const [dirty, setDirty] = useState(false)
  const [loadError, setLoadError] = useState(null)
  const [error, setError] = useState(null)
  const [saving, setSaving] = useState(false)
  const [notice, setNotice] = useState('')
  const errors = error?.fields ?? {}

  const load = () => {
    setLoadError(null)
    api.get(name).then((data) => {
      setSaved(data)
      setValues(data.value)
    }, setLoadError)
  }
  useEffect(load, [name])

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

  const set = (field, value) => {
    setValues((current) => ({ ...current, [field]: value }))
    setDirty(true)
    setNotice('')
  }

  const save = async () => {
    setSaving(true)
    setError(null)
    setNotice('')
    try {
      const data = await api.update(name, values)
      setSaved(data)
      setValues(data.value)
      setDirty(false)
      setNotice('Saved. The site shows the changes within about a minute.')
    } catch (e) {
      setError(e)
      const first = Object.keys(e.fields ?? {})[0]
      if (first) document.getElementById(fieldId(first))?.focus()
    } finally {
      setSaving(false)
    }
  }

  return (
    <>
      <h1 className="text-2xl md:text-3xl font-bold mb-2">{definition.label}</h1>
      <p className="text-ink-muted mb-6">{definition.intro}</p>
      {loadError && (
        <div className="space-y-4">
          <ErrorNotice error={loadError} />
          <Button variant="outline" onClick={load}>Try again</Button>
        </div>
      )}
      {!values && !loadError && <p className="text-ink-muted">Loading…</p>}
      {values && (
        <form
          noValidate
          className="max-w-3xl space-y-6"
          onSubmit={(e) => {
            e.preventDefault()
            if (!saving) save()
          }}
        >
          <p className="text-sm text-ink-muted">{lastSaved(saved)}</p>

          {definition.layout.map((block, i) =>
            block.list ? (
              <ListEditor
                key={block.list}
                name={block.list}
                list={definition.lists[block.list]}
                intro={block.intro}
                items={values[block.list]}
                errors={errors}
                onChange={(items) => set(block.list, items)}
              />
            ) : (
              <section key={i} className={panelClass}>
                {block.title && <h2 className="font-body text-lg font-semibold tracking-normal mb-5">{block.title}</h2>}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {block.fields.map((field) => (
                    <Field key={field} id={fieldId(field)} field={byName[field]} value={values[field]} error={errors[field]} onChange={(value) => set(field, value)} />
                  ))}
                </div>
              </section>
            ),
          )}

          <div className="space-y-4">
            <ErrorNotice error={error} />
            {notice && <p role="status" className="text-sm text-success">{notice}</p>}
            <Button type="submit" disabled={saving || !dirty}>{saving ? 'Saving…' : 'Save changes'}</Button>
          </div>
        </form>
      )}
    </>
  )
}
