import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { fetchPublicWebsiteContent } from '../services/siteContentApi.js'
import {
  consultationContent as fallbackConsultation,
  footerContent as fallbackFooter,
  heroContent as fallbackHero,
} from '../data/homeContent.js'
import { studioDetails } from '../data/siteContent.js'
import { resolveMediaUrl } from '../utils/mediaUrl.js'

const SiteContentContext = createContext(null)

const fallbackSettings = {
  brandName: studioDetails.brand,
  tagline: fallbackFooter.tagline,
  email: fallbackFooter.email,
  phone: fallbackFooter.phone,
  whatsappNumber: studioDetails.whatsappNumber,
  hours: fallbackFooter.hours,
  locationLabel: studioDetails.locationLabel,
  googleBusinessUrl: studioDetails.googleBusinessUrl,
  googleReviewCount: studioDetails.googleReviewCount,
  directionsUrl: studioDetails.directionsUrl,
  addressText: fallbackFooter.address.replace(/\n/g, ', '),
  addressLines: fallbackFooter.address.split('\n'),
  social: fallbackFooter.social,
  logo: { src: '/logo/jnj-logo.png', alt: studioDetails.brand },
  favicon: { src: '/logo/jnj-logo.png', alt: 'Favicon' },
  hero: {
    eyebrow: fallbackHero.eyebrow,
    headline: fallbackHero.headline,
    description: fallbackHero.subcopy,
    primaryCtaLabel: fallbackHero.primaryCta.label,
    secondaryCtaLabel: fallbackHero.secondaryCta.label,
    image: fallbackHero.image,
  },
  footer: {
    tagline: fallbackFooter.tagline,
    note: '',
  },
  consultation: {
    eyebrow: fallbackConsultation.eyebrow,
    title: fallbackConsultation.title,
    body: fallbackConsultation.body,
    image: fallbackConsultation.image,
  },
  map: studioDetails.map,
  seo: {
    title: 'J&J Interiors | Interior Design Studio in Ameenpur, Hyderabad',
    description:
      'J&J Interiors is an interior design studio in Ameenpur, Hyderabad, creating warm, considered residential spaces.',
  },
}

export function SiteContentProvider({ children }) {
  const [settings, setSettings] = useState(fallbackSettings)
  const [services, setServices] = useState([])
  const [testimonials, setTestimonials] = useState([])
  const [status, setStatus] = useState('loading')

  useEffect(() => {
    let cancelled = false
    ;(async () => {
      try {
        const content = await fetchPublicWebsiteContent()
        if (cancelled) return
        setSettings(content.settings || fallbackSettings)
        setServices(content.services || [])
        setTestimonials(content.testimonials || [])
        setStatus('ready')
      } catch {
        if (!cancelled) setStatus('fallback')
      }
    })()
    return () => {
      cancelled = true
    }
  }, [])

  useEffect(() => {
    if (!settings?.favicon?.src) return
    let link = document.querySelector("link[rel='icon']")
    if (!link) {
      link = document.createElement('link')
      link.rel = 'icon'
      document.head.appendChild(link)
    }
    link.href = resolveMediaUrl(settings.favicon.src)
  }, [settings?.favicon?.src])

  const value = useMemo(
    () => ({
      settings,
      services,
      testimonials,
      status,
      brandName: settings.brandName || studioDetails.brand,
    }),
    [settings, services, testimonials, status],
  )

  return <SiteContentContext.Provider value={value}>{children}</SiteContentContext.Provider>
}

export function useSiteContent() {
  const context = useContext(SiteContentContext)
  if (!context) {
    throw new Error('useSiteContent must be used within SiteContentProvider')
  }
  return context
}
