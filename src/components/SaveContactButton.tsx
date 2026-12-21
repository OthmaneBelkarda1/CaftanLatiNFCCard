import { UserPlus } from 'lucide-react'
import business from '../config/business'
import { buildVCard, vcardFileName } from '../lib/vcard'
import { useToast } from '../hooks/useToast'

const isIOS = () =>
  /iPad|iPhone|iPod/.test(navigator.userAgent) ||
  (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)

/**
 * Downloads the vCard. iOS opens /contact.vcf natively (Add to Contacts sheet).
 * Elsewhere the static file is fetched (it carries the portrait, embedded at
 * build time) and downloaded; if that fails, a vCard is generated on the fly.
 */
export async function saveContact() {
  const url = `${import.meta.env.BASE_URL}contact.vcf`
  if (isIOS()) {
    window.location.href = url
    return
  }
  let blob: Blob
  try {
    const res = await fetch(url, { cache: 'no-cache' })
    if (!res.ok) throw new Error(String(res.status))
    blob = new Blob([await res.text()], { type: 'text/vcard;charset=utf-8' })
  } catch {
    blob = new Blob([buildVCard(business)], { type: 'text/vcard;charset=utf-8' })
  }
  const href = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = href
  a.download = vcardFileName(business)
  document.body.appendChild(a)
  a.click()
  a.remove()
  window.setTimeout(() => URL.revokeObjectURL(href), 4000)
}

interface Props {
  tone?: 'light' | 'dark'
  label?: string
  className?: string
}

export default function SaveContactButton({ tone = 'dark', label = 'Enregistrer le contact', className = '' }: Props) {
  const toast = useToast()
  const onDark = tone === 'dark'
  return (
    <button
      type="button"
      onClick={async () => {
        await saveContact()
        toast('Fiche contact téléchargée')
      }}
      className={`group pressable relative flex h-14 w-full items-center justify-center gap-3 overflow-hidden rounded-2xl font-display text-[15px] font-semibold tracking-[0.01em] ${
        onDark
          ? 'bg-[linear-gradient(180deg,#ffffff,#f3ead6)] text-brand-ink shadow-[0_0_0_1px_rgba(234,217,174,0.5),0_10px_40px_-10px_color-mix(in_srgb,var(--color-accent)_85%,transparent),inset_0_-2px_0_rgba(122,90,43,0.12)] hover:shadow-[0_0_0_1px_rgba(234,217,174,0.8),0_12px_50px_-8px_var(--color-accent)]'
          : 'bg-navy text-white shadow-[0_18px_40px_-18px_rgba(20,18,14,0.7)] hover:bg-[#222226]'
      } ${className}`}
    >
      {/* Slow light sweep */}
      <span
        aria-hidden
        className={`pointer-events-none absolute inset-y-0 left-0 w-1/3 motion-safe:animate-[shine_5.5s_var(--ease-premium)_2s_infinite] ${
          onDark
            ? 'bg-[linear-gradient(90deg,transparent,rgba(234,217,174,0.45),transparent)]'
            : 'bg-[linear-gradient(90deg,transparent,rgba(255,255,255,0.16),transparent)]'
        }`}
      />
      <span
        className={`grid size-8 place-items-center rounded-full transition-transform duration-500 ease-[var(--ease-premium)] group-hover:scale-110 ${
          onDark ? 'bg-[linear-gradient(145deg,var(--color-accent),var(--color-royal))] text-white' : 'bg-white/10 text-ice'
        }`}
      >
        <UserPlus size={16} strokeWidth={2} />
      </span>
      {label}
    </button>
  )
}
