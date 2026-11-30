import { ArrowUpRight, MessageCircle } from 'lucide-react'
import Button from '../common/Button.jsx'
import OptimizedImage from '../common/OptimizedImage.jsx'
import Reveal from '../common/Reveal.jsx'
import Container from '../layout/Container.jsx'
import { buildWhatsAppHref } from '../../constants/cmsOptions.js'
import { useSiteContent } from '../../context/SiteContentContext.jsx'

export default function ConsultationCTA() {
  const { settings, brandName } = useSiteContent()
  const consultation = settings.consultation
  const whatsappHref = buildWhatsAppHref(
    settings.whatsappNumber,
    `Hello ${brandName || 'J&J Interiors'}, I would like to enquire about a design consultation.`,
  )

  return (
    <section id="contact" className="scroll-mt-24 py-20 sm:py-24 lg:py-32">
      <Container>
        <Reveal>
          <div className="relative overflow-hidden bg-charcoal text-ivory">
            <OptimizedImage
              src={consultation.image?.src}
              alt={consultation.image?.alt || consultation.title}
              className="absolute inset-0 h-full w-full object-cover opacity-40"
              width={1600}
              sizes="100vw"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-charcoal via-charcoal/85 to-charcoal/55" />

            <div className="relative grid gap-10 px-6 py-14 sm:px-10 sm:py-16 lg:grid-cols-[1.2fr_0.8fr] lg:items-end lg:px-14 lg:py-20">
              <div>
                <p className="text-[0.7rem] font-medium uppercase tracking-[0.32em] text-olive">
                  {consultation.eyebrow}
                </p>
                <h2 className="mt-4 max-w-xl font-serif text-3xl leading-[1.12] tracking-tight text-balance sm:text-4xl lg:text-5xl">
                  {consultation.title}
                </h2>
                <p className="mt-5 max-w-lg text-base leading-relaxed text-ivory/75">
                  {consultation.body}
                </p>
              </div>

              <div className="flex flex-col items-stretch gap-3 sm:flex-row sm:items-center lg:justify-end">
                {settings.whatsappNumber ? (
                  <Button href={whatsappHref} variant="light" size="lg">
                    <MessageCircle className="h-4 w-4" aria-hidden="true" />
                    WhatsApp
                  </Button>
                ) : null}
                <Button
                  href="/contact"
                  variant="ghost"
                  size="lg"
                  className="rounded-full border border-ivory/55 bg-transparent text-ivory hover:bg-ivory hover:text-charcoal"
                >
                  Book Consultation
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </Button>
              </div>
            </div>
          </div>
        </Reveal>
      </Container>
    </section>
  )
}
