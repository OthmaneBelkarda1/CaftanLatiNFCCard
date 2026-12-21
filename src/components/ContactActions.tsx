import { Globe, Mail, MapPin, Phone } from 'lucide-react'
import type { ReactNode } from 'react'
import { m } from 'framer-motion'
import business from '../config/business'
import { directionsLink, hasLocation, mailLink, telLink, whatsappLink } from '../lib/links'
import { SocialIcon, WhatsAppIcon } from './ui/icons'
import SaveContactButton from './SaveContactButton'
import { EASE } from './ui/Reveal'
import BrandMark from './ui/BrandMark'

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
    { label: 'Appeler', href: telLink(contact.phone), icon: <Phone size={19} strokeWidth={1.8} />, ariaLabel: `Appeler le ${contact.phoneDisplay}` },
    { label: 'WhatsApp', href: whatsappLink(contact.whatsapp), icon: <WhatsAppIcon size={21} />, external: true, ariaLabel: 'Écrire sur WhatsApp' },
  ]
  if (contact.email)
    actions.push({ label: 'E-mail', href: mailLink(contact.email), icon: <Mail size={19} strokeWidth={1.8} />, ariaLabel: `Envoyer un e-mail à ${contact.email}` })
  if (contact.website)
    actions.push({ label: 'Site web', href: contact.website, icon: <Globe size={19} strokeWidth={1.8} />, external: true, ariaLabel: `Site web ${contact.websiteDisplay ?? contact.website}` })
  if (hasLocation(business))
    actions.push({ label: 'Itinéraire', href: directionsLink(business), icon: <MapPin size={19} strokeWidth={1.8} />, external: true, ariaLabel: 'Voir la boutique sur Google Maps' })
  for (const s of social)
    actions.push({ label: s.label, href: s.url, icon: <SocialIcon name={s.icon} size={19} />, external: true, ariaLabel: `Profil ${s.label}` })
  return actions.slice(0, 4)
}

const COLS = ['grid-cols-1', 'grid-cols-2', 'grid-cols-3', 'grid-cols-4']


/** Profile + primary "save contact" CTA + quick actions. Shown in the hero, above the fold. */
export default function ContactActions({ delay = 0 }: { delay?: number }) {
  const { profile } = business
  const actions = quickActions()
  return (
    <m.div
      id="contact-actions"
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.9, ease: EASE, delay }}
      className="glass-dark glow-edge relative rounded-[28px] p-3"
    >
      <div className="flex items-center gap-3.5 px-2 pt-2 pb-4">
        {profile.photo ? (
          <span className="relative shrink-0 rounded-full bg-[conic-gradient(from_210deg,var(--color-ice),var(--color-accent),var(--color-royal),var(--color-ice))] p-[1.5px] shadow-[0_0_22px_-6px_var(--color-accent)]">
            <img src={profile.photo} alt="" width={56} height={56} className="size-14 rounded-full object-cover ring-2 ring-midnight" />
          </span>
        ) : (
          <span
            aria-hidden
            className="relative shrink-0 rounded-full bg-[conic-gradient(from_210deg,var(--color-ice),var(--color-accent),var(--color-royal),var(--color-ice))] p-[1.5px] shadow-[0_0_22px_-6px_var(--color-accent)]"
          >
            <span className="grid size-14 place-items-center rounded-full bg-[radial-gradient(circle_at_35%_25%,var(--color-navy),var(--color-midnight))] ring-2 ring-midnight">
              <BrandMark tone="light" className="size-11" />
            </span>
          </span>
        )}
        <div className="min-w-0">
          <p className="font-logo text-[21px] leading-tight font-semibold text-white">
            {profile.honorific ? `${profile.honorific} ` : ''}
            {profile.firstName} {profile.lastName}
          </p>
          <p className="mt-1 text-[12.5px] leading-snug tracking-[0.04em] text-ice/75">{profile.role}</p>
        </div>
      </div>

      <SaveContactButton tone="dark" />

      <ul className={`mt-3 grid gap-2 ${COLS[actions.length - 1]}`}>
        {actions.map((action) => (
          <li key={action.label}>
            <a
              href={action.href}
              aria-label={action.ariaLabel}
              {...(action.external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
              className="group pressable flex h-[76px] flex-col items-center justify-center gap-2 rounded-2xl border border-white/[0.08] bg-[linear-gradient(180deg,rgb(255_255_255/0.07),rgb(255_255_255/0.02))] text-white/90 hover:border-ice/40 hover:bg-white/[0.08] hover:shadow-[0_0_24px_-6px_var(--color-accent)]"
            >
              <span className="text-ice transition-transform duration-500 ease-[var(--ease-premium)] [filter:drop-shadow(0_0_6px_color-mix(in_srgb,var(--color-accent)_80%,transparent))] group-hover:-translate-y-0.5">
                {action.icon}
              </span>
              <span className="text-[11.5px] font-medium tracking-[0.01em]">{action.label}</span>
            </a>
          </li>
        ))}
      </ul>
    </m.div>
  )
}
