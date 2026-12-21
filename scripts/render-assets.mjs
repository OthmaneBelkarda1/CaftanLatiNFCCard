/**
 * Popcard — regenerates the brand images derived from the 3D scene and the config:
 *
 *   public/brand/caftan-poster.webp      (920 px, transparent — hero poster & no-WebGL fallback)
 *   public/brand/caftan-poster-640.webp  (640 px variant for phones)
 *   public/brand/og-image.jpg           (1200×630 — link preview on WhatsApp, Facebook, LinkedIn…)
 *   public/brand/apple-touch-icon.png   (180×180 — home-screen icon)
 *
 * Usage:   npm run dev            (in another terminal)
 *          npm run render:assets
 *
 * Uses your installed Google Chrome (or set CHROME_PATH). Requires Node ≥ 22.6.
 */
import { chromium } from 'playwright-core'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import business from '../src/config/business.ts'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const brand = path.join(root, 'public', 'brand')
const DEV_URL = process.env.DEV_URL ?? 'http://localhost:5173'
const CHROME =
  process.env.CHROME_PATH ??
  [
    'C:/Program Files/Google/Chrome/Application/chrome.exe',
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '/usr/bin/google-chrome',
  ].find((p) => fs.existsSync(p))

if (!CHROME) throw new Error('Chrome not found — set CHROME_PATH')
fs.mkdirSync(brand, { recursive: true })

const browser = await chromium.launch({
  executablePath: CHROME,
  args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'],
})
const page = await browser.newPage({ viewport: { width: 1000, height: 1000 } })

const toWebp = (b64, size) =>
  page.evaluate(
    async ({ b64, size }) => {
      const img = new Image()
      img.src = 'data:image/png;base64,' + b64
      await img.decode()
      const c = document.createElement('canvas')
      c.width = c.height = size
      const ctx = c.getContext('2d')
      ctx.imageSmoothingQuality = 'high'
      ctx.drawImage(img, 0, 0, size, size)
      return c.toDataURL('image/webp', 0.86).split(',')[1]
    },
    { b64, size },
  )

// 1. Poster — rendered by the real 3D scene (dev-only route).
console.log('› poster from', `${DEV_URL}/?render=poster`)
await page.goto(`${DEV_URL}/?render=poster`)
await page.waitForSelector('#poster[data-ready="true"]', { timeout: 120_000 })
const png = (await page.locator('#poster').screenshot({ omitBackground: true })).toString('base64')
for (const [file, size] of [['caftan-poster.webp', 920], ['caftan-poster-640.webp', 640]]) {
  fs.writeFileSync(path.join(brand, file), Buffer.from(await toWebp(png, size), 'base64'))
  console.log('  ✓', file)
}

// 2. Open Graph image (link previews): name on the left, the 3D caftan on the right.
const t = business.theme
const portraitFile = business.profile.photoJpeg && path.join(root, 'public', business.profile.photoJpeg)
const portrait = portraitFile && fs.existsSync(portraitFile)
  ? `data:image/jpeg;base64,${fs.readFileSync(portraitFile).toString('base64')}`
  : ''
const posterFile = path.join(brand, 'caftan-poster.webp')
const poster = `data:image/webp;base64,${fs.readFileSync(posterFile).toString('base64')}`
const mark = fs.readFileSync(path.join(root, 'public', 'favicon.svg'), 'utf8')
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;')
const font = (file) => fs.readFileSync(path.join(root, `node_modules/@fontsource/cormorant-garamond/files/${file}`)).toString('base64')
const fontFaces = [
  ['600', 'normal', 'cormorant-garamond-latin-600-normal.woff2'],
  ['500', 'italic', 'cormorant-garamond-latin-500-italic.woff2'],
]
  .map(([w, st, f]) => `@font-face{font-family:Cormorant;font-weight:${w};font-style:${st};src:url(data:font/woff2;base64,${font(f)}) format('woff2')}`)
  .join('')
const p = business.profile
await page.setViewportSize({ width: 1200, height: 630 })
await page.setContent(`<html><head><style>${fontFaces}</style></head><body style="margin:0;font-family:'Segoe UI Variable Display','Segoe UI',Inter,Helvetica,sans-serif">
<div style="width:1200px;height:630px;position:relative;overflow:hidden;color:#fff;background:radial-gradient(80% 90% at 0% 0%,#3a1622 0%,${t.navy} 40%,${t.midnight} 85%)">
  <div style="position:absolute;inset:26px;border:1px solid ${t.accent}55;border-radius:22px"></div>
  <div style="position:absolute;right:92px;top:95px;width:440px;height:440px;border-radius:50%;background:radial-gradient(closest-side,${t.accent}55,transparent)"></div>
  ${!portrait ? `<img src="${poster}" style="position:absolute;right:70px;top:35px;width:560px;height:560px;object-fit:contain"/>` : ''}
  ${portrait ? `<div style="position:absolute;right:122px;top:125px;width:380px;height:380px;border-radius:50%;padding:4px;background:conic-gradient(from 210deg,${t.accentLight},${t.accent},${t.royal},${t.accentLight})"><img src="${portrait}" style="width:100%;height:100%;border-radius:50%;object-fit:cover;display:block;border:4px solid ${t.midnight};box-sizing:border-box"/></div>` : ''}
  <div style="position:absolute;left:84px;top:84px;display:flex;align-items:center;gap:16px">
    <div style="width:56px;height:56px">${mark.replace('<svg ', '<svg width="56" height="56" ')}</div>
    <div style="font-size:15px;letter-spacing:.32em;color:${t.accentLight};font-weight:600;text-transform:uppercase">${esc(business.company.eyebrow)}</div>
  </div>
  ${p.honorific ? `<div style="position:absolute;left:84px;top:178px;font-family:Cormorant;font-style:italic;font-weight:500;font-size:50px;color:${t.accentLight}">${esc(p.honorific)}</div>` : ''}
  <div style="position:absolute;left:80px;top:226px;font-family:Cormorant;font-size:116px;font-weight:600;line-height:1;background:linear-gradient(180deg,#fff 30%,${t.accentLight} 70%,${t.accent});-webkit-background-clip:text;color:transparent">${esc(business.logo.wordmark.primary)}</div>
  <div style="position:absolute;left:88px;top:366px;font-size:24px;font-weight:600;letter-spacing:.62em;color:${t.accent}">${esc(business.logo.wordmark.secondary)}</div>
  <div style="position:absolute;left:86px;top:418px;width:150px;height:1px;background:linear-gradient(90deg,${t.accent},transparent)"></div>
  <div style="position:absolute;left:86px;top:446px;width:520px;font-size:25px;line-height:1.4;color:rgba(255,255,255,.75)">${esc(business.company.slogan)}</div>
  <div style="position:absolute;left:86px;bottom:66px;font-size:21px;letter-spacing:.04em;color:${t.accentLight}">${esc(business.contact.phoneDisplay)}</div>
</div></body></html>`)
await page.evaluate(() => document.fonts.ready)
await page.screenshot({ path: path.join(brand, 'og-image.jpg'), type: 'jpeg', quality: 86 })
console.log('  ✓ og-image.jpg')

// 3. Apple touch icon (square, iOS applies its own rounding).
await page.setViewportSize({ width: 180, height: 180 })
await page.setContent(`<html><body style="margin:0">${mark.replace('<svg ', '<svg width="180" height="180" ').replace(/rx="\d+"/, 'rx="0"')}</body></html>`)
await page.screenshot({ path: path.join(brand, 'apple-touch-icon.png') })
console.log('  ✓ apple-touch-icon.png')

await browser.close()
