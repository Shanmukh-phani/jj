import { apiRequest } from './apiClient.js'
import { DESIGN_COLLECTIONS, DESIGN_FINISH_TYPES } from '../constants/designCollections.js'
import { resolveMediaUrl } from '../utils/mediaUrl.js'

function mapMedia(media) {
  if (!media) return null
  return {
    ...media,
    src: resolveMediaUrl(media.src),
    alt: media.alt || '',
  }
}

function mapCustomizerOption(option) {
  if (!option) return null
  return {
    ...option,
    key: option.key,
    label: option.label || option.key,
    swatchColor: option.swatchColor || '',
    finish: option.finish || '',
    materialType: option.materialType || '',
    previewImage: mapMedia(option.previewImage),
    textureImage: mapMedia(option.textureImage),
    layerImage: mapMedia(option.layerImage),
  }
}

function mapCustomizer(customizer) {
  if (!customizer || typeof customizer !== 'object') return null

  const optionGroups = Array.isArray(customizer.optionGroups)
    ? customizer.optionGroups.map((group) => ({
        ...group,
        key: group.key,
        label: group.label || group.key,
        type: group.type || 'material',
        layerKey: group.layerKey || '',
        defaultOptionKey: group.defaultOptionKey || group.options?.[0]?.key || '',
        options: Array.isArray(group.options)
          ? group.options.map(mapCustomizerOption).filter(Boolean)
          : [],
      }))
    : []

  const layers = Array.isArray(customizer.layers)
    ? customizer.layers.map((layer) => ({
        ...layer,
        key: layer.key,
        label: layer.label || layer.key,
        type: layer.type || 'overlay',
        zIndex: Number(layer.zIndex) || 0,
        x: Number(layer.x) || 0,
        y: Number(layer.y) || 0,
        width: Number(layer.width) || 100,
        height: Number(layer.height) || 100,
        image: mapMedia(layer.image),
        blendMode: layer.blendMode || 'normal',
        opacity: layer.opacity == null ? 1 : Number(layer.opacity),
        variants: Array.isArray(layer.variants)
          ? layer.variants
              .map((variant) => ({
                optionKey: variant.optionKey,
                image: mapMedia(variant.image),
              }))
              .filter((variant) => variant.optionKey && variant.image?.src)
          : [],
      }))
    : []

  return {
    enabled: Boolean(customizer.enabled),
    canvasWidth: Number(customizer.canvasWidth) || 1200,
    canvasHeight: Number(customizer.canvasHeight) || 1500,
    baseImage: mapMedia(customizer.baseImage),
    optionGroups,
    layers,
  }
}

function mapDesign(design) {
  if (!design) return null

  const images = Array.isArray(design.images) && design.images.length
    ? design.images.map(mapMedia).filter(Boolean)
    : design.coverImage
      ? [mapMedia(design.coverImage)].filter(Boolean)
      : []

  return {
    id: design._id || design.id,
    slug: design.slug,
    title: design.title,
    description: design.description || '',
    collection: design.collection || '',
    finishType: design.finishType || '',
    finish: design.finish || '',
    color: design.color || '',
    materials: Array.isArray(design.materials) ? design.materials.filter(Boolean) : [],
    coverImage: mapMedia(design.coverImage) || images[0] || { src: '', alt: design.title || '' },
    images,
    customizer: mapCustomizer(design.customizer),
    featured: Boolean(design.featured),
    isPublished: Boolean(design.isPublished),
    order: design.order ?? 0,
  }
}

export async function fetchDesignMeta() {
  try {
    const response = await apiRequest('/public/designs/meta')
    const data = response.data || {}
    return {
      collections: Array.isArray(data.collections) && data.collections.length
        ? data.collections
        : DESIGN_COLLECTIONS,
      finishTypes: Array.isArray(data.finishTypes) && data.finishTypes.length
        ? data.finishTypes
        : DESIGN_FINISH_TYPES,
    }
  } catch {
    return {
      collections: DESIGN_COLLECTIONS,
      finishTypes: DESIGN_FINISH_TYPES,
    }
  }
}

export async function fetchDesigns({
  collection = '',
  finishType = '',
  featured,
  page = 1,
  limit = 24,
} = {}) {
  const params = new URLSearchParams({
    page: String(page),
    limit: String(limit),
  })
  if (collection && collection !== 'all') params.set('collection', collection)
  if (finishType && finishType !== 'all') params.set('finishType', finishType)
  if (featured !== undefined && featured !== null && featured !== '') {
    params.set('featured', String(featured))
  }

  const response = await apiRequest(`/public/designs?${params.toString()}`)
  const data = response.data || {}
  const items = (data.items || []).map(mapDesign)

  return {
    items,
    pagination: data.pagination || {
      page,
      limit,
      total: items.length,
      totalPages: 1,
    },
  }
}

export async function fetchFeaturedDesigns(limit = 6) {
  try {
    const result = await fetchDesigns({ featured: true, limit, page: 1 })
    return result.items
  } catch {
    return []
  }
}

export async function fetchDesignBySlug(slug) {
  try {
    const response = await apiRequest(`/public/designs/${encodeURIComponent(slug)}`)
    const data = response.data || {}
    return {
      design: mapDesign(data.design),
      related: (data.related || []).map(mapDesign).filter(Boolean),
    }
  } catch (error) {
    if (error.status === 404) return { design: null, related: [] }
    throw error
  }
}
