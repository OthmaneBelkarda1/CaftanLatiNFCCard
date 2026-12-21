import { useEffect } from 'react'
import { useMotionValue } from 'framer-motion'

/**
 * Page scroll position as a MotionValue, from a single passive listener.
 * Cheaper than framer's useScroll(), which re-measures scroll dimensions every frame.
 */
export function useScrollY() {
  const y = useMotionValue(0)
  useEffect(() => {
    const update = () => y.set(window.scrollY)
    update()
    window.addEventListener('scroll', update, { passive: true })
    return () => window.removeEventListener('scroll', update)
  }, [y])
  return y
}
