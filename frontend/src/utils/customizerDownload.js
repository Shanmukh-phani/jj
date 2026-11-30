import { resolveMediaUrl } from './mediaUrl.js'

function loadImage(src) {
  return new Promise((resolve, reject) => {
    if (!src) {
      reject(new Error('Missing image source'))
      return
    }
    const img = new Image()
    img.crossOrigin = 'anonymous'
    img.onload = () => resolve(img)
    img.onerror = () => reject(new Error(`Failed to load image: ${src}`))
    img.src = resolveMediaUrl(src)
  })
}

function triggerDownload(href, filename) {
  const anchor = document.createElement('a')
  anchor.href = href
  anchor.download = filename
  anchor.rel = 'noopener'
  document.body.appendChild(anchor)
  anchor.click()
  anchor.remove()
}

async function downloadRemoteFallback(src, filename) {
  const url = resolveMediaUrl(src)
  if (!url) throw new Error('No fallback image')

  try {
    const response = await fetch(url, { mode: 'cors' })
    if (!response.ok) throw new Error('Fetch failed')
    const blob = await response.blob()
    const objectUrl = URL.createObjectURL(blob)
    triggerDownload(objectUrl, filename)
    setTimeout(() => URL.revokeObjectURL(objectUrl), 2000)
    return
  } catch {
    // Last resort: open/navigate — may not force download on cross-origin
    triggerDownload(url, filename)
  }
}

/**
 * Compose customizer layers onto a canvas and download as PNG.
 * Falls back to downloading the main preview / cover image if the canvas is tainted
 * or layer composition fails.
 *
 * @param {object} options
 * @param {number} options.canvasWidth
 * @param {number} options.canvasHeight
 * @param {Array} options.layers - activeLayers from useCustomizerState
 * @param {string} [options.sceneSrc] - when in scene mode, prefer this full image
 * @param {string} [options.fallbackSrc] - cover / base image fallback
 * @param {string} [options.filename]
 */
/**
 * Build a PNG data URL for the current customizer preview (does not download).
 */
export async function buildCustomizerPngDataUrl({
  canvasWidth = 1200,
  canvasHeight = 1500,
  layers = [],
  sceneSrc = '',
  fallbackSrc = '',
} = {}) {
  const width = Math.max(1, Math.round(canvasWidth))
  const height = Math.max(1, Math.round(canvasHeight))

  if (sceneSrc) {
    const img = await loadImage(sceneSrc)
    const canvas = document.createElement('canvas')
    canvas.width = width
    canvas.height = height
    const ctx = canvas.getContext('2d')
    ctx.fillStyle = '#f8f6f1'
    ctx.fillRect(0, 0, width, height)

    const scale = Math.min(width / img.naturalWidth, height / img.naturalHeight)
    const drawW = img.naturalWidth * scale
    const drawH = img.naturalHeight * scale
    const dx = (width - drawW) / 2
    const dy = (height - drawH) / 2
    ctx.drawImage(img, dx, dy, drawW, drawH)
    return canvas.toDataURL('image/png')
  }

  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d')
  ctx.fillStyle = '#1c1914'
  ctx.fillRect(0, 0, width, height)

  const sorted = [...layers].sort((a, b) => (a.zIndex || 0) - (b.zIndex || 0))
  const drawLayers = sorted.length
    ? sorted
    : fallbackSrc
      ? [{ image: { src: fallbackSrc }, x: 0, y: 0, width: 100, height: 100, opacity: 1, zIndex: 1 }]
      : []

  for (const layer of drawLayers) {
    if (!layer?.image?.src) continue
    const img = await loadImage(layer.image.src)
    const x = ((layer.x ?? 0) / 100) * width
    const y = ((layer.y ?? 0) / 100) * height
    const w = ((layer.width ?? 100) / 100) * width
    const h = ((layer.height ?? 100) / 100) * height

    ctx.save()
    ctx.globalAlpha = layer.opacity == null ? 1 : Number(layer.opacity)
    if (layer.blendMode && layer.blendMode !== 'normal') {
      ctx.globalCompositeOperation = layer.blendMode
    }
    ctx.drawImage(img, x, y, w, h)
    ctx.restore()
  }

  return canvas.toDataURL('image/png')
}

export async function downloadCustomizerPng({
  canvasWidth = 1200,
  canvasHeight = 1500,
  layers = [],
  sceneSrc = '',
  fallbackSrc = '',
  filename = 'jnj-design-custom.png',
} = {}) {
  try {
    const dataUrl = await buildCustomizerPngDataUrl({
      canvasWidth,
      canvasHeight,
      layers,
      sceneSrc,
      fallbackSrc,
    })
    triggerDownload(dataUrl, filename)
    return { method: 'canvas', dataUrl }
  } catch {
    await downloadRemoteFallback(sceneSrc || fallbackSrc || layers[0]?.image?.src, filename)
    return { method: 'fallback', dataUrl: '' }
  }
}
