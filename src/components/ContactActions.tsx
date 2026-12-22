import { Globe, Mail, MapPin, Phone } from 'lucide-react'
import type { ReactNode } from 'react'
import business from '../config/business'
import { directionsLink, hasLocation, mailLink, telLink, whatsappLink } from '../lib/links'
import { SocialIcon, WhatsAppIcon } from './ui/icons'
import SaveContactButton from './SaveContactButton'

interface Action {
  label: string
  href: string
  icon: ReactNode
  external?: boolean
  ariaLabel: string
}

/** Call and WhatsApp always; then e-mail, website, directions and social links when configured (max 4). */
export const quickActions = (): Action[] => {
  const { contact, social } = business
  const actions: Action[] = [
    { label: 'Appeler', href: telLink(contact.phone), icon: <Phone size={20} strokeWidth={1.8} />, ariaLabel: `Appeler le ${contact.phoneDisplay}` },
    { label: 'WhatsApp', href: whatsappLink(contact.whatsapp), icon: <WhatsAppIcon size={21} />, external: true, ariaLabel: 'Écrire sur WhatsApp' },
  ]
  if (contact.email)
    actions.push({ label: 'E-mail', href: mailLink(contact.email), icon: <Mail size={20} strokeWidth={1.8} />, ariaLabel: `Envoyer un e-mail à ${contact.email}` })
  if (contact.website)
    actions.push({ label: 'Site web', href: contact.website, icon: <Globe size={20} strokeWidth={1.8} />, external: true, ariaLabel: `Site web ${contact.websiteDisplay ?? contact.website}` })
  if (hasLocation(business))
    actions.push({ label: 'Itinéraire', href: directionsLink(business), icon: <MapPin size={20} strokeWidth={1.8} />, external: true, ariaLabel: 'Voir la boutique sur Google Maps' })
  for (const s of social)
    actions.push({ label: s.label, href: s.url, icon: <SocialIcon name={s.icon} size={20} />, external: true, ariaLabel: `Profil ${s.label}` })
  return actions.slice(0, 4)
}

const COLS = ['grid-cols-1', 'grid-cols-2', 'grid-cols-3', 'grid-cols-4']

/** "Save contact" button + quick actions. Shown in the hero, above the fold. */
export default function ContactActions() {
  const actions = quickActions()
  return (
    <div id="contact-actions" className="rounded-[28px] bg-white p-3 shadow-[0_20px_50px_-24px_rgba(157,18,73,0.35)] ring-1 ring-line">
      <SaveContactButton />

      <ul className={`mt-3 grid gap-2 ${COLS[actions.length - 1]}`}>
        {actions.map((action) => (
          <li key={action.label}>
            <a
              href={action.href}
              aria-label={action.ariaLabel}
              {...(action.external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
              className="pressable flex h-[74px] flex-col items-center justify-center gap-1.5 rounded-2xl bg-blush text-berry hover:bg-rose/30"
            >
              {action.icon}
              <span className="text-[11.5px] font-semibold text-plum">{action.label}</span>
            </a>
          </li>
        ))}
      </ul>
    </div>
  )
}
