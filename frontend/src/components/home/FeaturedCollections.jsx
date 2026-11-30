import { Link } from 'react-router-dom'
import { ArrowUpRight } from 'lucide-react'
import OptimizedImage from '../common/OptimizedImage.jsx'
import Reveal from '../common/Reveal.jsx'
import SectionHeading from '../common/SectionHeading.jsx'
import Container from '../layout/Container.jsx'
import { DESIGN_COLLECTIONS } from '../../constants/designCollections.js'
import { studioImages } from '../../data/studioImages.js'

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

export default function FeaturedCollections() {
  return (
    <section id="collections" className="scroll-mt-24 bg-sand/50 py-20 sm:py-24 lg:py-32" aria-label="Featured collections">
      <Container>
        <Reveal>
          <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
            <SectionHeading
              eyebrow="Showroom"
              title="Browse by collection"
              subtitle="Wardrobes, cupboards, laminates, acrylic finishes, kitchens, and more—organised the way clients shop."
            />
            <Link
              to="/collections"
              className="inline-flex items-center gap-2 text-[0.72rem] font-medium uppercase tracking-[0.24em] text-walnut transition hover:text-charcoal"
            >
              All collections
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </Reveal>

        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:mt-16 lg:grid-cols-4 lg:gap-5">
          {DESIGN_COLLECTIONS.map((collection, index) => {
            const image = collectionImages[collection.value] || studioImages.livingWarm
            return (
              <Reveal key={collection.value} delay={index * 0.05}>
                <Link
                  to={collection.href}
                  className="group relative block overflow-hidden bg-panel focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brass"
                >
                  <OptimizedImage
                    src={image.src}
                    alt={image.alt}
                    className="aspect-[4/5] w-full object-cover transition duration-700 group-hover:scale-[1.05]"
                    width={700}
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-charcoal/75 via-charcoal/20 to-transparent" />
                  <div className="absolute inset-x-0 bottom-0 p-4 sm:p-5">
                    <p className="text-[0.62rem] uppercase tracking-[0.22em] text-ivory/70">
                      Collection
                    </p>
                    <h3 className="mt-1 font-serif text-2xl tracking-tight text-ivory sm:text-[1.7rem]">
                      {collection.shortLabel}
                    </h3>
                    <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-ivory/75">
                      {collection.description}
                    </p>
                  </div>
                </Link>
              </Reveal>
            )
          })}
        </div>
      </Container>
    </section>
  )
}
