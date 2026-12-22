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
      {/* Two soft, static pink glows */}
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute -top-24 -left-24 size-72 rounded-full bg-rose/30 blur-3xl" />
        <div className="absolute top-40 -right-28 size-72 rounded-full bg-rose/20 blur-3xl" />
      </div>

      <div className="container-x pt-[max(1.25rem,env(safe-area-inset-top))] pb-12 lg:pb-16">
        <nav className="flex items-center justify-between" aria-label="En-tête">
          <p className="eyebrow text-berry">{company.eyebrow}</p>
          <button
            type="button"
            onClick={onShare}
            aria-label="Partager la carte"
            className="pressable grid size-11 place-items-center rounded-full bg-white text-berry shadow-[0_6px_18px_-8px_rgba(194,24,91,0.45)] ring-1 ring-line hover:ring-rose"
          >
            <Share2 size={18} strokeWidth={1.9} />
          </button>
        </nav>

        <m.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: EASE }}
          className="mx-auto mt-10 flex max-w-[440px] flex-col items-center text-center lg:mt-14"
        >
          {profile.photo ? (
            <img
              src={profile.photo}
              alt=""
              width={112}
              height={112}
              className="size-28 rounded-full object-cover shadow-[0_14px_34px_-14px_rgba(194,24,91,0.55)] ring-4 ring-white"
            />
          ) : (
            <span className="grid size-28 place-items-center rounded-full bg-white shadow-[0_14px_34px_-14px_rgba(194,24,91,0.55)] ring-4 ring-white/70">
              <BrandMark className="size-20" />
            </span>
          )}

          <h1 className="mt-6">
            {profile.honorific && <span className="block font-logo text-[24px] text-berry italic">{profile.honorific}</span>}
            <span className="block font-logo text-[clamp(2.9rem,14vw,4.25rem)] leading-none font-semibold text-plum">
              {logo.wordmark.primary}
            </span>
            <span className="mt-3 block pl-[0.4em] font-display text-[13px] font-semibold tracking-[0.4em] text-berry">
              {logo.wordmark.secondary}
            </span>
          </h1>

          <p className="mt-5 max-w-[22rem] text-[15.5px] leading-relaxed text-muted text-balance">{company.slogan}</p>

          <div className="mt-8 w-full">
            <ContactActions />
          </div>
        </m.div>
      </div>
    </header>
  )
}
