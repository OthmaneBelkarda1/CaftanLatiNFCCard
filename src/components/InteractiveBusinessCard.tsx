import { useEffect, useRef, useState, type ReactNode, type PointerEvent as ReactPointerEvent } from 'react'
import { animate, m, useMotionTemplate, useMotionValue, useReducedMotion, useSpring, useTransform } from 'framer-motion'
import { Globe, Mail, MapPin, Phone, Rotate3d } from 'lucide-react'
import business from '../config/business'
import { fullAddress } from '../lib/links'
import { getShareUrl } from '../lib/share'
import { useQrCode } from '../hooks/useQrCode'
import { useInView } from '../hooks/useInView'
import Logo from './ui/Logo'
import { NfcMark } from './ui/icons'
import BrandMark from './ui/BrandMark'
import Reveal from './ui/Reveal'

const EDGE_LAYERS = [-1.5, -1, -0.5, 0, 0.5, 1, 1.5]
const MAX_TILT = 14

/** Contact lines printed on the card: phone, then e-mail / website / address when configured (no social links). */
export function cardRows(withAddress = false): { key: string; icon: (size: number) => ReactNode; text: string }[] {
  const { contact } = business
  const rows: { key: string; icon: (size: number) => ReactNode; text: string }[] = [
    { key: 'tel', icon: (s) => <Phone size={s} strokeWidth={2.2} />, text: contact.phoneDisplay },
  ]
  if (contact.phone2) rows.push({ key: 'tel2', icon: (s) => <Phone size={s} strokeWidth={2.2} />, text: contact.phone2Display ?? contact.phone2 })
  if (contact.email) rows.push({ key: 'mail', icon: (s) => <Mail size={s} strokeWidth={2.2} />, text: contact.email })
  if (contact.website)
    rows.push({ key: 'web', icon: (s) => <Globe size={s} strokeWidth={2.2} />, text: contact.websiteDisplay ?? contact.website.replace(/^https?:\/\//, '') })
  if (withAddress && contact.address) rows.push({ key: 'adr', icon: (s) => <MapPin size={s} strokeWidth={2.2} />, text: fullAddress(business) })
  return rows
}

/** Front — black lacquer card with gold foil, as it would be printed. */
function CardFront() {
  const { company } = business
  return (
    <div className="card-face absolute inset-0 overflow-hidden rounded-[18px] [border:1px_solid_transparent] [background:radial-gradient(120%_95%_at_0%_0%,#2a261f_0%,transparent_55%)_padding-box,linear-gradient(155deg,#1b1b1f_0%,#0a0a0c_100%)_padding-box,linear-gradient(135deg,rgba(234,217,174,.95),rgba(198,161,91,.25)_40%,rgba(234,217,174,.75))_border-box]">
      <div aria-hidden className="absolute inset-[4.5%] rounded-[10px] border border-accent/30" />
      <BrandMark tone="light" className="absolute -right-[12%] -bottom-[22%] h-[100%] w-auto opacity-[0.06]" />

      <div className="relative flex h-full items-center">
        <div className="flex w-[46%] justify-center">
          <Logo tone="light" layout="stacked" className="text-[clamp(1.05rem,5vw,1.4rem)]" />
        </div>
        <div aria-hidden className="h-[58%] w-px bg-[linear-gradient(180deg,transparent,var(--color-accent),transparent)]" />
        <div className="min-w-0 flex-1 pr-[8%] pl-[5.5%]">
          <p className="font-display text-[clamp(0.46rem,1.9vw,0.56rem)] font-semibold tracking-[0.32em] text-ice/70 uppercase">{company.eyebrow}</p>
          <ul className="mt-[9%] space-y-[0.55em] text-[clamp(0.55rem,2.35vw,0.7rem)] font-medium text-white/90">
            {cardRows().map((row) => (
              <li key={row.key} className="flex items-center gap-1.5">
                <span className="grid size-[1.7em] shrink-0 place-items-center rounded-full bg-[linear-gradient(145deg,var(--color-ice),var(--color-accent))] text-midnight">
                  {row.icon(9)}
                </span>
                <span className="truncate">{row.text}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <NfcMark size={18} className="absolute top-[9%] right-[7%] text-accent/80" />
    </div>
  )
}

/** Back — ivory face: portrait, contact details, QR code. */
function CardBack({ qr }: { qr: string | null }) {
  const { profile } = business
  return (
    <div className="card-face absolute inset-0 overflow-hidden rounded-[18px] [transform:rotateY(180deg)] [border:1px_solid_transparent] [background:radial-gradient(100%_80%_at_100%_0%,rgba(234,217,174,.45),transparent_60%)_padding-box,linear-gradient(155deg,#fdfbf6_0%,#efe8da_100%)_padding-box,linear-gradient(135deg,#ead9ae,#b8975a_45%,#f3e7c6)_border-box]">
      <div aria-hidden className="absolute inset-[4.5%] rounded-[10px] border border-royal/20" />
      <div className="relative flex h-full gap-[5%] p-[8.5%]">
        <div className="flex min-w-0 flex-1 flex-col justify-between">
          <div className="flex items-center gap-2.5">
            {profile.photo ? (
              <img src={profile.photo} alt="" className="size-[2.6rem] shrink-0 rounded-full object-cover ring-1 ring-accent/70" />
            ) : (
              <BrandMark tone="color" className="h-9 w-auto" />
            )}
            <div className="min-w-0">
              <p className="truncate font-logo text-[clamp(0.85rem,3.6vw,1.05rem)] leading-tight font-semibold text-brand-ink">
                {profile.honorific ? `${profile.honorific} ` : ''}
                {profile.firstName} {profile.lastName}
              </p>
              <p className="text-[clamp(0.5rem,2vw,0.6rem)] font-semibold tracking-[0.3em] text-royal uppercase">{profile.role}</p>
            </div>
          </div>
          <ul className="space-y-[0.45em] text-[clamp(0.55rem,2.35vw,0.7rem)] font-medium text-brand-ink/85">
            {cardRows(true).map((row) => (
              <li key={row.key} className="flex items-center gap-2">
                <span className="shrink-0 text-royal">{row.icon(12)}</span>
                <span className="truncate">{row.text}</span>
              </li>
            ))}
          </ul>
        </div>
        <div className="flex w-[30%] shrink-0 flex-col items-center justify-center gap-1.5">
          <div className="aspect-square w-full rounded-xl bg-white p-[9%] shadow-[0_8px_24px_-10px_rgba(20,18,14,0.45)] ring-1 ring-accent/40">
            {qr && <div className="h-full w-full [&>svg]:h-full [&>svg]:w-full" dangerouslySetInnerHTML={{ __html: qr }} />}
          </div>
          <span className="text-[8px] font-semibold tracking-[0.22em] text-royal uppercase">Scanner</span>
        </div>
      </div>
    </div>
  )
}

export default function InteractiveBusinessCard() {
  const [flipped, setFlipped] = useState(false)
  const reduced = useReducedMotion()
  const interacted = useRef(false)
  const section = useRef<HTMLElement>(null)
  const inView = useInView(section)
  const qr = useQrCode(getShareUrl())

  const tiltX = useMotionValue(0)
  const tiltY = useMotionValue(0)
  const flip = useMotionValue(0)
  const glareX = useMotionValue(30)
  const glareY = useMotionValue(20)

  const spring = { stiffness: 160, damping: 18, mass: 0.6 }
  const rx = useSpring(tiltX, spring)
  const ry = useSpring(tiltY, spring)
  const rotateY = useTransform(() => ry.get() + flip.get())
  const shadowX = useTransform(ry, (v) => -v * 1.4)
  const glare = useMotionTemplate`radial-gradient(circle at ${glareX}% ${glareY}%, rgba(255,255,255,.28), rgba(255,255,255,0) 52%)`
  const sheenPos = useTransform(ry, [-MAX_TILT, MAX_TILT], ['0%', '100%'])
  const shadow = useMotionTemplate`${shadowX}px 34px 60px -22px rgba(0,0,0,.65)`

  useEffect(() => {
    const controls = animate(flip, flipped ? 180 : 0, { type: 'spring', stiffness: 70, damping: 14, mass: 0.9 })
    return () => controls.stop()
  }, [flipped, flip])

  // Idle sway on touch devices until the first interaction (no hover there).
  useEffect(() => {
    if (reduced || !inView || !window.matchMedia('(hover: none)').matches) return
    let raf = 0
    const start = performance.now()
    const loop = (now: number) => {
      if (interacted.current) return
      const t = (now - start) / 1000
      tiltY.set(Math.sin(t * 0.8) * 7)
      tiltX.set(Math.cos(t * 0.6) * 3)
      glareX.set(50 + Math.sin(t * 0.8) * 35)
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(raf)
  }, [reduced, inView, tiltX, tiltY, glareX])

  const onMove = (e: ReactPointerEvent<HTMLButtonElement>) => {
    interacted.current = true
    if (reduced) return
    const r = e.currentTarget.getBoundingClientRect()
    const px = (e.clientX - r.left) / r.width
    const py = (e.clientY - r.top) / r.height
    tiltY.set((px - 0.5) * 2 * MAX_TILT)
    tiltX.set(-(py - 0.5) * 2 * MAX_TILT * 0.8)
    glareX.set(px * 100)
    glareY.set(py * 100)
  }
  const reset = () => {
    tiltX.set(0)
    tiltY.set(0)
  }

  return (
    <section ref={section} aria-labelledby="card-title" className="relative overflow-hidden bg-[linear-gradient(180deg,var(--color-midnight)_0%,var(--color-navy)_100%)] py-20 text-white lg:py-28">
      <div aria-hidden className="pointer-events-none absolute top-1/2 left-1/2 h-[520px] w-[520px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(closest-side,color-mix(in_srgb,var(--color-royal)_45%,transparent),color-mix(in_srgb,var(--color-accent)_12%,transparent)_55%,transparent)]" />
      <div className="container-x relative">
        <Reveal className="text-center">
          <p className="eyebrow text-ice/70">Carte de visite</p>
          <h2 id="card-title" className="mx-auto mt-3 max-w-md font-logo text-[clamp(2rem,8.2vw,3rem)] leading-[1.1] font-semibold tracking-[-0.005em] text-balance">
            Toutes les coordonnées, en un geste.
          </h2>
        </Reveal>

        <Reveal delay={0.1} className="mx-auto mt-12 w-full max-w-[400px] [perspective:1300px]">
          <button
            type="button"
            onClick={() => {
              interacted.current = true
              setFlipped((f) => !f)
            }}
            onPointerMove={onMove}
            onPointerLeave={reset}
            onPointerCancel={reset}
            onPointerUp={(e) => e.pointerType !== 'mouse' && reset()}
            aria-pressed={flipped}
            className="block w-full text-left touch-pan-y [-webkit-tap-highlight-color:transparent] focus-visible:outline-offset-8"
          >
            <span className="sr-only">{flipped ? 'Afficher le recto de la carte. ' : 'Retourner la carte pour afficher les coordonnées. '}</span>
            <m.div
              style={{ rotateX: rx, rotateY, boxShadow: shadow }}
              className="relative aspect-[85.6/54] w-full rounded-[18px] [transform-style:preserve-3d]"
            >
              {/* Thickness: stacked edge layers */}
              {EDGE_LAYERS.map((z) => (
                <div
                  key={z}
                  aria-hidden
                  className="absolute inset-0 rounded-[18px] bg-[linear-gradient(90deg,#e3d2a6,#a8874c)]"
                  style={{ transform: `translateZ(${z}px)` }}
                />
              ))}
              <div className="absolute inset-0 [transform-style:preserve-3d] [transform:translateZ(2px)]">
                <CardFront />
                <m.div
                  aria-hidden
                  className="card-face pointer-events-none absolute inset-0 rounded-[18px] mix-blend-soft-light"
                  style={{ background: glare }}
                />
                <m.div
                  aria-hidden
                  className="card-face pointer-events-none absolute inset-0 rounded-[18px] opacity-40 [background-image:linear-gradient(115deg,transparent_35%,rgba(234,217,174,.35)_48%,transparent_60%)] [background-size:250%_100%]"
                  style={{ backgroundPositionX: sheenPos }}
                />
              </div>
              <div className="absolute inset-0 [transform-style:preserve-3d] [transform:translateZ(-2px)]">
                <CardBack qr={qr} />
              </div>
            </m.div>
          </button>
        </Reveal>

        <p className="mt-8 flex items-center justify-center gap-2 text-center text-[13px] text-white/55" aria-live="polite">
          <Rotate3d size={15} strokeWidth={1.7} className="text-ice/70" />
          {flipped ? 'Touchez à nouveau pour revenir au recto.' : 'Touchez la carte pour découvrir les coordonnées.'}
        </p>
      </div>
    </section>
  )
}
