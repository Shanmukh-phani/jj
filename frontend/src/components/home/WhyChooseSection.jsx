import Reveal from '../common/Reveal.jsx'
import SectionHeading from '../common/SectionHeading.jsx'
import Container from '../layout/Container.jsx'
import { whyChooseContent } from '../../data/homeContent.js'

export default function WhyChooseSection() {
  return (
    <section className="bg-walnut-deep py-20 text-ivory sm:py-24 lg:py-32">
      <Container>
        <Reveal>
          <SectionHeading
            eyebrow={whyChooseContent.eyebrow}
            title={whyChooseContent.title}
            tone="light"
          />
        </Reveal>

        <div className="mt-12 grid gap-x-10 gap-y-12 sm:grid-cols-2 lg:mt-16 lg:grid-cols-4">
          {whyChooseContent.items.map((item, index) => (
            <Reveal key={item.id} delay={index * 0.07}>
              <article className="border-t border-ivory/15 pt-6">
                <p className="text-[0.65rem] uppercase tracking-[0.28em] text-brass/90">
                  0{index + 1}
                </p>
                <h3 className="mt-4 font-serif text-2xl tracking-tight">{item.title}</h3>
                <p className="mt-3 text-sm leading-relaxed text-ivory/70">{item.description}</p>
              </article>
            </Reveal>
          ))}
        </div>
      </Container>
    </section>
  )
}
