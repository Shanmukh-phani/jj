import { useEffect, useMemo, useState } from 'react'
import { Play, Video } from 'lucide-react'
import EmptyState from '../components/common/EmptyState.jsx'
import LoadingState from '../components/common/LoadingState.jsx'
import OptimizedImage from '../components/common/OptimizedImage.jsx'
import Reveal from '../components/common/Reveal.jsx'
import Seo from '../components/common/Seo.jsx'
import VideoLightbox from '../components/video/VideoLightbox.jsx'
import Container from '../components/layout/Container.jsx'
import { fetchVideoCategories, fetchVideos } from '../services/videoService.js'
import { cx } from '../utils/cx.js'

export default function VideosPage() {
  const [items, setItems] = useState([])
  const [categories, setCategories] = useState([])
  const [category, setCategory] = useState('all')
  const [status, setStatus] = useState('loading')
  const [active, setActive] = useState(null)

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }, [])

  useEffect(() => {
    let activeRequest = true
    fetchVideoCategories().then((result) => {
      if (activeRequest) setCategories(result)
    })
    return () => {
      activeRequest = false
    }
  }, [])

  useEffect(() => {
    let activeRequest = true
    setStatus('loading')
    fetchVideos({ category, limit: 60 })
      .then((result) => {
        if (!activeRequest) return
        setItems(result)
        setStatus(result.length ? 'ready' : 'empty')
      })
      .catch(() => {
        if (!activeRequest) return
        setItems([])
        setStatus('error')
      })
    return () => {
      activeRequest = false
    }
  }, [category])

  const filters = useMemo(
    () => [{ value: 'all', label: 'All' }, ...categories.map((name) => ({ value: name, label: name }))],
    [categories],
  )

  return (
    <div className="page-shell pb-20 pt-28 sm:pb-24 sm:pt-32 lg:pb-32">
      <Seo
        title="Videos"
        description="Watch J&J Interiors project films and Instagram reels — living rooms, kitchens, and complete home transformations."
        path="/videos"
      />
      <Container>
        <Reveal>
          <p className="eyebrow-glow text-[0.7rem] font-medium uppercase tracking-[0.32em]">Video Showcase</p>
          <h1 className="mt-4 max-w-3xl font-serif text-4xl leading-[1.08] tracking-tight text-balance sm:text-5xl lg:text-6xl">
            Spaces in motion.
          </h1>
          <p className="mt-5 max-w-2xl text-base leading-relaxed text-muted sm:text-lg">
            Browse project films and Instagram reels. Videos load only when you choose to play them.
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
            <LoadingState title="Loading videos" message="Preparing the studio film reel." />
          ) : null}
          {status === 'error' ? (
            <EmptyState title="Videos could not be loaded" message="Please refresh and try again." />
          ) : null}
          {status === 'empty' ? (
            <EmptyState
              title="No videos published yet"
              message="Published Instagram reels and MP4 uploads will appear here."
              icon={<Video className="h-5 w-5" aria-hidden="true" />}
            />
          ) : null}

          {status === 'ready' ? (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 lg:gap-7">
              {items.map((item, index) => (
                <Reveal key={item.id} delay={Math.min(index, 8) * 0.04}>
                  <button
                    type="button"
                    onClick={() => setActive(item)}
                    className="surface-panel group block w-full overflow-hidden text-left transition hover:border-brass/50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brass"
                  >
                    <div className="relative overflow-hidden bg-sand">
                      {item.thumbnail?.src ? (
                        <OptimizedImage
                          src={item.thumbnail.src}
                          alt={item.thumbnail.alt || item.title}
                          className="aspect-[4/5] w-full object-cover transition duration-700 group-hover:scale-[1.05]"
                          width={900}
                          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                        />
                      ) : (
                        <div className="flex aspect-[4/5] items-center justify-center bg-charcoal/5 text-muted">
                          <Video className="size-8" />
                        </div>
                      )}
                      <div className="absolute inset-0 bg-gradient-to-t from-charcoal/55 via-transparent to-transparent opacity-80 transition group-hover:opacity-100" />
                      <span className="absolute left-1/2 top-1/2 inline-flex size-14 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-ivory/40 bg-charcoal/40 text-ivory backdrop-blur-sm transition duration-500 group-hover:scale-110">
                        <Play className="size-5 fill-current" aria-hidden="true" />
                      </span>
                      <span className="absolute bottom-4 left-4 text-[0.62rem] uppercase tracking-[0.2em] text-ivory/85">
                        {item.sourceType === 'instagram' ? 'Instagram' : 'Film'}
                      </span>
                    </div>
                    <div className="px-4 py-4 sm:px-5">
                      {item.category ? (
                        <p className="text-[0.62rem] uppercase tracking-[0.2em] text-muted">{item.category}</p>
                      ) : null}
                      <h2 className="mt-2 font-serif text-2xl tracking-tight text-charcoal transition group-hover:text-walnut">
                        {item.title}
                      </h2>
                      {item.description ? (
                        <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-muted">{item.description}</p>
                      ) : null}
                    </div>
                  </button>
                </Reveal>
              ))}
            </div>
          ) : null}
        </div>
      </Container>

      <VideoLightbox video={active} open={Boolean(active)} onClose={() => setActive(null)} />
    </div>
  )
}
