import { useEffect, useRef } from 'react'

let embedScriptPromise = null

function loadInstagramEmbedScript() {
  if (typeof window === 'undefined') return Promise.resolve()
  if (window.instgrm?.Embeds) return Promise.resolve()
  if (embedScriptPromise) return embedScriptPromise

  embedScriptPromise = new Promise((resolve, reject) => {
    const existing = document.querySelector('script[data-instagram-embed="true"]')
    if (existing) {
      existing.addEventListener('load', () => resolve())
      existing.addEventListener('error', () => reject(new Error('Instagram embed failed to load')))
      return
    }

    const script = document.createElement('script')
    script.async = true
    script.src = 'https://www.instagram.com/embed.js'
    script.dataset.instagramEmbed = 'true'
    script.onload = () => resolve()
    script.onerror = () => reject(new Error('Instagram embed failed to load'))
    document.body.appendChild(script)
  })

  return embedScriptPromise
}

/**
 * Official Instagram embed (blockquote + embed.js). No scraping.
 */
export default function InstagramEmbed({ permalink, className }) {
  const ref = useRef(null)

  useEffect(() => {
    let cancelled = false
    if (!permalink) return undefined

    loadInstagramEmbedScript()
      .then(() => {
        if (cancelled) return
        window.instgrm?.Embeds?.process?.(ref.current)
      })
      .catch(() => {
        // Embed script blocked or offline — permalink link remains as fallback.
      })

    return () => {
      cancelled = true
    }
  }, [permalink])

  if (!permalink) return null

  return (
    <div ref={ref} className={className}>
      <blockquote
        className="instagram-media"
        data-instgrm-permalink={permalink}
        data-instgrm-version="14"
        style={{
          background: '#FFF',
          border: 0,
          borderRadius: 0,
          margin: '0 auto',
          maxWidth: '540px',
          minWidth: '280px',
          padding: 0,
          width: '100%',
        }}
      >
        <a href={permalink} target="_blank" rel="noopener noreferrer">
          View this post on Instagram
        </a>
      </blockquote>
    </div>
  )
}
