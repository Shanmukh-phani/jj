import { useEffect, useMemo, useState } from 'react'
import { Images } from 'lucide-react'
import EmptyState from '../components/common/EmptyState.jsx'
import LoadingState from '../components/common/LoadingState.jsx'
import OptimizedImage from '../components/common/OptimizedImage.jsx'
import Reveal from '../components/common/Reveal.jsx'
import Seo from '../components/common/Seo.jsx'
import ImageLightbox from '../components/portfolio/ImageLightbox.jsx'
import Container from '../components/layout/Container.jsx'
import { galleryLocalImages } from '../data/studioImages.js'
import { fetchGalleryCategories, fetchGalleryItems } from '../services/galleryService.js'
import { cx } from '../utils/cx.js'

const localFallback = galleryLocalImages.map((item, index) => ({
  id: `local-${index}`,
  title: item.title,
  caption: item.caption,
  category: item.category,
  image: { src: `/images/${item.file}`, alt: item.alt },
}))

export default function GalleryPage() {
  const [items, setItems] = useState([])
  const [categories, setCategories] = useState([])
  const [category, setCategory] = useState('all')
  const [status, setStatus] = useState('loading')
  const [lightboxIndex, setLightboxIndex] = useState(0)
  const [lightboxOpen, setLightboxOpen] = useState(false)

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }, [])

  useEffect(() => {
    let active = true
    fetchGalleryCategories().then((result) => {
      if (active) setCategories(result)
    })
    return () => {
      active = false
    }
  }, [])

  useEffect(() => {
    let active = true
    setStatus('loading')
    fetchGalleryItems({ category, limit: 100 })
      .then((result) => {
        if (!active) return
        if (result.length) {
          setItems(result)
          setStatus('ready')
          return
        }
        const filtered =
          category === 'all'
            ? localFallback
            : localFallback.filter((item) => item.category === category)
        setItems(filtered)
        setStatus(filtered.length ? 'ready' : 'empty')
      })
      .catch(() => {
        if (!active) return
        const filtered =
          category === 'all'
            ? localFallback
            : localFallback.filter((item) => item.category === category)
        setItems(filtered)
        setStatus(filtered.length ? 'ready' : 'error')
      })
    return () => {
      active = false
    }
  }, [category])

  const filters = useMemo(
    () => [{ value: 'all', label: 'All' }, ...categories.map((name) => ({ value: name, label: name }))],
    [categories],
  )

  const lightboxImages = useMemo(
    () =>
      items.map((item) => ({
        src: item.image.src,
        alt: item.image.alt || item.title || 'Gallery image',
      })),
    [items],
  )

  return (
    <div className="page-shell pb-20 pt-28 sm:pb-24 sm:pt-32 lg:pb-32">
      <Seo
        title="Gallery"
        description="Browse residential interior photographs from J & J Interiors — living rooms, kitchens, bedrooms, and complete homes."
        path="/gallery"
      />
      <Container>
        <Reveal>
          <p className="eyebrow-glow text-[0.7rem] font-medium uppercase tracking-[0.32em]">Gallery</p>
          <h1 className="mt-4 max-w-3xl font-serif text-4xl leading-[1.08] tracking-tight text-balance sm:text-5xl lg:text-6xl">
            A visual record of spaces we have composed.
          </h1>
          <p className="mt-5 max-w-2xl text-base leading-relaxed text-muted sm:text-lg">
            Browse photographs across rooms and materials. Click any image to view it larger.
          </p>
        </Reveal>

        {filters.length > 1 ? (
          <div className="chip-rail mt-10 flex flex-wrap gap-2 border-y py-4 sm:mt-12">
            {filters.map((filter, index) => {
              const tones = [
                { idle: 'chip-pink', active: 'chip-pink-active' },
                { idle: 'chip-blue', active: 'chip-blue-active' },
                { idle: 'chip-green', active: 'chip-green-active' },
                { idle: 'chip-yellow', active: 'chip-yellow-active' },
                { idle: 'chip-violet', active: 'chip-violet-active' },
                { idle: 'chip-coral', active: 'chip-coral-active' },
              ]
              const tone = tones[index % tones.length]
              const isActive = category === filter.value
              return (
                <button
                  key={filter.value}
                  type="button"
                  onClick={() => setCategory(filter.value)}
                  className={cx(
                    'chip min-h-10 px-4 text-[0.68rem] uppercase tracking-[0.18em]',
                    isActive ? tone.active : tone.idle,
                  )}
                >
                  {filter.label}
                </button>
              )
            })}
          </div>
        ) : null}

        <div className="mt-10 min-h-[18rem] sm:mt-12">
          {status === 'loading' ? (
            <LoadingState title="Loading gallery" message="Gathering studio photographs." />
          ) : null}

          {status === 'error' ? (
            <EmptyState
              title="Gallery could not be loaded"
              message="Please refresh the page and try again."
            />
          ) : null}

          {status === 'empty' ? (
            <EmptyState
              title="No photographs yet"
              message="Published gallery images will appear here."
              icon={<Images className="h-5 w-5" aria-hidden="true" />}
            />
          ) : null}

          {status === 'ready' ? (
            <div className="columns-1 gap-5 sm:columns-2 lg:columns-3">
              {items.map((item, index) => (
                <Reveal key={item.id} delay={Math.min(index, 8) * 0.04} className="mb-5 break-inside-avoid">
                  <button
                    type="button"
                    onClick={() => {
                      setLightboxIndex(index)
                      setLightboxOpen(true)
                    }}
                    className="group block w-full overflow-hidden bg-sand text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brass"
                  >
                    <OptimizedImage
                      src={item.image.src}
                      alt={item.image.alt || item.title}
                      className="w-full object-cover transition duration-700 group-hover:scale-[1.04]"
                      width={1000}
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    />
                    {(item.title || item.category) ? (
                      <div className="surface-panel border-t-0 px-4 py-3">
                        {item.category ? (
                          <p className="text-[0.62rem] uppercase tracking-[0.2em] text-muted">{item.category}</p>
                        ) : null}
                        {item.title ? (
                          <p className="mt-1 font-serif text-xl tracking-tight text-charcoal">{item.title}</p>
                        ) : null}
                      </div>
                    ) : null}
                  </button>
                </Reveal>
              ))}
            </div>
          ) : null}
        </div>
      </Container>

      <ImageLightbox
        images={lightboxImages}
        index={lightboxIndex}
        open={lightboxOpen}
        onClose={() => setLightboxOpen(false)}
        onChange={setLightboxIndex}
      />
    </div>
  )
}
