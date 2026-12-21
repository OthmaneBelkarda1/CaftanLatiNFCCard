import { useEffect, useState } from 'react'

/** QR code as an SVG string. The `qrcode` library is loaded on demand. */
export function useQrCode(value: string, dark = '#141416'): string | null {
  const [svg, setSvg] = useState<string | null>(null)
  useEffect(() => {
    let alive = true
    if (!value) return
    import('qrcode')
      .then((QR) =>
        QR.toString(value, {
          type: 'svg',
          margin: 0,
          errorCorrectionLevel: 'M',
          color: { dark, light: '#0000' },
        }),
      )
      .then((s) => alive && setSvg(s))
      .catch(() => alive && setSvg(null))
    return () => {
      alive = false
    }
  }, [value, dark])
  return svg
}
