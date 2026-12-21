import { Component, lazy, Suspense, useCallback, useEffect, useRef, useState, type ReactNode } from 'react'
import { useReducedMotion } from 'framer-motion'
import business from '../config/business'
import { hasWebGL } from '../lib/webgl'
import { useInView } from '../hooks/useInView'
import type { PointerState } from './three/CaftanScene'

/** Deterministic particle positions: [left %, top %, animation delay s]. */
const PARTICLES: [number, number, number][] = [
  [14, 22, 0], [84, 18, 1.2], [9, 58, 2.1], [90, 52, 0.6], [24, 8, 3], [76, 72, 1.8], [18, 80, 2.6], [66, 6, 0.9],
]

// three.js, R3F and drei live in this lazy chunk — never in the initial bundle.
const CaftanScene = lazy(() => import('./three/CaftanScene'))

class SceneBoundary extends Component<{ children: ReactNode; onError: () => void }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  componentDidCatch() {
    this.props.onError()
  }
  render() {
    return this.state.failed ? null : this.props.children
  }
}

/**
 * Hero centrepiece. The poster (a real render of the 3D caftan) is painted
 * immediately; the WebGL scene is loaded when the browser is idle and
 * cross-fades in over it. If WebGL is missing or fails, the poster stays.
 */
export default function HeroVisual() {
  const stage = useRef<HTMLDivElement>(null)
  const pointer = useRef<PointerState>({ x: 0, y: 0, spin: 0 })
  const reducedMotion = !!useReducedMotion()
  const visible = useInView(stage, '80px')
  const [mount, setMount] = useState(false)
  const [ready, setReady] = useState(false)
  const [failed, setFailed] = useState(false)

  const enabled = business.hero.asset !== 'none'

  // The poster is identical to the first 3D frame, so WebGL (≈250 kB of three.js,
  // shader compilation, environment baking) waits for the first interaction —
  // touch, scroll, mouse move — or a few idle seconds. Contact actions are never
  // competing with the 3D scene for the main thread during page load.
  useEffect(() => {
    if (!enabled || !hasWebGL()) return
    const events = ['pointerdown', 'pointermove', 'touchstart', 'wheel', 'scroll', 'keydown'] as const
    let idleId: number | undefined
    const idle = window.requestIdleCallback ?? ((cb: () => void) => window.setTimeout(cb, 200))
    const cancelIdle = window.cancelIdleCallback ?? window.clearTimeout
    const cleanup = () => {
      events.forEach((e) => window.removeEventListener(e, start))
      window.clearTimeout(timer)
    }
    function start() {
      cleanup()
      idleId = idle(() => setMount(true), { timeout: 800 })
    }
    events.forEach((e) => window.addEventListener(e, start, { passive: true }))
    const timer = window.setTimeout(start, 5000)
    return () => {
      cleanup()
      if (idleId !== undefined) cancelIdle(idleId)
    }
  }, [enabled])

  // Pointer tracking on the whole hero section for a gentle parallax response.
  useEffect(() => {
    const hero = stage.current?.closest('header')
    if (!hero) return
    const move = (e: PointerEvent) => {
      const r = hero.getBoundingClientRect()
      pointer.current.x = Math.max(-1, Math.min(1, ((e.clientX - r.left) / r.width) * 2 - 1))
      pointer.current.y = Math.max(-1, Math.min(1, ((e.clientY - r.top) / r.height) * 2 - 1))
    }
    const leave = () => {
      pointer.current.x = 0
      pointer.current.y = 0
    }
    hero.addEventListener('pointermove', move, { passive: true })
    hero.addEventListener('pointerleave', leave)
    hero.addEventListener('pointercancel', leave)
    return () => {
      hero.removeEventListener('pointermove', move)
      hero.removeEventListener('pointerleave', leave)
      hero.removeEventListener('pointercancel', leave)
    }
  }, [])

  const onReady = useCallback(() => setReady(true), [])
  const spin = () => {
    if (!reducedMotion) pointer.current.spin += 3.2
  }

  const showScene = mount && !failed
  const sceneVisible = showScene && ready

  return (
    <div ref={stage} className="relative mx-auto aspect-square w-[min(100%,460px,42svh)] lg:w-full lg:max-w-[560px]" onPointerDown={spin}>
      {/* Futuristic stage: halo, light beam, holographic pedestal, particles, HUD */}
      <div aria-hidden className="pointer-events-none absolute inset-0 [perspective:900px]">
        <div className="absolute inset-[8%] rounded-full bg-[radial-gradient(circle_at_50%_45%,color-mix(in_srgb,var(--color-accent)_42%,transparent),color-mix(in_srgb,var(--color-royal)_18%,transparent)_45%,transparent_66%)] blur-2xl" />
        <div className="absolute top-[10%] left-1/2 h-[72%] w-[62%] -translate-x-1/2 bg-[linear-gradient(0deg,color-mix(in_srgb,var(--color-ice)_22%,transparent),transparent_80%)] opacity-70 [clip-path:polygon(24%_100%,76%_100%,100%_0,0_0)]" />
        {/* Pedestal: square rings tilted into ellipses */}
        <div className="absolute top-[77%] left-1/2 aspect-square w-[84%] [transform:translate(-50%,-50%)_rotateX(76deg)]">
          <div className="absolute inset-0 rounded-full bg-[radial-gradient(closest-side,color-mix(in_srgb,var(--color-accent)_55%,transparent),color-mix(in_srgb,var(--color-royal)_25%,transparent)_55%,transparent)]" />
          <div className="holo-ring absolute inset-0 motion-safe:animate-[spin-slow_16s_linear_infinite]" />
          <div className="absolute inset-[13%] rounded-full border border-ice/25" />
          <div className="holo-ring absolute inset-[26%] motion-safe:animate-[spin-slow_10s_linear_infinite_reverse]" />
          <div className="absolute inset-[38%] rounded-full bg-[radial-gradient(closest-side,rgb(255_255_255/0.55),transparent)]" />
        </div>
        {PARTICLES.map(([x, y, d], i) => (
          <span
            key={i}
            className="absolute size-[3px] rounded-full bg-ice shadow-[0_0_8px_var(--color-ice)] motion-safe:animate-[twinkle_4s_ease-in-out_infinite]"
            style={{ left: `${x}%`, top: `${y}%`, animationDelay: `${d}s`, opacity: 0.4 }}
          />
        ))}
        <div className="hud-corners absolute inset-x-[3%] top-[3%] bottom-[11%]" />
        <span className="absolute top-[3.5%] left-[7%] font-display text-[9px] font-semibold tracking-[0.28em] text-ice/55">{business.hero.labels[0]}</span>
        <span className="absolute right-[7%] bottom-[11.5%] font-display text-[9px] font-semibold tracking-[0.28em] text-ice/55">{business.hero.labels[1]}</span>
      </div>

      {/* Poster — instant paint, LCP-friendly, and the no-WebGL fallback */}
      <img
        src={business.hero.poster}
        srcSet={business.hero.posterSrcSet}
        sizes="(min-width: 1024px) 560px, min(100vw, 42svh)"
        alt=""
        width={920}
        height={920}
        fetchPriority="high"
        decoding="async"
        className={`absolute inset-0 h-full w-full object-contain transition-opacity duration-700 ease-out ${
          sceneVisible ? 'opacity-0' : 'opacity-100'
        } ${!showScene && !reducedMotion ? 'motion-safe:animate-[float_7s_ease-in-out_infinite]' : ''}`}
      />

      {showScene && (
        <div
          className={`absolute inset-0 transition-opacity duration-1000 ease-out ${sceneVisible ? 'opacity-100' : 'opacity-0'}`}
        >
          <SceneBoundary onError={() => setFailed(true)}>
            <Suspense fallback={null}>
              <CaftanScene
                pointer={pointer}
                active={visible}
                reducedMotion={reducedMotion}
                onReady={onReady}
                colors={{
                  fabric: business.hero.materialColor,
                  gold: business.hero.trimColor,
                  accent: business.theme.accent,
                  accentLight: business.theme.accentLight,
                }}
              />
            </Suspense>
          </SceneBoundary>
        </div>
      )}
      {/* Scan line passing over the model */}
      <div aria-hidden className="pointer-events-none absolute inset-x-[14%] top-[6%] bottom-[16%] overflow-hidden mix-blend-screen">
        <div className="h-[9%] w-full bg-[linear-gradient(180deg,transparent_0%,color-mix(in_srgb,var(--color-ice)_7%,transparent)_80%,color-mix(in_srgb,var(--color-ice)_55%,transparent)_97%,transparent_100%)] opacity-0 [mask-image:linear-gradient(90deg,transparent,black_20%,black_80%,transparent)] motion-safe:animate-[scan_7s_ease-in-out_2s_infinite]" />
      </div>
    </div>
  )
}
