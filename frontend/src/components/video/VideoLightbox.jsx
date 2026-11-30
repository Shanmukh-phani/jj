import { useEffect } from 'react'
import { createPortal } from 'react-dom'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { X } from 'lucide-react'
import InstagramEmbed from './InstagramEmbed.jsx'
import { resolveMediaUrl } from '../../utils/mediaUrl.js'

export default function VideoLightbox({ video, open, onClose }) {
  const reduceMotion = useReducedMotion()

  useEffect(() => {
    if (!open) return undefined
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKey = (event) => {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = previous
      window.removeEventListener('keydown', onKey)
    }
  }, [open, onClose])

  if (typeof document === 'undefined') return null

  return createPortal(
    <AnimatePresence>
      {open && video ? (
        <motion.div
          className="fixed inset-0 z-[80] flex items-center justify-center bg-charcoal/92 p-4 sm:p-8"
          initial={reduceMotion ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={reduceMotion ? undefined : { opacity: 0 }}
          role="dialog"
          aria-modal="true"
          aria-label={video.title || 'Video player'}
          onClick={onClose}
        >
          <button
            type="button"
            onClick={onClose}
            className="absolute right-4 top-4 inline-flex size-11 items-center justify-center rounded-full border border-ivory/25 text-ivory transition hover:bg-ivory/10 sm:right-6 sm:top-6"
            aria-label="Close video"
          >
            <X className="size-5" />
          </button>

          <motion.div
            className="max-h-[90dvh] w-full max-w-4xl overflow-y-auto"
            initial={reduceMotion ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduceMotion ? undefined : { opacity: 0, y: 12 }}
            onClick={(event) => event.stopPropagation()}
          >
            <div className="border border-ivory/10 bg-charcoal">
              {video.sourceType === 'instagram' ? (
                <div className="bg-ivory px-3 py-4 sm:px-6">
                  <InstagramEmbed permalink={video.instagramUrl} />
                </div>
              ) : (
                <video
                  key={video.video?.src}
                  className="aspect-video w-full bg-black object-contain"
                  controls
                  playsInline
                  preload="metadata"
                  poster={video.thumbnail?.src || undefined}
                  src={resolveMediaUrl(video.video?.src)}
                >
                  <track kind="captions" />
                </video>
              )}
            </div>
            <div className="mt-5 text-ivory">
              {video.category ? (
                <p className="text-[0.65rem] uppercase tracking-[0.22em] text-ivory/55">{video.category}</p>
              ) : null}
              <h2 className="mt-2 font-serif text-3xl tracking-tight">{video.title}</h2>
              {video.description ? (
                <p className="mt-3 max-w-2xl text-sm leading-relaxed text-ivory/70">{video.description}</p>
              ) : null}
            </div>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>,
    document.body,
  )
}
