import business from '../../config/business'
import BrandMark from './BrandMark'

interface LogoProps {
  /** light = for dark backgrounds, dark = for light backgrounds. */
  tone?: 'light' | 'dark'
  className?: string
  size?: 'sm' | 'md'
  /** horizontal (header) or stacked (as printed on the card). */
  layout?: 'horizontal' | 'stacked'
}

/**
 * Typographic logo: caftan seal + Cormorant Garamond wordmark.
 * If an official file is configured (business.logo.src), it wins.
 */
export default function Logo({ tone = 'light', className = '', size = 'md', layout = 'horizontal' }: LogoProps) {
  const { logo, profile } = business
  const src = tone === 'light' ? (logo.srcOnDark ?? logo.src) : logo.src
  if (src) {
    return <img src={src} alt={logo.alt} className={`${size === 'sm' ? 'h-7' : 'h-9'} w-auto ${className}`} />
  }
  const light = tone === 'light'
  const primary = light ? 'text-white' : 'text-brand-ink'
  const secondary = light ? 'text-ice' : 'text-royal'

  if (layout === 'stacked') {
    return (
      <span className={`inline-flex flex-col items-center text-center ${className}`} role="img" aria-label={logo.alt}>
        <BrandMark tone={light ? 'light' : 'color'} className="h-[2.6em] w-auto" />
        {profile.honorific && (
          <span className={`mt-[0.45em] font-logo text-[0.62em] leading-none italic ${secondary}`}>{profile.honorific}</span>
        )}
        <span className={`mt-[0.12em] font-logo text-[1em] leading-none font-semibold whitespace-nowrap ${primary}`}>
          {logo.wordmark.primary}
        </span>
        <span className={`mt-[0.45em] pl-[0.45em] font-display text-[0.38em] leading-none font-semibold tracking-[0.45em] ${secondary}`}>
          {logo.wordmark.secondary}
        </span>
      </span>
    )
  }

  const mark = size === 'sm' ? 'h-8' : 'h-10'
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`} role="img" aria-label={logo.alt}>
      <BrandMark tone={light ? 'light' : 'color'} className={`${mark} w-auto`} />
      <span className="flex flex-col leading-none">
        <span className={`font-logo font-semibold ${size === 'sm' ? 'text-[17px]' : 'text-[20px]'} ${primary}`}>
          {logo.wordmark.primary}
        </span>
        <span className={`mt-[4px] font-display font-semibold tracking-[0.42em] ${size === 'sm' ? 'text-[7.5px]' : 'text-[8.5px]'} ${secondary}`}>
          {logo.wordmark.secondary}
        </span>
      </span>
    </span>
  )
}
