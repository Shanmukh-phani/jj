import OptimizedImage from '../common/OptimizedImage.jsx'
import Reveal from '../common/Reveal.jsx'
import SectionHeading from '../common/SectionHeading.jsx'
import Container from '../layout/Container.jsx'
import { introContent } from '../../data/homeContent.js'

export default function IntroSection() {
  return (
    <section id={introContent.id} className="scroll-mt-24 py-20 sm:py-24 lg:py-32">
      <Container>
        <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-16">
          <Reveal className="lg:col-span-5">
            <div className="overflow-hidden">
              <OptimizedImage
                src={introContent.image.src}
                alt={introContent.image.alt}
                className="aspect-[4/5] w-full object-cover transition duration-700 ease-out hover:scale-[1.04]"
                width={1000}
                sizes="(max-width: 1024px) 100vw, 40vw"
              />
            </div>
          </Reveal>

          <div className="lg:col-span-7">
            <Reveal>
              <SectionHeading eyebrow={introContent.eyebrow} title={introContent.title} />
            </Reveal>
            <div className="mt-8 space-y-5">
              {introContent.body.map((paragraph, index) => (
                <Reveal key={paragraph} delay={0.08 * (index + 1)}>
                  <p className="max-w-2xl text-base leading-relaxed text-muted sm:text-lg">
                    {paragraph}
                  </p>
                </Reveal>
              ))}
            </div>

            <Reveal delay={0.28}>
              <dl className="mt-12 grid grid-cols-3 gap-4 border-t border-line pt-8 sm:gap-8">
                {introContent.stats.map((stat) => (
                  <div key={stat.label}>
                    <dt className="text-[0.65rem] uppercase tracking-[0.22em] text-muted sm:text-xs">
                      {stat.label}
                    </dt>
                    <dd className="mt-2 font-serif text-3xl text-charcoal sm:text-4xl">
                      {stat.value}
                    </dd>
                  </div>
                ))}
              </dl>
            </Reveal>
          </div>
        </div>
      </Container>
    </section>
  )
}
