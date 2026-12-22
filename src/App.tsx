import { useCallback, useState } from 'react'
import Hero from './components/Hero'
import ServicesSection from './components/ServicesSection'
import LocationSection from './components/LocationSection'
import StickyContact from './components/StickyContact'
import ShareModal from './components/ShareModal'

/** NFC business card: profile and contact actions, services and the Google Maps location. */
export default function App() {
  const [shareOpen, setShareOpen] = useState(false)
  const openShare = useCallback(() => setShareOpen(true), [])
  const closeShare = useCallback(() => setShareOpen(false), [])

  return (
    <>
      <Hero onShare={openShare} />
      <main>
        <ServicesSection />
        <LocationSection />
      </main>
      <StickyContact />
      <ShareModal open={shareOpen} onClose={closeShare} />
    </>
  )
}
