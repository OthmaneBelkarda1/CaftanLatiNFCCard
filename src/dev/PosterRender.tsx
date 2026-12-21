import { useRef, useState } from 'react'
import business from '../config/business'
import CaftanScene, { type PointerState } from '../components/three/CaftanScene'

/** Renders a still of the caftan on a transparent background for capture. */
export default function PosterRender() {
  const pointer = useRef<PointerState>({ x: 0, y: 0, spin: 0 })
  const [ready, setReady] = useState(false)
  document.documentElement.style.background = 'transparent'
  document.body.style.background = 'transparent'
  return (
    <div id="poster" data-ready={ready} style={{ width: 920, height: 920 }}>
      <CaftanScene
        still
        active
        pointer={pointer}
        reducedMotion
        onReady={() => setTimeout(() => setReady(true), 600)}
        colors={{
          fabric: business.hero.materialColor,
          gold: business.hero.trimColor,
          accent: business.theme.accent,
          accentLight: business.theme.accentLight,
        }}
      />
    </div>
  )
}
