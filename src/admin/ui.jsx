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
