import { useEffect } from 'react'
import { useSiteContent } from '../../context/SiteContentContext.jsx'
import { resolveMediaUrl } from '../../utils/mediaUrl.js'

function upsertMeta(attr, key, content) {
  if (!content) return
  let el = document.querySelector(`meta[${attr}="${key}"]`)
  if (!el) {
    el = document.createElement('meta')
    el.setAttribute(attr, key)
    document.head.appendChild(el)
  }
  el.setAttribute('content', content)
}

function upsertLink(rel, href) {
  if (!href) return
  let el = document.querySelector(`link[rel="${rel}"]`)
  if (!el) {
    el = document.createElement('link')
    el.rel = rel
    document.head.appendChild(el)
  }
  el.href = href
}

/**
 * Lightweight per-page SEO without an extra dependency.
 * Merges page-specific title/description/image with CMS website settings.
 */
export default function Seo({
  title,
  description,
  image,
  path = '',
  noIndex = false,
}) {
  const { settings, brandName } = useSiteContent()
  const siteTitle = settings?.seo?.title || `${brandName} | Designing Spaces. Creating Experiences.`
  const siteDescription =
    description ||
    settings?.seo?.description ||
    'J & J Interiors designs refined residential and hospitality spaces with quiet luxury and lasting materials.'
  const pageTitle = title ? `${title} | ${brandName || 'J & J Interiors'}` : siteTitle
  const ogImage = resolveMediaUrl(
    image || settings?.hero?.image?.src || settings?.logo?.src || '',
  )
  const canonicalPath = path || (typeof window !== 'undefined' ? window.location.pathname : '/')
  const canonicalUrl =
    typeof window !== 'undefined' ? `${window.location.origin}${canonicalPath}` : canonicalPath

  useEffect(() => {
    document.title = pageTitle
    upsertMeta('name', 'description', siteDescription)
    upsertMeta('name', 'robots', noIndex ? 'noindex, nofollow' : 'index, follow')

    upsertMeta('property', 'og:type', 'website')
    upsertMeta('property', 'og:site_name', brandName || 'J & J Interiors')
    upsertMeta('property', 'og:title', pageTitle)
    upsertMeta('property', 'og:description', siteDescription)
    upsertMeta('property', 'og:url', canonicalUrl)
    if (ogImage) upsertMeta('property', 'og:image', ogImage)

    upsertMeta('name', 'twitter:card', ogImage ? 'summary_large_image' : 'summary')
    upsertMeta('name', 'twitter:title', pageTitle)
    upsertMeta('name', 'twitter:description', siteDescription)
    if (ogImage) upsertMeta('name', 'twitter:image', ogImage)

    upsertLink('canonical', canonicalUrl)
  }, [pageTitle, siteDescription, ogImage, canonicalUrl, brandName, noIndex])

  return null
}
