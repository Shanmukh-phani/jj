import { apiRequest } from './apiClient.js'

export async function submitEnquiry(payload, signal) {
  return apiRequest('/enquiries', {
    method: 'POST',
    body: payload,
    signal,
  })
}
