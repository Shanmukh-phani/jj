import { motion, useReducedMotion } from 'framer-motion'
import { ArrowDown } from 'lucide-react'
import Button from '../common/Button.jsx'
import { useSiteContent } from '../../context/SiteContentContext.jsx'
import { optimizedImageProps } from '../../utils/mediaUrl.js'

export default function HeroSection() {
  const reduceMotion = useReducedMotion()
  const { settings } = useSiteContent()
  const hero = settings.hero
  const heroImage = optimizedImageProps(hero.image?.src, {
    width: 2000,
    sizes: '100vw',
    widths: [960, 1440, 2000],
    loading: 'eager',
    decoding: 'async',
  })

  return (
    <section className="relative isolate min-h-dvh overflow-hidden bg-charcoal text-ivory">
      <div className="absolute inset-0">
        <motion.img
          {...heroImage}
          alt={hero.image?.alt || hero.headline}
          className="h-full w-full object-cover"
          initial={reduceMotion ? false : { scale: 1.08 }}
          animate={{ scale: 1 }}
          transition={{ duration: 1.8, ease: [0.22, 1, 0.36, 1] }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-charcoal/85 via-charcoal/45 to-charcoal/25" />
        <div className="absolute inset-0 bg-gradient-to-r from-charcoal/55 via-transparent to-transparent" />
      </div>

      <div className="relative mx-auto flex min-h-dvh w-full max-w-7xl flex-col justify-end px-4 pb-16 pt-28 sm:px-6 sm:pb-20 lg:px-8 lg:pb-24">
        <motion.div
          className="max-w-3xl"
          initial={reduceMotion ? false : { opacity: 0, y: 28 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1], delay: 0.15 }}
        >
          <p className="text-[0.7rem] font-medium uppercase tracking-[0.34em] text-ivory/70 sm:text-xs">
            {hero.eyebrow}
          </p>
          <h1 className="mt-5 font-serif text-[2.6rem] leading-[1.05] tracking-tight text-balance sm:text-6xl lg:text-7xl xl:text-[4.75rem]">
            {hero.headline}
          </h1>
          <p className="mt-6 max-w-xl text-base leading-relaxed text-ivory/80 sm:text-lg">
            {hero.description}
          </p>
          <div className="mt-9 flex flex-col gap-3 sm:flex-row sm:items-center">
            <Button href="/gallery" variant="light" size="lg">
              {hero.primaryCtaLabel || 'View Gallery'}
            </Button>
            <Button
              href="/contact"
              variant="ghost"
              size="lg"
              className="rounded-full border border-ivory/50 bg-transparent px-8 text-ivory hover:bg-ivory hover:text-charcoal"
            >
              {hero.secondaryCtaLabel || 'Book Consultation'}
            </Button>
          </div>
        </motion.div>

        <motion.a
          href="#about"
          className="mt-12 inline-flex items-center gap-3 self-start text-[0.68rem] uppercase tracking-[0.28em] text-ivory/65 transition hover:text-ivory"
          initial={reduceMotion ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.9, duration: 0.6 }}
        >
          Discover the studio
          <ArrowDown className="h-4 w-4 animate-bounce" aria-hidden="true" />
        </motion.a>
      </div>
    </section>
  )
}
