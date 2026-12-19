import { useEffect, useState } from 'react'
import { givingFields, givingLists } from '../../shared/giving'
import Button from '../components/Button'
import { api } from './api'
import { ErrorNotice, Field } from './ui'

const fieldId = (path) => `giving-${path.replaceAll('.', '-')}`
const byName = Object.fromEntries(givingFields.map((f) => [f.name, f]))

function ListEditor({ name, items, errors, onChange, intro }) {
  const { label, singular, max, fields } = givingLists[name]
  const update = (i, field, value) => onChange(items.map((item, j) => (j === i ? { ...item, [field]: value } : item)))
  const remove = (i) => onChange(items.filter((_, j) => j !== i))

  return (
    <section className="rounded-card border border-white/10 bg-surface-container p-5 md:p-6">
      <h2 className="font-body text-lg font-semibold tracking-normal mb-1">{label}</h2>
      <p className="text-sm text-ink-muted mb-5">{intro}</p>
      {errors[name] && <p className="mb-4 text-sm text-secondary" role="alert">{errors[name]}</p>}
      <ol className="space-y-5">
        {items.map((item, i) => (
          <li key={i} className="rounded-lg border border-white/10 p-4">
            <div className="flex items-center justify-between gap-4 mb-4">
              <h3 className="font-body text-sm font-semibold tracking-normal capitalize">{singular} {i + 1}</h3>
              <button type="button" onClick={() => remove(i)} className="text-sm text-ink-muted underline hover:text-primary">
                Remove
              </button>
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
      {items.length < max && (
        <Button type="button" variant="outline" className="mt-5 px-4 py-2.5 text-sm" onClick={() => onChange([...items, {}])}>
          Add {singular}
        </Button>
      )}
    </section>
  )
}

function lastSaved({ updated_at, updated_by }) {
  if (!updated_at) return 'Not saved yet. The Give page shows sample funds and no bank accounts until you save.'
  const when = new Date(updated_at).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' })
  return `Last saved by ${updated_by} on ${when}.`
}

export default function GivingSettings({ onDirtyChange }) {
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
    api.get('giving').then((data) => {
      setSaved(data)
      setValues(data.value)
    }, setLoadError)
  }
  useEffect(load, [])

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
    setNotice('')
  }

  const save = async () => {
    setSaving(true)
    setError(null)
    setNotice('')
    try {
      const data = await api.update('giving', values)
      setSaved(data)
      setValues(data.value)
      setDirty(false)
      setNotice('Saved. The Give page shows the changes within about a minute.')
    } catch (e) {
      setError(e)
      const first = Object.keys(e.fields ?? {})[0]
      if (first) document.getElementById(fieldId(first))?.focus()
    } finally {
      setSaving(false)
    }
  }

  const total = values?.breakdown.reduce((sum, line) => sum + (Number(line.percent) || 0), 0)

  return (
    <>
      <h1 className="text-2xl md:text-3xl font-bold mb-2">Giving</h1>
      <p className="text-ink-muted mb-6">
        Everything about money on the Give page. Check account numbers carefully: donors send money to exactly what you
        enter here.
      </p>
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

          <ListEditor
            name="accounts"
            items={values.accounts}
            errors={errors}
            onChange={(items) => set('accounts', items)}
            intro="Shown on the Give page with a copy button for each account number. With no accounts and no online link, the page asks donors to email you."
          />

          <section className="rounded-card border border-white/10 bg-surface-container p-5 md:p-6">
            <h2 className="font-body text-lg font-semibold tracking-normal mb-5">Online giving</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {['online_url', 'online_label'].map((name) => (
                <Field key={name} id={fieldId(name)} field={byName[name]} value={values[name]} error={errors[name]} onChange={(value) => set(name, value)} />
              ))}
            </div>
          </section>

          <ListEditor
            name="funds"
            items={values.funds}
            errors={errors}
            onChange={(items) => set('funds', items)}
            intro="Shown on the Home and Give pages. Donors are asked to put the fund’s name in their transfer description."
          />

          <ListEditor
            name="breakdown"
            items={values.breakdown}
            errors={errors}
            onChange={(items) => set('breakdown', items)}
            intro={`Shown beside the accounts on the Give page. The percentages must add up to 100%. Now: ${total}%.`}
          />

          <section className="rounded-card border border-white/10 bg-surface-container p-5 md:p-6">
            <div className="grid grid-cols-1 sm:grid-cols-2">
              <Field id={fieldId('note')} field={byName.note} value={values.note} error={errors.note} onChange={(value) => set('note', value)} />
            </div>
          </section>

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
