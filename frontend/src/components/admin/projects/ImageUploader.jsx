import { useRef, useState } from 'react'
import {
  ArrowDown,
  ArrowUp,
  ImagePlus,
  Star,
  Trash2,
  UploadCloud,
} from 'lucide-react'
import {
  ALLOWED_IMAGE_TYPES,
  MAX_IMAGE_BYTES,
  MAX_PROJECT_IMAGES,
} from '../../../constants/projectOptions.js'
import { resolveMediaUrl } from '../../../utils/mediaUrl.js'
import { cx } from '../../../utils/cx.js'
import { deleteUploadedImage, uploadProjectImages } from '../../../services/uploadService.js'

function validateFiles(files, currentCount) {
  const errors = []
  const accepted = []

  for (const file of files) {
    if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
      errors.push(`${file.name}: use JPEG, PNG, WebP, or GIF.`)
      continue
    }
    if (file.size > MAX_IMAGE_BYTES) {
      errors.push(`${file.name}: must be 5MB or smaller.`)
      continue
    }
    accepted.push(file)
  }

  const remaining = Math.max(0, MAX_PROJECT_IMAGES - currentCount)
  if (accepted.length > remaining) {
    errors.push(`You can add ${remaining} more image${remaining === 1 ? '' : 's'} (max ${MAX_PROJECT_IMAGES}).`)
    return { accepted: accepted.slice(0, remaining), errors }
  }

  return { accepted, errors }
}

export default function ImageUploader({
  images = [],
  coverPublicId,
  onChange,
  onCoverChange,
  disabled = false,
}) {
  const inputRef = useRef(null)
  const [dragging, setDragging] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [progress, setProgress] = useState(0)
  const [error, setError] = useState('')

  const coverKey = coverPublicId || images[0]?.publicId || images[0]?.src

  const applyUpload = async (fileList) => {
    if (disabled || uploading) return
    const files = Array.from(fileList || [])
    if (!files.length) return

    const { accepted, errors } = validateFiles(files, images.length)
    if (errors.length) setError(errors[0])
    else setError('')

    if (!accepted.length) return

    setUploading(true)
    setProgress(0)

    try {
      const uploaded = await uploadProjectImages(accepted, {
        onProgress: setProgress,
      })
      const next = [
        ...images,
        ...uploaded.map((item, index) => ({
          ...item,
          order: images.length + index,
          alt: item.alt || '',
        })),
      ].map((item, index) => ({ ...item, order: index }))

      onChange(next)
      if (!coverKey && next[0]) {
        onCoverChange(next[0].publicId || next[0].src)
      }
      setProgress(100)
    } catch (err) {
      setError(err.message || 'Upload failed')
    } finally {
      setUploading(false)
      window.setTimeout(() => setProgress(0), 600)
      if (inputRef.current) inputRef.current.value = ''
    }
  }

  const moveImage = (index, direction) => {
    const target = index + direction
    if (target < 0 || target >= images.length) return
    const next = [...images]
    const [item] = next.splice(index, 1)
    next.splice(target, 0, item)
    onChange(next.map((entry, order) => ({ ...entry, order })))
  }

  const removeImage = async (image, index) => {
    const next = images.filter((_, i) => i !== index).map((entry, order) => ({ ...entry, order }))
    onChange(next)

    const removedKey = image.publicId || image.src
    if ((coverPublicId || coverKey) === removedKey) {
      onCoverChange(next[0]?.publicId || next[0]?.src || '')
    }

    if (image.publicId) {
      try {
        await deleteUploadedImage(image)
      } catch {
        // Keep UI responsive even if remote cleanup fails.
      }
    }
  }

  return (
    <div className="space-y-4">
      <div
        onDragEnter={(event) => {
          event.preventDefault()
          setDragging(true)
        }}
        onDragOver={(event) => event.preventDefault()}
        onDragLeave={(event) => {
          event.preventDefault()
          setDragging(false)
        }}
        onDrop={(event) => {
          event.preventDefault()
          setDragging(false)
          applyUpload(event.dataTransfer.files)
        }}
        className={cx(
          'border border-dashed bg-ivory/40 px-5 py-10 text-center transition',
          dragging ? 'border-brass bg-sand/70' : 'border-line',
          disabled && 'opacity-60',
        )}
      >
        <UploadCloud className="mx-auto size-8 text-brass" aria-hidden />
        <p className="mt-4 font-serif text-2xl text-charcoal">Add project photographs</p>
        <p className="mx-auto mt-2 max-w-md text-sm text-muted">
          Drag and drop images here, or choose files. JPEG, PNG, WebP, or GIF up to 5MB each.
        </p>
        <button
          type="button"
          disabled={disabled || uploading || images.length >= MAX_PROJECT_IMAGES}
          onClick={() => inputRef.current?.click()}
          className="mt-5 inline-flex min-h-11 items-center gap-2 border border-charcoal bg-charcoal px-4 text-sm text-ivory transition hover:bg-walnut-deep disabled:cursor-not-allowed disabled:opacity-60"
        >
          <ImagePlus className="size-4" aria-hidden />
          {uploading ? 'Uploading…' : 'Select images'}
        </button>
        <input
          ref={inputRef}
          type="file"
          accept={ALLOWED_IMAGE_TYPES.join(',')}
          multiple
          className="hidden"
          onChange={(event) => applyUpload(event.target.files)}
        />
      </div>

      {uploading || progress > 0 ? (
        <div className="border border-line bg-white p-4">
          <div className="flex items-center justify-between text-sm text-muted">
            <span>Uploading images</span>
            <span>{progress}%</span>
          </div>
          <div className="mt-2 h-2 bg-sand">
            <div className="h-full bg-brass transition-all duration-200" style={{ width: `${progress}%` }} />
          </div>
        </div>
      ) : null}

      {error ? (
        <p className="border border-red-900/15 bg-white px-4 py-3 text-sm text-red-900" role="alert">
          {error}
        </p>
      ) : null}

      {images.length ? (
        <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {images.map((image, index) => {
            const key = image.publicId || image.src
            const isCover = key === coverKey
            return (
              <li key={key || index} className="border border-line bg-white">
                <div className="relative aspect-[4/3] overflow-hidden bg-sand">
                  <img
                    src={resolveMediaUrl(image.src)}
                    alt={image.alt || `Project image ${index + 1}`}
                    className="h-full w-full object-cover"
                  />
                  {isCover ? (
                    <span className="absolute left-3 top-3 inline-flex items-center gap-1 bg-charcoal px-2 py-1 text-[0.65rem] uppercase tracking-[0.14em] text-ivory">
                      <Star className="size-3 fill-current" aria-hidden />
                      Cover
                    </span>
                  ) : null}
                </div>
                <div className="space-y-3 p-3">
                  <input
                    type="text"
                    value={image.alt || ''}
                    onChange={(event) => {
                      const next = images.map((item, itemIndex) =>
                        itemIndex === index ? { ...item, alt: event.target.value } : item,
                      )
                      onChange(next)
                    }}
                    placeholder="Image description (alt text)"
                    className="w-full border border-line bg-ivory/40 px-3 py-2 text-sm outline-none focus:border-charcoal"
                    disabled={disabled}
                  />
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      disabled={disabled || isCover}
                      onClick={() => onCoverChange(key)}
                      className="inline-flex min-h-9 items-center gap-1.5 border border-line px-2.5 text-xs uppercase tracking-[0.12em] text-charcoal transition hover:border-charcoal disabled:opacity-40"
                    >
                      <Star className="size-3.5" aria-hidden />
                      Cover
                    </button>
                    <button
                      type="button"
                      disabled={disabled || index === 0}
                      onClick={() => moveImage(index, -1)}
                      className="inline-flex size-9 items-center justify-center border border-line text-charcoal transition hover:border-charcoal disabled:opacity-40"
                      aria-label="Move image earlier"
                    >
                      <ArrowUp className="size-3.5" />
                    </button>
                    <button
                      type="button"
                      disabled={disabled || index === images.length - 1}
                      onClick={() => moveImage(index, 1)}
                      className="inline-flex size-9 items-center justify-center border border-line text-charcoal transition hover:border-charcoal disabled:opacity-40"
                      aria-label="Move image later"
                    >
                      <ArrowDown className="size-3.5" />
                    </button>
                    <button
                      type="button"
                      disabled={disabled}
                      onClick={() => removeImage(image, index)}
                      className="ml-auto inline-flex size-9 items-center justify-center border border-line text-red-900 transition hover:border-red-900"
                      aria-label="Delete image"
                    >
                      <Trash2 className="size-3.5" />
                    </button>
                  </div>
                </div>
              </li>
            )
          })}
        </ul>
      ) : (
        <p className="text-sm text-muted">No photographs yet. Add at least one image before publishing.</p>
      )}
    </div>
  )
}
