import { useCallback, useState } from 'react'
import business from '../config/business'
import { getShareUrl } from '../lib/share'
import { useToast } from './useToast'

async function copyText(text: string) {
  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch {
    // Fallback for older WebViews without the async clipboard API.
    const ta = document.createElement('textarea')
    ta.value = text
    ta.setAttribute('readonly', '')
    ta.style.cssText = 'position:fixed;opacity:0;top:0'
    document.body.appendChild(ta)
    ta.select()
    const ok = document.execCommand('copy')
    ta.remove()
    return ok
  }
}

export function useShare() {
  const toast = useToast()
  const [copied, setCopied] = useState(false)
  const url = getShareUrl()
  const canNativeShare = typeof navigator !== 'undefined' && typeof navigator.share === 'function'

  const copy = useCallback(async () => {
    const ok = await copyText(url)
    if (ok) {
      setCopied(true)
      toast('Lien copié dans le presse-papiers')
      window.setTimeout(() => setCopied(false), 2200)
    } else {
      toast('Copie impossible — sélectionnez le lien manuellement')
    }
  }, [url, toast])

  /** Native share sheet; returns false if unavailable so callers can fall back. */
  const share = useCallback(async () => {
    if (!canNativeShare) return false
    try {
      await navigator.share({ title: business.share.title, text: business.share.text, url })
    } catch {
      /* user dismissed the sheet */
    }
    return true
  }, [canNativeShare, url])

  return { url, copy, copied, share, canNativeShare }
}
