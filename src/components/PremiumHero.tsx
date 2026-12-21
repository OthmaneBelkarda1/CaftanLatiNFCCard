import { useRef } from 'react'
import { m, useReducedMotion, useTransform } from 'framer-motion'
import { useScrollY } from '../hooks/useScrollY'
import { Share2 } from 'lucide-react'
import business from '../config/business'
import Logo from './ui/Logo'
import HeroVisual from './HeroVisual'
import ContactActions from './ContactActions'
import { EASE } from './ui/Reveal'

/** Word-by-word masked reveal. */
function RevealWords({ text, className, delay = 0 }: { text: string; className?: string; delay?: number }) {
  return (
    <span className={className}>
      {text.split(' ').map((word, i) => (
        <span key={i} className="inline-block overflow-hidden pb-[0.08em] align-bottom">
          <m.span
            className="inline-block"
            initial={{ y: '105%' }}
            animate={{ y: 0 }}
            transition={{ duration: 1, ease: EASE, delay: delay + i * 0.07 }}
          >
            {word}
            {i < text.split(' ').length - 1 ? ' ' : ''}
          </m.span>
        </span>
      ))}
    </span>
  )
}

export default function PremiumHero({ onShare }: { onShare: () => void }) {
  const { company, logo, profile } = business
  const ref = useRef<HTMLElement>(null)
  const reduced = useReducedMotion()
  const scrollY = useScrollY()
  const visualY = useTransform(scrollY, [0, 800], [0, reduced ? 0 : 90])
  const visualOpacity = useTransform(scrollY, [0, 650], [1, reduced ? 1 : 0.25])

  return (
    <header ref={ref} className="grain relative isolate overflow-hidden bg-midnight text-white">
      {/* Backdrop: deep ink, drifting gold aurora, engineered grid, horizon glow */}
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute inset-0 bg-[radial-gradient(130%_75%_at_50%_0%,var(--color-navy)_0%,transparent_72%)]" />
        <div className="absolute -top-32 -left-40 h-[480px] w-[560px] rounded-full bg-[radial-gradient(closest-side,color-mix(in_srgb,var(--color-royal)_45%,transparent),transparent)] blur-2xl motion-safe:animate-[aurora-a_18s_ease-in-out_infinite_alternate]" />
        <div className="absolute -top-20 -right-48 h-[440px] w-[520px] rounded-full bg-[radial-gradient(closest-side,color-mix(in_srgb,var(--color-accent)_24%,transparent),transparent)] blur-2xl motion-safe:animate-[aurora-b_22s_ease-in-out_infinite_alternate]" />
        <div className="absolute top-[38%] left-1/2 h-[300px] w-[300px] -translate-x-1/2 rounded-full bg-[radial-gradient(closest-side,color-mix(in_srgb,var(--color-ice)_16%,transparent),transparent)]" />
        {/* Engineered grid, fading out from the centre */}
        <div className="absolute inset-0 opacity-[0.09] [background-image:linear-gradient(color-mix(in_srgb,var(--color-ice)_60%,transparent)_1px,transparent_1px),linear-gradient(90deg,color-mix(in_srgb,var(--color-ice)_60%,transparent)_1px,transparent_1px)] [background-size:48px_48px] [mask-image:radial-gradient(ellipse_at_50%_32%,black,transparent_68%)]" />
        {/* Horizon line glow behind the contact panel */}
        <div className="absolute inset-x-0 bottom-0 h-1/2 bg-[radial-gradient(90%_60%_at_50%_100%,color-mix(in_srgb,var(--color-royal)_35%,transparent),transparent_70%)]" />
      </div>

      <div className="container-x relative flex flex-col pt-[max(1.25rem,env(safe-area-inset-top))] pb-10 lg:min-h-[100svh] lg:pb-16">
        {/* Top bar */}
        <m.nav
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: EASE }}
          className="flex items-center justify-between"
          aria-label="En-tête"
        >
          <Logo tone="light" />
          <button
            type="button"
            onClick={onShare}
            aria-label="Partager la carte"
            className="pressable grid size-11 place-items-center rounded-full border border-white/10 bg-white/[0.05] text-white/85 backdrop-blur hover:border-ice/40 hover:text-white"
          >
            <Share2 size={18} strokeWidth={1.8} />
          </button>
        </m.nav>

        <div className="mt-2 grid flex-1 items-center gap-x-14 lg:mt-0 lg:grid-cols-[1.05fr_1fr]">
          {/* 3D centrepiece */}
          <m.div style={{ y: visualY, opacity: visualOpacity }} className="relative -mx-4 lg:order-2 lg:mx-0">
            <m.div
              initial={{ opacity: 0, scale: 0.94 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 1.4, ease: EASE }}
            >
              <HeroVisual />
            </m.div>
          </m.div>

          {/* Brand + actions */}
          <div className="relative -mt-3 lg:order-1 lg:mt-0">
            <m.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 1, delay: 0.15 }}
              className="eyebrow flex items-center justify-center gap-3 text-center text-ice/80 max-[359px]:tracking-[0.16em] lg:justify-start"
            >
              <span className="h-px w-6 bg-ice/40 max-[359px]:hidden" />
              {company.eyebrow}
              <span className="h-px w-6 bg-ice/40 max-[359px]:hidden lg:hidden" />
            </m.p>

            <h1 className="mt-5 text-center leading-[0.95] lg:text-left">
              <span className="sr-only">{company.name}</span>
              <span aria-hidden className="block">
                {profile.honorific && (
                  <m.span
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 1, ease: EASE, delay: 0.05 }}
                    className="block font-logo text-[clamp(1.35rem,6.4vw,2rem)] font-medium text-ice/90 italic"
                  >
                    {profile.honorific}
                  </m.span>
                )}
                <RevealWords
                  text={logo.wordmark.primary}
                  delay={0.1}
                  className="mt-1 block bg-[linear-gradient(180deg,#ffffff_25%,color-mix(in_srgb,var(--color-ice)_85%,#ffffff)_60%,var(--color-accent))] bg-clip-text pb-1 font-logo text-[clamp(3.1rem,16vw,6.2rem)] font-semibold tracking-[-0.01em] text-transparent [filter:drop-shadow(0_0_26px_color-mix(in_srgb,var(--color-accent)_30%,transparent))]"
                />
                <RevealWords
                  text={logo.wordmark.secondary}
                  delay={0.22}
                  className="mt-2 block bg-[linear-gradient(90deg,var(--color-ice),var(--color-accent))] bg-clip-text font-display text-[clamp(0.85rem,4vw,1.15rem)] font-semibold tracking-[0.62em] text-transparent [padding-left:0.62em] lg:pl-0"
                />
                <span className="mx-auto mt-5 flex w-40 items-center gap-2 lg:mx-0">
                  <span className="h-px flex-1 bg-[linear-gradient(90deg,transparent,var(--color-accent))] lg:bg-[linear-gradient(90deg,var(--color-accent),var(--color-accent))]" />
                  <span className="size-1.5 rotate-45 bg-accent shadow-[0_0_10px_var(--color-accent)]" />
                  <span className="h-px flex-1 bg-[linear-gradient(90deg,var(--color-accent),transparent)]" />
                </span>
              </span>
            </h1>

            <m.p
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 1, ease: EASE, delay: 0.45 }}
              className="mx-auto mt-5 max-w-[22rem] text-center text-[15.5px] leading-relaxed text-white/70 text-balance lg:mx-0 lg:max-w-md lg:text-left lg:text-[17px]"
            >
              {company.slogan}
            </m.p>

            <div className="mt-8 lg:max-w-[440px]">
              <ContactActions delay={0.55} />
            </div>
          </div>
        </div>
      </div>
    </header>
  )
}
