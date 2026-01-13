// API helper with session support
'use client'

import { useSession } from 'next-auth/react'
import { useCallback } from 'react'

export function useApiCall() {
  const { data: session } = useSession()

  const apiCall = useCallback(async (endpoint: string, options: RequestInit = {}) => {
    // Check if endpoint is a Next.js API route (starts with /api)
    // Next.js API routes should be called relative to the current domain
    const isNextApiRoute = endpoint.startsWith('/api')
    
    let url: string
    if (isNextApiRoute) {
      // Next.js API route - use relative URL
      url = endpoint
    } else {
      // Backend API route - use full URL
      const baseUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'
      url = endpoint.startsWith('http') ? endpoint : `${baseUrl}${endpoint}`
    }
    
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      ...(options.headers as Record<string, string>),
    }

    // Add user email header if session exists (for backend routes)
    // Next.js API routes use session cookies automatically
    if (session?.user?.email && !isNextApiRoute) {
      headers['X-User-Email'] = session.user.email
    }

    const response = await fetch(url, {
      ...options,
      headers,
      credentials: 'include', // Include cookies for Next.js API routes
    })

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({ error: 'Request failed' }))
      // Extract error message with priority: details > error > message
      const errorMessage = errorData.details || errorData.error || errorData.message || `Request failed with status ${response.status}`
      const error = new Error(errorMessage)
      // Attach additional error info for debugging
      ;(error as any).status = response.status
      ;(error as any).errorData = errorData
      throw error
    }

    return response.json()
  }, [session])

  return { apiCall }
}

