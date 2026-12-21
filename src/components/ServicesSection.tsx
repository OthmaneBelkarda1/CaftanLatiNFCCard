import { useMemo, useState, type PointerEvent as ReactPointerEvent } from 'react'
import { m } from 'framer-motion'
import { ArrowUpRight, CalendarCheck, Heart, Images, Info, PartyPopper, Sparkles, type LucideIcon } from 'lucide-react'
import business from '../config/business'
import type { ServiceIconId, ServiceItem } from '../config/types'
import { whatsappLink } from '../lib/links'
import Reveal, { EASE } from './ui/Reveal'
import { WhatsAppIcon } from './ui/icons'

const ICONS: Record<ServiceIconId, LucideIcon> = {
  caftan: Sparkles,
  gallery: Images,
  calendar: CalendarCheck,
  reviews: Heart,
  info: Info,
  occasion: PartyPopper,
}

/** Moves the gold spotlight with the pointer (CSS variables, no re-render). */
function trackSpotlight(e: ReactPointerEvent<HTMLElement>) {
  const el = e.currentTarget
  const r = el.getBoundingClientRect()
  el.style.setProperty('--mx', `${e.clientX - r.left}px`)
  el.style.setProperty('--my', `${e.clientY - r.top}px`)
}

const MOBILE_PREVIEW = 6


function ServiceCard({
  item,
  number,
  group,
  order,
  className = '',
}: {
  item: ServiceItem
  number: number
  group: string
  order: number
  className?: string
}) {
  const Icon = ICONS[item.icon] ?? Sparkles
  const href = item.link?.url ?? whatsappLink(business.contact.whatsapp, item.whatsappMessage)
  const action = item.link?.label ?? 'Sur WhatsApp'
  return (
    <m.li
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '0px 0px -8% 0px' }}
      transition={{ duration: 0.7, ease: EASE, delay: Math.min(order, 8) * 0.05 }}
      className={className}
    >
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        onPointerMove={trackSpotlight}
        aria-label={`${item.title} — ${item.link ? item.link.label : 'en parler sur WhatsApp'}`}
        className="group relative flex h-full gap-4 transition-[translate,scale,box-shadow] duration-500 ease-[var(--ease-premium)] active:scale-[0.98] active:duration-75 overflow-hidden rounded-[24px] bg-white p-5 ring-1 ring-navy/[0.07] hover:-translate-y-1 hover:shadow-[0_30px_60px_-30px_rgba(20,18,14,0.45)] hover:ring-accent/40 sm:flex-col sm:gap-0 lg:p-7"
      >
        {/* Pointer-following gold spotlight + hairline that draws in on hover */}
        <span
          aria-hidden
          className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-500 group-hover:opacity-100"
          style={{
            background:
              'radial-gradient(340px circle at var(--mx, 50%) var(--my, 0%), color-mix(in srgb, var(--color-accent) 16%, transparent), transparent 70%)',
          }}
        />
        <span
          aria-hidden
          className="absolute inset-x-6 top-0 h-px origin-left scale-x-0 bg-[linear-gradient(90deg,transparent,var(--color-accent),transparent)] transition-transform duration-700 ease-[var(--ease-premium)] group-hover:scale-x-100"
        />

        <div className="relative flex shrink-0 items-start justify-between sm:w-full">
          <span className="grid size-12 place-items-center rounded-2xl bg-[linear-gradient(150deg,var(--color-navy),var(--color-midnight))] text-ice shadow-[inset_0_1px_0_rgba(234,217,174,0.25),0_14px_26px_-14px_rgba(20,18,14,0.7)] ring-1 ring-accent/25 transition-transform duration-500 ease-[var(--ease-premium)] group-hover:-rotate-6 group-hover:scale-105">
            <Icon size={21} strokeWidth={1.6} />
          </span>
          <span className="hidden font-display text-[11px] font-semibold tracking-[0.2em] text-royal/70 sm:inline">
            {String(number).padStart(2, '0')}
          </span>
        </div>

        <div className="relative flex min-w-0 flex-1 flex-col">
          <h3 className="pr-6 font-logo text-[20px] leading-tight font-semibold text-navy text-balance sm:mt-6 sm:pr-0 lg:text-[24px]">
            {item.title}
          </h3>
          <p className="mt-1.5 text-[13.5px] leading-relaxed text-muted text-pretty sm:mt-2 lg:text-[14.5px]">{item.description}</p>
          <div className="mt-auto hidden items-center justify-between gap-3 pt-6 sm:flex">
            <span className="text-[10.5px] font-semibold tracking-[0.18em] text-royal uppercase">{group || action}</span>
            <span className="grid size-9 shrink-0 place-items-center rounded-full bg-pearl text-navy ring-1 ring-navy/10 transition-colors duration-500 group-hover:bg-navy group-hover:text-ice">
              <ArrowUpRight size={16} strokeWidth={1.9} />
            </span>
          </div>
        </div>

        <ArrowUpRight aria-hidden size={16} strokeWidth={1.9} className="absolute top-5 right-5 text-royal/70 sm:hidden" />
      </a>
    </m.li>
  )
}

/** Closing tile of the full grid: completes the last row and invites contact. */
function ContactTile({ cta, wide }: { cta: NonNullable<(typeof business)['categories']['cta']>; wide: boolean }) {
  const { contact } = business
  return (
    <li className={wide ? 'sm:col-span-2 lg:col-span-1' : ''}>
      <a
        href={whatsappLink(contact.whatsapp, cta.whatsappMessage)}
        target="_blank"
        rel="noopener noreferrer"
        className="group grain relative isolate flex h-full min-h-[260px] flex-col justify-between overflow-hidden rounded-[24px] bg-[linear-gradient(155deg,#2b251b_0%,var(--color-navy)_50%,var(--color-midnight)_100%)] p-7 text-white ring-1 ring-accent/25 transition-[translate,box-shadow] duration-500 ease-[var(--ease-premium)] hover:-translate-y-1 hover:shadow-[0_30px_60px_-30px_rgba(20,18,14,0.6)]"
      >
        <div aria-hidden className="absolute -top-20 -right-20 -z-10 size-64 rounded-full bg-[radial-gradient(closest-side,color-mix(in_srgb,var(--color-accent)_30%,transparent),transparent)]" />
        <div>
          <p className="eyebrow text-ice/70">{cta.eyebrow}</p>
          <h3 className="mt-4 font-logo text-[26px] leading-tight font-semibold text-balance">{cta.title}</h3>
          <p className="mt-2 text-[14px] leading-relaxed text-white/60">{cta.text}</p>
        </div>
        <span className="mt-6 flex h-12 items-center justify-between rounded-2xl bg-pearl pr-1.5 pl-4 font-display text-[14px] font-semibold text-navy transition-colors group-hover:bg-white">
          <span className="flex items-center gap-2.5">
            <WhatsAppIcon size={17} className="text-royal" />
            {cta.button}
          </span>
          <span className="grid size-9 place-items-center rounded-xl bg-navy text-white">
            <ArrowUpRight size={16} strokeWidth={2} />
          </span>
        </span>
      </a>
    </li>
  )
}

export default function ServicesSection() {
  const { categories } = business
  const [active, setActive] = useState('all')
  const [expanded, setExpanded] = useState(false)

  const groups = useMemo(() => categories.groups ?? [], [categories.groups])
  const showFilters = groups.length > 1
  const groupLabel = useMemo(() => Object.fromEntries(groups.map((g) => [g.id, g.label])), [groups])
  const numbered = useMemo(() => categories.items.map((item, i) => ({ item, number: i + 1 })), [categories.items])
  const visible = active === 'all' ? numbered : numbered.filter(({ item }) => item.group === active)
  // On phones the full list is long: show a preview first, the rest on demand.
  const collapsible = active === 'all' && !expanded && visible.length > MOBILE_PREVIEW + 2

  const filters = [
    { id: 'all', label: 'Tout voir', count: categories.items.length },
    ...groups.map((g) => ({ ...g, count: categories.items.filter((i) => i.group === g.id).length })),
  ].filter((f) => f.count > 0)

  return (
    <section id="services" aria-labelledby="services-title" className="relative isolate overflow-hidden bg-pearl py-20 lg:py-32">
      <div aria-hidden className="pointer-events-none absolute -top-40 -right-40 -z-10 h-[520px] w-[520px] rounded-full bg-[radial-gradient(closest-side,color-mix(in_srgb,var(--color-accent)_14%,transparent),transparent)]" />

      <div className="container-x">
        <Reveal className="grid gap-8 lg:grid-cols-[1fr_auto] lg:items-end lg:gap-16">
          <div>
            <p className="eyebrow flex items-center gap-3 text-royal">
              <span className="h-px w-8 bg-accent/60" />
              {categories.eyebrow}
            </p>
            <h2
              id="services-title"
              className="mt-5 max-w-2xl font-logo text-[clamp(2.15rem,8.8vw,3.5rem)] leading-[1.08] font-semibold tracking-[-0.005em] text-navy text-balance"
            >
              {categories.title}
            </h2>
            <p className="mt-5 max-w-xl text-[15.5px] leading-relaxed text-muted text-pretty lg:text-[17px]">{categories.subtitle}</p>
          </div>
          {categories.items.length >= 8 && (
          <div aria-hidden className="flex items-end gap-4">
            <span className="bg-[linear-gradient(180deg,var(--color-accent)_10%,var(--color-royal))] bg-clip-text font-logo text-[clamp(5.5rem,22vw,9rem)] leading-[0.78] font-semibold text-transparent">
              {categories.items.length}
            </span>
            <span className="pb-1 font-display text-[11px] leading-[1.7] font-semibold tracking-[0.22em] text-royal uppercase">
              services
              <br />
              proposés
            </span>
          </div>
          )}
        </Reveal>

        {showFilters && (
        <Reveal delay={0.05} className="-mx-5 mt-10 sm:mx-0 lg:mt-14">
          <div
            role="group"
            aria-label="Filtrer les services"
            className="flex gap-2 overflow-x-auto px-5 pb-2 [scrollbar-width:none] sm:flex-wrap sm:px-0 [&::-webkit-scrollbar]:hidden"
          >
            {filters.map((f) => {
              const on = f.id === active
              return (
                <button
                  key={f.id}
                  type="button"
                  aria-pressed={on}
                  onClick={() => setActive(f.id)}
                  className={`pressable flex h-10 shrink-0 items-center gap-2 rounded-full px-4 text-[13px] font-medium whitespace-nowrap ring-1 ${
                    on
                      ? 'bg-navy text-white shadow-[0_12px_26px_-14px_rgba(20,18,14,0.7)] ring-navy'
                      : 'bg-white text-navy/75 ring-navy/10 hover:text-navy hover:ring-accent/50'
                  }`}
                >
                  {f.label}
                  <span className={`text-[11px] font-semibold tabular-nums ${on ? 'text-ice' : 'text-royal/70'}`}>{f.count}</span>
                </button>
              )
            })}
          </div>
        </Reveal>
        )}

        <ul id="services-list" key={active} className={`${showFilters ? 'mt-6' : 'mt-10 lg:mt-14'} grid gap-3 sm:grid-cols-2 lg:grid-cols-3 lg:gap-4`}>
          {visible.map(({ item, number }, i) => (
            <ServiceCard
              key={item.id}
              item={item}
              number={number}
              group={showFilters && item.group ? (groupLabel[item.group] ?? '') : ''}
              order={i}
              className={collapsible && i >= MOBILE_PREVIEW ? 'max-sm:hidden' : ''}
            />
          ))}
          {active === 'all' && categories.cta && <ContactTile cta={categories.cta} wide={visible.length % 2 === 0} />}
        </ul>

        {collapsible && (
          <button
            type="button"
            onClick={() => setExpanded(true)}
            aria-controls="services-list"
            className="pressable mt-3 flex h-12 w-full items-center justify-center gap-2 rounded-2xl border border-navy/10 bg-white font-display text-[14px] font-semibold text-navy sm:hidden"
          >
            Voir les {visible.length} services
            <span className="text-royal">+{visible.length - MOBILE_PREVIEW}</span>
          </button>
        )}

        <p className="mt-6 flex items-center gap-2 text-[12.5px] text-muted">
          <WhatsAppIcon size={15} className="text-royal" />
          Touchez une carte pour réserver sur WhatsApp ou voir nos stories Instagram.
        </p>
      </div>
    </section>
  )
}
