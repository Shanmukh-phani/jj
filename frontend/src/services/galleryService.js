import { apiRequest } from './apiClient.js'
import { resolveMediaUrl } from '../utils/mediaUrl.js'

function mapItem(item) {
  return {
    id: item._id || item.id,
    title: item.title || '',
    caption: item.caption || '',
    category: item.category || '',
    order: item.order ?? 0,
    image: {
      src: resolveMediaUrl(item.image?.src || ''),
      alt: item.image?.alt || item.title || 'Gallery image',
      publicId: item.image?.publicId || '',
      provider: item.image?.provider || '',
    },
  }
}

export async function fetchGalleryItems({ category = 'all', limit = 60 } = {}) {
  const params = new URLSearchParams({ page: '1', limit: String(limit) })
  if (category && category !== 'all') params.set('category', category)
  const response = await apiRequest(`/public/gallery?${params.toString()}`)
  return (response.data?.items || []).map(mapItem)
}

export async function fetchGalleryCategories() {
  try {
    const response = await apiRequest('/public/gallery/categories')
    return Array.isArray(response.data) ? response.data : []
  } catch {
    return []
  }
}
