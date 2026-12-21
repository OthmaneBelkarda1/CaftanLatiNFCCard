import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, m } from 'framer-motion'
import { Check, Copy, FileDown, LoaderCircle, Share2, X } from 'lucide-react'
import business from '../config/business'
import { useShare } from '../hooks/useShare'
import { useQrCode } from '../hooks/useQrCode'
import { useToast } from '../hooks/useToast'
import { EASE } from './ui/Reveal'

export function QrBlock({ size = 'md' }: { size?: 'md' | 'lg' }) {
  const { url } = useShare()
  const qr = useQrCode(url, business.theme.navy)
  return (
    <figure className="flex flex-col items-center">
      <div
        className={`relative grid place-items-center rounded-[22px] bg-white p-4 shadow-[0_20px_40px_-24px_rgba(20,18,14,0.45)] ring-1 ring-navy/[0.06] ${
          size === 'lg' ? 'size-[220px]' : 'size-[190px]'
        }`}
      >
        {qr ? (
          <div className="h-full w-full [&>svg]:h-full [&>svg]:w-full" role="img" aria-label="QR code de la carte" dangerouslySetInnerHTML={{ __html: qr }} />
        ) : (
          <div className="h-full w-full animate-pulse rounded-xl bg-pearl" />
        )}
      </div>
      <figcaption className="mt-3 max-w-[240px] truncate text-center text-[12px] text-muted">{url.replace(/^https?:\/\//, '')}</figcaption>
    </figure>
  )
}

export function ShareButtons({ tone = 'light' }: { tone?: 'light' | 'dark' }) {
  const { copy, copied, share, canNativeShare } = useShare()
  const toast = useToast()
  const [pdfBusy, setPdfBusy] = useState(false)
  const downloadPdf = async () => {
    if (pdfBusy) return
    setPdfBusy(true)
    try {
      const { downloadCardPdf } = await import('../lib/cardPdf')
      await downloadCardPdf()
      toast('Carte de visite PDF téléchargée')
    } catch {
      toast('Le PDF n’a pas pu être généré')
    } finally {
      setPdfBusy(false)
    }
  }
  const base = 'pressable flex h-13 items-center justify-center gap-2 whitespace-nowrap rounded-2xl px-3 text-[14px] font-medium'
  const secondary = tone === 'light' ? 'border border-line text-navy hover:border-navy/25 bg-white' : 'border border-white/12 text-white hover:border-ice/40'
  return (
    <div className="grid gap-2.5">
      {canNativeShare && (
        <button type="button" onClick={share} className={`${base} bg-[linear-gradient(135deg,var(--color-navy),var(--color-midnight))] ring-1 ring-accent/30 shadow-[0_14px_34px_-14px_rgba(0,0,0,0.6)] hover:ring-accent/60 hover:shadow-[0_16px_40px_-12px_var(--color-accent)] font-display font-semibold text-white`}>
          <Share2 size={17} strokeWidth={1.9} className="text-ice" />
          Partager la carte
        </button>
      )}
      <div className="grid grid-cols-1 gap-2.5 min-[360px]:grid-cols-2">
        <button type="button" onClick={copy} className={`${base} ${secondary}`} aria-live="polite">
          {copied ? <Check size={17} strokeWidth={2.2} className="text-royal" /> : <Copy size={16} strokeWidth={1.8} />}
          {copied ? 'Lien copié' : 'Copier le lien'}
        </button>
        <button type="button" onClick={downloadPdf} aria-busy={pdfBusy} className={`${base} ${secondary}`}>
          {pdfBusy ? <LoaderCircle size={16} strokeWidth={1.8} className="animate-spin" /> : <FileDown size={16} strokeWidth={1.8} />}
          Carte PDF
        </button>
      </div>
    </div>
  )
}

export default function ShareModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const dialog = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    const prev = document.activeElement as HTMLElement | null
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    document.addEventListener('keydown', onKey)
    document.documentElement.style.overflow = 'hidden'
    window.setTimeout(() => dialog.current?.focus(), 30)
    return () => {
      document.removeEventListener('keydown', onKey)
      document.documentElement.style.overflow = ''
      prev?.focus()
    }
  }, [open, onClose])

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-[60] flex items-end justify-center sm:items-center">
          <m.div
            className="absolute inset-0 bg-midnight/60 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            onClick={onClose}
          />
          <m.div
            ref={dialog}
            role="dialog"
            aria-modal="true"
            aria-labelledby="share-title"
            tabIndex={-1}
            initial={{ y: '100%', opacity: 0.6 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: '100%', opacity: 0 }}
            transition={{ duration: 0.55, ease: EASE }}
            className="pb-safe relative w-full max-w-[440px] rounded-t-[30px] bg-pearl px-5 pt-3 outline-none sm:rounded-[30px] sm:pb-6"
          >
            <div aria-hidden className="mx-auto mb-4 h-1 w-10 rounded-full bg-navy/15 sm:hidden" />
            <div className="flex items-center justify-between">
              <h2 id="share-title" className="font-logo text-[23px] font-semibold tracking-[-0.005em] text-navy">
                Partager la carte
              </h2>
              <button type="button" onClick={onClose} aria-label="Fermer" className="pressable grid size-10 place-items-center rounded-full bg-white text-navy ring-1 ring-line">
                <X size={18} strokeWidth={1.9} />
              </button>
            </div>
            <p className="mt-1 text-[13.5px] text-muted">Scannez le QR code ou envoyez le lien.</p>
            <div className="my-6">
              <QrBlock />
            </div>
            <ShareButtons />
          </m.div>
        </div>
      )}
    </AnimatePresence>
  )
}
