import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowUpRight } from 'lucide-react'
import DesignCard from '../designs/DesignCard.jsx'
import DesignCustomizer from '../customizer/DesignCustomizer.jsx'
import Reveal from '../common/Reveal.jsx'
import SectionHeading from '../common/SectionHeading.jsx'
import Container from '../layout/Container.jsx'
import { fetchFeaturedDesigns } from '../../services/designService.js'
import { studioImages } from '../../data/studioImages.js'

const fallbackDesigns = [
  {
    id: 'fallback-wardrobe',
    slug: '',
    title: 'Walnut wardrobe wall',
    collection: 'wardrobes',
    finishType: 'laminate',
    finish: 'Matte walnut',
    color: 'Warm walnut grain',
    coverImage: studioImages.wardrobeJoinery,
  },
  {
    id: 'fallback-kitchen',
    slug: '',
    title: 'Ivory modular kitchen',
    collection: 'modular-kitchens',
    finishType: 'acrylic',
    finish: 'High-gloss ivory',
    color: 'Soft ivory with brass hardware',
    coverImage: studioImages.kitchenWarm,
  },
  {
    id: 'fallback-tv',
    slug: '',
    title: 'TV unit with mandir niche',
    collection: 'tv-units',
    finishType: 'mixed',
    finish: 'Walnut + marble',
    color: 'Charcoal panel with warm cove light',
    coverImage: studioImages.tvUnit,
  },
  {
    id: 'fallback-cupboard',
    slug: '',
    title: 'Six-door cupboard design',
    collection: 'cupboards',
    finishType: 'laminate',
    finish: 'Handleless matte',
    color: 'Beige laminate shutters',
    coverImage: studioImages.dressingRoom,
  },
  {
    id: 'fallback-acrylic',
    slug: '',
    title: 'Gloss acrylic shutters',
    collection: 'acrylic',
    finishType: 'acrylic',
    finish: 'Mirror gloss',
    color: 'Reflective cabinet finish',
    coverImage: studioImages.kitchenStone,
  },
  {
    id: 'fallback-panel',
    slug: '',
    title: 'Fluted living wall panel',
    collection: 'wall-panels',
    finishType: 'wood',
    finish: 'Fluted timber',
    color: 'Feature wall with soft LED',
    coverImage: studioImages.mediaWall,
  },
]

export default function FeaturedDesigns() {
  const [designs, setDesigns] = useState(fallbackDesigns)
  const [status, setStatus] = useState('loading')
  const [customizerDesign, setCustomizerDesign] = useState(null)

  const handleCustomize = useCallback((design) => {
    setCustomizerDesign(design)
  }, [])

  useEffect(() => {
    let cancelled = false
    fetchFeaturedDesigns(6)
      .then((items) => {
        if (cancelled) return
        if (items.length) {
          setDesigns(items)
          setStatus('ready')
        } else {
          setDesigns(fallbackDesigns)
          setStatus('ready')
        }
      })
      .catch(() => {
        if (cancelled) return
        setDesigns(fallbackDesigns)
        setStatus('ready')
      })
    return () => {
      cancelled = true
    }
  }, [])

  const display = designs.length ? designs : fallbackDesigns

  return (
    <section className="py-20 sm:py-24 lg:py-32" aria-label="Featured designs">
      <Container>
        <Reveal>
          <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
            <SectionHeading
              eyebrow="Featured"
              title="Designs from the catalogue"
              subtitle="A selection of wardrobes, kitchens, TV units, and finishes ready to explore in detail."
            />
            <Link
              to="/collections"
              className="inline-flex items-center gap-2 text-[0.72rem] font-medium uppercase tracking-[0.24em] text-walnut transition hover:text-charcoal"
            >
              Browse catalogue
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </Reveal>

        {status === 'loading' && !display.length ? (
          <p className="mt-12 text-sm text-muted lg:mt-16">Loading designs…</p>
        ) : (
          <div className="mt-12 grid gap-8 sm:grid-cols-2 lg:mt-16 lg:grid-cols-3 lg:gap-7">
            {display.map((design, index) => (
              <DesignCard
                key={design.id || design.slug}
                design={design}
                index={index}
                onCustomize={handleCustomize}
              />
            ))}
          </div>
        )}
      </Container>

      {customizerDesign ? (
        <DesignCustomizer
          key={customizerDesign.slug || customizerDesign.id}
          design={customizerDesign}
          open
          onClose={() => setCustomizerDesign(null)}
        />
      ) : null}
    </section>
  )
}
