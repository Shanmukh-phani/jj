import { useEffect, useState } from 'react'
import { Mail, MapPin, MessageCircle, Phone } from 'lucide-react'
import ContactForm from '../components/contact/ContactForm.jsx'
import Button from '../components/common/Button.jsx'
import LoadingState from '../components/common/LoadingState.jsx'
import Reveal from '../components/common/Reveal.jsx'
import Seo from '../components/common/Seo.jsx'
import Container from '../components/layout/Container.jsx'
import { buildWhatsAppHref } from '../constants/cmsOptions.js'
import { fetchContactPage } from '../services/contentService.js'

export default function ContactPage() {
  const [data, setData] = useState(null)

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' })
    let active = true
    fetchContactPage().then((result) => {
      if (active) setData(result)
    })
    return () => {
      active = false
    }
  }, [])

  if (!data) {
    return (
      <div className="pt-28 sm:pt-32">
        <LoadingState title="Loading contact" message="Preparing the enquiry form." />
      </div>
    )
  }

  const { page, propertyTypes, studio, mapEmbedUrl } = data
  const whatsappHref = buildWhatsAppHref(
    studio.whatsappNumber,
    'Hello J & J Interiors, I would like to enquire about a design consultation.',
  )

  return (
    <div className="page-shell pb-20 pt-28 sm:pb-24 sm:pt-32 lg:pb-32">
      <Seo title="Contact" description={page.subtitle} path="/contact" />
      <Container>
        <Reveal>
          <p className="eyebrow-glow text-[0.7rem] font-medium uppercase tracking-[0.32em]">
            {page.eyebrow}
          </p>
          <h1 className="mt-4 max-w-3xl font-serif text-4xl leading-[1.08] tracking-tight text-balance sm:text-5xl lg:text-6xl">
            {page.title}
          </h1>
          <p className="mt-5 max-w-2xl text-base leading-relaxed text-muted sm:text-lg">
            {page.subtitle}
          </p>
        </Reveal>

        <div className="mt-12 grid gap-12 lg:mt-16 lg:grid-cols-12 lg:gap-14">
          <Reveal className="lg:col-span-7">
            <div className="surface-panel px-5 py-7 sm:px-8 sm:py-9">
              <h2 className="font-serif text-3xl tracking-tight">Project enquiry</h2>
              <p className="mt-3 text-sm text-muted">
                All fields are required. We review every enquiry personally.
              </p>
              <div className="mt-8">
                <ContactForm
                  fields={page.form.fields}
                  propertyTypes={propertyTypes}
                  successTitle={page.successTitle}
                  successMessage={page.successMessage}
                  errorMessage={page.errorMessage}
                  submitLabel={page.form.submitLabel}
                  submittingLabel={page.form.submittingLabel}
                />
              </div>
            </div>
          </Reveal>

          <div className="space-y-8 lg:col-span-5">
            <Reveal delay={0.06}>
              <div className="surface-sand px-5 py-7 sm:px-7">
                <p className="eyebrow-glow text-[0.68rem] uppercase tracking-[0.28em]">
                  {page.consultation.eyebrow}
                </p>
                <h2 className="mt-3 font-serif text-3xl tracking-tight">{page.consultation.title}</h2>
                <p className="mt-3 text-sm leading-relaxed text-muted">{page.consultation.body}</p>

                <div className="mt-7 flex flex-col gap-3">
                  <Button href={whatsappHref} size="lg" className="justify-center">
                    <MessageCircle className="h-4 w-4" aria-hidden="true" />
                    WhatsApp enquiry
                  </Button>
                  <Button href={studio.phoneHref} variant="secondary" size="lg" className="justify-center">
                    <Phone className="h-4 w-4" aria-hidden="true" />
                    Call {studio.phone}
                  </Button>
                </div>
              </div>
            </Reveal>

            <Reveal delay={0.1}>
              <div className="space-y-5 border border-line px-5 py-7 sm:px-7">
                <div className="flex gap-3">
                  <Mail className="mt-0.5 h-4 w-4 shrink-0 text-olive" aria-hidden="true" />
                  <div>
                    <p className="text-[0.65rem] uppercase tracking-[0.2em] text-muted">Email</p>
                    <a href={`mailto:${studio.email}`} className="mt-1 block text-charcoal transition hover:text-walnut">
                      {studio.email}
                    </a>
                  </div>
                </div>
                <div className="flex gap-3">
                  <Phone className="mt-0.5 h-4 w-4 shrink-0 text-olive" aria-hidden="true" />
                  <div>
                    <p className="text-[0.65rem] uppercase tracking-[0.2em] text-muted">Phone</p>
                    <a href={studio.phoneHref} className="mt-1 block text-charcoal transition hover:text-walnut">
                      {studio.phone}
                    </a>
                    <p className="mt-1 text-sm text-muted">{studio.hours}</p>
                  </div>
                </div>
                <div className="flex gap-3">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-olive" aria-hidden="true" />
                  <div>
                    <p className="text-[0.65rem] uppercase tracking-[0.2em] text-muted">Studio</p>
                    {studio.locationLabel ? (
                      <p className="mt-1 text-sm uppercase tracking-[0.16em] text-walnut">{studio.locationLabel}</p>
                    ) : null}
                    <p className="mt-1 text-charcoal">
                      {studio.addressLines.map((line) => (
                        <span key={line} className="block">
                          {line}
                        </span>
                      ))}
                    </p>
                    {studio.directionsUrl ? (
                      <a
                        href={studio.directionsUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-3 inline-flex text-sm text-walnut transition hover:text-charcoal"
                      >
                        Get directions
                      </a>
                    ) : null}
                  </div>
                </div>
              </div>
            </Reveal>
          </div>
        </div>

        <Reveal>
          <section className="mt-16 sm:mt-20" aria-labelledby="map-heading">
            <div className="mb-6 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="text-[0.68rem] uppercase tracking-[0.28em] text-walnut">Visit</p>
                <h2 id="map-heading" className="mt-2 font-serif text-3xl tracking-tight sm:text-4xl">
                  Studio location
                </h2>
              </div>
              <div className="max-w-sm text-sm text-muted">
                <p>{studio.addressText}</p>
                <div className="mt-3 flex flex-wrap gap-3">
                  {studio.directionsUrl ? (
                    <a href={studio.directionsUrl} target="_blank" rel="noopener noreferrer" className="text-walnut transition hover:text-charcoal">
                      Directions
                    </a>
                  ) : null}
                  {studio.googleBusinessUrl ? (
                    <a href={studio.googleBusinessUrl} target="_blank" rel="noopener noreferrer" className="text-walnut transition hover:text-charcoal">
                      Google profile
                    </a>
                  ) : null}
                </div>
              </div>
            </div>
            <div className="overflow-hidden border border-line bg-sand">
              <iframe
                title={`${studio.brand || 'J&J Interiors'} studio location`}
                src={mapEmbedUrl}
                className="h-72 w-full border-0 sm:h-96 lg:h-[28rem]"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                allowFullScreen
              />
            </div>
          </section>
        </Reveal>

        <Reveal>
          <div className="cta-glow mt-16 overflow-hidden text-ivory sm:mt-20">
            <div className="grid gap-8 px-6 py-12 sm:px-10 sm:py-14 lg:grid-cols-[1.2fr_0.8fr] lg:items-center lg:px-14">
              <div>
                <p className="text-[0.7rem] uppercase tracking-[0.28em] text-champagne">Consultation</p>
                <h2 className="mt-3 max-w-xl font-serif text-3xl tracking-tight text-balance sm:text-4xl">
                  Let’s begin with a conversation about your home.
                </h2>
                <p className="mt-4 max-w-lg text-sm leading-relaxed text-ivory/70 sm:text-base">
                  Whether you are planning a complete interior or a single room, we will help you find a clear next step.
                </p>
              </div>
              <div className="flex flex-col gap-3 sm:items-start lg:items-end">
                <Button href={whatsappHref} variant="light" size="lg">
                  <MessageCircle className="h-4 w-4" aria-hidden="true" />
                  Message on WhatsApp
                </Button>
                <a href={`mailto:${studio.email}`} className="text-sm text-ivory/60 transition hover:text-ivory">
                  {studio.email}
                </a>
              </div>
            </div>
          </div>
        </Reveal>
      </Container>
    </div>
  )
}
