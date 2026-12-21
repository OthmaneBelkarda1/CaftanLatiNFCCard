import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { LazyMotion, MotionConfig } from 'framer-motion'
import business from './config/business'
import { ToastProvider } from './hooks/useToast'
import App from './App'
import './index.css'

/** Apply the client palette from the config to the CSS design tokens. */
function applyTheme() {
  const root = document.documentElement.style
  const t = business.theme
  root.setProperty('--color-midnight', t.midnight)
  root.setProperty('--color-navy', t.navy)
  root.setProperty('--color-accent', t.accent)
  root.setProperty('--color-ice', t.accentLight)
  root.setProperty('--color-pearl', t.pearl)
  root.setProperty('--color-royal', t.royal)
  root.setProperty('--color-brand-ink', t.ink)
}
applyTheme()

const loadFeatures = () => import('./lib/motionFeatures').then((mod) => mod.default)

const root = createRoot(document.getElementById('root')!)

// Dev-only: `/?render=poster` renders the 3D caftan alone, used to produce the
// static poster image (public/brand/caftan-poster.webp). See README.
if (import.meta.env.DEV && new URLSearchParams(location.search).get('render') === 'poster') {
  import('./dev/PosterRender').then(({ default: PosterRender }) => root.render(<PosterRender />))
} else {
  root.render(
    <StrictMode>
      <LazyMotion features={loadFeatures} strict>
        <MotionConfig reducedMotion="user">
          <ToastProvider>
            <App />
          </ToastProvider>
        </MotionConfig>
      </LazyMotion>
    </StrictMode>,
  )
}
