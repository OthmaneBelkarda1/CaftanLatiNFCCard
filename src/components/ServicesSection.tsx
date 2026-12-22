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

function ServiceCard({ item }: { item: ServiceItem }) {
  const Icon = ICONS[item.icon] ?? Sparkles
  const href = item.link?.url ?? whatsappLink(business.contact.whatsapp, item.whatsappMessage)
  const action = item.link?.label ?? 'Réserver sur WhatsApp'
  return (
    <li>
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`${item.title} — ${action}`}
        className="pressable group flex h-full items-start gap-4 rounded-3xl bg-white p-5 ring-1 ring-line hover:shadow-[0_18px_40px_-22px_rgba(157,18,73,0.45)] hover:ring-rose"
      >
        <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-blush text-berry">
          <Icon size={22} strokeWidth={1.7} />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block font-logo text-[21px] leading-tight font-semibold text-plum">{item.title}</span>
          <span className="mt-1 block text-[14px] leading-relaxed text-muted">{item.description}</span>
          <span className="mt-3 inline-flex items-center gap-1 text-[13px] font-semibold text-berry">
            {action}
            <ArrowUpRight size={15} strokeWidth={2} className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </span>
        </span>
      </a>
    </li>
  )
}

export default function ServicesSection() {
  const { categories, contact } = business
  const cta = categories.cta

  return (
    <section id="services" aria-labelledby="services-title" className="py-16 lg:py-24">
      <div className="container-x">
        <Reveal className="mx-auto max-w-xl text-center">
          <p className="eyebrow text-berry">{categories.eyebrow}</p>
          <h2 id="services-title" className="mt-3 font-logo text-[clamp(2rem,8vw,3rem)] leading-[1.1] font-semibold text-plum text-balance">
            {categories.title}
          </h2>
          <p className="mt-4 text-[15.5px] leading-relaxed text-muted text-pretty">{categories.subtitle}</p>
        </Reveal>

        <Reveal delay={0.05}>
          <ul className="mt-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-3 lg:gap-4">
            {categories.items.map((item) => (
              <ServiceCard key={item.id} item={item} />
            ))}
          </ul>
        </Reveal>

        {cta && (
          <Reveal delay={0.05}>
            <div className="mt-6 overflow-hidden rounded-3xl bg-[linear-gradient(135deg,var(--color-berry),var(--color-berry-dark))] p-7 text-center text-white shadow-[0_24px_50px_-24px_rgba(157,18,73,0.6)] sm:p-10">
              <p className="eyebrow text-white/80">{cta.eyebrow}</p>
              <h3 className="mt-3 font-logo text-[30px] leading-tight font-semibold">{cta.title}</h3>
              <p className="mx-auto mt-2 max-w-md text-[15px] leading-relaxed text-white/85">{cta.text}</p>
              <a
                href={whatsappLink(contact.whatsapp, cta.whatsappMessage)}
                target="_blank"
                rel="noopener noreferrer"
                className="pressable mx-auto mt-6 flex h-13 w-full max-w-xs items-center justify-center gap-2.5 rounded-2xl bg-white font-display text-[15px] font-semibold text-berry hover:bg-cream"
              >
                <WhatsAppIcon size={19} />
                {cta.button}
              </a>
            </div>
          </Reveal>
        )}
      </div>
    </section>
  )
}
