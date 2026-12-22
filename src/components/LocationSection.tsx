import { Copy, MapPin, Navigation, Phone } from 'lucide-react'
import business from '../config/business'
import { directionsLink, fullAddress, hasLocation, telLink } from '../lib/links'
import { useToast } from '../hooks/useToast'
import Reveal from './ui/Reveal'

/** Rendered only when an address or a Google Maps link is configured. */
export default function LocationSection() {
  return hasLocation(business) ? <Location /> : null
}

function Location() {
  const toast = useToast()
  const { contact, company, office } = business
  const address = fullAddress(business)
  const phones = [
    { tel: contact.phone, display: contact.phoneDisplay },
    ...(contact.phone2 ? [{ tel: contact.phone2, display: contact.phone2Display ?? contact.phone2 }] : []),
  ]

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(`${company.name}, ${address}`)
      toast('Adresse copiée')
    } catch {
      toast(address)
    }
  }

  return (
    <section id="adresse" aria-labelledby="adresse-title" className="pb-[max(2.5rem,calc(env(safe-area-inset-bottom)+2rem))] lg:pb-20">
      <div className="container-x">
        <Reveal className="relative mx-auto max-w-xl overflow-hidden rounded-3xl bg-[linear-gradient(180deg,var(--color-blush),#fff_70%)] p-6 text-center ring-1 ring-line sm:p-8">
          <span aria-hidden className="star-pattern absolute inset-x-0 top-0 h-28 opacity-[0.06] [mask-image:linear-gradient(black,transparent)]" />
          {office && (
            <img
              src={office.src}
              alt={office.alt}
              width={office.width}
              height={office.height}
              loading="lazy"
              decoding="async"
              className="relative mb-5 aspect-[16/10] w-full rounded-2xl object-cover"
            />
          )}
          <p className="eyebrow relative flex items-center justify-center gap-1.5 text-berry">
            <MapPin size={14} strokeWidth={2.2} />
            Nous trouver
          </p>
          <h2 id="adresse-title" className="relative mt-2 font-logo text-[clamp(1.45rem,6vw,2rem)] leading-[1.15] font-semibold text-plum text-balance">
            {contact.address ? contact.address.street : 'Retrouvez la boutique sur Google Maps'}
          </h2>
          {contact.address && (
            <p className="mt-1 text-[14px] text-muted">
              {contact.address.city}, {contact.address.country}
            </p>
          )}

          <div className={`mt-5 grid gap-2 ${contact.address ? 'grid-cols-[1fr_auto]' : ''}`}>
            <a
              href={directionsLink(business)}
              target="_blank"
              rel="noopener noreferrer"
              className="pressable flex h-12 items-center justify-center gap-2 rounded-2xl bg-[linear-gradient(135deg,var(--color-berry),var(--color-berry-dark))] px-5 font-display text-[14.5px] font-semibold text-white shadow-[0_12px_28px_-14px_rgba(194,24,91,0.7)] hover:brightness-110"
            >
              <Navigation size={16} strokeWidth={2} />
              Itinéraire
            </a>
            {contact.address && (
              <button
                type="button"
                onClick={copy}
                aria-label="Copier l’adresse"
                className="pressable flex h-12 items-center justify-center gap-2 rounded-2xl bg-white px-4 text-[14px] font-medium text-plum ring-1 ring-line hover:ring-rose"
              >
                <Copy size={16} strokeWidth={1.8} className="text-berry" />
                Copier
              </button>
            )}
          </div>

          <ul className="mt-4 flex flex-wrap justify-center gap-2">
            {phones.map((p) => (
              <li key={p.tel}>
                <a
                  href={telLink(p.tel)}
                  className="pressable inline-flex h-9 items-center gap-1.5 rounded-full bg-white px-3.5 text-[13px] font-medium text-plum ring-1 ring-line hover:text-berry hover:ring-rose"
                >
                  <Phone size={13} strokeWidth={2.2} className="text-berry" />
                  {p.display}
                </a>
              </li>
            ))}
          </ul>
        </Reveal>
      </div>
    </section>
  )
}
