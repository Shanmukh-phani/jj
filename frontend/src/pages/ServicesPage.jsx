import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { ArrowUpRight } from 'lucide-react'
import Button from '../components/common/Button.jsx'
import LoadingState from '../components/common/LoadingState.jsx'
import OptimizedImage from '../components/common/OptimizedImage.jsx'
import Reveal from '../components/common/Reveal.jsx'
import Seo from '../components/common/Seo.jsx'
import Container from '../components/layout/Container.jsx'
import { fetchServicesPage } from '../services/contentService.js'
import { getServiceIcon } from '../utils/serviceIcons.js'

export default function ServicesPage() {
  const location = useLocation()
  const [data, setData] = useState(null)

  useEffect(() => {
    let active = true
    fetchServicesPage().then((result) => {
      if (active) setData(result)
    })
    return () => {
      active = false
    }
  }, [])

  useEffect(() => {
    if (!data) return undefined

    if (!location.hash) {
      window.scrollTo({ top: 0, behavior: 'smooth' })
      return undefined
    }

    const id = location.hash.replace('#', '')
    const frame = window.requestAnimationFrame(() => {
      document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    })

    return () => window.cancelAnimationFrame(frame)
  }, [data, location.hash])

  if (!data) {
    return (
      <div className="pt-28 sm:pt-32">
        <LoadingState title="Loading services" message="Preparing the studio capabilities." />
      </div>
    )
  }

  const { page, services } = data

  return (
    <div className="page-shell pb-20 pt-28 sm:pb-24 sm:pt-32 lg:pb-32">
      <Seo
        title="Services"
        description={page.subtitle}
        image={page.heroImage?.src}
        path="/services"
      />
      <Container>
        <div className="grid items-end gap-10 lg:grid-cols-[1.1fr_0.9fr] lg:gap-16">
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
          <Reveal delay={0.08}>
            <div className="surface-sand overflow-hidden">
              <OptimizedImage
                src={page.heroImage.src}
                alt={page.heroImage.alt}
                className="aspect-[5/4] w-full object-cover"
                width={1400}
                sizes="(max-width: 1024px) 100vw, 45vw"
                loading="eager"
              />
            </div>
          </Reveal>
        </div>

        <div className="mt-16 divide-y divide-line border-y border-line sm:mt-20 lg:mt-24">
          {services.map((service, index) => {
            const Icon = getServiceIcon(service.icon)
            return (
            <Reveal key={service.id} delay={Math.min(index, 5) * 0.04}>
              <article
                id={service.slug}
                className="scroll-mt-28 grid gap-6 py-10 sm:gap-8 lg:grid-cols-12 lg:items-center lg:py-14"
              >
                <div className="lg:col-span-5">
                  <div className="surface-sand overflow-hidden">
                    <OptimizedImage
                      src={service.image?.src}
                      alt={service.image?.alt || service.title}
                      className="aspect-[4/3] w-full object-cover transition duration-700 hover:scale-[1.04]"
                      width={1200}
                      sizes="(max-width: 1024px) 100vw, 40vw"
                    />
                  </div>
                </div>
                <div className="surface-panel px-5 py-6 lg:col-span-7 lg:px-8 lg:py-8">
                  <div className="flex items-center gap-3">
                    <Icon className="size-5 text-walnut" strokeWidth={1.5} aria-hidden="true" />
                    <p className="font-serif text-3xl text-brass/90">
                      {String(index + 1).padStart(2, '0')}
                    </p>
                  </div>
                  <h2 className="mt-3 font-serif text-3xl tracking-tight text-charcoal sm:text-4xl">
                    {service.title}
                  </h2>
                  <p className="mt-3 text-sm font-medium tracking-wide text-walnut sm:text-base">
                    {service.summary}
                  </p>
                  <p className="mt-4 max-w-2xl text-sm leading-relaxed text-muted sm:text-base">
                    {service.description}
                  </p>
                  <Link
                    to="/contact"
                    className="mt-6 inline-flex items-center gap-2 text-[0.7rem] uppercase tracking-[0.22em] text-charcoal transition hover:text-walnut"
                  >
                    Enquire about this service
                    <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                </div>
              </article>
            </Reveal>
            )
          })}
        </div>

        <Reveal>
          <div className="cta-glow mt-16 flex flex-col gap-6 px-6 py-10 text-ivory sm:mt-20 sm:flex-row sm:items-center sm:justify-between sm:px-10 sm:py-12">
            <div className="max-w-xl">
              <h2 className="font-serif text-3xl tracking-tight sm:text-4xl">{page.cta.title}</h2>
              <p className="mt-3 text-sm leading-relaxed text-ivory/75 sm:text-base">{page.cta.body}</p>
            </div>
            <Button href={page.cta.href} variant="light" size="lg">
              {page.cta.buttonLabel}
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </Button>
          </div>
        </Reveal>
      </Container>
    </div>
  )
}
