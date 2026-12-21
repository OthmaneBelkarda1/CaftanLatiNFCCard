import fs from 'node:fs'
import path from 'node:path'
import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import business from './src/config/business.ts'
import { buildVCard } from './src/lib/vcard.ts'

/**
 * Generates /contact.vcf from src/config/business.ts.
 * A real static file opens the native "Add contact" sheet reliably on iOS Safari.
 * The portrait (profile.photoJpeg) is embedded so it shows in the phone's contacts.
 */
function vcardPlugin(): Plugin {
  const photo = () => {
    const file = business.profile.photoJpeg
    if (!file) return undefined
    const abs = path.join(import.meta.dirname, 'public', file.replace(/^\//, ''))
    return fs.existsSync(abs) ? fs.readFileSync(abs).toString('base64') : undefined
  }
  const source = () => buildVCard(business, photo())
  return {
    name: 'popcard-vcard',
    configureServer(server) {
      server.middlewares.use('/contact.vcf', (_req, res) => {
        res.setHeader('Content-Type', 'text/vcard; charset=utf-8')
        res.end(source())
      })
    },
    generateBundle() {
      this.emitFile({ type: 'asset', fileName: 'contact.vcf', source: source() })
    },
  }
}

/** Injects SEO / theme values from the config into index.html. */
function htmlConfigPlugin(): Plugin {
  const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')
  // Social crawlers need absolute URLs: canonical URL, else Vercel's production domain.
  const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL
  const origin = (business.share.canonicalUrl || (vercel ? `https://${vercel}` : '')).replace(/\/$/, '')
  return {
    name: 'popcard-html',
    transformIndexHtml(html) {
      return html
        .replace(/%OG_IMAGE%/g, `${origin}/brand/og-image.jpg`)
        .replace(/%CANONICAL%/g, origin ? `<link rel="canonical" href="${origin}/" />\n    <meta property="og:url" content="${origin}/" />` : '')
        .replace(/%SEO_TITLE%/g, esc(business.seo.title))
        .replace(/%SEO_DESCRIPTION%/g, esc(business.seo.description))
        .replace(/%THEME_MIDNIGHT%/g, business.theme.midnight)
        .replace(/%COMPANY%/g, esc(business.company.name))
        .replace(/%HERO_POSTER%/g, business.hero.poster)
        .replace(/%HERO_SRCSET%/g, business.hero.posterSrcSet ?? '')
    },
  }
}

export default defineConfig({
  plugins: [react(), tailwindcss(), vcardPlugin(), htmlConfigPlugin()],
  build: {
    target: 'es2020',
    cssCodeSplit: true,
    assetsInlineLimit: 2048,
    // The only large chunk is the lazy three.js scene, loaded after first interaction.
    chunkSizeWarningLimit: 1000,
  },
})
