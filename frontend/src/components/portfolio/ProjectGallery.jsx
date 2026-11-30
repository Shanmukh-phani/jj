import { useState } from 'react'
import { Expand } from 'lucide-react'
import OptimizedImage from '../common/OptimizedImage.jsx'
import ImageLightbox from './ImageLightbox.jsx'
import { cx } from '../../utils/cx.js'

export default function ProjectGallery({ images }) {
  const [lightboxIndex, setLightboxIndex] = useState(0)
  const [open, setOpen] = useState(false)

  if (!images?.length) return null

  const openAt = (index) => {
    setLightboxIndex(index)
    setOpen(true)
  }

  return (
    <>
      <div className="grid gap-4 sm:gap-5 md:grid-cols-12">
        {images.map((image, index) => {
          const featured = index === 0
          return (
            <button
              key={`${image.src}-${index}`}
              type="button"
              onClick={() => openAt(index)}
              className={cx(
                'group relative overflow-hidden bg-sand text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brass',
                featured ? 'md:col-span-12' : 'md:col-span-6',
              )}
            >
              <OptimizedImage
                src={image.src}
                alt={image.alt}
                className={cx(
                  'w-full object-cover transition duration-700 ease-out group-hover:scale-[1.04]',
                  featured ? 'aspect-[16/10] sm:aspect-[21/10]' : 'aspect-[4/3]',
                )}
                width={featured ? 1800 : 1200}
                sizes={featured ? '100vw' : '(max-width: 768px) 100vw, 50vw'}
                loading={index === 0 ? 'eager' : 'lazy'}
              />
              <span className="absolute bottom-4 right-4 inline-flex h-10 w-10 items-center justify-center rounded-full border border-ivory/30 bg-charcoal/35 text-ivory opacity-0 backdrop-blur-sm transition group-hover:opacity-100">
                <Expand className="h-4 w-4" aria-hidden="true" />
              </span>
            </button>
          )
        })}
      </div>

      <ImageLightbox
        images={images}
        index={lightboxIndex}
        open={open}
        onClose={() => setOpen(false)}
        onChange={setLightboxIndex}
      />
    </>
  )
}
