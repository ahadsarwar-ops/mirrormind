// Utility functions for API routes

import { NextRequest } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'

export async function requireAuth(request: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session?.user?.email) {
    throw new Error('Unauthorized')
  }
  return session
}

export function validateImageFile(file: File): { valid: boolean; error?: string } {
  const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp']
  const maxSize = 10 * 1024 * 1024 // 10MB

  if (!allowedTypes.includes(file.type)) {
    return {
      valid: false,
      error: 'Invalid file type. Only JPEG, PNG, and WEBP are allowed.',
    }
  }

  if (file.size > maxSize) {
    return {
      valid: false,
      error: 'File size exceeds 10MB limit.',
    }
  }

  return { valid: true }
}

export function formatAnalysisResponse(analysis: any) {
  return {
    id: analysis.id,
    beautyScore: analysis.beautyScore,
    skinType: analysis.skinType,
    metrics: analysis.metrics,
    strengths: analysis.strengths,
    concerns: analysis.concerns,
    recommendations: analysis.recommendations,
    explanation: analysis.explanation,
    createdAt: analysis.createdAt,
  }
}

