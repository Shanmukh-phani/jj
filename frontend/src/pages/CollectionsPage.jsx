import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { ArrowUpRight } from 'lucide-react'
import CollectionHero from '../components/designs/CollectionHero.jsx'
import OptimizedImage from '../components/common/OptimizedImage.jsx'
import Reveal from '../components/common/Reveal.jsx'
import Seo from '../components/common/Seo.jsx'
import Container from '../components/layout/Container.jsx'
import { DESIGN_COLLECTIONS } from '../constants/designCollections.js'
import { studioImages } from '../data/studioImages.js'

const collectionImages = {
  wardrobes: studioImages.wardrobeJoinery,
  cupboards: studioImages.dressingRoom,
  laminates: studioImages.timberWarm,
  acrylic: studioImages.kitchenWarm,
  'modular-kitchens': studioImages.kitchenStone,
  'tv-units': studioImages.tvUnit,
  'wall-panels': studioImages.mediaWall,
  materials: studioImages.materialDetail,
}

export default function CollectionsPage() {
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }, [])

  return (
    <div className="page-shell pb-20 pt-28 sm:pb-24 sm:pt-32 lg:pb-32">
      <Seo
        title="Collections"
        description="Browse wardrobes, cupboards, laminates, acrylic finishes, modular kitchens, TV units, wall panels, and materials from J&J Interiors."
        path="/collections"
      />
      <Container>
        <CollectionHero
          eyebrow="Design Catalogue"
          title="Eight collections for furniture, finishes, and storage."
          subtitle="Explore wardrobes, kitchens, laminates, acrylic shutters, TV units, and material stories—curated like a furniture showroom."
        />

        <div className="mt-12 grid gap-6 sm:mt-16 lg:grid-cols-2 lg:gap-7">
          {DESIGN_COLLECTIONS.map((collection, index) => {
            const image = collectionImages[collection.value] || studioImages.livingWarm
            const large = index === 0 || index === 5
            return (
              <Reveal
                key={collection.value}
                delay={Math.min(index, 6) * 0.05}
                className={large ? 'lg:col-span-2' : undefined}
              >
                <Link
                  to={collection.href}
                  className="group relative block min-h-[18rem] overflow-hidden bg-beige sm:min-h-[22rem] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brass"
                >
                  <OptimizedImage
                    src={image.src}
                    alt={image.alt}
                    className="absolute inset-0 h-full w-full object-cover transition duration-700 group-hover:scale-[1.04]"
                    width={large ? 1600 : 1000}
                    sizes={large ? '100vw' : '(max-width: 1024px) 100vw, 50vw'}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-charcoal/80 via-charcoal/25 to-transparent" />
                  <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 p-5 sm:p-7 lg:p-8">
                    <div className="min-w-0">
                      <p className="text-[0.65rem] uppercase tracking-[0.24em] text-ivory/70">
                        {collection.shortLabel}
                      </p>
                      <h2 className="mt-2 font-serif text-3xl tracking-tight text-ivory sm:text-4xl">
                        {collection.label}
                      </h2>
                      <p className="mt-3 max-w-xl text-sm leading-relaxed text-ivory/80 sm:text-base">
                        {collection.description}
                      </p>
                    </div>
                    <span className="inline-flex size-11 shrink-0 items-center justify-center rounded-full border border-ivory/30 text-ivory transition group-hover:bg-ivory group-hover:text-charcoal">
                      <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                    </span>
                  </div>
                </Link>
              </Reveal>
            )
          })}
        </div>
      </Container>
    </div>
  )
}
