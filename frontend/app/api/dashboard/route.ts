import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import connectDB from '@/lib/mongodb'
import { User, Analysis, Challenge, SavedProduct } from '@/lib/models'

export const dynamic = 'force-dynamic'

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user?.email) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    await connectDB()

    const user = await User.findOne({ email: session.user.email })

    if (!user) {
      return NextResponse.json(
        { error: 'User not found' },
        { status: 404 }
      )
    }

    // Get analyses, challenges, and saved products separately (User schema doesn't have these as refs)
    const analyses = await Analysis.find({ userId: user._id })
      .sort({ createdAt: -1 })
      .limit(10)
      .lean()
    
    const challenges = await Challenge.find({ userId: user._id })
      .sort({ createdAt: -1 })
      .limit(5)
      .lean()
    
    const savedProducts = await SavedProduct.find({ userId: user._id })
      .sort({ savedAt: -1 })
      .limit(20)
      .lean()

    // Calculate stats
    const totalAnalyses = analyses.length
    const currentBeautyScore = analyses[0]?.beautyScore || 0
    const previousBeautyScore = analyses[1]?.beautyScore || 0
    
    const activeChallenge = challenges.find((c: any) => !c.completed)
    const challengeProgress = activeChallenge ? activeChallenge.currentDay : 0
    const challengeDays = 14

    const stats = {
      totalAnalyses,
      currentBeautyScore,
      previousBeautyScore,
      challengeProgress,
      challengeDays,
      savedProductsCount: savedProducts.length,
    }

    // Helper function to safely parse JSON
    const safeParse = (value: any, defaultValue: any = {}) => {
      if (!value) return defaultValue
      if (typeof value === 'object') return value
      try {
        return JSON.parse(value)
      } catch (e) {
        console.warn('Failed to parse JSON:', e)
        return defaultValue
      }
    }

    return NextResponse.json({
      success: true,
      stats,
      recentAnalyses: analyses.map((a: any) => ({
        id: a._id.toString(),
        userId: a.userId.toString(),
        imageUrl: a.imageUrl,
        beautyScore: a.beautyScore,
        skinType: a.skinType,
        metrics: safeParse(a.metrics, {}),
        strengths: safeParse(a.strengths, []),
        concerns: safeParse(a.concerns, []),
        recommendations: safeParse(a.recommendations, []),
        explanation: a.explanation,
        createdAt: a.createdAt,
      })),
      activeChallenge: activeChallenge ? {
        id: (activeChallenge._id as any).toString(),
        userId: (activeChallenge.userId as any).toString(),
        startDate: activeChallenge.startDate,
        endDate: activeChallenge.endDate,
        currentDay: activeChallenge.currentDay,
        completed: activeChallenge.completed,
        progress: safeParse(activeChallenge.progress, {}),
        createdAt: activeChallenge.createdAt,
        updatedAt: activeChallenge.updatedAt,
      } : null,
      savedProducts: savedProducts.map((p: any) => ({
        id: p._id.toString(),
        userId: p.userId.toString(),
        productId: p.productId,
        productName: p.productName,
        brand: p.brand,
        price: p.price,
        imageUrl: p.imageUrl,
        retailer: p.retailer,
        affiliateUrl: p.affiliateUrl,
        savedAt: p.savedAt,
      })),
    })
  } catch (error: any) {
    console.error('Get dashboard error:', error)
    console.error('Error details:', {
      message: error.message,
    })
    
    // Return empty dashboard data instead of error if it's a database issue
    return NextResponse.json({
      success: true,
      stats: {
        totalAnalyses: 0,
        currentBeautyScore: 0,
        previousBeautyScore: 0,
        challengeProgress: 0,
        challengeDays: 7,
        savedProductsCount: 0,
      },
      recentAnalyses: [],
      activeChallenge: null,
      savedProducts: [],
    })
  }
}

