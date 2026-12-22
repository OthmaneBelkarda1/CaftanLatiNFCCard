import { useId } from 'react'

/**
 * Emblem: a caftan silhouette (wide sleeves, belt, flared skirt) inside a fine
 * seal ring, drawn on a 64×64 grid. The geometry is exported so the PDF card
 * (canvas) draws the very same mark.
 *
 * tone="color" → raspberry → rose, for light backgrounds.
 * tone="light" → white → pale pink, for dark backgrounds.
 */

export const MARK_VIEWBOX = '0 0 64 64'
export const MARK_RATIO = 1

/** Stroked parts: [path, stroke width]. */
export const MARK_STROKES: [string, number][] = [
  // Seal ring
  ['M32 1.6a30.4 30.4 0 1 0 0.001 0Z', 1.3],
  // Inner dotted ring feel: two short arcs framing the neckline
  ['M22.5 9.2Q32 5.6 41.5 9.2', 0.9],
]
/** Filled parts. */
export const MARK_FILLS: string[] = [
  // Bodice with wide sleeves; the neckline dips at the top
  'M27.6 13.2Q32 17.4 36.4 13.2L41.4 15.6L50.6 30.4L45.6 32.6L38.6 24.2L37.8 29.6H26.2L25.4 24.2L18.4 32.6L13.4 30.4L22.6 15.6Z',
  // Belt (mdamma)
  'M25.8 30.8H38.2V34.2H25.8Z',
  // Flared skirt
  'M26.2 35.4H37.8L46.4 52.6Q32 55.6 17.6 52.6Z',
]

export const MARK_COLORS = {
  color: { from: '#C2185B', to: '#E57FA3' },
  light: { from: '#FFFFFF', to: '#F8BBD0' },
}

export default function BrandMark({
  tone = 'color',
  className = '',
  size,
}: {
  tone?: 'color' | 'light'
  className?: string
  /** Width in px. Omit to size with CSS. */
  size?: number
}) {
  const uid = useId().replace(/:/g, '')
  const c = MARK_COLORS[tone === 'light' ? 'light' : 'color']
  const fill = `url(#mk-${uid})`
  return (
    <svg viewBox={MARK_VIEWBOX} className={className} width={size} height={size} aria-hidden>
      <defs>
        <linearGradient id={`mk-${uid}`} gradientUnits="userSpaceOnUse" x1="10" y1="4" x2="54" y2="60">
          <stop offset="0" stopColor={c.from} />
          <stop offset="1" stopColor={c.to} />
        </linearGradient>
      </defs>
      {MARK_STROKES.map(([d, w]) => (
        <path key={d} d={d} fill="none" stroke={fill} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" />
      ))}
      {MARK_FILLS.map((d) => (
        <path key={d} d={d} fill={fill} />
      ))}
    </svg>
  )
}
