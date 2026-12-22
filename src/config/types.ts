/**
 * Popcard — white-label configuration schema.
 *
 * Every piece of client-specific data lives in `business.ts` and follows this
 * shape. Components never hard-code client data: duplicate `business.ts`,
 * change the values, rebuild, and you have a new card.
 *
 * This file must stay free of browser APIs and asset imports: it is also
 * read at build time (see vite.config.ts) to generate `/contact.vcf`.
 */

/** Built-in icons for the service cards (see src/components/ServicesSection.tsx). */
export type ServiceIconId = 'caftan' | 'gallery' | 'calendar' | 'reviews' | 'info' | 'occasion'

export interface BrandTheme {
  /** Page background (very light). */
  background: string
  /** Soft tinted background for sections, tiles and icon circles. */
  soft: string
  /** Main colour: buttons, icons, accent text (must keep AA contrast on white). */
  primary: string
  /** Darker shade of `primary`, for hover and gradients. */
  primaryDark: string
  /** Light decorative accent (never used for text). */
  rose: string
  /** Text colour for titles and body copy. */
  ink: string
}

export interface LogoConfig {
  /**
   * Path (in /public) to the official logo file, e.g. "/brand/logo.svg".
   * Leave undefined to use the built-in typographic logo.
   */
  src?: string
  /** Version of the logo for dark backgrounds, if different. */
  srcOnDark?: string
  /** Text alternative. */
  alt: string
  /** Typographic logo, used when no `src` is provided. */
  wordmark: { primary: string; secondary: string }
}

export interface ProfileConfig {
  /** Honorific shown before the name, e.g. "Maître". */
  honorific?: string
  firstName: string
  lastName: string
  role: string
  /** Square portrait in /public (WebP recommended), shown as the avatar. */
  photo?: string
  /**
   * Same portrait as a JPEG path in /public, embedded in the vCard at build
   * time so the photo appears in the phone's contacts.
   */
  photoJpeg?: string
}

export interface ContactConfig {
  /** E.164 phone number used for calls, e.g. "+212661970550". */
  phone: string
  /** Human-friendly display version. */
  phoneDisplay: string
  /**
   * WhatsApp number, digits only with country code, no "+" (wa.me format).
   * ⚠️ Must be confirmed with the client before going to production.
   */
  whatsapp: string
  /** Optional second number (E.164 + display), printed on the card and in the vCard. */
  phone2?: string
  phone2Display?: string
  /** Optional: hidden everywhere when empty. */
  email?: string
  /** Optional: hidden everywhere when empty. */
  website?: string
  websiteDisplay?: string
  /**
   * Optional Google Maps link of the practice (a share.google or maps.app.goo.gl
   * link works). Used for "Itinéraire" buttons; shows the location section even
   * without a postal address.
   */
  mapsUrl?: string
  /** Optional: the address section, directions and vCard ADR are hidden when absent. */
  address?: {
    street: string
    city: string
    country: string
    /** Optional postal code — leave empty rather than guessing. */
    postalCode?: string
  }
}

export interface ServiceItem {
  id: string
  title: string
  /** Short supporting line. Keep it factual, no invented claims. */
  description: string
  icon: ServiceIconId
  /** External link (e.g. an Instagram highlight). Otherwise the card opens WhatsApp. */
  link?: { url: string; label: string }
  /** Prefilled WhatsApp message, used when there is no `link`. */
  whatsappMessage?: string
}

export interface SocialLink {
  label: string
  url: string
  /** Pick from the built-in icon set. */
  icon: 'instagram' | 'facebook' | 'linkedin' | 'youtube' | 'tiktok' | 'link'
}

export interface BusinessConfig {
  company: {
    name: string
    /** One-line activity description. */
    activity: string
    slogan: string
    /** Short category line shown above the hero title. */
    eyebrow: string
  }
  logo: LogoConfig
  profile: ProfileConfig
  contact: ContactConfig
  theme: BrandTheme
  /** Services section. */
  categories: {
    eyebrow: string
    title: string
    subtitle: string
    items: ServiceItem[]
    /** Optional closing card inviting contact on WhatsApp. */
    cta?: { eyebrow: string; title: string; text: string; button: string; whatsappMessage: string }
  }
  /** Optional photo of the office (4:3 works best), shown in the location section. */
  office?: { src: string; alt: string; width: number; height: number }
  /** WhatsApp appointment action. */
  quote: {
    cta: string
    whatsappMessage: string
  }
  share: {
    /**
     * Canonical public URL used for the QR code and sharing. When empty, the
     * URL the page was opened from is used (recommended on Vercel).
     */
    canonicalUrl: string
    title: string
    text: string
  }
  social: SocialLink[]
  seo: {
    title: string
    description: string
  }
  popcard: {
    /** Show the discreet "Powered by Popcard" mention in the footer. */
    showBranding: boolean
    /** Optional link. Empty string renders plain text. */
    url: string
  }
}
