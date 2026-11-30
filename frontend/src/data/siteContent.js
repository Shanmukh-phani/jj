/**
 * Fallback studio details — live values come from Website Settings (MongoDB).
 */

export const studioDetails = {
  brand: 'J&J Interiors',
  tagline: 'Interior design for homes that feel considered and lasting.',
  email: 'hello@jnjinteriors.com',
  phone: '+91 98666 51599',
  phoneHref: 'tel:+919866651599',
  whatsappNumber: '919866651599',
  hours: 'Open daily · Closes at 7:00 PM',
  locationLabel: 'Ameenpur, Hyderabad',
  googleBusinessUrl: 'https://www.google.com/search?q=j+and+j+interiors',
  googleReviewCount: 17,
  directionsUrl:
    'https://www.google.com/maps/dir/?api=1&destination=G8FW%2BRWR%2C%20Coca%20Cola%20Road%2C%20Srivani%20Nagar%2C%20Ganesh%20Nagar%2C%20Ameenpur%2C%20Hyderabad%2C%20Telangana%20502033',
  addressLines: [
    'G8FW+RWR, Coca Cola Road',
    'Srivani Nagar, Ganesh Nagar, Ameenpur',
    'Hyderabad, Telangana 502033',
  ],
  addressText:
    'G8FW+RWR, Coca Cola Road, Srivani Nagar, Ganesh Nagar, Ameenpur, Hyderabad, Telangana 502033',
  map: {
    embedUrl:
      'https://maps.google.com/maps?q=G8FW%2BRWR%2C%20Coca%20Cola%20Road%2C%20Ameenpur%2C%20Hyderabad&t=&z=16&ie=UTF8&iwloc=&output=embed',
    query: 'J&J Interiors, Coca Cola Road, Ameenpur, Hyderabad',
    lat: 17.5248,
    lng: 78.2724,
  },
}

export const propertyTypes = [
  { value: 'apartment', label: 'Apartment' },
  { value: 'villa', label: 'Villa' },
  { value: 'independent-house', label: 'Independent House' },
  { value: 'office', label: 'Office' },
  { value: 'boutique-stay', label: 'Boutique Stay' },
  { value: 'other', label: 'Other' },
]

export function buildWhatsAppLink(message, whatsappNumber = studioDetails.whatsappNumber) {
  const text = encodeURIComponent(
    message || 'Hello J&J Interiors, I would like to enquire about a design consultation.',
  )
  return `https://wa.me/${whatsappNumber}?text=${text}`
}

export function getMapEmbedUrl(map = studioDetails.map) {
  const fromEnv = import.meta.env.VITE_MAPS_EMBED_URL
  if (fromEnv) return fromEnv
  if (map?.embedUrl) return map.embedUrl
  return `https://maps.google.com/maps?q=${encodeURIComponent(map?.query || studioDetails.map.query)}&output=embed`
}
