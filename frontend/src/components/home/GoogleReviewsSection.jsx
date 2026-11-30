import { ExternalLink, MapPin, Star } from 'lucide-react'
import Button from '../common/Button.jsx'
import Reveal from '../common/Reveal.jsx'
import Container from '../layout/Container.jsx'
import { useSiteContent } from '../../context/SiteContentContext.jsx'

/**
 * Google Business presence — uses only supplied listing facts from Website Settings.
 * Does not invent individual Google review quotes.
 */
export default function GoogleReviewsSection() {
  const { settings, brandName } = useSiteContent()
  const googleUrl = settings.googleBusinessUrl
  const reviewCount = Number(settings.googleReviewCount) || 0
  const location = settings.locationLabel || settings.map?.query || ''
  const directionsUrl = settings.directionsUrl
  const hours = settings.hours

  if (!googleUrl && !directionsUrl) return null

  return (
    <section className="border-y border-line bg-sand/50 py-20 sm:py-24 lg:py-28" aria-labelledby="google-presence-heading">
      <Container>
        <div className="grid items-center gap-10 lg:grid-cols-[1.1fr_0.9fr] lg:gap-16">
          <Reveal>
            <p className="text-[0.7rem] font-medium uppercase tracking-[0.32em] text-walnut">
              Google Business Profile
            </p>
            <h2
              id="google-presence-heading"
              className="mt-4 max-w-xl font-serif text-3xl tracking-tight text-balance sm:text-4xl lg:text-5xl"
            >
              Find {brandName} in {location || 'Hyderabad'}
            </h2>
            <p className="mt-5 max-w-lg text-base leading-relaxed text-muted">
              Visit our Google Business listing for directions, hours, and reviews published on Google.
              Individual review quotes are not reproduced here—read them on Google for accurate attribution.
            </p>

            <div className="mt-8 flex flex-wrap gap-3">
              {googleUrl ? (
                <Button href={googleUrl} size="lg">
                  <Star className="size-4" aria-hidden="true" strokeWidth={1.5} />
                  View on Google
                  <ExternalLink className="size-3.5 opacity-70" aria-hidden="true" />
                </Button>
              ) : null}
              {directionsUrl ? (
                <Button href={directionsUrl} variant="secondary" size="lg">
                  <MapPin className="size-4" aria-hidden="true" strokeWidth={1.5} />
                  Get directions
                </Button>
              ) : null}
            </div>
          </Reveal>

          <Reveal delay={0.08}>
            <div className="border border-line bg-panel px-6 py-8 sm:px-8 sm:py-10">
              <p className="font-serif text-2xl tracking-tight text-charcoal sm:text-3xl">{brandName}</p>
              {location ? (
                <p className="mt-3 text-sm uppercase tracking-[0.18em] text-walnut">{location}</p>
              ) : null}
              {hours ? (
                <p className="mt-5 text-sm leading-relaxed text-muted">
                  <span className="text-charcoal">Hours:</span> {hours}
                </p>
              ) : null}
              {reviewCount > 0 ? (
                <div className="mt-8 border-t border-line pt-6">
                  <p className="text-[0.68rem] uppercase tracking-[0.22em] text-muted">Google reviews</p>
                  <p className="mt-3 font-serif text-4xl tracking-tight text-charcoal">{reviewCount}</p>
                  <p className="mt-2 text-sm text-muted">
                    Reviews listed on the business Google profile (as supplied by the studio).
                  </p>
                </div>
              ) : null}
            </div>
          </Reveal>
        </div>
      </Container>
    </section>
  )
}
