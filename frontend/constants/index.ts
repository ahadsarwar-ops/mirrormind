// App Constants
export const APP_NAME = 'MirrorMind'
export const APP_DESCRIPTION = 'AI-powered beauty and skincare assistant'

// API Configuration
export const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'
export const NEXT_PUBLIC_APP_URL = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'

// Routes
export const ROUTES = {
  HOME: '/',
  UPLOAD: '/upload',
  RESULTS: '/results',
  CHALLENGE: '/challenge',
  DASHBOARD: '/dashboard',
  SIGN_IN: '/auth/signin',
  SIGN_UP: '/auth/signup',
} as const

// Challenge Configuration
export const CHALLENGE_DAYS = 14
export const CHALLENGE_NAME = '14-Day Glow Challenge'

// UI Constants
export const ANIMATION_DURATION = {
  FAST: 200,
  NORMAL: 300,
  SLOW: 500,
} as const


