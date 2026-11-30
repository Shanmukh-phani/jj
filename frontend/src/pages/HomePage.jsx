import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import BeforeAfterSection from '../components/home/BeforeAfterSection.jsx'
import ConsultationCTA from '../components/home/ConsultationCTA.jsx'
import FeaturedCollections from '../components/home/FeaturedCollections.jsx'
import FeaturedDesigns from '../components/home/FeaturedDesigns.jsx'
import GoogleReviewsSection from '../components/home/GoogleReviewsSection.jsx'
import HeroSection from '../components/home/HeroSection.jsx'
import IntroSection from '../components/home/IntroSection.jsx'
import ServicesSection from '../components/home/ServicesSection.jsx'
import TestimonialsSection from '../components/home/TestimonialsSection.jsx'
import WhyChooseSection from '../components/home/WhyChooseSection.jsx'
import Seo from '../components/common/Seo.jsx'

export default function HomePage() {
  const location = useLocation()

  useEffect(() => {
    if (!location.hash) return

    const id = location.hash.replace('#', '')
    const target = document.getElementById(id)
    if (!target) return

    const frame = window.requestAnimationFrame(() => {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' })
    })

    return () => window.cancelAnimationFrame(frame)
  }, [location.hash])

  return (
    <>
      <Seo path="/" />
      <HeroSection />
      <IntroSection />
      <FeaturedCollections />
      <FeaturedDesigns />
      <ServicesSection />
      <WhyChooseSection />
      <BeforeAfterSection />
      <TestimonialsSection />
      <GoogleReviewsSection />
      <ConsultationCTA />
    </>
  )
}
