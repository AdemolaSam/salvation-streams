export const inputClass =
  'w-full bg-surface border border-white/15 rounded-lg px-3 py-2.5 text-base transition-colors placeholder:text-ink-muted focus:border-primary aria-[invalid=true]:border-secondary'

export function ErrorNotice({ error }) {
  if (!error) return null
  return (
    <div role="alert" className="rounded-lg border border-secondary/60 bg-primary/10 px-4 py-3 text-sm">
      {error.message}
      {error.signedOut && (
        <>
          {' '}
          <a href="/admin" target="_blank" rel="noreferrer" className="font-semibold underline">
            Sign in again in a new tab
          </a>
          , then come back here and retry. Nothing you typed is lost.
        </>
      )}
    </div>
  )
}

/** A file picker styled as a button. */
export function PhotoPicker({ label, busy, onPick, invalid, describedBy }) {
  return (
    <label
      className={`inline-flex items-center justify-center rounded-lg border border-white/30 px-4 py-2.5 text-sm font-semibold transition-colors focus-within:outline focus-within:outline-[3px] focus-within:outline-offset-2 focus-within:outline-primary ${
        busy ? 'opacity-60' : 'cursor-pointer hover:bg-white hover:text-navy'
      }`}
    >
      {busy ? 'Uploading…' : label}
      <input
        type="file"
        accept="image/jpeg,image/png,image/webp"
        className="sr-only"
        disabled={busy}
        aria-invalid={invalid}
        aria-describedby={describedBy}
        onChange={(e) => {
          const [file] = e.target.files
          e.target.value = '' // lets the same file be picked again after an error
          if (file) onPick(file)
        }}
      />
    </label>
  )
}

/** One labelled form control, built from a field definition in shared/. */
export function Field({ id, field, value, error, onChange }) {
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
        {field.options.map((option) => {
          const [optionValue, optionLabel] = Array.isArray(option) ? option : [option, option]
          return <option key={optionValue} value={optionValue}>{optionLabel}</option>
        })}
      </select>
    )
  } else {
    control = (
      <input
        {...common}
        type={field.type}
        maxLength={field.max}
        min={field.min}
        max={field.maxValue}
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
