import { apiRequest } from './apiClient.js'
import { PROJECT_PAGE_SIZE } from '../data/projects.js'
import { resolveMediaUrl } from '../utils/mediaUrl.js'

function mapMedia(media) {
  if (!media) return null
  return {
    ...media,
    src: resolveMediaUrl(media.src),
    alt: media.alt || '',
  }
}

function mapProject(project) {
  if (!project) return null
  const categorySlug = project.category?.slug || project.category || ''
  const categoryLabel = project.category?.name || titleCaseSlug(categorySlug)

  const images = Array.isArray(project.images) && project.images.length
    ? project.images.map(mapMedia).filter(Boolean)
    : project.coverImage
      ? [mapMedia(project.coverImage)].filter(Boolean)
      : []

  return {
    id: project._id || project.id,
    slug: project.slug,
    title: project.title,
    location: project.location,
    propertyType: project.propertyType || '',
    category: categorySlug,
    categoryLabel,
    year: project.year || '',
    description: project.description || '',
    coverImage: mapMedia(project.coverImage) || images[0] || { src: '', alt: project.title },
    images,
    featured: Boolean(project.featured),
    isPublished: Boolean(project.isPublished),
  }
}

function titleCaseSlug(slug = '') {
  return String(slug)
    .split('-')
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ')
}

export async function fetchProjectCategories() {
  try {
    const response = await apiRequest('/public/categories?limit=100')
    const items = (response.data?.items || []).map((category) => ({
      slug: category.slug,
      label: category.name,
    }))
    return [{ slug: 'all', label: 'All Projects' }, ...items]
  } catch {
    return [{ slug: 'all', label: 'All Projects' }]
  }
}

export function getCategoryLabel(slug, categories = []) {
  if (!slug || slug === 'all') return 'Projects'
  return categories.find((category) => category.slug === slug)?.label || titleCaseSlug(slug)
}

export async function fetchProjects({
  category = 'all',
  page = 1,
  pageSize = PROJECT_PAGE_SIZE,
  categories = [],
} = {}) {
  const params = new URLSearchParams({
    page: '1',
    // Cumulative pages for the existing “Load more” UX.
    limit: String(Math.min(100, Math.max(pageSize, page * pageSize))),
  })
  if (category && category !== 'all') params.set('category', category)

  const response = await apiRequest(`/public/projects?${params.toString()}`)
  const data = response.data || {}
  const items = (data.items || []).map(mapProject)
  const total = data.pagination?.total ?? items.length

  return {
    items,
    total,
    page,
    pageSize,
    hasMore: items.length < total,
    category,
    categoryLabel: getCategoryLabel(category, categories),
  }
}

export async function fetchProjectBySlug(slug) {
  try {
    const response = await apiRequest(`/public/projects/${encodeURIComponent(slug)}`)
    return mapProject(response.data)
  } catch (error) {
    if (error.status === 404) return null
    throw error
  }
}

export async function fetchFeaturedProjects(limit = 3) {
  const response = await apiRequest(`/public/projects?featured=true&limit=${limit}&page=1`)
  return (response.data?.items || []).map(mapProject)
}

export async function fetchRelatedProjects(project, limit = 3) {
  if (!project?.category) return []

  const response = await apiRequest(
    `/public/projects?category=${encodeURIComponent(project.category)}&limit=${Math.max(limit + 1, 4)}&page=1`,
  )

  return (response.data?.items || [])
    .map(mapProject)
    .filter((item) => item.slug !== project.slug)
    .slice(0, limit)
}
