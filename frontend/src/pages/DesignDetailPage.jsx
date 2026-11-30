import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, MessageCircle, SlidersHorizontal } from 'lucide-react'
import DesignGrid from '../components/designs/DesignGrid.jsx'
import DesignCustomizer from '../components/customizer/DesignCustomizer.jsx'
import Button from '../components/common/Button.jsx'
import EmptyState from '../components/common/EmptyState.jsx'
import ErrorState from '../components/common/ErrorState.jsx'
import LoadingState from '../components/common/LoadingState.jsx'
import OptimizedImage from '../components/common/OptimizedImage.jsx'
import Reveal from '../components/common/Reveal.jsx'
import Seo from '../components/common/Seo.jsx'
import ImageLightbox from '../components/portfolio/ImageLightbox.jsx'
import Container from '../components/layout/Container.jsx'
import { buildWhatsAppHref } from '../constants/cmsOptions.js'
import {
  finishTypeLabel,
  getCollectionMeta,
} from '../constants/designCollections.js'
import { useSiteContent } from '../context/SiteContentContext.jsx'
import { fetchDesignBySlug } from '../services/designService.js'
import { studioDetails } from '../data/siteContent.js'

export default function DesignDetailPage() {
  const { slug } = useParams()
  const { settings, brandName } = useSiteContent()
  const [design, setDesign] = useState(null)
  const [related, setRelated] = useState([])
  const [loadedSlug, setLoadedSlug] = useState(null)
  const [failed, setFailed] = useState(false)
  const [lightboxIndex, setLightboxIndex] = useState(0)
  const [lightboxOpen, setLightboxOpen] = useState(false)
  const [customizerDesign, setCustomizerDesign] = useState(null)

  const handleCustomize = useCallback((nextDesign) => {
    setCustomizerDesign(nextDesign)
  }, [])

  const status =
    failed
      ? 'error'
      : loadedSlug !== slug
        ? 'loading'
        : design
          ? 'ready'
          : 'empty'

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }, [slug])

  useEffect(() => {
    let active = true
    fetchDesignBySlug(slug)
      .then((result) => {
        if (!active) return
        setDesign(result.design)
        setRelated(result.related || [])
        setFailed(false)
        setLoadedSlug(slug)
      })
      .catch(() => {
        if (!active) return
        setFailed(true)
        setDesign(null)
        setRelated([])
        setLoadedSlug(slug)
      })
    return () => {
      active = false
    }
  }, [slug])

  const gallery = useMemo(() => {
    if (!design) return []
    const images = design.images?.length ? design.images : design.coverImage ? [design.coverImage] : []
    return images.filter((image) => image?.src)
  }, [design])

  const collection = design ? getCollectionMeta(design.collection) : null
  const phone = settings?.whatsappNumber || studioDetails.whatsappNumber
  const whatsappHref = buildWhatsAppHref(
    phone,
    `Hello ${brandName || 'J&J Interiors'}, I would like to enquire about “${design?.title || 'a design'}” from your catalogue.`,
  )

  if (status === 'loading') {
    return (
      <div className="pt-28 sm:pt-32">
        <Seo title="Loading design" path={`/designs/${slug}`} noIndex />
        <LoadingState title="Opening design" message="Preparing photographs and finish details." />
      </div>
    )
  }

  if (status === 'error') {
    return (
      <div className="pt-28 sm:pt-32">
        <Seo title="Unable to load design" path={`/designs/${slug}`} noIndex />
        <ErrorState
          title="Unable to load design"
          message="Please check your connection and try again."
          action={<Button href="/collections">Back to collections</Button>}
        />
      </div>
    )
  }

  if (status === 'empty' || !design) {
    return (
      <div className="pt-28 sm:pt-32">
        <Seo title="Design not found" path={`/designs/${slug}`} noIndex />
        <EmptyState
          title="Design not found"
          message="This design is not in the current catalogue."
          action={<Button href="/collections">Browse collections</Button>}
        />
      </div>
    )
  }

  return (
    <div className="page-shell pb-20 pt-28 sm:pb-24 sm:pt-32 lg:pb-32">
      <Seo
        title={design.title}
        description={design.description || `${design.title} — ${collection?.label || 'design'} from J&J Interiors.`}
        image={design.coverImage?.src}
        path={`/designs/${design.slug}`}
      />
      <Container>
        <Reveal>
          <Link
            to={collection?.href || '/collections'}
            className="inline-flex items-center gap-2 text-[0.7rem] font-medium uppercase tracking-[0.22em] text-muted transition hover:text-charcoal"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            {collection?.shortLabel || 'Collections'}
          </Link>
        </Reveal>

        <div className="mt-8 grid gap-10 lg:mt-10 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] lg:gap-14">
          <Reveal>
            <div className="space-y-4">
              <button
                type="button"
                onClick={() => {
                  setLightboxIndex(0)
                  setLightboxOpen(true)
                }}
                className="group block w-full overflow-hidden bg-beige text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brass"
              >
                <OptimizedImage
                  src={gallery[0]?.src || design.coverImage?.src}
                  alt={gallery[0]?.alt || design.coverImage?.alt || design.title}
                  className="aspect-[4/5] w-full object-cover transition duration-700 group-hover:scale-[1.03] sm:aspect-[5/4]"
                  width={1400}
                  sizes="(max-width: 1024px) 100vw, 55vw"
                />
              </button>

              {gallery.length > 1 ? (
                <div className="grid grid-cols-3 gap-3 sm:grid-cols-4 sm:gap-4">
                  {gallery.map((image, index) => (
                    <button
                      key={`${image.src}-${index}`}
                      type="button"
                      onClick={() => {
                        setLightboxIndex(index)
                        setLightboxOpen(true)
                      }}
                      className="overflow-hidden bg-beige focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brass"
                    >
                      <OptimizedImage
                        src={image.src}
                        alt={image.alt || `${design.title} ${index + 1}`}
                        className="aspect-square w-full object-cover transition duration-500 hover:scale-[1.04]"
                        width={400}
                        sizes="(max-width: 640px) 33vw, 12vw"
                      />
                    </button>
                  ))}
                </div>
              ) : null}
            </div>
          </Reveal>

          <Reveal delay={0.08}>
            <div>
              <p className="eyebrow-glow text-[0.7rem] font-medium uppercase tracking-[0.32em]">
                {collection?.shortLabel || 'Design'}
              </p>
              <h1 className="mt-4 font-serif text-4xl leading-[1.08] tracking-tight text-balance sm:text-5xl">
                {design.title}
              </h1>
              {design.description ? (
                <p className="mt-5 text-base leading-relaxed text-muted sm:text-lg">{design.description}</p>
              ) : null}

              <dl className="mt-8 space-y-4 border-y border-line py-6">
                {design.finishType ? (
                  <div className="flex flex-col gap-1 sm:flex-row sm:justify-between sm:gap-6">
                    <dt className="text-[0.68rem] uppercase tracking-[0.18em] text-muted">Finish type</dt>
                    <dd className="text-sm text-charcoal sm:text-right">{finishTypeLabel(design.finishType)}</dd>
                  </div>
                ) : null}
                {design.finish ? (
                  <div className="flex flex-col gap-1 sm:flex-row sm:justify-between sm:gap-6">
                    <dt className="text-[0.68rem] uppercase tracking-[0.18em] text-muted">Finish</dt>
                    <dd className="text-sm text-charcoal sm:text-right">{design.finish}</dd>
                  </div>
                ) : null}
                {design.color ? (
                  <div className="flex flex-col gap-1 sm:flex-row sm:justify-between sm:gap-6">
                    <dt className="text-[0.68rem] uppercase tracking-[0.18em] text-muted">Colour</dt>
                    <dd className="text-sm text-charcoal sm:text-right">{design.color}</dd>
                  </div>
                ) : null}
                {design.materials?.length ? (
                  <div className="flex flex-col gap-1 sm:flex-row sm:justify-between sm:gap-6">
                    <dt className="text-[0.68rem] uppercase tracking-[0.18em] text-muted">Materials</dt>
                    <dd className="text-sm text-charcoal sm:text-right">{design.materials.join(', ')}</dd>
                  </div>
                ) : null}
              </dl>

              <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
                {design.customizer?.enabled ? (
                  <Button size="lg" onClick={() => setCustomizerDesign(design)}>
                    <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
                    Customize this design
                  </Button>
                ) : null}
                <Button href={whatsappHref} size="lg" variant={design.customizer?.enabled ? 'secondary' : 'primary'}>
                  <MessageCircle className="h-4 w-4" aria-hidden="true" />
                  Enquire on WhatsApp
                </Button>
                <Button href="/contact" variant="secondary" size="lg">
                  Book a consultation
                </Button>
              </div>
              <p className="mt-4 text-sm text-muted">
                Or call {settings?.phone || studioDetails.phone}
              </p>
            </div>
          </Reveal>
        </div>

        {related.length ? (
          <section className="mt-20 sm:mt-24 lg:mt-28" aria-label="Related designs">
            <Reveal>
              <p className="eyebrow-glow text-[0.7rem] font-medium uppercase tracking-[0.32em]">Related</p>
              <h2 className="mt-4 font-serif text-3xl tracking-tight sm:text-4xl">More from this collection</h2>
            </Reveal>
            <div className="mt-10">
              <DesignGrid designs={related} onCustomize={handleCustomize} />
            </div>
          </section>
        ) : null}
      </Container>

      <ImageLightbox
        images={gallery.map((image) => ({
          src: image.src,
          alt: image.alt || design.title,
        }))}
        index={lightboxIndex}
        open={lightboxOpen}
        onClose={() => setLightboxOpen(false)}
        onChange={setLightboxIndex}
      />

      {customizerDesign ? (
        <DesignCustomizer
          key={customizerDesign.slug || customizerDesign.id}
          design={customizerDesign}
          open
          onClose={() => setCustomizerDesign(null)}
        />
      ) : null}
    </div>
  )
}
