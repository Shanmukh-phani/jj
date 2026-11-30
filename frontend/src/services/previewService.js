import { apiRequest, ApiClientError } from './apiClient.js'

const API_BASE_URL = (import.meta.env.VITE_API_URL || '/api').replace(/\/$/, '')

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

export async function saveAndDownloadDesignPreview({
  imageBase64,
  mime = 'image/png',
  designSlug = '',
  designTitle = '',
  selections = {},
  summary = [],
}) {
  const response = await apiRequest('/public/design-previews', {
    method: 'POST',
    body: {
      imageBase64,
      mime,
      designSlug,
      designTitle,
      selections,
      summary,
    },
  })

  const saved = response.data
  if (!saved?.id) {
    throw new ApiClientError('Preview was not stored', 500)
  }

  const download = await fetch(
    `${API_BASE_URL}/public/design-previews/${saved.id}/download`,
    { credentials: 'include' },
  )
  if (!download.ok) {
    throw new ApiClientError('Stored preview download failed', download.status)
  }

  const blob = await download.blob()
  const disposition = download.headers.get('Content-Disposition') || ''
  const match = disposition.match(/filename="?([^"]+)"?/i)
  const filename = match?.[1] || `jnj-preview-${saved.id}.png`
  triggerBlobDownload(blob, filename)

  return saved
}
