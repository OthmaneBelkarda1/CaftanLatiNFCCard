import type { BusinessConfig } from '../config/types'

/**
 * vCard 3.0 generator — the most widely supported version
 * (iOS Contacts, Android Contacts, Outlook, Gmail).
 * Pure function: used in the browser and at build time (vite.config.ts).
 */
const escape = (value: string) =>
  value.replace(/\\/g, '\\\\').replace(/\n/g, '\\n').replace(/,/g, '\\,').replace(/;/g, '\\;')

/** Lines must be folded at 75 octets (RFC 2425). Fold on characters, keeping UTF-8 sequences intact. */
const fold = (line: string) => {
  const encoder = new TextEncoder()
  const out: string[] = []
  let current = ''
  let bytes = 0
  for (const char of line) {
    const size = encoder.encode(char).length
    const limit = out.length === 0 ? 75 : 74
    if (bytes + size > limit) {
      out.push(current)
      current = char
      bytes = size
    } else {
      current += char
      bytes += size
    }
  }
  out.push(current)
  return out.join('\r\n ')
}

/**
 * @param photoJpegBase64 Optional base64 JPEG portrait. Only available at build
 *   time (read from /public), so the static /contact.vcf carries the photo.
 */
export function buildVCard(config: BusinessConfig, photoJpegBase64?: string): string {
  const { profile, contact, company, social } = config
  const fullName = [profile.honorific, profile.firstName, profile.lastName].filter(Boolean).join(' ')

  const lines = [
    'BEGIN:VCARD',
    'VERSION:3.0',
    `N;CHARSET=UTF-8:${escape(profile.lastName)};${escape(profile.firstName)};;${escape(profile.honorific ?? '')};`,
    `FN;CHARSET=UTF-8:${escape(fullName)}`,
  ]
  // A practice named after the person would only repeat the name in the contact card.
  if (company.name !== fullName) lines.push(`ORG;CHARSET=UTF-8:${escape(company.name)}`)
  lines.push(`TITLE;CHARSET=UTF-8:${escape(profile.role)}`, `TEL;TYPE=CELL,VOICE,pref:${contact.phone}`)
  if (contact.phone2) lines.push(`TEL;TYPE=CELL,VOICE:${contact.phone2}`)
  if (contact.email) lines.push(`EMAIL;TYPE=INTERNET,WORK,pref:${contact.email}`)
  if (contact.website) lines.push(`URL;TYPE=WORK:${contact.website}`)
  for (const s of social) lines.push(`X-SOCIALPROFILE;TYPE=${s.icon}:${s.url}`)
  if (!contact.website && social[0]) lines.push(`URL:${social[0].url}`)
  if (contact.address) {
    const { street, city, country, postalCode = '' } = contact.address
    lines.push(`ADR;TYPE=WORK;CHARSET=UTF-8:;;${escape(street)};${escape(city)};;${escape(postalCode)};${escape(country)}`)
  }
  lines.push(`NOTE;CHARSET=UTF-8:${escape(`${company.activity}. ${company.slogan}`)}`)
  if (photoJpegBase64) lines.push(`PHOTO;ENCODING=b;TYPE=JPEG:${photoJpegBase64}`)
  lines.push('END:VCARD')
  return lines.map(fold).join('\r\n') + '\r\n'
}

export const vcardFileName = (config: BusinessConfig) =>
  `${config.profile.firstName}-${config.profile.lastName}`
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-zA-Z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .toLowerCase() + '.vcf'
