import { useEffect } from 'react'
import { createPortal } from 'react-dom'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { ChevronLeft, ChevronRight, X } from 'lucide-react'
import { withUnsplashTransforms } from '../../utils/mediaUrl.js'

export default function ImageLightbox({ images, index, open, onClose, onChange }) {
  const reduceMotion = useReducedMotion()
  const current = images[index]

  useEffect(() => {
    if (!open) return undefined

    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    const onKeyDown = (event) => {
      if (event.key === 'Escape') onClose()
      if (event.key === 'ArrowLeft') onChange((index - 1 + images.length) % images.length)
      if (event.key === 'ArrowRight') onChange((index + 1) % images.length)
    }

    window.addEventListener('keydown', onKeyDown)
    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [open, index, images.length, onClose, onChange])

  if (typeof document === 'undefined') return null

  return createPortal(
    <AnimatePresence>
      {open && current ? (
        <motion.div
          className="fixed inset-0 z-[80] flex items-center justify-center bg-charcoal/92 p-4 sm:p-8"
          initial={reduceMotion ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={reduceMotion ? undefined : { opacity: 0 }}
          role="dialog"
          aria-modal="true"
          aria-label="Project image preview"
          onClick={onClose}
        >
          <button
            type="button"
            onClick={onClose}
            className="absolute right-4 top-4 z-10 inline-flex h-11 w-11 items-center justify-center rounded-full border border-ivory/20 text-ivory transition hover:bg-ivory/10 sm:right-6 sm:top-6"
            aria-label="Close lightbox"
          >
            <X className="h-5 w-5" />
          </button>

          {images.length > 1 ? (
            <>
              <button
                type="button"
                className="absolute left-3 top-1/2 z-10 inline-flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-ivory/20 text-ivory transition hover:bg-ivory/10 sm:left-6"
                aria-label="Previous image"
                onClick={(event) => {
                  event.stopPropagation()
                  onChange((index - 1 + images.length) % images.length)
                }}
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
              <button
                type="button"
                className="absolute right-3 top-1/2 z-10 inline-flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-ivory/20 text-ivory transition hover:bg-ivory/10 sm:right-6"
                aria-label="Next image"
                onClick={(event) => {
                  event.stopPropagation()
                  onChange((index + 1) % images.length)
                }}
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            </>
          ) : null}

          <motion.figure
            key={current.src}
            className="relative max-h-[85dvh] w-full max-w-6xl"
            initial={reduceMotion ? false : { opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={reduceMotion ? undefined : { opacity: 0, scale: 0.98 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            onClick={(event) => event.stopPropagation()}
          >
            <img
              src={withUnsplashTransforms(current.src, { width: 2400 })}
              alt={current.alt}
              className="mx-auto max-h-[78dvh] w-auto max-w-full object-contain"
              decoding="async"
            />
            <figcaption className="mt-4 flex items-center justify-between gap-6 text-sm text-ivory/70">
              <span className="min-w-0 flex-1 line-clamp-1">{current.alt}</span>
              <span className="shrink-0 tracking-[0.18em]">
                {index + 1} / {images.length}
              </span>
            </figcaption>
          </motion.figure>
        </motion.div>
      ) : null}
    </AnimatePresence>,
    document.body,
  )
}
