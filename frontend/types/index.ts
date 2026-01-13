// Type definitions for MirrorMind

export interface Analysis {
  id?: string
  beautyScore: number
  skinType: string
  metrics: {
    symmetry: number
    clarity: number
    glow: number
    hydration: number
    texture: number
    tone: number
  }
  strengths: string[]
  concerns: string[]
  recommendations: string[]
  explanation?: string
  imageUrl?: string
  createdAt?: string
}

export interface Product {
  id: string
  name: string
  brand: string
  price: number
  imageUrl?: string
  image?: string
  retailer: string
  rating: number
  description: string
  category: string
  affiliateUrl?: string
}

export interface Challenge {
  id: string
  userId: string
  startDate: string
  endDate: string
  currentDay: number
  completed: boolean
  progress: Record<string, {
    completed: boolean
    tasks: Array<{ task: string; completed: boolean }>
  }>
}

export interface UserStats {
  totalAnalyses: number
  currentBeautyScore: number
  previousBeautyScore: number
  challengeProgress: number
  challengeDays: number
  savedProductsCount: number
}

