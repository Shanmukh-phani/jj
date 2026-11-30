import { useState } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import Reveal from '../common/Reveal.jsx'
import SectionHeading from '../common/SectionHeading.jsx'
import Container from '../layout/Container.jsx'
import { beforeAfterContent } from '../../data/homeContent.js'
import { cx } from '../../utils/cx.js'
import { resolveMediaUrl } from '../../utils/mediaUrl.js'

function ComparisonPair({ project }) {
  const [view, setView] = useState('after')
  const reduceMotion = useReducedMotion()
  const active = view === 'after' ? project.after : project.before

  return (
    <article>
      <div className="relative overflow-hidden bg-sand">
        <motion.img
          key={active.src}
          src={resolveMediaUrl(active.src)}
          alt={active.alt}
          className="aspect-[4/3] w-full object-cover"
          initial={reduceMotion ? false : { opacity: 0.35, scale: 1.04 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          loading="lazy"
          decoding="async"
        />
        <div className="absolute bottom-4 left-4 flex gap-2 sm:bottom-5 sm:left-5">
          {['before', 'after'].map((option) => (
            <button
              key={option}
              type="button"
              onClick={() => setView(option)}
              className={cx(
                'rounded-full px-4 py-2 text-[0.65rem] font-medium uppercase tracking-[0.22em] transition',
                view === option
                  ? 'bg-charcoal text-ivory'
                  : 'bg-ivory/90 text-charcoal hover:bg-ivory',
              )}
              aria-pressed={view === option}
            >
              {option}
            </button>
          ))}
        </div>
      </div>
      <div className="mt-5 flex items-baseline justify-between gap-4">
        <h3 className="font-serif text-2xl tracking-tight text-charcoal">{project.title}</h3>
        <p className="text-[0.68rem] uppercase tracking-[0.22em] text-muted">{project.location}</p>
      </div>
    </article>
  )
}

export default function BeforeAfterSection() {
  return (
    <section className="py-20 sm:py-24 lg:py-32">
      <Container>
        <Reveal>
          <SectionHeading
            eyebrow={beforeAfterContent.eyebrow}
            title={beforeAfterContent.title}
            subtitle={beforeAfterContent.subtitle}
          />
        </Reveal>

        <div className="mt-12 grid gap-10 lg:mt-16 lg:grid-cols-2 lg:gap-8">
          {beforeAfterContent.projects.map((project, index) => (
            <Reveal key={project.id} delay={index * 0.1}>
              <ComparisonPair project={project} />
            </Reveal>
          ))}
        </div>
      </Container>
    </section>
  )
}
