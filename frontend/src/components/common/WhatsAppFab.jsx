import { MessageCircle } from 'lucide-react'
import { buildWhatsAppHref } from '../../constants/cmsOptions.js'
import { useSiteContent } from '../../context/SiteContentContext.jsx'

export default function WhatsAppFab() {
  const { settings, brandName } = useSiteContent()
  const number = settings?.whatsappNumber
  if (!number) return null

  const href = buildWhatsAppHref(
    number,
    `Hello ${brandName || 'J & J Interiors'}, I would like to enquire about a design consultation.`,
  )

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="fixed bottom-5 right-5 z-40 inline-flex size-14 items-center justify-center rounded-full bg-green text-ivory shadow-[0_12px_36px_rgba(16,185,129,0.4)] transition hover:bg-mint focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green sm:bottom-7 sm:right-7"
      aria-label="Chat on WhatsApp"
    >
      <MessageCircle className="size-6" strokeWidth={1.5} aria-hidden="true" />
    </a>
  )
}
