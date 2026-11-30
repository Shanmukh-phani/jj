/**
 * Resolve media URLs for local uploads proxied through Vite, and absolute CDN URLs.
 * Applies Cloudinary / Unsplash delivery transforms for responsive, optimized images.
 */

export function resolveMediaUrl(src = '') {
  if (!src) return ''
  if (/^https?:\/\//i.test(src) || src.startsWith('data:') || src.startsWith('blob:')) {
    return src
  }
  if (src.startsWith('/')) return src
  return `/${src}`
}

function isCloudinaryUrl(url) {
  return /res\.cloudinary\.com\//i.test(url) && /\/image\/upload\//i.test(url)
}

function isUnsplashUrl(url) {
  return /images\.unsplash\.com\//i.test(url)
}

/**
 * Insert or replace Cloudinary transformation segment after /image/upload/.
 */
export function withCloudinaryTransforms(src, { width, quality = 'auto', format = 'auto' } = {}) {
  const url = resolveMediaUrl(src)
  if (!url || !isCloudinaryUrl(url)) return url

  const parts = []
  if (format) parts.push(`f_${format}`)
  if (quality) parts.push(`q_${quality}`)
  if (width) parts.push(`w_${width}`, 'c_limit')

  const transform = parts.join(',')
  if (!transform) return url

  return url.replace(/\/image\/upload\/(?:[^/]+\/)?/, `/image/upload/${transform}/`)
}

/**
 * Normalize Unsplash URLs for WebP + responsive widths without distorting crop.
 */
export function withUnsplashTransforms(src, { width, quality = 80 } = {}) {
  const url = resolveMediaUrl(src)
  if (!url || !isUnsplashUrl(url)) return url

  try {
    const parsed = new URL(url)
    parsed.searchParams.set('auto', 'format')
    parsed.searchParams.set('fm', 'webp')
    parsed.searchParams.set('fit', parsed.searchParams.get('fit') || 'crop')
    parsed.searchParams.set('q', String(quality))
    if (width) parsed.searchParams.set('w', String(width))
    return parsed.toString()
  } catch {
    return url
  }
}

export function buildSrcSet(src, widths = [480, 768, 1200, 1600]) {
  const url = resolveMediaUrl(src)
  if (!url) return undefined

  if (isCloudinaryUrl(url)) {
    return widths
      .map((width) => `${withCloudinaryTransforms(url, { width })} ${width}w`)
      .join(', ')
  }

  if (isUnsplashUrl(url)) {
    return widths
      .map((width) => `${withUnsplashTransforms(url, { width })} ${width}w`)
      .join(', ')
  }

  return undefined
}

export function optimizedImageProps(
  src,
  {
    width = 1200,
    sizes = '(max-width: 768px) 100vw, 50vw',
    widths = [480, 768, 1200, 1600],
    loading = 'lazy',
    decoding = 'async',
  } = {},
) {
  const resolved = resolveMediaUrl(src)
  let optimized = resolved

  if (isCloudinaryUrl(resolved)) {
    optimized = withCloudinaryTransforms(resolved, { width })
  } else if (isUnsplashUrl(resolved)) {
    optimized = withUnsplashTransforms(resolved, { width })
  }

  const srcSet = buildSrcSet(resolved, widths)

  return {
    src: optimized || resolved,
    ...(srcSet ? { srcSet, sizes } : {}),
    loading,
    decoding,
  }
}
