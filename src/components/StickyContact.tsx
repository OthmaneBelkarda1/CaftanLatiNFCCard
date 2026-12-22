import { useEffect, useState } from 'react'
import { AnimatePresence, m } from 'framer-motion'
import { Phone } from 'lucide-react'
import business from '../config/business'
import { telLink, whatsappLink } from '../lib/links'
import { WhatsAppIcon } from './ui/icons'

/**
 * Discreet floating contact pill (mobile-first). Appears once the hero actions
 * are scrolled away, hides when the location section — which holds
 * equivalent actions — is on screen, so it never covers equivalent content.
 */
export default function StickyContact() {
  const [eligible, setEligible] = useState(false)
  const [scrollingDown, setScrollingDown] = useState(false)
  const visible = eligible && !scrollingDown

  // Step aside while the user scrolls down (reading); come back on pause or scroll up.
  useEffect(() => {
    let last = window.scrollY
    let timer: number | undefined
    const onScroll = () => {
      const y = window.scrollY
      if (Math.abs(y - last) < 6) return
      setScrollingDown(y > last)
      last = y
      window.clearTimeout(timer)
      timer = window.setTimeout(() => setScrollingDown(false), 900)
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.clearTimeout(timer)
    }
  }, [])

  useEffect(() => {
    const ids = ['contact-actions', 'adresse']
    const state = new Map<string, boolean>()
    let heroPassed = false
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          state.set(e.target.id, e.isIntersecting)
          // Use the entry's own geometry: no forced layout.
          if (e.target.id === 'contact-actions') heroPassed = !e.isIntersecting && e.boundingClientRect.bottom < 0
        })
        const anyVisible = ids.some((id) => state.get(id))
        setEligible(heroPassed && !anyVisible)
      },
      { threshold: 0 },
    )
    ids.forEach((id) => {
      const el = document.getElementById(id)
      if (el) io.observe(el)
    })
    return () => io.disconnect()
  }, [])

  const { contact } = business
  return (
    <AnimatePresence>
      {visible && (
        <m.div
          initial={{ opacity: 0, y: 24, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 24, scale: 0.96 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="fixed right-4 bottom-[max(1rem,env(safe-area-inset-bottom))] z-50"
        >
          <div className="flex items-center gap-1 rounded-full bg-white/95 p-1.5 shadow-[0_18px_40px_-14px_rgba(157,18,73,0.45)] ring-1 ring-line backdrop-blur-xl">
            <a
              href={telLink(contact.phone)}
              aria-label={`Appeler le ${contact.phoneDisplay}`}
              className="pressable grid size-11 place-items-center rounded-full text-berry hover:bg-blush"
            >
              <Phone size={18} strokeWidth={1.9} />
            </a>
            <a
              href={whatsappLink(contact.whatsapp)}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Écrire sur WhatsApp"
              className="pressable flex h-11 items-center gap-2 rounded-full bg-[linear-gradient(135deg,var(--color-berry),var(--color-berry-dark))] pr-4 pl-3 max-[359px]:pr-3 text-[13.5px] font-semibold text-white"
            >
              <WhatsAppIcon size={19} />
              <span className="max-[359px]:sr-only">Contacter</span>
            </a>
          </div>
        </m.div>
      )}
    </AnimatePresence>
  )
}
