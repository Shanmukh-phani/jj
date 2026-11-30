const API_BASE_URL = (import.meta.env.VITE_API_URL || '/api').replace(/\/$/, '')

export class ApiClientError extends Error {
  constructor(message, status, details = []) {
    super(message)
    this.name = 'ApiClientError'
    this.status = status
    this.details = details
  }
}

export async function apiRequest(path, { method = 'GET', body, headers, signal, credentials = 'include' } = {}) {
  const endpoint = path.startsWith('/') ? path : `/${path}`
  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    method,
    credentials,
    headers: {
      Accept: 'application/json',
      ...(body ? { 'Content-Type': 'application/json' } : {}),
      ...headers,
    },
    body: body ? JSON.stringify(body) : undefined,
    signal,
  })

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
      payload?.message || 'Request failed',
      response.status,
      payload?.errors || [],
    )
  }

  return payload
}
