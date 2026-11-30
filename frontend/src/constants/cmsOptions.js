export const ENQUIRY_STATUSES = [
  { value: 'new', label: 'New' },
  { value: 'contacted', label: 'Contacted' },
  { value: 'in-progress', label: 'In Progress' },
  { value: 'completed', label: 'Completed' },
]

export const SERVICE_ICON_OPTIONS = [
  { value: 'Sparkles', label: 'Sparkles' },
  { value: 'Home', label: 'Home' },
  { value: 'Sofa', label: 'Sofa' },
  { value: 'Lamp', label: 'Lamp' },
  { value: 'LayoutGrid', label: 'Layout' },
  { value: 'Paintbrush', label: 'Paintbrush' },
  { value: 'Ruler', label: 'Ruler' },
  { value: 'Warehouse', label: 'Storage' },
]

export function digitsOnlyPhone(value = '') {
  return String(value).replace(/[^\d+]/g, '')
}

export function buildTelHref(phone = '') {
  const cleaned = digitsOnlyPhone(phone)
  return cleaned ? `tel:${cleaned}` : '#'
}

export function buildWhatsAppHref(phone = '', message = '') {
  const digits = String(phone).replace(/\D/g, '')
  if (!digits) return '#'
  const text = encodeURIComponent(message)
  return `https://wa.me/${digits}${text ? `?text=${text}` : ''}`
}
