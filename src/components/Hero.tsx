import { m } from 'framer-motion'
import { Share2 } from 'lucide-react'
import business from '../config/business'
import BrandMark from './ui/BrandMark'
import ContactActions from './ContactActions'
import { EASE } from './ui/Reveal'

/** Top of the page: brand, short presentation and the contact actions. */
export default function Hero({ onShare }: { onShare: () => void }) {
  const { company, logo, profile } = business

  return (
    <header className="relative isolate overflow-hidden bg-[linear-gradient(180deg,var(--color-blush)_0%,var(--color-cream)_100%)]">
      {/* Decor: faint star pattern fading out, two soft pink glows */}
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
        <div className="star-pattern absolute inset-0 opacity-[0.07] [mask-image:radial-gradient(ellipse_at_50%_20%,black,transparent_70%)]" />
        <div className="absolute -top-24 -left-24 size-72 rounded-full bg-rose/35 blur-3xl" />
        <div className="absolute top-32 -right-28 size-64 rounded-full bg-gold/20 blur-3xl" />
      </div>

      <div className="container-x pt-[max(1rem,env(safe-area-inset-top))] pb-9 lg:pb-14">
        <nav className="flex items-center justify-between" aria-label="En-tête">
          <p className="eyebrow text-berry">{company.eyebrow}</p>
          <button
            type="button"
            onClick={onShare}
            aria-label="Partager la carte"
            className="pressable grid size-10 place-items-center rounded-full bg-white text-berry shadow-[0_6px_18px_-8px_rgba(194,24,91,0.45)] ring-1 ring-line hover:ring-rose"
          >
            <Share2 size={17} strokeWidth={1.9} />
          </button>
        </nav>

        <m.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: EASE }}
          className="mx-auto mt-5 flex max-w-[420px] flex-col items-center text-center lg:mt-8"
        >
          {/* Emblem in a Moroccan arch with a gold → pink frame */}
          <span className="rounded-t-full rounded-b-[22px] bg-[linear-gradient(160deg,var(--color-gold),var(--color-rose)_55%,var(--color-berry))] p-[2px] shadow-[0_16px_34px_-14px_rgba(194,24,91,0.6)]">
            <span className="grid h-[108px] w-[88px] place-items-center overflow-hidden rounded-t-full rounded-b-[20px] bg-[linear-gradient(180deg,#fff,var(--color-blush))]">
              {profile.photo ? (
                <img src={profile.photo} alt="" width={88} height={108} className="h-full w-full object-cover" />
              ) : (
                <BrandMark className="mt-3 size-[60px]" />
              )}
            </span>
          </span>

          <h1 className="mt-4">
            {profile.honorific && <span className="block font-logo text-[22px] text-berry italic">{profile.honorific}</span>}
            <span className="block bg-[linear-gradient(180deg,var(--color-plum)_35%,var(--color-berry))] bg-clip-text pb-1 font-logo text-[clamp(2.6rem,12.5vw,3.75rem)] leading-none font-semibold text-transparent">
              {logo.wordmark.primary}
            </span>
            <span className="mt-1.5 block pl-[0.4em] font-display text-[11.5px] font-bold tracking-[0.4em] text-berry">
              {logo.wordmark.secondary}
            </span>
          </h1>
          <span aria-hidden className="ornament mt-3">
            <span className="size-1.5 rotate-45 bg-gold" />
          </span>

          <p className="mt-3 max-w-[20rem] text-[14.5px] leading-relaxed text-muted text-balance">{company.slogan}</p>

          <div className="mt-6 w-full">
            <ContactActions />
          </div>
        </m.div>
      </div>
    </header>
  )
}
