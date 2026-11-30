import { useEffect, useState } from 'react'
import { ArrowUpRight } from 'lucide-react'
import Button from '../components/common/Button.jsx'
import LoadingState from '../components/common/LoadingState.jsx'
import OptimizedImage from '../components/common/OptimizedImage.jsx'
import Reveal from '../components/common/Reveal.jsx'
import Seo from '../components/common/Seo.jsx'
import SectionHeading from '../components/common/SectionHeading.jsx'
import Container from '../components/layout/Container.jsx'
import { fetchAboutPage } from '../services/contentService.js'

export default function AboutPage() {
  const [data, setData] = useState(null)

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' })
    let active = true
    fetchAboutPage().then((result) => {
      if (active) setData(result)
    })
    return () => {
      active = false
    }
  }, [])

  if (!data) {
    return (
      <div className="pt-28 sm:pt-32">
        <LoadingState title="Loading the studio" message="Preparing our story and process." />
      </div>
    )
  }

  const { page, philosophy, process, craftsmanship, whyChoose } = data

  return (
    <div className="page-shell pb-20 pt-28 sm:pb-24 sm:pt-32 lg:pb-32">
      <Seo
        title="About"
        description={page.intro?.[0]}
        image={page.heroImage?.src}
        path="/about"
      />
      <Container>
        <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-16">
          <Reveal className="lg:col-span-6">
            <p className="eyebrow-glow text-[0.7rem] font-medium uppercase tracking-[0.32em]">
              {page.eyebrow}
            </p>
            <h1 className="mt-4 max-w-3xl font-serif text-4xl leading-[1.08] tracking-tight text-balance sm:text-5xl lg:text-6xl">
              {page.title}
            </h1>
            <div className="mt-6 space-y-4">
              {page.intro.map((paragraph) => (
                <p key={paragraph} className="max-w-2xl text-base leading-relaxed text-muted sm:text-lg">
                  {paragraph}
                </p>
              ))}
            </div>
            <dl className="mt-10 grid grid-cols-3 gap-4 border-t border-line pt-8">
              {page.stats.map((stat) => (
                <div key={stat.label}>
                  <dt className="text-[0.65rem] uppercase tracking-[0.2em] text-muted">{stat.label}</dt>
                  <dd className="mt-2 font-serif text-3xl text-charcoal sm:text-4xl">{stat.value}</dd>
                </div>
              ))}
            </dl>
          </Reveal>
          <Reveal delay={0.1} className="lg:col-span-6">
            <div className="overflow-hidden bg-sand">
              <OptimizedImage
                src={page.heroImage.src}
                alt={page.heroImage.alt}
                className="aspect-[4/5] w-full object-cover sm:aspect-[5/6]"
                width={1200}
                sizes="(max-width: 1024px) 100vw, 50vw"
                loading="eager"
              />
            </div>
          </Reveal>
        </div>
      </Container>

      <section className="section-band mt-20 py-20 sm:mt-24 sm:py-24 lg:mt-28 lg:py-28">
        <Container>
          <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-16">
            <Reveal className="order-2 lg:order-1 lg:col-span-5">
              <div className="overflow-hidden bg-panel">
                <OptimizedImage
                  src={philosophy.image.src}
                  alt={philosophy.image.alt}
                  className="aspect-[4/5] w-full object-cover"
                  width={900}
                  sizes="(max-width: 1024px) 100vw, 40vw"

                  loading="lazy"
                />
              </div>
            </Reveal>
            <Reveal className="order-1 lg:order-2 lg:col-span-7">
              <SectionHeading eyebrow={philosophy.eyebrow} title={philosophy.title} />
              <div className="mt-6 space-y-4">
                {philosophy.body.map((paragraph) => (
                  <p key={paragraph} className="max-w-2xl text-base leading-relaxed text-muted sm:text-lg">
                    {paragraph}
                  </p>
                ))}
              </div>
            </Reveal>
          </div>
        </Container>
      </section>

      <section className="py-20 sm:py-24 lg:py-28">
        <Container>
          <Reveal>
            <SectionHeading eyebrow={process.eyebrow} title={process.title} />
          </Reveal>
          <div className="mt-12 grid gap-8 sm:grid-cols-2 lg:mt-16 lg:grid-cols-4 lg:gap-6">
            {process.steps.map((step, index) => (
              <Reveal key={step.id} delay={index * 0.06}>
                <article className="border-t border-line pt-6">
                  <p className="text-[0.65rem] uppercase tracking-[0.28em] text-brass">
                    {String(index + 1).padStart(2, '0')}
                  </p>
                  <h3 className="mt-4 font-serif text-2xl tracking-tight">{step.title}</h3>
                  <p className="mt-3 text-sm leading-relaxed text-muted">{step.description}</p>
                </article>
              </Reveal>
            ))}
          </div>
        </Container>
      </section>

      <section className="section-band-deep py-20 text-ivory sm:py-24 lg:py-28">
        <Container>
          <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-16">
            <Reveal className="lg:col-span-6">
              <SectionHeading
                eyebrow={craftsmanship.eyebrow}
                title={craftsmanship.title}
                tone="light"
              />
              <div className="mt-6 space-y-4">
                {craftsmanship.body.map((paragraph) => (
                  <p key={paragraph} className="max-w-2xl text-base leading-relaxed text-ivory/75 sm:text-lg">
                    {paragraph}
                  </p>
                ))}
              </div>
            </Reveal>
            <Reveal delay={0.08} className="lg:col-span-6">
              <div className="overflow-hidden">
                <OptimizedImage
                  src={craftsmanship.image.src}
                  alt={craftsmanship.image.alt}
                  className="aspect-[5/4] w-full object-cover"
                  width={1400}
                  sizes="(max-width: 1024px) 100vw, 50vw"
                />
              </div>
            </Reveal>
          </div>
        </Container>
      </section>

      <section className="py-20 sm:py-24 lg:py-28">
        <Container>
          <Reveal>
            <SectionHeading eyebrow={whyChoose.eyebrow} title={whyChoose.title} />
          </Reveal>
          <div className="mt-12 grid gap-x-10 gap-y-12 sm:grid-cols-2 lg:mt-16">
            {whyChoose.items.map((item, index) => (
              <Reveal key={item.id} delay={index * 0.05}>
                <article className="border-t border-line pt-6">
                  <p className="text-[0.65rem] uppercase tracking-[0.28em] text-brass">
                    {String(index + 1).padStart(2, '0')}
                  </p>
                  <h3 className="mt-4 font-serif text-2xl tracking-tight sm:text-[1.75rem]">
                    {item.title}
                  </h3>
                  <p className="mt-3 max-w-md text-sm leading-relaxed text-muted sm:text-base">
                    {item.description}
                  </p>
                </article>
              </Reveal>
            ))}
          </div>

          <Reveal>
            <div className="mt-16 flex flex-col gap-5 border-t border-line pt-10 sm:mt-20 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="eyebrow-glow text-[0.7rem] uppercase tracking-[0.28em]">Begin here</p>
                <h2 className="mt-3 font-serif text-3xl tracking-tight sm:text-4xl">
                  Ready to shape your space?
                </h2>
              </div>
              <Button href="/contact" size="lg">
                Request a consultation
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </Button>
            </div>
          </Reveal>
        </Container>
      </section>
    </div>
  )
}
