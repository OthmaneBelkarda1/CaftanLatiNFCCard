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

export default function SaveContactButton({ label = 'Enregistrer le contact', className = '' }: { label?: string; className?: string }) {
  const toast = useToast()
  return (
    <button
      type="button"
      onClick={async () => {
        await saveContact()
        toast('Fiche contact téléchargée')
      }}
      className={`pressable flex h-14 w-full items-center justify-center gap-3 rounded-2xl bg-[linear-gradient(135deg,var(--color-berry),var(--color-berry-dark))] font-display text-[15px] font-semibold text-white shadow-[0_12px_28px_-12px_rgba(194,24,91,0.7)] hover:brightness-110 ${className}`}
    >
      <UserPlus size={18} strokeWidth={2} />
      {label}
    </button>
  )
}
