import { Link } from 'react-router-dom'
import { ArrowUpRight } from 'lucide-react'
import Reveal from '../common/Reveal.jsx'
import SectionHeading from '../common/SectionHeading.jsx'
import Container from '../layout/Container.jsx'
import { useSiteContent } from '../../context/SiteContentContext.jsx'

export default function ServicesSection() {
  const { services } = useSiteContent()
  const items = services.slice(0, 4)

  if (!items.length) return null

  return (
    <section id="services" className="scroll-mt-24 py-20 sm:py-24 lg:py-32">
      <Container>
        <Reveal>
          <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
            <SectionHeading
              eyebrow="Capabilities"
              title="Our services"
              subtitle="End-to-end interior direction for homes and intimate hospitality spaces."
            />
            <Link
              to="/services"
              className="inline-flex items-center gap-2 text-[0.72rem] font-medium uppercase tracking-[0.24em] text-walnut transition hover:text-charcoal"
            >
              View all
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </Reveal>

        <div className="mt-12 divide-y divide-line border-y border-line lg:mt-16">
          {items.map((service, index) => (
            <Reveal key={service.id} delay={index * 0.05}>
              <Link
                to={`/services#${service.slug}`}
                className="group grid gap-4 py-8 transition sm:grid-cols-[7rem_1fr_1.4fr] sm:items-start sm:gap-8 lg:py-10"
              >
                <p className="font-serif text-3xl text-brass/80 transition group-hover:text-walnut">
                  {String(index + 1).padStart(2, '0')}
                </p>
                <h3 className="font-serif text-2xl tracking-tight text-charcoal transition group-hover:text-walnut sm:text-[1.75rem]">
                  {service.title}
                </h3>
                <p className="max-w-xl text-sm leading-relaxed text-muted sm:text-base">
                  {service.summary}
                </p>
              </Link>
            </Reveal>
          ))}
        </div>
      </Container>
    </section>
  )
}
