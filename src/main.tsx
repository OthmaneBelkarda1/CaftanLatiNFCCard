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
  root.setProperty('--color-cream', t.background)
  root.setProperty('--color-blush', t.soft)
  root.setProperty('--color-berry', t.primary)
  root.setProperty('--color-berry-dark', t.primaryDark)
  root.setProperty('--color-rose', t.rose)
  root.setProperty('--color-plum', t.ink)
}
applyTheme()

const loadFeatures = () => import('./lib/motionFeatures').then((mod) => mod.default)

createRoot(document.getElementById('root')!).render(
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
