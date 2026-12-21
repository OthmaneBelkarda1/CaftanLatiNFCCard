import { createContext, useCallback, useContext, useRef, useState, type ReactNode } from 'react'
import { AnimatePresence, m } from 'framer-motion'
import { Check } from 'lucide-react'

const ToastContext = createContext<(message: string) => void>(() => {})

/** Minimal, accessible toast for copy / save feedback. */
export function ToastProvider({ children }: { children: ReactNode }) {
  const [message, setMessage] = useState<string | null>(null)
  const timer = useRef<number | undefined>(undefined)
  const show = useCallback((msg: string) => {
    setMessage(msg)
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => setMessage(null), 2400)
  }, [])
  return (
    <ToastContext.Provider value={show}>
      {children}
      <div aria-live="polite" className="pointer-events-none fixed inset-x-0 top-0 z-[70] flex justify-center pt-[max(1rem,env(safe-area-inset-top))]">
        <AnimatePresence>
          {message && (
            <m.div
              key={message}
              initial={{ opacity: 0, y: -16, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -10, scale: 0.98 }}
              transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
              className="flex items-center gap-2 rounded-full bg-navy/95 py-2.5 pr-5 pl-3 text-[13px] font-medium text-white shadow-[0_18px_40px_-16px_rgba(6,6,8,0.7)] ring-1 ring-white/10 backdrop-blur"
            >
              <span className="grid size-6 place-items-center rounded-full bg-accent text-white">
                <Check size={14} strokeWidth={2.6} />
              </span>
              {message}
            </m.div>
          )}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  )
}

export const useToast = () => useContext(ToastContext)
