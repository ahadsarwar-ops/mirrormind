// API Configuration
export const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'

export const apiCall = async (endpoint: string, options: RequestInit = {}) => {
  const url = endpoint.startsWith('http') ? endpoint : `${API_BASE_URL}${endpoint}`
  
  const defaultHeaders: HeadersInit = {
    'Content-Type': 'application/json',
  }

  // Add user email header if available (from session)
  if (typeof window !== 'undefined') {
    const sessionData = sessionStorage.getItem('user')
    if (sessionData) {
      try {
        const user = JSON.parse(sessionData)
        if (user.email) {
          defaultHeaders['X-User-Email'] = user.email
        }
      } catch (e) {
        // Ignore parse errors
      }
    }
  }

  const response = await fetch(url, {
    ...options,
    headers: {
      ...defaultHeaders,
      ...options.headers,
    },
  })

  if (!response.ok) {
    const error = await response.json().catch(() => ({ error: 'Request failed' }))
    throw new Error(error.error || error.message || 'Request failed')
  }

  return response.json()
}

