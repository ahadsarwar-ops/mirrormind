import { Router, Request, Response } from 'express'
import connectDB from '../utils/mongodb'
import { User, Analysis, Challenge, SavedProduct } from '../utils/models'

const router = Router()

const authenticate = async (req: Request, res: Response, next: any) => {
  const userEmail = req.headers['x-user-email'] as string || req.body.userEmail
  if (!userEmail) {
    return res.status(401).json({ error: 'Unauthorized' })
  }
  (req as any).userEmail = userEmail
  next()
}

router.get('/', authenticate, async (req: Request, res: Response) => {
  try {
    await connectDB()

    const userEmail = (req as any).userEmail
    const user = await User.findOne({ email: userEmail })

    if (!user) {
      return res.status(404).json({ error: 'User not found' })
    }

    // Get all analyses, challenges, and saved products
    const allAnalyses = await Analysis.find({ userId: user._id })
      .sort({ createdAt: -1 })
      .lean()
    
    const recentAnalyses = allAnalyses.slice(0, 10)
    
    const challenges = await Challenge.find({ userId: user._id })
      .sort({ createdAt: -1 })
      .limit(5)
      .lean()
    
    const savedProducts = await SavedProduct.find({ userId: user._id })
      .sort({ savedAt: -1 })
      .limit(20)
      .lean()
    
    const totalAnalyses = allAnalyses.length
    const currentBeautyScore = allAnalyses[0]?.beautyScore || 0
    const previousBeautyScore = allAnalyses[1]?.beautyScore || 0
    
    // Find active challenge
    const activeChallenge = challenges.find((c: any) => !c.completed) || 
                           challenges.find((c: any) => c.completed === false)
    
    // Calculate challenge progress
    let challengeProgress = 0
    if (activeChallenge) {
      try {
        const progress = typeof activeChallenge.progress === 'string' 
          ? JSON.parse(activeChallenge.progress) 
          : activeChallenge.progress
        
        // Count completed days
        const completedDays = Object.keys(progress).filter(key => {
          const dayProg = progress[key]
          return dayProg && dayProg.completed === true
        }).length
        
        challengeProgress = completedDays || activeChallenge.currentDay || 0
      } catch (e) {
        // Fallback to currentDay if progress parsing fails
        challengeProgress = activeChallenge.currentDay || 0
      }
    }

    const stats = {
      totalAnalyses,
      currentBeautyScore,
      previousBeautyScore,
      challengeProgress,
      challengeDays: 14,
      savedProductsCount: savedProducts.length,
    }

    // Helper function to safely parse JSON
    const safeParse = (value: any, defaultValue: any = {}) => {
      if (!value) return defaultValue
      if (typeof value === 'object') return value
      try {
        return JSON.parse(value)
      } catch (e) {
        return defaultValue
      }
    }

    res.json({
      success: true,
      stats,
      recentAnalyses: recentAnalyses.map((a: any) => ({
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
        id: (activeChallenge as any)._id.toString(),
        userId: (activeChallenge as any).userId.toString(),
        startDate: (activeChallenge as any).startDate,
        endDate: (activeChallenge as any).endDate,
        currentDay: (activeChallenge as any).currentDay,
        completed: (activeChallenge as any).completed,
        progress: safeParse((activeChallenge as any).progress, {}),
        createdAt: (activeChallenge as any).createdAt,
        updatedAt: (activeChallenge as any).updatedAt,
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
    return res.json({
      success: true,
      stats: {
        totalAnalyses: 0,
        currentBeautyScore: 0,
        previousBeautyScore: 0,
        challengeProgress: 0,
        challengeDays: 14,
        savedProductsCount: 0,
      },
      recentAnalyses: [],
      activeChallenge: null,
      savedProducts: [],
    })
  }
})

export default router

