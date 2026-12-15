/** Placeholders for editor-managed content that is loading or could not be loaded. */
export function CardSkeletons({ count, className = '' }) {
  return Array.from({ length: count }, (_, i) => (
    <div
      key={i}
      aria-hidden="true"
      className={`h-96 rounded-card border border-white/10 bg-surface-container-high animate-pulse ${className}`}
    />
  ))
}

export function LoadError({ what }) {
  return (
    <p role="alert" className="text-ink-muted">
      We couldn&rsquo;t load the {what} just now. Please refresh the page to try again.
    </p>
  )
}
