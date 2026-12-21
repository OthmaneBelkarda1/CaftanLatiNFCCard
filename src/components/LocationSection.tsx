import { Copy, MapPin, Navigation } from 'lucide-react'
import business from '../config/business'
import { directionsLink, fullAddress, hasLocation, whatsappLink } from '../lib/links'
import { WhatsAppIcon } from './ui/icons'
import { useToast } from '../hooks/useToast'
import Reveal from './ui/Reveal'

/** Decorative, abstract street plan (not a real map — no invented coordinates). */
function AbstractMap() {
  return (
    <svg viewBox="0 0 400 260" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full" aria-hidden>
      <rect width="400" height="260" fill="#efebe3" />
      {[
        'M-10 70 C 90 60, 160 100, 410 80',
        'M-10 190 C 120 170, 220 210, 410 180',
        'M120 -10 C 130 90, 100 170, 140 270',
        'M290 -10 C 270 80, 300 170, 280 270',
      ].map((d) => (
        <path key={d} d={d} fill="none" stroke="#ffffff" strokeWidth="14" strokeLinecap="round" />
      ))}
      {['M-10 128 H410', 'M205 -10 V270', 'M40 -10 L360 270'].map((d) => (
        <path key={d} d={d} fill="none" stroke="#ffffff" strokeWidth="6" />
      ))}
      {[
        [20, 92, 80, 60], [150, 100, 40, 22], [222, 20, 50, 42], [310, 100, 70, 60],
        [150, 140, 40, 30], [222, 140, 50, 32], [20, 210, 80, 40], [310, 200, 80, 50],
      ].map(([x, y, w, h]) => (
        <rect key={`${x}-${y}`} x={x} y={y} width={w} height={h} rx="6" fill="#e3ddd1" />
      ))}
      <path d="M-10 240 C 80 225, 150 250, 220 236 S 360 228, 410 245" fill="none" stroke="#e6dcc6" strokeWidth="18" />
    </svg>
  )
}

/** Rendered only when an address or a Google Maps link is configured. */
export default function LocationSection() {
  return hasLocation(business) ? <Location /> : null
}

function Location() {
  const toast = useToast()
  const { contact, company, office } = business
  const address = fullAddress(business)

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(`${company.name}, ${address}`)
      toast('Adresse copiée')
    } catch {
      toast(address)
    }
  }

  return (
    <section id="adresse" aria-labelledby="adresse-title" className="bg-pearl pb-[max(5rem,calc(env(safe-area-inset-bottom)+3rem))] lg:pb-28">
      <div className="container-x">
        <Reveal className="grid overflow-hidden rounded-[30px] bg-white ring-1 ring-navy/[0.07] lg:grid-cols-2">
          <a
            href={directionsLink(business)}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Ouvrir la boutique sur Google Maps"
            className={`group relative block overflow-hidden lg:h-auto ${office ? 'aspect-[4/3] lg:aspect-auto lg:min-h-[440px]' : 'h-[220px] lg:min-h-[380px]'}`}
          >
            {office ? (
              <>
                <img
                  src={office.src}
                  alt={office.alt}
                  width={office.width}
                  height={office.height}
                  loading="lazy"
                  decoding="async"
                  className="absolute inset-0 h-full w-full object-cover transition-transform duration-[1.6s] ease-[var(--ease-premium)] group-hover:scale-[1.05]"
                />
                <span aria-hidden className="absolute inset-0 bg-[linear-gradient(180deg,rgba(9,9,11,0.6)_0%,transparent_32%,transparent_55%,rgba(9,9,11,0.75)_100%)]" />
                <span aria-hidden className="absolute inset-3 rounded-[22px] border border-ice/30" />
                <span className="absolute top-8 left-8 flex items-center gap-2 font-display text-[10.5px] font-semibold tracking-[0.24em] text-white/90 uppercase">
                  <span className="size-1.5 rotate-45 bg-accent shadow-[0_0_10px_var(--color-accent)]" />
                  La boutique
                </span>
              </>
            ) : (
              <span className="absolute inset-0 block transition-transform duration-[1.4s] ease-[var(--ease-premium)] group-hover:scale-[1.04]">
                <AbstractMap />
              </span>
            )}
            <div className={`absolute inset-0 grid place-items-center ${office ? 'hidden' : ''}`}>
              <span className="relative grid place-items-center">
                <span className="absolute size-16 rounded-full bg-accent/30 motion-safe:animate-[pulse-ring_2.8s_ease-out_infinite]" />
                <span className="absolute size-16 rounded-full bg-accent/25 motion-safe:animate-[pulse-ring_2.8s_ease-out_1.4s_infinite]" />
                <span className="relative grid size-14 place-items-center rounded-full bg-[linear-gradient(135deg,var(--color-royal),var(--color-accent))] text-white shadow-[0_0_30px_-4px_var(--color-accent)] ring-4 ring-white">
                  <MapPin size={22} strokeWidth={1.8} />
                </span>
              </span>
            </div>
            <span className="absolute bottom-6 left-1/2 flex -translate-x-1/2 items-center gap-1.5 whitespace-nowrap rounded-full bg-white/90 px-3.5 py-1.5 text-[12px] font-semibold text-navy shadow-[0_8px_20px_-10px_rgba(20,18,14,0.5)] backdrop-blur">
              <MapPin size={13} strokeWidth={2} className="text-royal" />
              Ouvrir dans Google Maps
            </span>
          </a>

          <div className="flex flex-col justify-center p-7 lg:p-12">
            <p className="eyebrow flex items-center gap-3 text-royal">
              <span className="h-px w-8 bg-accent/50" />
              {office ? 'La boutique' : contact.address ? 'Adresse' : 'Localisation'}
            </p>
            {contact.address ? (
              <h2 id="adresse-title" className="mt-5 font-logo text-[clamp(1.9rem,7.8vw,2.8rem)] leading-[1.12] font-semibold tracking-[-0.005em] text-navy">
                {contact.address.street}
                <span className="block text-muted">
                  {contact.address.city}, {contact.address.country}
                </span>
              </h2>
            ) : (
              <>
                <h2 id="adresse-title" className="mt-5 font-logo text-[clamp(1.9rem,7.8vw,2.8rem)] leading-[1.12] font-semibold tracking-[-0.005em] text-navy text-balance">
                  {office ? 'Bienvenue à la boutique' : 'Retrouvez la boutique sur Google Maps'}
                </h2>
                <p className="mt-4 max-w-md text-[15.5px] leading-relaxed text-muted text-pretty">
                  {office
                    ? 'Retrouvez la boutique sur Google Maps et lancez l’itinéraire depuis votre position.'
                    : 'Ouvrez la fiche de la boutique pour lancer l’itinéraire depuis votre position.'}
                </p>
              </>
            )}

            <div className="mt-8 flex flex-col gap-3 whitespace-nowrap sm:flex-row lg:flex-col">
              <a
                href={directionsLink(business)}
                target="_blank"
                rel="noopener noreferrer"
                className="pressable flex h-14 shrink-0 items-center sm:flex-1 lg:flex-none justify-center gap-2.5 rounded-2xl bg-[linear-gradient(135deg,var(--color-navy),var(--color-midnight))] ring-1 ring-accent/30 shadow-[0_14px_34px_-14px_rgba(0,0,0,0.6)] hover:ring-accent/60 hover:shadow-[0_16px_40px_-12px_var(--color-accent)] px-6 font-display text-[15px] font-semibold text-white"
              >
                <Navigation size={17} strokeWidth={2} className="text-ice" />
                Obtenir l’itinéraire
              </a>
              {!contact.address && (
                <a
                  href={whatsappLink(contact.whatsapp, business.quote.whatsappMessage)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="pressable flex h-14 items-center justify-center gap-2.5 rounded-2xl border border-line px-6 text-[15px] font-medium text-navy hover:border-navy/25"
                >
                  <WhatsAppIcon size={18} className="text-royal" />
                  Prendre rendez-vous
                </a>
              )}
              {contact.address && (
              <button
                type="button"
                onClick={copy}
                className="pressable flex h-14 items-center justify-center gap-2.5 rounded-2xl border border-line px-6 text-[15px] font-medium text-navy hover:border-navy/25"
              >
                <Copy size={16} strokeWidth={1.8} />
                Copier l’adresse
              </button>
              )}
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  )
}
