import type { BusinessConfig } from '../config/types'

export const telLink = (phone: string) => `tel:${phone}`
export const mailLink = (email: string, subject?: string) =>
  `mailto:${email}${subject ? `?subject=${encodeURIComponent(subject)}` : ''}`
export const whatsappLink = (number: string, message?: string) =>
  `https://wa.me/${number.replace(/\D/g, '')}${message ? `?text=${encodeURIComponent(message)}` : ''}`

/** Full postal address, or an empty string when no address is configured. */
export const fullAddress = (config: BusinessConfig) => {
  const address = config.contact.address
  if (!address) return ''
  const { street, city, country, postalCode } = address
  return [street, [postalCode, city].filter(Boolean).join(' '), country].filter(Boolean).join(', ')
}

/** True when the practice can be located: a postal address or a Google Maps link. */
export const hasLocation = (config: BusinessConfig) => Boolean(config.contact.address || config.contact.mapsUrl)

/**
 * The practice on Google Maps: the configured Maps link when there is one,
 * else directions to the postal address (no invented coordinates).
 */
export const directionsLink = (config: BusinessConfig) =>
  config.contact.mapsUrl ||
  `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(
    `${config.company.name}, ${fullAddress(config)}`,
  )}`
