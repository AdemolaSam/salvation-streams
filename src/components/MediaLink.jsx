/** Wraps a thumbnail in a link to its video, or in a plain block when there is none. */
export default function MediaLink({ href, label, className = '', children }) {
  if (!href) return <div className={className}>{children}</div>
  return (
    <a href={href} target="_blank" rel="noreferrer" aria-label={label} className={className}>
      {children}
    </a>
  )
}
