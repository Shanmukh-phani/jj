import { apiRequest } from './apiClient.js'
import { resolveMediaUrl } from '../utils/mediaUrl.js'
import {
  consultationContent as fallbackConsultation,
  footerContent as fallbackFooter,
  heroContent as fallbackHero,
  testimonialsContent as fallbackTestimonials,
} from '../data/homeContent.js'
import { services as fallbackServices, servicesPageContent } from '../data/servicesContent.js'
import { contactPageContent } from '../data/contactContent.js'
import { getMapEmbedUrl, propertyTypes, studioDetails } from '../data/siteContent.js'

function mapMedia(media, fallback = {}) {
  if (!media?.src) return fallback
  return {
    ...media,
    src: resolveMediaUrl(media.src),
    alt: media.alt || fallback.alt || '',
  }
}

function mapSettings(settings) {
  const source = settings || {}
  return {
    ...source,
    brandName: source.brandName || studioDetails.brand,
    tagline: source.tagline || fallbackFooter.tagline,
    email: source.email || fallbackFooter.email,
    phone: source.phone || fallbackFooter.phone,
    whatsappNumber: source.whatsappNumber || studioDetails.whatsappNumber,
    hours: source.hours || fallbackFooter.hours,
    locationLabel: source.locationLabel || studioDetails.locationLabel,
    googleBusinessUrl: source.googleBusinessUrl || studioDetails.googleBusinessUrl,
    googleReviewCount:
      source.googleReviewCount === 0 || source.googleReviewCount
        ? Number(source.googleReviewCount)
        : studioDetails.googleReviewCount,
    directionsUrl: source.directionsUrl || studioDetails.directionsUrl,
    addressText: source.addressText || fallbackFooter.address.replace(/\n/g, ', '),
    addressLines: source.addressLines?.length ? source.addressLines : fallbackFooter.address.split('\n'),
    logo: mapMedia(source.logo, { src: '', alt: source.brandName || 'Logo' }),
    favicon: mapMedia(source.favicon, { src: '', alt: 'Favicon' }),
    hero: {
      eyebrow: source.hero?.eyebrow || fallbackHero.eyebrow,
      headline: source.hero?.headline || fallbackHero.headline,
      description: source.hero?.description || fallbackHero.subcopy,
      primaryCtaLabel: source.hero?.primaryCtaLabel || fallbackHero.primaryCta.label,
      secondaryCtaLabel: source.hero?.secondaryCtaLabel || fallbackHero.secondaryCta.label,
      image: mapMedia(source.hero?.image, fallbackHero.image),
    },
    footer: {
      tagline: source.footer?.tagline || source.tagline || fallbackFooter.tagline,
      note: source.footer?.note || '',
    },
    consultation: {
      eyebrow: source.consultation?.eyebrow || fallbackConsultation.eyebrow,
      title: source.consultation?.title || fallbackConsultation.title,
      body: source.consultation?.body || fallbackConsultation.body,
      image: mapMedia(source.consultation?.image, fallbackConsultation.image),
    },
    social: Array.isArray(source.social) && source.social.length ? source.social : fallbackFooter.social,
    map: {
      ...studioDetails.map,
      ...(source.map || {}),
      embedUrl: source.map?.embedUrl || studioDetails.map.embedUrl,
      query: source.map?.query || studioDetails.map.query,
    },
    seo: source.seo || {},
  }
}

function mapService(service) {
  return {
    id: service._id || service.id || service.slug,
    slug: service.slug,
    title: service.title,
    summary: service.summary,
    description: service.description,
    icon: service.icon || 'Sparkles',
    image: mapMedia(service.image, { src: '', alt: service.title }),
    order: service.order ?? 0,
  }
}

function mapTestimonial(item) {
  return {
    id: item._id || item.id,
    name: item.name,
    role: item.role || 'Client',
    quote: item.quote,
    rating: item.rating || 5,
    avatar: mapMedia(item.avatar, { src: '', alt: item.name }),
  }
}

export async function fetchPublicWebsiteContent() {
  const response = await apiRequest('/public/content')
  const data = response.data || {}
  return {
    settings: mapSettings(data.settings),
    services: (data.services || []).map(mapService),
    testimonials: (data.testimonials || []).map(mapTestimonial),
    categories: data.categories || [],
    featuredProjects: data.featuredProjects || [],
  }
}

export async function fetchPublicSettings() {
  try {
    const response = await apiRequest('/public/settings')
    return mapSettings(response.data)
  } catch {
    return mapSettings(null)
  }
}

export async function fetchServicesPage() {
  try {
    const response = await apiRequest('/public/services?limit=50')
    const services = (response.data?.items || []).map(mapService)
    return {
      page: servicesPageContent,
      services: services.length ? services : fallbackServices,
    }
  } catch {
    return { page: servicesPageContent, services: fallbackServices }
  }
}

export async function fetchHomeTestimonials() {
  try {
    const response = await apiRequest('/public/testimonials?limit=12')
    const items = (response.data?.items || []).map(mapTestimonial)
    return items.length ? items : fallbackTestimonials
  } catch {
    return fallbackTestimonials
  }
}

export async function fetchContactPage(settings) {
  const studio = settings
    ? {
        ...studioDetails,
        brand: settings.brandName || studioDetails.brand,
        tagline: settings.tagline || studioDetails.tagline,
        email: settings.email || studioDetails.email,
        phone: settings.phone || studioDetails.phone,
        phoneHref: settings.phone ? `tel:${String(settings.phone).replace(/[^\d+]/g, '')}` : studioDetails.phoneHref,
        whatsappNumber: settings.whatsappNumber || studioDetails.whatsappNumber,
        hours: settings.hours || studioDetails.hours,
        locationLabel: settings.locationLabel || studioDetails.locationLabel,
        googleBusinessUrl: settings.googleBusinessUrl || studioDetails.googleBusinessUrl,
        googleReviewCount: settings.googleReviewCount ?? studioDetails.googleReviewCount,
        directionsUrl: settings.directionsUrl || studioDetails.directionsUrl,
        addressLines: settings.addressLines?.length ? settings.addressLines : studioDetails.addressLines,
        addressText: settings.addressText || studioDetails.addressText,
        map: {
          ...studioDetails.map,
          ...(settings.map || {}),
          embedUrl: settings.map?.embedUrl || studioDetails.map.embedUrl,
        },
      }
    : studioDetails

  return {
    page: contactPageContent,
    propertyTypes,
    studio,
    mapEmbedUrl: settings?.map?.embedUrl || getMapEmbedUrl(settings?.map),
  }
}
