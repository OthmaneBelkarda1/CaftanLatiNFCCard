import type { SVGProps } from 'react'

type IconProps = SVGProps<SVGSVGElement> & { size?: number }

export function WhatsAppIcon({ size = 20, ...props }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden {...props}>
      <path
        d="M12 3.2a8.8 8.8 0 0 0-7.6 13.2L3.2 20.8l4.5-1.2A8.8 8.8 0 1 0 12 3.2Z"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinejoin="round"
      />
      <path
        d="M9.1 7.9c.2-.4.4-.4.7-.4h.5c.2 0 .4 0 .6.4l.8 1.9c.1.2 0 .4-.1.6l-.5.6c-.1.1-.2.3 0 .5.3.6.8 1.2 1.3 1.6.6.5 1.2.8 1.6 1 .2.1.4.1.5-.1l.7-.8c.2-.2.3-.2.6-.1l1.8.9c.2.1.4.2.4.3.1.2.1.9-.2 1.6-.3.7-1.5 1.3-2.1 1.3-.5 0-1.1.2-3.5-.8-2.9-1.2-4.6-4.1-4.8-4.3-.1-.2-1.1-1.5-1.1-2.9 0-1.4.7-2.1 1-2.4Z"
        fill="currentColor"
      />
    </svg>
  )
}

/** Contactless / NFC mark: concentric arcs radiating from a point. */
const nfcArc = (r: number) => {
  const a = (52 * Math.PI) / 180
  const x = (4 + r * Math.cos(a)).toFixed(2)
  return `M${x} ${(12 - r * Math.sin(a)).toFixed(2)}A${r} ${r} 0 0 1 ${x} ${(12 + r * Math.sin(a)).toFixed(2)}`
}
export function NfcMark({ size = 22, ...props }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden {...props}>
      <circle cx="4.6" cy="12" r="1.3" fill="currentColor" />
      {[5.5, 10, 14.5].map((r) => (
        <path key={r} d={nfcArc(r)} stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
      ))}
    </svg>
  )
}

export function SocialIcon({ name, size = 18 }: { name: string; size?: number }) {
  const common = { width: size, height: size, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.7, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const, 'aria-hidden': true }
  switch (name) {
    case 'instagram':
      return (
        <svg {...common}>
          <rect x="3.5" y="3.5" width="17" height="17" rx="5" />
          <circle cx="12" cy="12" r="3.8" />
          <circle cx="17.2" cy="6.8" r=".6" fill="currentColor" />
        </svg>
      )
    case 'facebook':
      return (
        <svg {...common}>
          <path d="M14.5 8.5h2V5h-2.6A3.4 3.4 0 0 0 10.5 8.4V11H8v3.4h2.5V21h3.4v-6.6h2.4l.5-3.4h-2.9V9.2c0-.4.3-.7.6-.7Z" />
        </svg>
      )
    case 'linkedin':
      return (
        <svg {...common}>
          <rect x="3.5" y="3.5" width="17" height="17" rx="3" />
          <path d="M8 10.5V16M8 7.8v.1M11.5 16v-3.2a2 2 0 0 1 4 0V16M11.5 10.5V16" />
        </svg>
      )
    default:
      return (
        <svg {...common}>
          <path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1" />
        </svg>
      )
  }
}
