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
    <section id="adresse" aria-labelledby="adresse-title" className="bg-blush/60 py-16 pb-[max(4rem,calc(env(safe-area-inset-bottom)+3rem))] lg:py-24">
      <div className="container-x">
        <Reveal className="mx-auto max-w-xl rounded-[30px] bg-white p-7 text-center shadow-[0_20px_50px_-28px_rgba(157,18,73,0.4)] ring-1 ring-line sm:p-10">
          {office && (
            <img
              src={office.src}
              alt={office.alt}
              width={office.width}
              height={office.height}
              loading="lazy"
              decoding="async"
              className="mb-7 aspect-[4/3] w-full rounded-2xl object-cover"
            />
          )}
          <span className="mx-auto grid size-14 place-items-center rounded-full bg-blush text-berry">
            <MapPin size={24} strokeWidth={1.8} />
          </span>
          <p className="eyebrow mt-5 text-berry">Nous trouver</p>
          {contact.address ? (
            <h2 id="adresse-title" className="mt-3 font-logo text-[clamp(1.7rem,7vw,2.3rem)] leading-[1.15] font-semibold text-plum text-balance">
              {contact.address.street}
              <span className="mt-1 block text-[0.75em] text-muted">
                {contact.address.city}, {contact.address.country}
              </span>
            </h2>
          ) : (
            <h2 id="adresse-title" className="mt-3 font-logo text-[clamp(1.7rem,7vw,2.3rem)] leading-[1.15] font-semibold text-plum text-balance">
              Retrouvez la boutique sur Google Maps
            </h2>
          )}

          <div className="mt-7 grid gap-3">
            <a
              href={directionsLink(business)}
              target="_blank"
              rel="noopener noreferrer"
              className="pressable flex h-14 items-center justify-center gap-2.5 rounded-2xl bg-[linear-gradient(135deg,var(--color-berry),var(--color-berry-dark))] px-6 font-display text-[15px] font-semibold text-white shadow-[0_12px_28px_-14px_rgba(194,24,91,0.7)] hover:brightness-110"
            >
              <Navigation size={17} strokeWidth={2} />
              Obtenir l’itinéraire
            </a>
            {contact.address && (
              <button
                type="button"
                onClick={copy}
                className="pressable flex h-14 items-center justify-center gap-2.5 rounded-2xl bg-white px-6 text-[15px] font-medium text-plum ring-1 ring-line hover:ring-rose"
              >
                <Copy size={16} strokeWidth={1.8} className="text-berry" />
                Copier l’adresse
              </button>
            )}
          </div>

          <ul className="mt-7 space-y-2 border-t border-line pt-6">
            {phones.map((p) => (
              <li key={p.tel}>
                <a href={telLink(p.tel)} className="inline-flex items-center gap-2 text-[15px] font-medium text-plum hover:text-berry">
                  <Phone size={15} strokeWidth={2} className="text-berry" />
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
