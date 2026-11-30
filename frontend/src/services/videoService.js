import { apiRequest } from './apiClient.js'
import { resolveMediaUrl } from '../utils/mediaUrl.js'

function mapVideo(item) {
  return {
    id: item._id || item.id,
    title: item.title || '',
    description: item.description || '',
    category: item.category || '',
    sourceType: item.sourceType,
    instagramUrl: item.instagramUrl || '',
    video: {
      src: resolveMediaUrl(item.video?.src || ''),
      publicId: item.video?.publicId || '',
      provider: item.video?.provider || '',
      format: item.video?.format || '',
      duration: item.video?.duration || 0,
    },
    thumbnail: {
      src: resolveMediaUrl(item.thumbnail?.src || ''),
      alt: item.thumbnail?.alt || item.title || 'Video thumbnail',
      publicId: item.thumbnail?.publicId || '',
      provider: item.thumbnail?.provider || '',
    },
    order: item.order ?? 0,
    featured: Boolean(item.featured),
    isPublished: Boolean(item.isPublished),
  }
}

export async function fetchVideos({ category = 'all', featured, limit = 60 } = {}) {
  const params = new URLSearchParams({ page: '1', limit: String(limit) })
  if (category && category !== 'all') params.set('category', category)
  if (featured === true) params.set('featured', 'true')
  const response = await apiRequest(`/public/videos?${params.toString()}`)
  return (response.data?.items || []).map(mapVideo)
}

export async function fetchVideoCategories() {
  try {
    const response = await apiRequest('/public/videos/categories')
    return Array.isArray(response.data) ? response.data : []
  } catch {
    return []
  }
}

export async function fetchFeaturedVideos(limit = 3) {
  return fetchVideos({ featured: true, limit })
}
