import { useCallback, useState } from 'react'
import PremiumHero from './components/PremiumHero'
import InteractiveBusinessCard from './components/InteractiveBusinessCard'
import ServicesSection from './components/ServicesSection'
import LocationSection from './components/LocationSection'
import StickyContact from './components/StickyContact'
import ShareModal from './components/ShareModal'

/**
 * NFC business card: 3D caftan + profile and contact actions,
 * the business card, services and the Google Maps location.
 */
export default function App() {
  const [shareOpen, setShareOpen] = useState(false)
  const openShare = useCallback(() => setShareOpen(true), [])
  const closeShare = useCallback(() => setShareOpen(false), [])

  return (
    <>
      <PremiumHero onShare={openShare} />
      <main>
        <InteractiveBusinessCard />
        <ServicesSection />
        <LocationSection />
      </main>
      <StickyContact />
      <ShareModal open={shareOpen} onClose={closeShare} />
    </>
  )
}
