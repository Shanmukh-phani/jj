import { useRef, useState } from 'react'
import { ImagePlus, Trash2, UploadCloud } from 'lucide-react'
import { resolveMediaUrl } from '../../../utils/mediaUrl.js'
import { uploadProjectImages, deleteUploadedImage } from '../../../services/uploadService.js'
import { ALLOWED_IMAGE_TYPES, MAX_IMAGE_BYTES } from '../../../constants/projectOptions.js'
import { cx } from '../../../utils/cx.js'

export default function SingleImageField({
  label = 'Image',
  value,
  onChange,
  disabled = false,
  hint = 'JPEG, PNG, WebP, or GIF up to 5MB.',
}) {
  const inputRef = useRef(null)
  const [uploading, setUploading] = useState(false)
  const [progress, setProgress] = useState(0)
  const [error, setError] = useState('')

  const media = value?.src ? value : null

  const upload = async (fileList) => {
    const file = Array.from(fileList || [])[0]
    if (!file || disabled || uploading) return

    if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
      setError('Use JPEG, PNG, WebP, or GIF.')
      return
    }
    if (file.size > MAX_IMAGE_BYTES) {
      setError('Image must be 5MB or smaller.')
      return
    }

    setError('')
    setUploading(true)
    setProgress(0)

    try {
      const [uploaded] = await uploadProjectImages([file], { onProgress: setProgress })
      onChange?.({
        src: uploaded.src,
        alt: value?.alt || '',
        publicId: uploaded.publicId || '',
        provider: uploaded.provider || '',
      })
      setProgress(100)
    } catch (err) {
      setError(err.message || 'Upload failed')
    } finally {
      setUploading(false)
      window.setTimeout(() => setProgress(0), 500)
      if (inputRef.current) inputRef.current.value = ''
    }
  }

  const remove = async () => {
    if (media?.publicId) {
      try {
        await deleteUploadedImage(media)
      } catch {
        // best effort
      }
    }
    onChange?.({ src: '', alt: '', publicId: '', provider: '' })
  }

  return (
    <div>
      <p className="text-[0.68rem] uppercase tracking-[0.18em] text-muted">{label}</p>
      <div
        className={cx(
          'mt-2 border border-dashed bg-ivory/50 p-4',
          media ? 'border-line' : 'border-line',
        )}
      >
        {media ? (
          <div className="flex flex-col gap-3 sm:flex-row sm:items-start">
            <img
              src={resolveMediaUrl(media.src)}
              alt={media.alt || label}
              className="aspect-[4/3] w-full max-w-[12rem] object-cover"
            />
            <div className="min-w-0 flex-1 space-y-3">
              <input
                type="text"
                value={media.alt || ''}
                onChange={(event) => onChange?.({ ...media, alt: event.target.value })}
                placeholder="Image description"
                disabled={disabled}
                className="w-full border border-line bg-white px-3 py-2 text-sm outline-none focus:border-charcoal"
              />
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  disabled={disabled || uploading}
                  onClick={() => inputRef.current?.click()}
                  className="inline-flex min-h-9 items-center gap-1.5 border border-line px-3 text-xs uppercase tracking-[0.12em] text-charcoal transition hover:border-charcoal"
                >
                  <UploadCloud className="size-3.5" />
                  Replace
                </button>
                <button
                  type="button"
                  disabled={disabled || uploading}
                  onClick={remove}
                  className="inline-flex min-h-9 items-center gap-1.5 border border-line px-3 text-xs uppercase tracking-[0.12em] text-red-900 transition hover:border-red-900"
                >
                  <Trash2 className="size-3.5" />
                  Remove
                </button>
              </div>
            </div>
          </div>
        ) : (
          <div className="py-6 text-center">
            <ImagePlus className="mx-auto size-7 text-brass" aria-hidden />
            <p className="mt-3 text-sm text-muted">{hint}</p>
            <button
              type="button"
              disabled={disabled || uploading}
              onClick={() => inputRef.current?.click()}
              className="mt-4 inline-flex min-h-10 items-center gap-2 border border-charcoal bg-charcoal px-4 text-sm text-ivory transition hover:bg-walnut-deep disabled:opacity-60"
            >
              {uploading ? `Uploading ${progress}%` : 'Upload image'}
            </button>
          </div>
        )}
        <input
          ref={inputRef}
          type="file"
          accept={ALLOWED_IMAGE_TYPES.join(',')}
          className="hidden"
          onChange={(event) => upload(event.target.files)}
        />
      </div>
      {error ? <p className="mt-2 text-sm text-red-800/80">{error}</p> : null}
      {uploading && media ? (
        <div className="mt-2 h-1.5 bg-sand">
          <div className="h-full bg-brass transition-all" style={{ width: `${progress}%` }} />
        </div>
      ) : null}
    </div>
  )
}
