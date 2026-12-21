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
// Every part is a lathe, tube or primitive: no model file to download.

const SEG = 72

const v2 = (pts: [number, number][]) => pts.map(([x, y]) => new THREE.Vector2(x, y))

/** Black lacquer plinth with a gold trim ring. */
const BASE_PROFILE = v2([
  [0, -1.26], [0.62, -1.26], [0.66, -1.245], [0.67, -1.22], [0.67, -1.17], [0.65, -1.15],
  [0.5, -1.13], [0.46, -1.11], [0.45, -1.07], [0, -1.07],
])

/** Caftan silhouette (radius, height), hem to neckline, smoothed by a spline. */
const BODY_KEYS: [number, number][] = [
  [0.66, -0.86], [0.6, -0.6], [0.51, -0.34], [0.42, -0.1], [0.345, 0.07], [0.295, 0.2], [0.282, 0.29],
  [0.3, 0.42], [0.33, 0.55], [0.335, 0.66], [0.325, 0.77], [0.29, 0.85], [0.21, 0.925], [0.135, 0.975], [0.112, 1.0],
]
const BODY = new THREE.SplineCurve(v2(BODY_KEYS)).getPoints(96)

/** Radius of the caftan at height y (linear interpolation on the sampled profile). */
function bodyR(y: number) {
  for (let i = 1; i < BODY.length; i++) {
    const a = BODY[i - 1]
    const b = BODY[i]
    if (y >= a.y && y <= b.y) return a.x + ((y - a.y) / (b.y - a.y || 1)) * (b.x - a.x)
  }
  return y < BODY[0].y ? BODY[0].x : BODY[BODY.length - 1].x
}

const NECK_PROFILE = v2([[0.075, 0.99], [0.072, 1.1], [0.09, 1.13], [0.09, 1.155], [0, 1.16]])
const CAP_PROFILE = v2([[0, 1.155], [0.1, 1.155], [0.105, 1.17], [0.06, 1.2], [0.03, 1.215], [0, 1.22]])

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

/** Brocade: the fabric colour with a fine repeat of eight-point stars in gold thread. */
function useBrocadeTexture(fabric: string, thread: string) {
  return useMemo(() => {
    const size = 256
    const canvas = document.createElement('canvas')
    canvas.width = canvas.height = size
    const ctx = canvas.getContext('2d')!
    ctx.fillStyle = fabric
    ctx.fillRect(0, 0, size, size)
    const star = (cx: number, cy: number, r: number) => {
      ctx.beginPath()
      for (let i = 0; i < 16; i++) {
        const a = (i / 16) * Math.PI * 2 - Math.PI / 2
        const rr = i % 2 ? r * 0.55 : r
        ctx.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr)
      }
      ctx.closePath()
    }
    ctx.strokeStyle = thread
    ctx.lineWidth = 3
    ctx.globalAlpha = 0.32
    for (const [x, y] of [[64, 64], [192, 192], [192, -64], [-64, 192], [192, 64 + 256], [64 + 256, 192]] as const) {
      star(x, y, 34)
      ctx.stroke()
    }
    ctx.globalAlpha = 0.22
    ctx.fillStyle = thread
    for (const [x, y] of [[192, 64], [64, 192], [0, 0], [256, 0], [0, 256], [256, 256]] as const) {
      ctx.beginPath()
      ctx.arc(x, y, 7, 0, Math.PI * 2)
      ctx.fill()
    }
    const tex = new THREE.CanvasTexture(canvas)
    tex.colorSpace = THREE.SRGBColorSpace
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping
    tex.anisotropy = 4
    return tex
  }, [fabric, thread])
}

/** Open cylinder between two points, radius ra at a and rb at b. */
function sleeve(a: THREE.Vector3, b: THREE.Vector3, ra: number, rb: number) {
  const dir = b.clone().sub(a)
  const len = dir.length()
  const geo = new THREE.CylinderGeometry(rb, ra, len, 40, 1, true)
  geo.translate(0, len / 2, 0)
  geo.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize()))
  geo.translate(a.x, a.y, a.z)
  return geo
}

/** Ring of radius r at point p, perpendicular to dir. */
function cuff(p: THREE.Vector3, dir: THREE.Vector3, r: number, tube: number) {
  const geo = new THREE.TorusGeometry(r, tube, 8, 48)
  geo.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), dir.clone().normalize()))
  geo.translate(p.x, p.y, p.z)
  return geo
}

/** Horizontal ring hugging the caftan at height y. */
const band = (y: number, tube: number, lift = 0.004) =>
  new THREE.TorusGeometry(bodyR(y) + lift, tube, 8, SEG).rotateX(Math.PI / 2).translate(0, y, 0)

/** Braid running down the front, at angle theta from the centre line. */
function braid(theta: number, y0: number, y1: number) {
  const pts: THREE.Vector3[] = []
  for (let i = 0; i <= 40; i++) {
    const y = y0 + ((y1 - y0) * i) / 40
    const r = bodyR(y) + 0.005
    pts.push(new THREE.Vector3(Math.sin(theta) * r, y, Math.cos(theta) * r))
  }
  return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 80, 0.0065, 6, false)
}

const BELT = [0.17, 0.35] as const

function useCaftanGeometry() {
  return useMemo(() => {
    const base = new THREE.LatheGeometry(BASE_PROFILE, SEG)
    const trim = new THREE.TorusGeometry(0.665, 0.012, 8, SEG).rotateX(Math.PI / 2).translate(0, -1.19, 0)
    const pole = new THREE.CylinderGeometry(0.03, 0.04, 0.24, 16).translate(0, -0.96, 0)

    const body = new THREE.LatheGeometry(BODY, SEG)
    const neck = new THREE.LatheGeometry(NECK_PROFILE, 40)
    const cap = new THREE.LatheGeometry(CAP_PROFILE, 40)
    const knob = new THREE.SphereGeometry(0.035, 24, 12).translate(0, 1.25, 0)

    // Wide sleeves falling from the shoulders, with embroidered cuffs.
    const sleeves: THREE.BufferGeometry[] = []
    const cuffs: THREE.BufferGeometry[] = []
    for (const s of [-1, 1]) {
      const a = new THREE.Vector3(s * 0.27, 0.84, 0)
      const b = new THREE.Vector3(s * 0.56, 0.08, 0.04)
      const dir = b.clone().sub(a)
      sleeves.push(sleeve(a, b, 0.085, 0.215))
      cuffs.push(cuff(b, dir, 0.215, 0.014), cuff(b.clone().sub(dir.clone().multiplyScalar(0.07)), dir, 0.2, 0.007))
    }

    // Gold work: neckline, hem bands, front braids, buttons, belt (mdamma) and its buckle.
    const gold = mergeGeometries([
      band(0.995, 0.013),
      band(-0.855, 0.016),
      band(-0.79, 0.008),
      band(BELT[0] - 0.015, 0.006),
      braid(0.075, -0.84, 0.985),
      braid(-0.075, -0.84, 0.985),
      ...cuffs,
    ])
    const buttons: THREE.BufferGeometry[] = []
    for (let y = 0.95; y > -0.82; y -= 0.05) {
      if (y < BELT[1] + 0.02 && y > BELT[0] - 0.03) continue
      buttons.push(new THREE.SphereGeometry(0.014, 10, 8).translate(0, y, bodyR(y) + 0.01))
    }
    const buttonRow = mergeGeometries(buttons)

    const beltPts: THREE.Vector2[] = [new THREE.Vector2(bodyR(BELT[0]) + 0.002, BELT[0])]
    for (let i = 0; i <= 16; i++) {
      const y = BELT[0] + ((BELT[1] - BELT[0]) * i) / 16
      const bulge = Math.sin((i / 16) * Math.PI) * 0.006
      beltPts.push(new THREE.Vector2(bodyR(y) + 0.02 + bulge, y))
    }
    beltPts.push(new THREE.Vector2(bodyR(BELT[1]) + 0.002, BELT[1]))
    const belt = new THREE.LatheGeometry(beltPts, SEG)
    const midY = (BELT[0] + BELT[1]) / 2
    const buckleZ = bodyR(midY) + 0.03
    const buckle = mergeGeometries([
      new THREE.CylinderGeometry(0.075, 0.075, 0.018, 40).rotateX(Math.PI / 2).translate(0, midY, buckleZ),
      new THREE.TorusGeometry(0.085, 0.011, 8, 40).translate(0, midY, buckleZ + 0.004),
    ])
    const jewel = new THREE.SphereGeometry(0.03, 24, 12).scale(1, 1, 0.6).translate(0, midY, buckleZ + 0.014)

    return { base, trim, pole, body, neck, cap, knob, sleeves, gold, buttonRow, belt, buckle, jewel }
  }, [])
}

function Caftan({ pointer, reducedMotion, colors, onReady, still }: Omit<CaftanSceneProps, 'active'>) {
  const group = useRef<THREE.Group>(null)
  const shadow = useRef<THREE.Mesh>(null)
  const angle = useRef(-0.35) // same angle as the poster → seamless cross-fade
  const smooth = useRef({ x: 0, y: 0 })
  const readyFired = useRef(false)
  const shadowTex = useShadowTexture()
  const brocade = useBrocadeTexture(colors.fabric, colors.accentLight)
  const g = useCaftanGeometry()

  useEffect(
    () => () => {
      Object.values(g)
        .flat()
        .forEach((geo) => geo.dispose())
    },
    [g],
  )

  const materials = useMemo(() => {
    const body = brocade.clone()
    body.repeat.set(10, 7)
    body.needsUpdate = true
    const arm = brocade.clone()
    arm.repeat.set(4, 3)
    arm.needsUpdate = true
    const fabric = (map: THREE.Texture) =>
      new THREE.MeshPhysicalMaterial({
        map,
        roughness: 0.55,
        metalness: 0,
        sheen: 0.7,
        sheenColor: new THREE.Color(colors.accentLight).multiplyScalar(0.55),
        sheenRoughness: 0.35,
        clearcoat: 0.08,
        clearcoatRoughness: 0.5,
        side: THREE.DoubleSide,
        envMapIntensity: 0.7,
      })
    return {
      fabric: fabric(body),
      sleeve: fabric(arm),
      gold: new THREE.MeshPhysicalMaterial({
        color: colors.gold,
        metalness: 1,
        roughness: 0.22,
        clearcoat: 0.5,
        clearcoatRoughness: 0.12,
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
      jewel: new THREE.MeshPhysicalMaterial({
        color: colors.fabric,
        roughness: 0.05,
        metalness: 0,
        transmission: 0.2,
        clearcoat: 1,
        envMapIntensity: 2,
      }),
      maps: [body, arm],
    }
  }, [brocade, colors.fabric, colors.gold, colors.accentLight])
  useEffect(
    () => () => {
      Object.values(materials)
        .flat()
        .forEach((m) => m.dispose())
      brocade.dispose()
    },
    [materials, brocade],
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
    if (!calm) angle.current += dt * 0.32 + p.spin * dt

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
        <mesh geometry={g.neck} material={materials.lacquer} />
        <mesh geometry={g.cap} material={materials.gold} />
        <mesh geometry={g.knob} material={materials.gold} />
        <mesh geometry={g.gold} material={materials.gold} />
        <mesh geometry={g.buttonRow} material={materials.gold} />
        <mesh geometry={g.belt} material={materials.gold} />
        <mesh geometry={g.buckle} material={materials.gold} />
        <mesh geometry={g.jewel} material={materials.jewel} />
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
