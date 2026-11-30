import { Quote, Star } from 'lucide-react'
import Reveal from '../common/Reveal.jsx'
import SectionHeading from '../common/SectionHeading.jsx'
import Container from '../layout/Container.jsx'
import { useSiteContent } from '../../context/SiteContentContext.jsx'
import { resolveMediaUrl } from '../../utils/mediaUrl.js'

export default function TestimonialsSection() {
  const { testimonials } = useSiteContent()
  const items = testimonials.slice(0, 3)

  if (!items.length) return null

  return (
    <section className="bg-sand/70 py-20 sm:py-24 lg:py-32">
      <Container>
        <Reveal>
          <SectionHeading
            eyebrow="Studio testimonials"
            title="Notes from private clients"
            subtitle="Testimonials managed in the admin panel. Google reviews are listed separately via our Google Business Profile."
            align="center"
            className="mx-auto"
          />
        </Reveal>

        <div className="mt-12 grid gap-6 lg:mt-16 lg:grid-cols-3 lg:gap-7">
          {items.map((item, index) => (
            <Reveal key={item.id} delay={index * 0.08}>
              <figure className="flex h-full flex-col border border-line bg-panel px-6 py-8 sm:px-7 sm:py-9">
                <div className="flex items-center justify-between gap-3">
                  <Quote className="h-6 w-6 text-brass" aria-hidden="true" strokeWidth={1.5} />
                  <div className="flex items-center gap-0.5" aria-label={`${item.rating || 5} out of 5 stars`}>
                    {Array.from({ length: 5 }).map((_, starIndex) => (
                      <Star
                        key={starIndex}
                        className={`size-3.5 ${starIndex < (item.rating || 5) ? 'fill-brass text-brass' : 'text-line'}`}
                        strokeWidth={1.5}
                        aria-hidden="true"
                      />
                    ))}
                  </div>
                </div>
                <blockquote className="mt-6 flex-1 font-serif text-xl leading-relaxed text-charcoal sm:text-[1.35rem]">
                  “{item.quote}”
                </blockquote>
                <figcaption className="mt-8 flex items-center gap-3 border-t border-line pt-5">
                  {item.avatar?.src ? (
                    <img
                      src={resolveMediaUrl(item.avatar.src)}
                      alt={item.avatar.alt || item.name}
                      className="size-10 rounded-full object-cover"
                    />
                  ) : null}
                  <div>
                    <p className="text-sm font-medium tracking-wide text-charcoal">{item.name}</p>
                    <p className="mt-1 text-xs uppercase tracking-[0.2em] text-muted">{item.role}</p>
                  </div>
                </figcaption>
              </figure>
            </Reveal>
          ))}
        </div>
      </Container>
    </section>
  )
}
