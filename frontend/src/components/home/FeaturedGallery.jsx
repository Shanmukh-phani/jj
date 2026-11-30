import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowUpRight } from 'lucide-react'
import OptimizedImage from '../common/OptimizedImage.jsx'
import Reveal from '../common/Reveal.jsx'
import SectionHeading from '../common/SectionHeading.jsx'
import Container from '../layout/Container.jsx'
import { fetchGalleryItems } from '../../services/galleryService.js'
import { galleryLocalImages, studioImages } from '../../data/studioImages.js'

const fallbackItems = galleryLocalImages.slice(0, 6).map((item, index) => ({
  id: `local-${index}`,
  title: item.title,
  category: item.category,
  image: {
    src: `/images/${item.file}`,
    alt: item.alt,
  },
}))

export default function FeaturedGallery() {
  const [items, setItems] = useState(fallbackItems)
  const [status, setStatus] = useState('loading')

  useEffect(() => {
    let cancelled = false
    fetchGalleryItems({ limit: 6 })
      .then((result) => {
        if (cancelled) return
        if (result.length) {
          setItems(result)
          setStatus('ready')
        } else {
          setItems(fallbackItems)
          setStatus('ready')
        }
      })
      .catch(() => {
        if (cancelled) return
        setItems(fallbackItems)
        setStatus('ready')
      })
    return () => {
      cancelled = true
    }
  }, [])

  const display = items.length ? items : fallbackItems

  return (
    <section className="bg-sand/50 py-20 sm:py-24 lg:py-32" aria-label="Featured gallery">
      <Container>
        <Reveal>
          <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
            <SectionHeading
              eyebrow="Gallery"
              title="Spaces in detail"
              subtitle="Living rooms, TV units, pooja niches, and complete home interiors from the studio."
            />
            <Link
              to="/gallery"
              className="inline-flex items-center gap-2 text-[0.72rem] font-medium uppercase tracking-[0.24em] text-walnut transition hover:text-charcoal"
            >
              Full gallery
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </Reveal>

        {status === 'loading' && !display.length ? (
          <p className="mt-12 text-sm text-muted lg:mt-16">Loading gallery…</p>
        ) : (
          <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:mt-16 lg:grid-cols-3 lg:gap-5">
            {display.map((item, index) => {
              const src = item.image?.src || studioImages.livingWarm.src
              const alt = item.image?.alt || item.title || 'Interior gallery image'
              return (
                <Reveal key={item.id || src} delay={index * 0.06}>
                  <Link to="/gallery" className="group block overflow-hidden bg-panel">
                    <div className="overflow-hidden">
                      <OptimizedImage
                        src={src}
                        alt={alt}
                        className="aspect-[4/5] w-full object-cover transition duration-700 group-hover:scale-[1.05]"
                        width={900}
                        sizes="(max-width: 768px) 100vw, 33vw"
                      />
                    </div>
                    <div className="mt-4">
                      {item.category ? (
                        <p className="text-[0.65rem] uppercase tracking-[0.22em] text-muted">{item.category}</p>
                      ) : null}
                      <h3 className="mt-1 font-serif text-xl tracking-tight text-charcoal transition group-hover:text-walnut sm:text-2xl">
                        {item.title}
                      </h3>
                    </div>
                  </Link>
                </Reveal>
              )
            })}
          </div>
        )}
      </Container>
    </section>
  )
}
