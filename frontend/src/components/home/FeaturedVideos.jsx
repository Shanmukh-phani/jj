import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowUpRight, Play, Video } from 'lucide-react'
import OptimizedImage from '../common/OptimizedImage.jsx'
import Reveal from '../common/Reveal.jsx'
import SectionHeading from '../common/SectionHeading.jsx'
import VideoLightbox from '../video/VideoLightbox.jsx'
import Container from '../layout/Container.jsx'
import { fetchFeaturedVideos } from '../../services/videoService.js'

export default function FeaturedVideos() {
  const [videos, setVideos] = useState([])
  const [status, setStatus] = useState('loading')
  const [active, setActive] = useState(null)

  useEffect(() => {
    let cancelled = false
    fetchFeaturedVideos(3)
      .then((items) => {
        if (cancelled) return
        setVideos(items)
        setStatus(items.length ? 'ready' : 'empty')
      })
      .catch(() => {
        if (!cancelled) setStatus('error')
      })
    return () => {
      cancelled = true
    }
  }, [])

  if (status === 'empty' || status === 'error') return null

  return (
    <section className="py-20 sm:py-24 lg:py-32" aria-labelledby="featured-videos-heading">
      <Container>
        <Reveal>
          <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
            <SectionHeading
              eyebrow="On Film"
              title="Selected video stories"
              subtitle="Featured Instagram reels and project films from the studio."
            />
            <Link
              to="/videos"
              className="inline-flex items-center gap-2 text-[0.72rem] font-medium uppercase tracking-[0.24em] text-walnut transition hover:text-charcoal"
            >
              All videos
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </Reveal>

        {status === 'loading' ? (
          <p className="mt-12 text-sm text-muted lg:mt-16">Loading featured videos…</p>
        ) : (
          <div className="mt-12 grid gap-6 md:grid-cols-3 lg:mt-16 lg:gap-7">
            {videos.map((item, index) => (
              <Reveal key={item.id} delay={index * 0.08}>
                <button
                  type="button"
                  onClick={() => setActive(item)}
                  className="group block w-full overflow-hidden text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brass"
                >
                  <div className="relative overflow-hidden bg-sand">
                    {item.thumbnail?.src ? (
                      <OptimizedImage
                        src={item.thumbnail.src}
                        alt={item.thumbnail.alt || item.title}
                        className="aspect-[4/5] w-full object-cover transition duration-700 group-hover:scale-[1.05]"
                        width={800}
                        sizes="(max-width: 768px) 100vw, 33vw"
                      />
                    ) : (
                      <div className="flex aspect-[4/5] items-center justify-center bg-charcoal/5 text-muted">
                        <Video className="size-8" />
                      </div>
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-charcoal/50 via-transparent to-transparent" />
                    <span className="absolute left-1/2 top-1/2 inline-flex size-14 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-ivory/35 bg-charcoal/35 text-ivory backdrop-blur-sm transition group-hover:scale-110">
                      <Play className="size-5 fill-current" aria-hidden="true" />
                    </span>
                  </div>
                  <p className="mt-4 text-[0.62rem] uppercase tracking-[0.22em] text-muted">
                    {item.category || (item.sourceType === 'instagram' ? 'Instagram' : 'Studio film')}
                  </p>
                  <h3 className="mt-2 font-serif text-2xl tracking-tight text-charcoal transition group-hover:text-walnut">
                    {item.title}
                  </h3>
                </button>
              </Reveal>
            ))}
          </div>
        )}
      </Container>

      <VideoLightbox video={active} open={Boolean(active)} onClose={() => setActive(null)} />
    </section>
  )
}
