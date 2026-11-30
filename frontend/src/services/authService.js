import { apiRequest } from './apiClient.js'

export function loginAdmin({ email, password }) {
  return apiRequest('/auth/login', {
    method: 'POST',
    body: { email, password },
  })
}

export function logoutAdmin() {
  return apiRequest('/auth/logout', { method: 'POST' })
}

export function fetchAdminProfile() {
  return apiRequest('/auth/me')
}

export function changeAdminPassword({ currentPassword, newPassword }) {
  return apiRequest('/auth/change-password', {
    method: 'POST',
    body: { currentPassword, newPassword },
  })
}
