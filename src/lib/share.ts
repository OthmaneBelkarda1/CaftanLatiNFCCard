import business from '../config/business'

/** Public URL of this card: the canonical URL if configured, else the current page URL. */
export function getShareUrl(): string {
  const canonical = business.share.canonicalUrl.trim()
  if (canonical || typeof window === 'undefined') return canonical
  return `${window.location.origin}${window.location.pathname}`
}
