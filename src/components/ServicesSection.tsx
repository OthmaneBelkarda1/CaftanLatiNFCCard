import { ArrowUpRight, CalendarCheck, Heart, Images, Info, PartyPopper, Sparkles, type LucideIcon } from 'lucide-react'
import business from '../config/business'
import type { ServiceIconId, ServiceItem } from '../config/types'
import { whatsappLink } from '../lib/links'
import Reveal from './ui/Reveal'
import { WhatsAppIcon } from './ui/icons'

const ICONS: Record<ServiceIconId, LucideIcon> = {
  caftan: Sparkles,
  gallery: Images,
  calendar: CalendarCheck,
  reviews: Heart,
  info: Info,
  occasion: PartyPopper,
}

const linkOf = (item: ServiceItem) => ({
  href: item.link?.url ?? whatsappLink(business.contact.whatsapp, item.whatsappMessage),
  action: item.link ? 'Instagram' : 'WhatsApp',
  label: item.link?.label ?? 'Réserver sur WhatsApp',
})

/** First service, shown wide and in colour. */
function FeaturedCard({ item }: { item: ServiceItem }) {
  const Icon = ICONS[item.icon] ?? Sparkles
  const { href, label } = linkOf(item)
  return (
    <li className="col-span-2 lg:col-span-1 lg:row-span-2">
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`${item.title} — ${label}`}
        className="pressable relative flex h-full flex-col overflow-hidden rounded-3xl bg-[linear-gradient(140deg,var(--color-berry),var(--color-berry-dark))] p-5 text-white shadow-[0_18px_40px_-20px_rgba(157,18,73,0.7)] lg:p-7"
      >
        <span aria-hidden className="star-pattern absolute inset-0 opacity-[0.08] [filter:brightness(0)_invert(1)]" />
        <span className="relative flex items-center gap-3">
          <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-white/15 ring-1 ring-white/25">
            <Icon size={20} strokeWidth={1.7} />
          </span>
          <span className="font-logo text-[23px] leading-tight font-semibold">{item.title}</span>
        </span>
        <span className="relative mt-3 block text-[14px] leading-relaxed text-white/85">{item.description}</span>
        <span className="relative mt-4 inline-flex w-fit items-center gap-2 rounded-full bg-white px-4 py-2 text-[13px] font-semibold text-berry lg:mt-auto">
          {item.link ? <ArrowUpRight size={15} strokeWidth={2.2} /> : <WhatsAppIcon size={15} />}
          {label}
        </span>
      </a>
    </li>
  )
}

function ServiceCard({ item }: { item: ServiceItem }) {
  const Icon = ICONS[item.icon] ?? Sparkles
  const { href, action, label } = linkOf(item)
  return (
    <li>
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`${item.title} — ${label}`}
        className="pressable group flex h-full flex-col rounded-3xl bg-white p-4 ring-1 ring-line hover:shadow-[0_18px_40px_-22px_rgba(157,18,73,0.45)] hover:ring-rose lg:p-5"
      >
        <span className="grid size-10 place-items-center rounded-xl bg-blush text-berry">
          <Icon size={19} strokeWidth={1.7} />
        </span>
        <span className="mt-3 block font-logo text-[18px] leading-tight font-semibold text-plum lg:text-[20px]">{item.title}</span>
        <span className="mt-1 hidden text-[13.5px] leading-relaxed text-muted sm:block">{item.description}</span>
        <span className="mt-auto inline-flex items-center gap-1 pt-2.5 text-[12px] font-semibold text-berry">
          {action}
          <ArrowUpRight size={13} strokeWidth={2.2} className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
        </span>
      </a>
    </li>
  )
}

export default function ServicesSection() {
  const { categories, contact } = business
  const [featured, ...rest] = categories.items
  const cta = categories.cta

  return (
    <section id="services" aria-labelledby="services-title" className="py-10 lg:py-20">
      <div className="container-x">
        <Reveal className="mx-auto max-w-xl text-center">
          <p className="eyebrow text-berry">{categories.eyebrow}</p>
          <h2 id="services-title" className="mt-2 font-logo text-[clamp(1.75rem,7vw,2.6rem)] leading-[1.1] font-semibold text-plum text-balance">
            {categories.title}
          </h2>
          <span aria-hidden className="ornament mt-3">
            <span className="size-1.5 rotate-45 bg-gold" />
          </span>
        </Reveal>

        <Reveal delay={0.05}>
          <ul className="mt-6 grid grid-cols-2 gap-2.5 lg:mt-10 lg:grid-cols-3 lg:gap-4">
            {featured && <FeaturedCard item={featured} />}
            {rest.map((item) => (
              <ServiceCard key={item.id} item={item} />
            ))}
          </ul>
        </Reveal>

        {cta && (
          <Reveal delay={0.05}>
            <div className="mt-2.5 flex flex-col items-center gap-3 rounded-3xl bg-white p-5 text-center ring-1 ring-line sm:flex-row sm:justify-between sm:text-left lg:mt-4 lg:p-6">
              <div>
                <p className="font-logo text-[21px] leading-tight font-semibold text-plum">{cta.title}</p>
                <p className="mt-0.5 text-[13.5px] text-muted">{cta.text}</p>
              </div>
              <a
                href={whatsappLink(contact.whatsapp, cta.whatsappMessage)}
                target="_blank"
                rel="noopener noreferrer"
                className="pressable flex h-12 w-full shrink-0 items-center justify-center gap-2 rounded-2xl bg-[#25D366] px-5 font-display text-[14px] font-semibold text-white shadow-[0_10px_24px_-12px_rgba(37,211,102,0.8)] hover:brightness-105 sm:w-auto"
              >
                <WhatsAppIcon size={18} />
                {cta.button}
              </a>
            </div>
          </Reveal>
        )}
      </div>
    </section>
  )
}
