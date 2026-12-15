import { useContent } from '../data/ContentProvider'
import { defaultPhotos } from '../data/sitePhotos'
import SmartImage from './SmartImage'

/**
 * SitePhoto — a fixed photo that editors can replace at /admin.
 *
 * Shows nothing until the content has loaded, so a visitor never sees the default
 * photo swap to the real one. `alt` applies unless the editor wrote their own.
 */
export default function SitePhoto({ slot, alt, className = '' }) {
  const { status, photos } = useContent()
  if (status === 'loading') return <div className={className} aria-hidden="true" />
  const custom = photos[slot]
  return <SmartImage src={custom?.src || defaultPhotos[slot]} alt={custom?.alt || alt} className={className} />
}
