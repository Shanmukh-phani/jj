import { ApiClientError } from './apiClient.js'

const API_BASE_URL = (import.meta.env.VITE_API_URL || '/api').replace(/\/$/, '')

export function uploadProjectImages(files, { onProgress } = {}) {
  const formData = new FormData()
  Array.from(files).forEach((file) => {
    formData.append('images', file)
  })

  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest()
    xhr.open('POST', `${API_BASE_URL}/admin/uploads/images`)
    xhr.withCredentials = true
    xhr.responseType = 'json'

    xhr.upload.onprogress = (event) => {
      if (!event.lengthComputable || !onProgress) return
      const percent = Math.round((event.loaded / event.total) * 100)
      onProgress(percent)
    }

    xhr.onload = () => {
      const payload = xhr.response || {}
      if (xhr.status >= 200 && xhr.status < 300) {
        resolve(payload.data?.images || [])
        return
      }

      reject(
        new ApiClientError(
          payload.message || 'Image upload failed',
          xhr.status,
          payload.errors || [],
        ),
      )
    }

    xhr.onerror = () => {
      reject(new ApiClientError('Network error while uploading images', 0))
    }

    xhr.send(formData)
  })
}

export async function deleteUploadedImage(media) {
  const response = await fetch(`${API_BASE_URL}/admin/uploads/images`, {
    method: 'DELETE',
    credentials: 'include',
    headers: {
      Accept: 'application/json',
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      publicId: media.publicId,
      provider: media.provider || 'cloudinary',
      src: media.src,
    }),
  })

  const payload = await response.json().catch(() => ({}))
  if (!response.ok) {
    throw new ApiClientError(payload.message || 'Failed to delete image', response.status, payload.errors || [])
  }

  return payload
}

export function uploadVideoFile(file, { onProgress } = {}) {
  const formData = new FormData()
  formData.append('video', file)

  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest()
    xhr.open('POST', `${API_BASE_URL}/admin/uploads/videos`)
    xhr.withCredentials = true
    xhr.responseType = 'json'

    xhr.upload.onprogress = (event) => {
      if (!event.lengthComputable || !onProgress) return
      onProgress(Math.round((event.loaded / event.total) * 100))
    }

    xhr.onload = () => {
      const payload = xhr.response || {}
      if (xhr.status >= 200 && xhr.status < 300) {
        resolve(payload.data?.video || null)
        return
      }
      reject(
        new ApiClientError(
          payload.message || 'Video upload failed',
          xhr.status,
          payload.errors || [],
        ),
      )
    }

    xhr.onerror = () => {
      reject(new ApiClientError('Network error while uploading video', 0))
    }

    xhr.send(formData)
  })
}

export async function deleteUploadedVideo(media) {
  const response = await fetch(`${API_BASE_URL}/admin/uploads/videos`, {
    method: 'DELETE',
    credentials: 'include',
    headers: {
      Accept: 'application/json',
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      publicId: media.publicId,
      provider: media.provider || 'cloudinary',
      src: media.src,
    }),
  })

  const payload = await response.json().catch(() => ({}))
  if (!response.ok) {
    throw new ApiClientError(payload.message || 'Failed to delete video', response.status, payload.errors || [])
  }

  return payload
}
