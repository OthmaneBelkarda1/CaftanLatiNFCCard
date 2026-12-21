import business from '../config/business'
import { MARK_COLORS, MARK_FILLS, MARK_STROKES } from '../components/ui/BrandMark'

/**
 * Printable PDF of the business card front (black lacquer card, gold foil).
 *
 * The card is drawn with Canvas 2D in a 400×252 design space (same geometry as
 * the on-screen card), rendered at ~650 dpi, and wrapped in a minimal,
 * dependency-free PDF at the exact card size (85.6 × 54 mm) with clickable
 * phone / e-mail / website / LinkedIn links.
 */

const W = 400
const H = 252
const CARD_MM = { w: 85.6, h: 54 }
const SCALE = 5.5 // 2200 × 1386 px ≈ 650 dpi at 85.6 mm

const ICONS = {
  phone:
    'M13.832 16.568a1 1 0 0 0 1.213-.303l.355-.465A2 2 0 0 1 17 15h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2A18 18 0 0 1 2 4a2 2 0 0 1 2-2h3a2 2 0 0 1 2 2v3a2 2 0 0 1-.8 1.6l-.468.351a1 1 0 0 0-.292 1.233 14 14 0 0 0 6.392 6.384',
  mail: 'm22 7-8.991 5.727a2 2 0 0 1-2.009 0L2 7 M4 4h16a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z',
  globe: 'M12 2a10 10 0 1 0 0 20a10 10 0 1 0 0-20z M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20 M2 12h20',
}

const FONT_LOGO = '"Cormorant Garamond"'
const FONT_TEXT = '"Inter Variable", Inter'
const FONT_UI = '"Manrope Variable", Manrope'

type Ctx = CanvasRenderingContext2D

/** Draws text with manual letter-spacing (canvas letterSpacing is not universal). */
function spacedText(ctx: Ctx, text: string, x: number, y: number, spacing: number, align: 'center' | 'left' = 'center') {
  const chars = [...text]
  const widths = chars.map((c) => ctx.measureText(c).width)
  const total = widths.reduce((a, b) => a + b, 0) + spacing * (chars.length - 1)
  let cx = align === 'center' ? x - total / 2 : x
  ctx.textAlign = 'left'
  chars.forEach((c, i) => {
    ctx.fillText(c, cx, y)
    cx += widths[i] + spacing
  })
}

/** Shrinks the font until `text` fits `maxWidth`, then draws it. */
function fitText(ctx: Ctx, text: string, x: number, y: number, maxWidth: number, weight: number, size: number, family: string) {
  let s = size
  ctx.font = `${weight} ${s}px ${family}`
  while (ctx.measureText(text).width > maxWidth && s > 6) {
    s -= 0.25
    ctx.font = `${weight} ${s}px ${family}`
  }
  ctx.fillText(text, x, y)
}

/** Gold gradient in the card's coordinate space. */
function gold(ctx: Ctx, x0: number, y0: number, x1: number, y1: number, tone: 'light' | 'color' = 'light') {
  const g = ctx.createLinearGradient(x0, y0, x1, y1)
  g.addColorStop(0, MARK_COLORS[tone].from)
  g.addColorStop(1, MARK_COLORS[tone].to)
  return g
}

/** The brand seal (caftan in a ring), `size` wide, top-left at (x, y). */
function drawMark(ctx: Ctx, x: number, y: number, size: number, alpha = 1) {
  const k = size / 64
  ctx.save()
  ctx.globalAlpha = alpha
  ctx.translate(x, y)
  ctx.scale(k, k)
  const paint = gold(ctx, 10, 4, 54, 60)
  ctx.strokeStyle = paint
  ctx.fillStyle = paint
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'
  for (const [d, w] of MARK_STROKES) {
    ctx.lineWidth = w
    ctx.stroke(new Path2D(d))
  }
  for (const d of MARK_FILLS) ctx.fill(new Path2D(d))
  ctx.restore()
}

function drawIcon(ctx: Ctx, d: string, cx: number, cy: number, size: number, color: string) {
  const k = size / 24
  ctx.save()
  ctx.translate(cx - size / 2, cy - size / 2)
  ctx.scale(k, k)
  ctx.strokeStyle = color
  ctx.lineWidth = 2.4
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'
  ctx.stroke(new Path2D(d))
  ctx.restore()
}

function drawNfc(ctx: Ctx, cx: number, cy: number, size: number) {
  const k = size / 24
  ctx.save()
  ctx.translate(cx - size / 2, cy - size / 2)
  ctx.scale(k, k)
  ctx.globalAlpha = 0.8
  ctx.strokeStyle = business.theme.accent
  ctx.fillStyle = business.theme.accent
  ctx.lineWidth = 1.7
  ctx.lineCap = 'round'
  ctx.beginPath()
  ctx.arc(4.6, 12, 1.3, 0, Math.PI * 2)
  ctx.fill()
  const a = (52 * Math.PI) / 180
  for (const r of [5.5, 10, 14.5]) {
    ctx.beginPath()
    ctx.arc(4, 12, r, -a, a)
    ctx.stroke()
  }
  ctx.restore()
}

export interface CardLink {
  /** Rectangle in the 400×252 design space: x, y, width, height. */
  rect: [number, number, number, number]
  uri: string
}

/** Contact rows printed on the card (same order as the on-screen card). */
function rows() {
  const { contact } = business
  const out: { icon: string; text: string; uri: string }[] = [
    { icon: ICONS.phone, text: contact.phoneDisplay, uri: `tel:${contact.phone}` },
  ]
  if (contact.phone2) out.push({ icon: ICONS.phone, text: contact.phone2Display ?? contact.phone2, uri: `tel:${contact.phone2}` })
  if (contact.email) out.push({ icon: ICONS.mail, text: contact.email, uri: `mailto:${contact.email}` })
  if (contact.website)
    out.push({ icon: ICONS.globe, text: contact.websiteDisplay ?? contact.website.replace(/^https?:\/\//, ''), uri: contact.website })
  return out
}

/** Draws the card front into a 400×252 design space; returns link areas. */
export function drawCardFront(ctx: Ctx): CardLink[] {
  const { theme, profile, logo, company } = business

  // Background — black lacquer with a warm glow top-left.
  const bg = ctx.createLinearGradient(110, -50, 290, 300)
  bg.addColorStop(0, '#1b1b1f')
  bg.addColorStop(1, '#0a0a0c')
  ctx.fillStyle = bg
  ctx.fillRect(0, 0, W, H)
  const glow = ctx.createRadialGradient(0, 0, 0, 0, 0, 300)
  glow.addColorStop(0, 'rgba(42,38,31,1)')
  glow.addColorStop(0.55, 'rgba(42,38,31,0)')
  ctx.fillStyle = glow
  ctx.fillRect(0, 0, W, H)

  // Fine gold frame.
  ctx.strokeStyle = 'rgba(198,161,91,0.32)'
  ctx.lineWidth = 0.8
  ctx.beginPath()
  ctx.roundRect(18, 11.3, W - 36, H - 22.6, 10)
  ctx.stroke()

  // Large faint watermark seal, bottom right.
  drawMark(ctx, W - 205, H - 197, 252, 0.06)

  // Left: stacked logo (seal, honorific, name, role).
  const cx = 92
  const f = 22
  let y = 64
  drawMark(ctx, cx - 28, y, 56)
  y += 56 + 0.45 * f + 0.62 * f * 0.8
  ctx.textBaseline = 'alphabetic'
  ctx.textAlign = 'center'
  if (profile.honorific) {
    ctx.fillStyle = theme.accentLight
    ctx.font = `italic 500 ${0.62 * f}px ${FONT_LOGO}`
    ctx.fillText(profile.honorific, cx, y)
    y += 0.12 * f + f * 0.85
  }
  ctx.fillStyle = '#ffffff'
  fitText(ctx, logo.wordmark.primary, cx, y, 150, 600, f, FONT_LOGO)
  y += 0.45 * f + 0.38 * f + 2
  ctx.fillStyle = theme.accentLight
  ctx.font = `600 ${0.38 * f}px ${FONT_UI}`
  spacedText(ctx, logo.wordmark.secondary, cx, y, 0.45 * 0.38 * f)

  // Divider.
  const div = ctx.createLinearGradient(0, 53, 0, 199)
  div.addColorStop(0, 'rgba(198,161,91,0)')
  div.addColorStop(0.5, theme.accent)
  div.addColorStop(1, 'rgba(198,161,91,0)')
  ctx.fillStyle = div
  ctx.fillRect(184, 53, 0.8, 146)

  // Right: eyebrow and contact rows, vertically centred.
  const x0 = 206
  const maxX = 368
  const list = rows()
  const rowH = 24
  const blockH = 9 + 15 + list.length * rowH - (rowH - 19)
  y = (H - blockH) / 2 + 8
  ctx.textAlign = 'left'
  ctx.fillStyle = 'rgba(234,217,174,0.72)'
  ctx.font = `600 8.2px ${FONT_UI}`
  spacedText(ctx, company.eyebrow.toUpperCase(), x0, y, 2.6, 'left')
  y += 15 + 9.5

  const links: CardLink[] = []
  list.forEach((row, i) => {
    const cy = y + i * rowH
    ctx.fillStyle = gold(ctx, x0, cy - 9, x0 + 18, cy + 9)
    ctx.beginPath()
    ctx.arc(x0 + 9, cy, 9, 0, Math.PI * 2)
    ctx.fill()
    drawIcon(ctx, row.icon, x0 + 9, cy, 10.5, theme.midnight)
    ctx.fillStyle = 'rgba(255,255,255,0.92)'
    fitText(ctx, row.text, x0 + 26, cy + 3.9, maxX - x0 - 26, 500, 11.2, FONT_TEXT)
    links.push({ rect: [x0, cy - 11, maxX - x0, 22], uri: row.uri })
  })

  drawNfc(ctx, 363, 32, 18)
  return links
}

// ── Minimal PDF writer (one page, one JPEG, link annotations) ─────────────

const latin1 = (s: string) => Uint8Array.from(s, (c) => c.charCodeAt(0) & 0xff)
const pdfString = (s: string) => `(${s.replace(/\\/g, '\\\\').replace(/\(/g, '\\(').replace(/\)/g, '\\)')})`
/** UTF-16BE hex string, for non-ASCII metadata. */
const pdfText = (s: string) =>
  '<FEFF' + [...s].map((c) => c.charCodeAt(0).toString(16).padStart(4, '0')).join('').toUpperCase() + '>'

export function buildPdf(
  jpeg: Uint8Array,
  px: { w: number; h: number },
  links: CardLink[],
  title: string,
): Uint8Array {
  const mm = 72 / 25.4
  const pw = +(CARD_MM.w * mm).toFixed(2)
  const ph = +(CARD_MM.h * mm).toFixed(2)
  const sx = pw / W
  const sy = ph / H

  const annots = links.map((l) => {
    const [x, y, w, h] = l.rect
    const r = [x * sx, ph - (y + h) * sy, (x + w) * sx, ph - y * sy].map((v) => v.toFixed(2)).join(' ')
    return `<< /Type /Annot /Subtype /Link /Rect [${r}] /Border [0 0 0] /A << /S /URI /URI ${pdfString(l.uri)} >> >>`
  })
  const firstAnnot = 6
  const infoId = firstAnnot + annots.length
  const content = `q ${pw} 0 0 ${ph} 0 0 cm /Im0 Do Q`

  const objects: (string | [string, Uint8Array])[] = [
    '<< /Type /Catalog /Pages 2 0 R >>',
    '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
    `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pw} ${ph}] /Resources << /XObject << /Im0 4 0 R >> >> /Contents 5 0 R /Annots [${annots
      .map((_, i) => `${firstAnnot + i} 0 R`)
      .join(' ')}] >>`,
    [
      `<< /Type /XObject /Subtype /Image /Width ${px.w} /Height ${px.h} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpeg.length} >>`,
      jpeg,
    ],
    [`<< /Length ${content.length} >>`, latin1(content)],
    ...annots,
    `<< /Title ${pdfText(title)} /Author ${pdfText(business.company.name)} /Producer (Popcard) >>`,
  ]

  const chunks: Uint8Array[] = []
  let size = 0
  const push = (b: Uint8Array) => {
    chunks.push(b)
    size += b.length
  }
  push(latin1('%PDF-1.4\n%\xE2\xE3\xCF\xD3\n'))
  const offsets: number[] = []
  objects.forEach((obj, i) => {
    offsets.push(size)
    if (typeof obj === 'string') {
      push(latin1(`${i + 1} 0 obj\n${obj}\nendobj\n`))
    } else {
      push(latin1(`${i + 1} 0 obj\n${obj[0]}\nstream\n`))
      push(obj[1])
      push(latin1('\nendstream\nendobj\n'))
    }
  })
  const xref = size
  push(
    latin1(
      `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n` +
        offsets.map((o) => `${String(o).padStart(10, '0')} 00000 n \n`).join('') +
        `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R /Info ${infoId} 0 R >>\nstartxref\n${xref}\n%%EOF\n`,
    ),
  )
  const out = new Uint8Array(size)
  let o = 0
  for (const c of chunks) {
    out.set(c, o)
    o += c.length
  }
  return out
}

/** Renders the card and returns the PDF bytes. */
export async function renderCardPdf(): Promise<Uint8Array> {
  await Promise.all([
    document.fonts.load(`600 22px ${FONT_LOGO}`),
    document.fonts.load(`italic 500 14px ${FONT_LOGO}`),
    document.fonts.load(`600 9px ${FONT_UI}`),
    document.fonts.load(`500 12px ${FONT_TEXT}`),
  ])
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(W * SCALE)
  canvas.height = Math.round(H * SCALE)
  const ctx = canvas.getContext('2d')!
  ctx.scale(canvas.width / W, canvas.height / H)
  const links = drawCardFront(ctx)
  const blob = await new Promise<Blob>((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('toBlob failed'))), 'image/jpeg', 0.93),
  )
  const jpeg = new Uint8Array(await blob.arrayBuffer())
  return buildPdf(jpeg, { w: canvas.width, h: canvas.height }, links, `Carte de visite — ${business.company.name}`)
}

export const cardPdfFileName = () =>
  `carte-visite-${business.company.name}`
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-zA-Z0-9]+/g, '-')
    .toLowerCase() + '.pdf'

/** Generates and downloads the card PDF. */
export async function downloadCardPdf() {
  const bytes = await renderCardPdf()
  const url = URL.createObjectURL(new Blob([bytes as BlobPart], { type: 'application/pdf' }))
  const a = document.createElement('a')
  a.href = url
  a.download = cardPdfFileName()
  document.body.appendChild(a)
  a.click()
  a.remove()
  window.setTimeout(() => URL.revokeObjectURL(url), 10_000)
}
