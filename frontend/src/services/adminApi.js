import { ApiClientError, apiRequest } from './apiClient.js'

function toQuery(params = {}) {
  const search = new URLSearchParams()
  Object.entries(params).forEach(([key, value]) => {
    if (value === undefined || value === null || value === '') return
    search.set(key, String(value))
  })
  const query = search.toString()
  return query ? `?${query}` : ''
}

async function listResource(path, params) {
  const response = await apiRequest(`${path}${toQuery(params)}`)
  return response.data
}

async function mutate(path, { method, body } = {}) {
  const response = await apiRequest(path, { method, body })
  return response.data
}

export const adminDashboardApi = {
  getOverview: () => apiRequest('/admin/dashboard').then((response) => response.data),
}

export const adminProjectsApi = {
  list: (params) => listResource('/admin/projects', params),
  get: (id) => mutate(`/admin/projects/${id}`),
  create: (body) => mutate('/admin/projects', { method: 'POST', body }),
  update: (id, body) => mutate(`/admin/projects/${id}`, { method: 'PATCH', body }),
  remove: (id) => mutate(`/admin/projects/${id}`, { method: 'DELETE' }),
}

export const adminCategoriesApi = {
  list: (params) => listResource('/admin/categories', params),
  get: (id) => mutate(`/admin/categories/${id}`),
  create: (body) => mutate('/admin/categories', { method: 'POST', body }),
  update: (id, body) => mutate(`/admin/categories/${id}`, { method: 'PATCH', body }),
  remove: (id) => mutate(`/admin/categories/${id}`, { method: 'DELETE' }),
}

export const adminServicesApi = {
  list: (params) => listResource('/admin/services', params),
  get: (id) => mutate(`/admin/services/${id}`),
  create: (body) => mutate('/admin/services', { method: 'POST', body }),
  update: (id, body) => mutate(`/admin/services/${id}`, { method: 'PATCH', body }),
  remove: (id) => mutate(`/admin/services/${id}`, { method: 'DELETE' }),
}

export const adminTestimonialsApi = {
  list: (params) => listResource('/admin/testimonials', params),
  get: (id) => mutate(`/admin/testimonials/${id}`),
  create: (body) => mutate('/admin/testimonials', { method: 'POST', body }),
  update: (id, body) => mutate(`/admin/testimonials/${id}`, { method: 'PATCH', body }),
  remove: (id) => mutate(`/admin/testimonials/${id}`, { method: 'DELETE' }),
}

export const adminGalleryApi = {
  list: (params) => listResource('/admin/gallery', params),
  get: (id) => mutate(`/admin/gallery/${id}`),
  create: (body) => mutate('/admin/gallery', { method: 'POST', body }),
  createBulk: (items) => mutate('/admin/gallery/bulk', { method: 'POST', body: { items } }),
  update: (id, body) => mutate(`/admin/gallery/${id}`, { method: 'PATCH', body }),
  remove: (id) => mutate(`/admin/gallery/${id}`, { method: 'DELETE' }),
}

export const adminDesignsApi = {
  list: (params) => listResource('/admin/designs', params),
  get: (id) => mutate(`/admin/designs/${id}`),
  create: (body) => mutate('/admin/designs', { method: 'POST', body }),
  update: (id, body) => mutate(`/admin/designs/${id}`, { method: 'PATCH', body }),
  remove: (id) => mutate(`/admin/designs/${id}`, { method: 'DELETE' }),
  meta: () => mutate('/admin/designs/meta'),
}

export const adminVideosApi = {
  list: (params) => listResource('/admin/videos', params),
  get: (id) => mutate(`/admin/videos/${id}`),
  create: (body) => mutate('/admin/videos', { method: 'POST', body }),
  update: (id, body) => mutate(`/admin/videos/${id}`, { method: 'PATCH', body }),
  remove: (id) => mutate(`/admin/videos/${id}`, { method: 'DELETE' }),
  reorder: (orderedIds) => mutate('/admin/videos/reorder', { method: 'POST', body: { orderedIds } }),
}

const API_BASE_URL = (import.meta.env.VITE_API_URL || '/api').replace(/\/$/, '')

async function downloadGenerationBlob(id) {
  const response = await fetch(`${API_BASE_URL}/admin/ai/visualizer/generations/${id}/download`, {
    method: 'GET',
    credentials: 'include',
  })
  if (!response.ok) {
    throw new ApiClientError('Could not download stored image', response.status)
  }
  const blob = await response.blob()
  const disposition = response.headers.get('Content-Disposition') || ''
  const match = disposition.match(/filename="?([^"]+)"?/i)
  return {
    blob,
    filename: match?.[1] || `jnj-generation-${id}.png`,
  }
}

function triggerBlobDownload(blob, filename) {
  const objectUrl = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = objectUrl
  link.download = filename
  document.body.appendChild(link)
  link.click()
  link.remove()
  URL.revokeObjectURL(objectUrl)
}

async function parseFetchJson(response, fallbackMessage) {
  const text = await response.text()
  let payload = null
  if (text) {
    try {
      payload = JSON.parse(text)
    } catch {
      payload = { message: text }
    }
  }
  if (!response.ok) {
    throw new ApiClientError(
      payload?.message || fallbackMessage,
      response.status,
      payload?.errors || [],
    )
  }
  return payload?.data
}

export const adminAiVisualizerApi = {
  options: () => mutate('/admin/ai/visualizer/options'),
  listGenerations: (params) => listResource('/admin/ai/visualizer/generations', params),
  removeGeneration: (id) =>
    mutate(`/admin/ai/visualizer/generations/${id}`, { method: 'DELETE' }),
  downloadGeneration: async (id) => {
    const { blob, filename } = await downloadGenerationBlob(id)
    triggerBlobDownload(blob, filename)
    return { filename }
  },
  saveCustomizerPreview: (body) =>
    mutate('/admin/ai/visualizer/previews', { method: 'POST', body }),
  generate: async ({ file, roomType, colors, notes }) => {
    const formData = new FormData()
    formData.append('image', file)
    formData.append('roomType', roomType)
    formData.append('colors', JSON.stringify(colors || {}))
    if (notes) formData.append('notes', notes)

    const response = await fetch(`${API_BASE_URL}/admin/ai/visualizer/generate`, {
      method: 'POST',
      credentials: 'include',
      body: formData,
    })

    return parseFetchJson(response, 'AI generation failed')
  },
}

export const adminAiStudioApi = {
  options: () => mutate('/admin/ai/studio/options'),
  listSessions: (params) => listResource('/admin/ai/studio/sessions', params),
  getSession: (id) => mutate(`/admin/ai/studio/sessions/${id}`),
  createSession: async ({ file, roomType, colors, materials, region, notes }) => {
    const formData = new FormData()
    formData.append('image', file)
    formData.append('roomType', roomType)
    formData.append('colors', JSON.stringify(colors || {}))
    formData.append('materials', JSON.stringify(materials || []))
    if (region) formData.append('region', region)
    if (notes) formData.append('notes', notes)

    const response = await fetch(`${API_BASE_URL}/admin/ai/studio/sessions`, {
      method: 'POST',
      credentials: 'include',
      body: formData,
    })

    return parseFetchJson(response, 'Studio session failed')
  },
  editSession: (id, body) =>
    mutate(`/admin/ai/studio/sessions/${id}/edit`, { method: 'POST', body }),
  setActiveVersion: (id, versionIndex) =>
    mutate(`/admin/ai/studio/sessions/${id}/active-version`, {
      method: 'POST',
      body: { versionIndex },
    }),
}

export const adminEnquiriesApi = {
  list: (params) => listResource('/admin/enquiries', params),
  get: (id) => mutate(`/admin/enquiries/${id}`),
  update: (id, body) => mutate(`/admin/enquiries/${id}`, { method: 'PATCH', body }),
  remove: (id) => mutate(`/admin/enquiries/${id}`, { method: 'DELETE' }),
}

export const adminSettingsApi = {
  get: () => mutate('/admin/settings'),
  update: (body) => mutate('/admin/settings', { method: 'PATCH', body }),
  reset: () => mutate('/admin/settings', { method: 'DELETE' }),
}
