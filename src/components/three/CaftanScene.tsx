import { useEffect, useMemo, useRef, useState, type MutableRefObject } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { PerformanceMonitor } from '@react-three/drei'
import * as THREE from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'

export interface PointerState {
  /** Normalised pointer position over the hero, -1..1. */
  x: number
  y: number
  /** Angular velocity impulse added on tap (decays). */
  spin: number
}

export interface CaftanSceneProps {
  pointer: MutableRefObject<PointerState>
  /** Render loop runs only while the hero is visible. */
  active: boolean
  reducedMotion: boolean
  /** fabric: caftan colour; gold: metal of the trims. */
  colors: { fabric: string; gold: string; accent: string; accentLight: string }
  /** Called after the first frame with the model is rendered. */
  onReady?: () => void
  /** Deterministic still frame (used to render the poster image). */
  still?: boolean
}

const isSmallScreen = () => typeof window !== 'undefined' && window.matchMedia('(max-width: 767px)').matches

// ── Procedural caftan on a dress form ──────────────────────────────────────
// Every part is a lathe, tube or primitive, and the embroidery is painted in
// code onto canvases: no model or image file to download.

const SEG = 96

const v2 = (pts: [number, number][]) => pts.map(([x, y]) => new THREE.Vector2(x, y))

/** Black lacquer plinth with a gold trim ring. */
const BASE_PROFILE = v2([
  [0, -1.26], [0.62, -1.26], [0.66, -1.245], [0.67, -1.22], [0.67, -1.17], [0.65, -1.15],
  [0.5, -1.13], [0.46, -1.11], [0.45, -1.07], [0, -1.07],
])

/** Caftan silhouette (radius, height), hem to neckline, smoothed by a spline. */
const BODY_KEYS: [number, number][] = [
  [0.66, -0.86], [0.6, -0.6], [0.51, -0.34], [0.42, -0.1], [0.345, 0.07], [0.295, 0.2], [0.282, 0.29],
  [0.3, 0.42], [0.33, 0.55], [0.335, 0.66], [0.325, 0.77], [0.29, 0.85], [0.21, 0.925], [0.14, 0.97], [0.118, 0.995],
]
const BODY = new THREE.SplineCurve(v2(BODY_KEYS)).getPoints(120)

/** Radius of the caftan at height y (linear interpolation on the sampled profile). */
function bodyR(y: number) {
  for (let i = 1; i < BODY.length; i++) {
    const a = BODY[i - 1]
    const b = BODY[i]
    if (y >= a.y && y <= b.y) return a.x + ((y - a.y) / (b.y - a.y || 1)) * (b.x - a.x)
  }
  return y < BODY[0].y ? BODY[0].x : BODY[BODY.length - 1].x
}

/** Lathe texture coordinate v at height y (v = profile index / (n - 1)). */
function bodyV(y: number) {
  const n = BODY.length - 1
  for (let i = 1; i < BODY.length; i++) {
    const a = BODY[i - 1]
    const b = BODY[i]
    if (y >= a.y && y <= b.y) return (i - 1 + (y - a.y) / (b.y - a.y || 1)) / n
  }
  return y < BODY[0].y ? 0 : 1
}

/** Cream dress-form neck, and its turned wooden finial. */
const NECK_PROFILE = v2([[0.09, 0.985], [0.084, 1.1], [0.1, 1.135], [0.1, 1.155], [0, 1.16]])
const FINIAL_PROFILE = v2([
  [0, 1.155], [0.13, 1.155], [0.135, 1.165], [0.12, 1.18], [0.05, 1.19], [0.04, 1.205], [0.058, 1.222],
  [0.042, 1.24], [0.034, 1.26], [0.052, 1.282], [0.05, 1.3], [0.03, 1.315], [0, 1.32],
])

const BELT = [0.17, 0.35] as const

function useShadowTexture() {
  return useMemo(() => {
    const size = 256
    const canvas = document.createElement('canvas')
    canvas.width = canvas.height = size
    const ctx = canvas.getContext('2d')!
    const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2)
    g.addColorStop(0, 'rgba(0,0,0,0.9)')
    g.addColorStop(0.4, 'rgba(0,0,0,0.45)')
    g.addColorStop(1, 'rgba(0,0,0,0)')
    ctx.fillStyle = g
    ctx.fillRect(0, 0, size, size)
    const tex = new THREE.CanvasTexture(canvas)
    tex.colorSpace = THREE.SRGBColorSpace
    return tex
  }, [])
}

// ── Embroidery painter ─────────────────────────────────────────────────────
// Motifs are drawn twice: in colour (gold on velvet) and as a white mask. The
// mask becomes the relief (bump), the metal/roughness map and the sheen mask,
// so the threads read as raised gold and the rest as velvet.

type Ctx = CanvasRenderingContext2D
type Pen = { cord: string; fill: string; hatch: string }

function spiral(ctx: Ctx, cx: number, cy: number, r: number, turns: number, dir: 1 | -1, start = 0) {
  ctx.beginPath()
  const steps = Math.round(60 * turns)
  for (let i = 0; i <= steps; i++) {
    const t = i / steps
    const a = start + dir * t * turns * Math.PI * 2
    const rr = r * (1 - 0.86 * t)
    const x = cx + Math.cos(a) * rr
    const y = cy + Math.sin(a) * rr
    if (i) ctx.lineTo(x, y)
    else ctx.moveTo(x, y)
  }
  ctx.stroke()
}

/** One arabesque cluster in a 1 × 1.5 box (y up): paisley with lattice, curls, scroll and sequins. */
function arabesque(ctx: Ctx, pen: Pen) {
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'
  // Paisley body, filled with a couched lattice.
  const paisley = new Path2D('M0.5 0.06C1.02 0.34 0.98 0.98 0.56 0.98C0.24 0.98 0.18 0.62 0.44 0.56C0.62 0.52 0.66 0.74 0.52 0.76')
  ctx.save()
  ctx.clip(paisley)
  ctx.fillStyle = pen.fill
  ctx.fill(paisley)
  ctx.strokeStyle = pen.hatch
  ctx.lineWidth = 0.014
  for (let k = -1.2; k < 1.6; k += 0.075) {
    ctx.beginPath()
    ctx.moveTo(k, 0)
    ctx.lineTo(k + 1.2, 1.2)
    ctx.moveTo(k + 1.2, 0)
    ctx.lineTo(k, 1.2)
    ctx.stroke()
  }
  ctx.restore()
  ctx.strokeStyle = pen.cord
  ctx.lineWidth = 0.05
  ctx.stroke(paisley)
  ctx.lineWidth = 0.022
  ctx.stroke(new Path2D('M0.42 0.12C0.9 0.36 0.9 0.9 0.56 0.9'))
  // Large curl above, small curls around, linking scroll.
  ctx.lineWidth = 0.045
  spiral(ctx, 0.36, 1.2, 0.27, 1.45, -1, 0)
  ctx.lineWidth = 0.035
  spiral(ctx, 0.84, 1.32, 0.13, 1.25, 1, Math.PI)
  spiral(ctx, 0.14, 0.36, 0.12, 1.2, 1, 0)
  ctx.lineWidth = 0.04
  ctx.beginPath()
  ctx.moveTo(0.58, 0.97)
  ctx.bezierCurveTo(0.72, 1.12, 0.6, 1.3, 0.63, 1.2)
  ctx.moveTo(0.36, 0.93)
  ctx.bezierCurveTo(0.2, 1.0, 0.1, 0.8, 0.14, 0.48)
  ctx.stroke()
  // Leaves.
  ctx.fillStyle = pen.cord
  for (const [x, y, a] of [[0.9, 0.9, 0.6], [0.06, 1.0, -0.5], [0.95, 1.55, 0.2]] as const) {
    ctx.save()
    ctx.translate(x, y)
    ctx.rotate(a)
    ctx.beginPath()
    ctx.ellipse(0, 0, 0.035, 0.09, 0, 0, Math.PI * 2)
    ctx.fill()
    ctx.restore()
  }
  // Sequins.
  for (const [x, y] of [[0.7, 0.2], [0.28, 0.24], [0.98, 0.66], [0.66, 1.46], [0.04, 1.32]] as const) {
    ctx.beginPath()
    ctx.arc(x, y, 0.022, 0, Math.PI * 2)
    ctx.fill()
  }
}

interface Frame {
  W: number
  H: number
  /** Circumference (world units) and texture v at a given height. */
  circ: (y: number) => number
  v: (y: number) => number
}

/** Draws `paint` in world units around (s, y): s = arc length from the front centre, y = height. */
function at(ctx: Ctx, f: Frame, s: number, y: number, width: number, mirror: boolean, paint: () => void) {
  const kx = f.W / f.circ(y)
  const dv = (f.v(y + 0.01) - f.v(y - 0.01)) / 0.02
  const ky = -f.H * dv
  for (const wrap of [-f.W, 0, f.W]) {
    ctx.save()
    ctx.setTransform(kx * width * (mirror ? -1 : 1), 0, 0, ky * width, f.W * 0.5 + kx * s + wrap, f.H * (1 - f.v(y)))
    // Motif box is 1 × 1.5: centre it on (s, y).
    ctx.translate(-0.5, -0.75)
    paint()
    ctx.restore()
  }
}

/** Horizontal band (all around) between two heights. */
function bandRows(f: Frame, y0: number, y1: number) {
  return [f.H * (1 - f.v(y1)), f.H * (1 - f.v(y0))] as const
}

function paintBody(ctx: Ctx, f: Frame, pen: Pen, velvet: string, cream: string, isMask: boolean) {
  ctx.fillStyle = velvet
  ctx.fillRect(0, 0, f.W, f.H)

  // Front centre band (sfifa) on each side of the buttons, neckline to hem.
  const band = (s0: number, s1: number, y0: number, y1: number, color: string) => {
    for (let y = y0; y < y1; y += 0.01) {
      const k = f.W / f.circ(y)
      ctx.fillStyle = color
      ctx.fillRect(f.W * 0.5 + s0 * k, f.H * (1 - f.v(y + 0.011)), (s1 - s0) * k, f.H * (f.v(y + 0.011) - f.v(y)) + 1)
    }
  }
  for (const side of [-1, 1]) {
    band(side > 0 ? 0.018 : -0.05, side > 0 ? 0.05 : -0.018, -0.86, 0.8, pen.cord)
    band(side > 0 ? 0.058 : -0.068, side > 0 ? 0.068 : -0.058, -0.86, 0.8, pen.cord)
  }

  // V neckline showing the cream dress form, edged with gold cord.
  const vTop = 1.0
  const vBottom = 0.74
  for (let y = vBottom; y < vTop; y += 0.006) {
    const half = ((y - vBottom) / (vTop - vBottom)) * 0.1
    const k = f.W / f.circ(y)
    const y0 = f.H * (1 - f.v(y + 0.007))
    const h = f.H * (f.v(y + 0.007) - f.v(y)) + 1
    ctx.fillStyle = cream
    ctx.fillRect(f.W * 0.5 - half * k, y0, 2 * half * k, h)
    ctx.fillStyle = pen.cord
    ctx.fillRect(f.W * 0.5 - (half + 0.016) * k, y0, 0.016 * k, h)
    ctx.fillRect(f.W * 0.5 + half * k, y0, 0.016 * k, h)
  }

  const motif = () => arabesque(ctx, pen)
  // Chest: large mirrored arabesques filling the panels up to the shoulders.
  for (const m of [false, true]) {
    const sgn = m ? -1 : 1
    at(ctx, f, sgn * 0.165, 0.56, 0.26, m, motif)
    at(ctx, f, sgn * 0.2, 0.84, 0.15, !m, motif)
    at(ctx, f, sgn * 0.4, 0.62, 0.2, !m, motif)
    at(ctx, f, sgn * 0.36, 0.42, 0.13, m, motif)
    at(ctx, f, sgn * 0.62, 0.55, 0.18, m, motif)
  }
  // Skirt: dense columns of stacked scrolls along the front opening, then lighter toward the sides.
  for (const m of [false, true]) {
    const sgn = m ? -1 : 1
    let flip = m
    for (let y = 0.04; y > -0.8; y -= 0.2) {
      const w = 0.15 + (0.04 - y) * 0.06
      at(ctx, f, sgn * (0.075 + w * 0.52), y, w, flip, motif)
      flip = !flip
    }
    flip = !m
    for (let y = -0.02; y > -0.8; y -= 0.23) {
      const w = 0.14 + (0.04 - y) * 0.07
      at(ctx, f, sgn * (0.3 + (0.04 - y) * 0.18), y, w, flip, motif)
      flip = !flip
    }
    for (let y = -0.12; y > -0.8; y -= 0.3) at(ctx, f, sgn * (0.62 + (0.04 - y) * 0.3), y, 0.16, !m, motif)
  }
  // Back: a lighter scatter.
  for (const [s, y, w] of [[0.95, 0.55, 0.18], [1.15, -0.25, 0.22], [1.0, -0.62, 0.2], [1.6, -0.5, 0.2]] as const) {
    for (const m of [false, true]) at(ctx, f, (m ? -1 : 1) * s, y, w, m, motif)
  }

  // Hem: double cord and a row of small curls all around.
  const [h0, h1] = bandRows(f, -0.858, -0.79)
  ctx.fillStyle = pen.cord
  ctx.fillRect(0, h1 - 10, f.W, 10)
  ctx.fillRect(0, h0, f.W, 5)
  ctx.strokeStyle = pen.cord
  ctx.lineWidth = 3.5
  for (let x = 0; x < f.W; x += 34) spiral(ctx, x + 17, (h0 + h1) / 2 - 4, 11, 1.2, 1, 0)

  if (isMask) {
    // The cream V is not gold: knock it out of the mask.
    for (let y = vBottom; y < vTop; y += 0.006) {
      const half = ((y - vBottom) / (vTop - vBottom)) * 0.1
      const k = f.W / f.circ(y)
      ctx.fillStyle = '#000'
      ctx.fillRect(f.W * 0.5 - half * k, f.H * (1 - f.v(y + 0.007)), 2 * half * k, f.H * (f.v(y + 0.007) - f.v(y)) + 1)
    }
  }
}

function paintSleeve(ctx: Ctx, f: Frame, pen: Pen, velvet: string) {
  ctx.fillStyle = velvet
  ctx.fillRect(0, 0, f.W, f.H)
  const motif = () => arabesque(ctx, pen)
  // Cuff (v = 1 → canvas top): border cords, then a ring of large arabesques.
  ctx.fillStyle = pen.cord
  ctx.fillRect(0, 0, f.W, f.H * 0.025)
  ctx.fillRect(0, f.H * 0.04, f.W, f.H * 0.008)
  for (let i = 0; i < 4; i++) at(ctx, f, (i / 4) * f.circ(0) - f.circ(0) / 2, 0.6, 0.27, i % 2 === 1, motif)
  for (let i = 0; i < 4; i++) at(ctx, f, ((i + 0.5) / 4) * f.circ(0) - f.circ(0) / 2, 0.33, 0.17, i % 2 === 0, motif)
}

/** Builds colour, mask-derived relief, metal/roughness and sheen maps for one canvas painter. */
function embroideryMaps(W: number, H: number, draw: (ctx: Ctx, pen: Pen, mask: boolean) => void) {
  const make = () => {
    const c = document.createElement('canvas')
    c.width = W
    c.height = H
    return c
  }
  const color = make()
  draw(color.getContext('2d')!, { cord: '#d8ad58', fill: '#b98a3c', hatch: '#f0cf82' }, false)
  const mask = make()
  draw(mask.getContext('2d')!, { cord: '#fff', fill: '#9a9a9a', hatch: '#fff' }, true)

  // Derive metal/roughness (G = roughness, B = metalness) and the sheen mask (velvet only).
  const orm = make()
  const sheen = make()
  const src = mask.getContext('2d')!.getImageData(0, 0, W, H)
  const ormData = orm.getContext('2d')!.createImageData(W, H)
  const sheenData = sheen.getContext('2d')!.createImageData(W, H)
  for (let i = 0; i < src.data.length; i += 4) {
    const gold = src.data[i] / 255 // 0 velvet … 1 cord
    ormData.data[i + 1] = Math.round(235 - gold * 150)
    ormData.data[i + 2] = Math.round(gold * 255)
    ormData.data[i + 3] = 255
    const v = Math.round((1 - gold) * 255)
    sheenData.data[i] = sheenData.data[i + 1] = sheenData.data[i + 2] = v
    sheenData.data[i + 3] = 255
  }
  orm.getContext('2d')!.putImageData(ormData, 0, 0)
  sheen.getContext('2d')!.putImageData(sheenData, 0, 0)

  const tex = (c: HTMLCanvasElement, srgb: boolean) => {
    const t = new THREE.CanvasTexture(c)
    t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace
    t.wrapS = THREE.RepeatWrapping
    t.anisotropy = 8
    return t
  }
  return { map: tex(color, true), bump: tex(mask, false), orm: tex(orm, false), sheen: tex(sheen, true) }
}

function useEmbroidery(fabric: string) {
  return useMemo(() => {
    const cream = '#e8e0d2'
    const body = embroideryMaps(2048, 1024, (ctx, pen, mask) =>
      paintBody(ctx, { W: 2048, H: 1024, circ: (y) => 2 * Math.PI * bodyR(y), v: bodyV }, pen, mask ? '#000' : fabric, mask ? '#000' : cream, mask),
    )
    // Sleeve: v runs from the shoulder (0) to the cuff (1); ~0.85 long, ~1.3 around at the cuff.
    const sleeve = embroideryMaps(1024, 1024, (ctx, pen, mask) =>
      paintSleeve(ctx, { W: 1024, H: 1024, circ: () => 1.3, v: (y) => y / 0.85 }, pen, mask ? '#000' : fabric),
    )
    // Woven belt: diagonal lattice and ribs, used as relief on gold.
    const c = document.createElement('canvas')
    c.width = 512
    c.height = 128
    const ctx = c.getContext('2d')!
    ctx.fillStyle = '#808080'
    ctx.fillRect(0, 0, 512, 128)
    ctx.strokeStyle = '#fff'
    ctx.lineWidth = 5
    for (let x = -128; x < 640; x += 22) {
      ctx.beginPath()
      ctx.moveTo(x, 14)
      ctx.lineTo(x + 100, 114)
      ctx.moveTo(x + 100, 14)
      ctx.lineTo(x, 114)
      ctx.stroke()
    }
    ctx.fillStyle = '#fff'
    for (const y of [4, 118]) ctx.fillRect(0, y, 512, 6)
    ctx.fillStyle = '#000'
    for (const y of [0, 11, 115, 125]) ctx.fillRect(0, y, 512, 3)
    const belt = new THREE.CanvasTexture(c)
    belt.colorSpace = THREE.NoColorSpace
    belt.wrapS = THREE.RepeatWrapping
    belt.repeat.set(6, 1)
    return { body, sleeve, belt }
  }, [fabric])
}

/** Open cylinder between two points, radius ra at a and rb at b. */
function sleeve(a: THREE.Vector3, b: THREE.Vector3, ra: number, rb: number) {
  const dir = b.clone().sub(a)
  const len = dir.length()
  const geo = new THREE.CylinderGeometry(rb, ra, len, 64, 1, true)
  geo.translate(0, len / 2, 0)
  geo.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize()))
  geo.translate(a.x, a.y, a.z)
  return geo
}

/** Ring of radius r at point p, perpendicular to dir. */
function cuff(p: THREE.Vector3, dir: THREE.Vector3, r: number, tube: number) {
  const geo = new THREE.TorusGeometry(r, tube, 8, 64)
  geo.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), dir.clone().normalize()))
  geo.translate(p.x, p.y, p.z)
  return geo
}

/** Horizontal ring hugging the caftan at height y. */
const ring = (y: number, tube: number, lift = 0.004) =>
  new THREE.TorusGeometry(bodyR(y) + lift, tube, 8, SEG).rotateX(Math.PI / 2).translate(0, y, 0)

/** Braid running down the front, at angle theta from the centre line. */
function braid(theta: number, y0: number, y1: number) {
  const pts: THREE.Vector3[] = []
  for (let i = 0; i <= 48; i++) {
    const y = y0 + ((y1 - y0) * i) / 48
    const r = bodyR(y) + 0.005
    pts.push(new THREE.Vector3(Math.sin(theta) * r, y, Math.cos(theta) * r))
  }
  return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 96, 0.006, 6, false)
}

/** Point on the chest surface at height y, angle a from the front centre, lifted off the fabric. */
const onBody = (a: number, y: number, lift: number) => {
  const r = bodyR(y) + lift
  return new THREE.Vector3(Math.sin(a) * r, y, Math.cos(a) * r)
}

function useCaftanGeometry() {
  return useMemo(() => {
    const base = new THREE.LatheGeometry(BASE_PROFILE, 72)
    const trim = new THREE.TorusGeometry(0.665, 0.012, 8, 72).rotateX(Math.PI / 2).translate(0, -1.19, 0)
    const pole = new THREE.CylinderGeometry(0.03, 0.04, 0.24, 16).translate(0, -0.96, 0)

    // Front centre faces +z and sits at u = 0.5 of the texture (phiStart = π).
    const body = new THREE.LatheGeometry(BODY, SEG, Math.PI)
    const neck = new THREE.LatheGeometry(NECK_PROFILE, 48)
    const finial = new THREE.LatheGeometry(FINIAL_PROFILE, 48)

    // Wide sleeves falling from the shoulders, with gold cuffs.
    const sleeves: THREE.BufferGeometry[] = []
    const cuffs: THREE.BufferGeometry[] = []
    for (const s of [-1, 1]) {
      const a = new THREE.Vector3(s * 0.27, 0.84, 0)
      const b = new THREE.Vector3(s * 0.58, 0.02, 0.05)
      const dir = b.clone().sub(a)
      sleeves.push(sleeve(a, b, 0.09, 0.24))
      cuffs.push(cuff(b, dir, 0.24, 0.012))
    }

    // Gold cords: neckline, hem, belt edges, the two front braids, cuffs.
    const gold = mergeGeometries([
      ring(0.99, 0.011),
      ring(-0.856, 0.014),
      braid(0.058, -0.85, 0.74),
      braid(-0.058, -0.85, 0.74),
      ...cuffs,
    ])
    // Aakad: a row of small knotted buttons down the front.
    const buttons: THREE.BufferGeometry[] = []
    for (let y = 0.72; y > -0.83; y -= 0.032) {
      if (y < BELT[1] + 0.02 && y > BELT[0] - 0.03) continue
      buttons.push(new THREE.SphereGeometry(0.011, 10, 8).translate(0, y, bodyR(y) + 0.009))
    }
    const buttonRow = mergeGeometries(buttons)

    // Mdamma: woven gold belt with ribbed edges.
    const beltPts: THREE.Vector2[] = [new THREE.Vector2(bodyR(BELT[0]) + 0.002, BELT[0])]
    for (let i = 0; i <= 20; i++) {
      const y = BELT[0] + ((BELT[1] - BELT[0]) * i) / 20
      const bulge = Math.sin((i / 20) * Math.PI) * 0.007
      beltPts.push(new THREE.Vector2(bodyR(y) + 0.02 + bulge, y))
    }
    beltPts.push(new THREE.Vector2(bodyR(BELT[1]) + 0.002, BELT[1]))
    const belt = new THREE.LatheGeometry(beltPts, SEG)
    const beltRibs = mergeGeometries([ring(BELT[0] + 0.006, 0.01, 0.022), ring(BELT[1] - 0.006, 0.01, 0.022)])

    // Necklace: four strands of red beads around the neck, dipping at the front.
    const beads: THREE.Vector3[] = []
    for (let k = 0; k < 4; k++) {
      const drop = 0.07 + k * 0.022
      const n = 80 + k * 6
      for (let i = 0; i < n; i++) {
        const a = (i / n - 0.5) * Math.PI * 1.9
        const y = 0.965 - drop * ((Math.cos(a) + 1) / 2) ** 1.4
        beads.push(onBody(a, y, 0.012 + k * 0.002))
      }
    }
    const bead = new THREE.SphereGeometry(0.0085, 10, 8)
    // Silver pendant with a ruby, and a gold brooch at the base of the V.
    const pendantAt = onBody(0, 0.965 - 0.136 - 0.035, 0.03)
    const pendant = mergeGeometries([
      new THREE.CylinderGeometry(0.034, 0.034, 0.012, 6).rotateX(Math.PI / 2).translate(pendantAt.x, pendantAt.y, pendantAt.z),
      new THREE.TorusGeometry(0.038, 0.006, 6, 24).translate(pendantAt.x, pendantAt.y, pendantAt.z + 0.004),
      new THREE.ConeGeometry(0.012, 0.04, 6).rotateX(Math.PI).translate(pendantAt.x, pendantAt.y - 0.05, pendantAt.z),
    ])
    const broochAt = onBody(0, 0.7, 0.03)
    const petals: THREE.BufferGeometry[] = []
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2
      petals.push(new THREE.SphereGeometry(0.018, 12, 8).scale(1, 0.55, 0.5).rotateZ(a).translate(broochAt.x + Math.cos(a) * 0.026, broochAt.y + Math.sin(a) * 0.026, broochAt.z))
    }
    const brooch = mergeGeometries(petals)
    const gems = mergeGeometries([
      new THREE.SphereGeometry(0.016, 20, 12).scale(1, 1.2, 0.7).translate(pendantAt.x, pendantAt.y, pendantAt.z + 0.012),
      new THREE.SphereGeometry(0.019, 20, 12).scale(1, 1, 0.7).translate(broochAt.x, broochAt.y, broochAt.z + 0.012),
    ])

    return { base, trim, pole, body, neck, finial, sleeves, gold, buttonRow, belt, beltRibs, bead, beads, pendant, brooch, gems }
  }, [])
}

function Caftan({ pointer, reducedMotion, colors, onReady, still }: Omit<CaftanSceneProps, 'active'>) {
  const group = useRef<THREE.Group>(null)
  const shadow = useRef<THREE.Mesh>(null)
  const beadMesh = useRef<THREE.InstancedMesh>(null)
  const angle = useRef(-0.35) // same angle as the poster → seamless cross-fade
  const smooth = useRef({ x: 0, y: 0 })
  const readyFired = useRef(false)
  const shadowTex = useShadowTexture()
  const tex = useEmbroidery(colors.fabric)
  const g = useCaftanGeometry()

  useEffect(
    () => () => {
      Object.values(g)
        .flat()
        .forEach((geo) => (geo as { dispose?: () => void }).dispose?.())
    },
    [g],
  )

  useEffect(() => {
    const mesh = beadMesh.current
    if (!mesh) return
    const m = new THREE.Matrix4()
    g.beads.forEach((p, i) => mesh.setMatrixAt(i, m.makeTranslation(p.x, p.y, p.z)))
    mesh.instanceMatrix.needsUpdate = true
  }, [g])

  const materials = useMemo(() => {
    const velvet = (t: ReturnType<typeof embroideryMaps>) =>
      new THREE.MeshPhysicalMaterial({
        map: t.map,
        bumpMap: t.bump,
        bumpScale: 2.2,
        roughnessMap: t.orm,
        metalnessMap: t.orm,
        roughness: 1,
        metalness: 1,
        sheen: 1,
        sheenColor: new THREE.Color('#ff8f8f').multiplyScalar(0.7),
        sheenColorMap: t.sheen,
        sheenRoughness: 0.5,
        side: THREE.DoubleSide,
        envMapIntensity: 1.1,
      })
    return {
      fabric: velvet(tex.body),
      sleeve: velvet(tex.sleeve),
      gold: new THREE.MeshPhysicalMaterial({
        color: colors.gold,
        metalness: 1,
        roughness: 0.24,
        clearcoat: 0.4,
        clearcoatRoughness: 0.15,
        envMapIntensity: 1.5,
      }),
      belt: new THREE.MeshPhysicalMaterial({
        color: colors.gold,
        metalness: 1,
        roughness: 0.34,
        bumpMap: tex.belt,
        bumpScale: 3,
        envMapIntensity: 1.5,
      }),
      lacquer: new THREE.MeshPhysicalMaterial({
        color: '#0d0b0c',
        metalness: 0.2,
        roughness: 0.18,
        clearcoat: 1,
        clearcoatRoughness: 0.05,
        envMapIntensity: 1.2,
      }),
      cream: new THREE.MeshPhysicalMaterial({ color: '#e8e0d2', roughness: 0.85, sheen: 0.4, sheenColor: '#ffffff', envMapIntensity: 0.6 }),
      wood: new THREE.MeshPhysicalMaterial({ color: '#5a321b', roughness: 0.38, clearcoat: 0.7, clearcoatRoughness: 0.2, envMapIntensity: 1 }),
      bead: new THREE.MeshPhysicalMaterial({ color: '#8e0b19', roughness: 0.12, clearcoat: 1, clearcoatRoughness: 0.05, envMapIntensity: 1.6 }),
      silver: new THREE.MeshPhysicalMaterial({ color: '#dcdde2', metalness: 1, roughness: 0.22, envMapIntensity: 1.6 }),
      gem: new THREE.MeshPhysicalMaterial({ color: '#b3001b', roughness: 0.04, clearcoat: 1, envMapIntensity: 2.4 }),
    }
  }, [tex, colors.gold])
  useEffect(
    () => () => {
      Object.values(materials).forEach((m) => m.dispose())
      ;[tex.body, tex.sleeve].forEach((t) => Object.values(t).forEach((x) => x.dispose()))
      tex.belt.dispose()
    },
    [materials, tex],
  )

  useFrame((state, delta) => {
    const grp = group.current
    if (!grp) return
    const dt = Math.min(delta, 1 / 20)
    const t = state.clock.elapsedTime
    const p = pointer.current
    const calm = reducedMotion || still

    const follow = 1 - Math.exp(-dt * 3.2)
    smooth.current.x += (p.x - smooth.current.x) * follow
    smooth.current.y += (p.y - smooth.current.y) * follow

    p.spin *= Math.exp(-dt * 2.2)
    if (!calm) angle.current += dt * 0.3 + p.spin * dt

    const float = calm ? 0 : Math.sin(t * 0.9) * 0.05
    grp.position.y = 0.02 + float
    grp.rotation.y = angle.current + smooth.current.x * 0.45
    grp.rotation.x = 0.1 - smooth.current.y * 0.15
    // A breath of air in the skirt.
    grp.rotation.z = calm ? 0 : Math.sin(t * 0.6) * 0.012

    if (shadow.current) {
      const s = 1 - float * 1.6
      shadow.current.scale.set(2.1 * s, 1 * s, 1)
      ;(shadow.current.material as THREE.MeshBasicMaterial).opacity = 0.6 - float * 1.5
    }

    if (!readyFired.current) {
      readyFired.current = true
      requestAnimationFrame(() => onReady?.())
    }
  })

  return (
    <>
      <group ref={group} scale={0.98}>
        <mesh geometry={g.base} material={materials.lacquer} />
        <mesh geometry={g.trim} material={materials.gold} />
        <mesh geometry={g.pole} material={materials.gold} />
        <mesh geometry={g.body} material={materials.fabric} />
        {g.sleeves.map((geo, i) => (
          <mesh key={i} geometry={geo} material={materials.sleeve} />
        ))}
        <mesh geometry={g.neck} material={materials.cream} />
        <mesh geometry={g.finial} material={materials.wood} />
        <mesh geometry={g.gold} material={materials.gold} />
        <mesh geometry={g.buttonRow} material={materials.gold} />
        <mesh geometry={g.belt} material={materials.belt} />
        <mesh geometry={g.beltRibs} material={materials.gold} />
        <instancedMesh ref={beadMesh} args={[g.bead, materials.bead, g.beads.length]} />
        <mesh geometry={g.pendant} material={materials.silver} />
        <mesh geometry={g.brooch} material={materials.gold} />
        <mesh geometry={g.gems} material={materials.gem} />
      </group>
      <mesh ref={shadow} position={[0, -1.29, 0]} rotation-x={-Math.PI / 2}>
        <planeGeometry args={[1, 1]} />
        <meshBasicMaterial map={shadowTex} transparent depthWrite={false} opacity={0.6} toneMapped={false} />
      </mesh>
    </>
  )
}

/**
 * Photo-studio environment map, baked once with PMREM from a handful of
 * emissive "softboxes" (the Lightformer technique) — no HDR file to download.
 * Metal is all reflection, so this is what makes the gold read as gold.
 */
function StudioEnvironment({ accent, accentLight }: { accent: string; accentLight: string }) {
  const { gl, scene } = useThree()
  useEffect(() => {
    const studio = new THREE.Scene()
    studio.background = new THREE.Color('#060606')
    const panels: { color: string; intensity: number; pos: [number, number, number]; scale: [number, number]; ring?: boolean }[] = [
      { color: '#ffffff', intensity: 2.6, pos: [0, 5, 1], scale: [8, 3] },
      { color: '#fff6e6', intensity: 2.2, pos: [-4.5, 1, 2], scale: [1.2, 7] },
      { color: '#ffffff', intensity: 1.1, pos: [4.5, 0.5, 2.5], scale: [0.7, 6] },
      { color: accent, intensity: 1.8, pos: [5, -1, -2], scale: [6, 4] },
      { color: accentLight, intensity: 1.4, pos: [-2, 2, -6], scale: [4, 4], ring: true },
      { color: '#2a2622', intensity: 1, pos: [0, -4, 2], scale: [8, 4] },
      { color: '#ffffff', intensity: 1.6, pos: [0, 1, 6], scale: [5, 0.6] },
    ]
    const disposables: { dispose: () => void }[] = []
    for (const p of panels) {
      const geo = p.ring ? new THREE.RingGeometry(0.5, 1, 64) : new THREE.PlaneGeometry(1, 1)
      const mat = new THREE.MeshBasicMaterial({
        color: new THREE.Color(p.color).multiplyScalar(p.intensity),
        side: THREE.DoubleSide,
        toneMapped: false,
      })
      const mesh = new THREE.Mesh(geo, mat)
      mesh.position.set(...p.pos)
      mesh.scale.set(p.scale[0], p.scale[1], 1)
      mesh.lookAt(0, 0, 0)
      studio.add(mesh)
      disposables.push(geo, mat)
    }
    const pmrem = new THREE.PMREMGenerator(gl)
    const target = pmrem.fromScene(studio, 0.02)
    scene.environment = target.texture
    pmrem.dispose()
    disposables.forEach((d) => d.dispose())
    return () => {
      scene.environment = null
      target.dispose()
    }
  }, [gl, scene, accent, accentLight])
  return null
}

function Studio({ accent, accentLight }: { accent: string; accentLight: string }) {
  return (
    <>
      <ambientLight intensity={0.3} />
      <directionalLight position={[2.5, 5, 4]} intensity={2.4} color="#fff7e8" />
      <directionalLight position={[-1, 0.5, 6]} intensity={0.8} color="#ffffff" />
      <directionalLight position={[-4, 1.5, -3]} intensity={2.2} color={accentLight} />
      <directionalLight position={[4, -1, -2]} intensity={1.2} color={accent} />
      <StudioEnvironment accent={accent} accentLight={accentLight} />
    </>
  )
}

function FrameLoopController({ active }: { active: boolean }) {
  const { invalidate } = useThree()
  useEffect(() => {
    if (active) invalidate()
  }, [active, invalidate])
  return null
}

export default function CaftanScene(props: CaftanSceneProps) {
  const { active, colors, still } = props
  const [dpr, setDpr] = useState(() => Math.min(window.devicePixelRatio || 1, isSmallScreen() ? 1.75 : 2))

  return (
    <Canvas
      dpr={dpr}
      frameloop={active || still ? 'always' : 'never'}
      camera={{ position: [0, 0.45, 7.3], fov: 30, near: 0.1, far: 50 }}
      gl={{
        alpha: true,
        antialias: true,
        powerPreference: 'high-performance',
        preserveDrawingBuffer: !!still,
        toneMapping: THREE.NeutralToneMapping,
      }}
      onCreated={({ camera }) => camera.lookAt(0, 0.02, 0)}
      style={{ touchAction: 'pan-y' }}
      aria-hidden
    >
      <FrameLoopController active={active} />
      <PerformanceMonitor onDecline={() => setDpr(1)} flipflops={2} />
      <Studio accent={colors.accent} accentLight={colors.accentLight} />
      <Caftan {...props} />
    </Canvas>
  )
}
