import { Router, Request, Response } from 'express'
import connectDB from '../utils/mongodb'
import { User, Analysis } from '../utils/models'

const router = Router()

// Simple auth middleware - in production, use proper JWT or session auth
const authenticate = async (req: Request, res: Response, next: any) => {
  // For now, we'll get user email from headers or body
  // In production, use proper JWT tokens
  const userEmail = req.headers['x-user-email'] as string || req.body.userEmail
  
  if (!userEmail) {
    return res.status(401).json({ error: 'Unauthorized - user email required' })
  }
  
  (req as any).userEmail = userEmail
  next()
}

router.post('/', authenticate, async (req: Request, res: Response) => {
  try {
    await connectDB()

    const { imageUrl, analysis } = req.body
    const userEmail = (req as any).userEmail

    if (!imageUrl || !analysis) {
      return res.status(400).json({
        error: 'Image URL and analysis data are required'
      })
    }

    const user = await User.findOne({ email: userEmail })

    if (!user) {
      return res.status(404).json({
        error: 'User not found'
      })
    }

    const savedAnalysis = await Analysis.create({
      userId: user._id,
      imageUrl,
      beautyScore: analysis.beautyScore,
      skinType: analysis.skinType,
      metrics: JSON.stringify(analysis.metrics),
      strengths: JSON.stringify(analysis.strengths),
      concerns: JSON.stringify(analysis.concerns),
      recommendations: JSON.stringify(analysis.recommendations),
      explanation: analysis.explanation,
    })

    res.json({
      success: true,
      analysis: {
        id: savedAnalysis._id.toString(),
        userId: savedAnalysis.userId.toString(),
        imageUrl: savedAnalysis.imageUrl,
        beautyScore: savedAnalysis.beautyScore,
        skinType: savedAnalysis.skinType,
        metrics: savedAnalysis.metrics,
        strengths: savedAnalysis.strengths,
        concerns: savedAnalysis.concerns,
        recommendations: savedAnalysis.recommendations,
        explanation: savedAnalysis.explanation,
        createdAt: savedAnalysis.createdAt,
      },
    })
  } catch (error: any) {
    console.error('Save analysis error:', error)
    res.status(500).json({
      error: 'Failed to save analysis',
      details: error.message
    })
  }
})

router.get('/', authenticate, async (req: Request, res: Response) => {
  try {
    await connectDB()

    const userEmail = (req as any).userEmail

    const user = await User.findOne({ email: userEmail })

    if (!user) {
      return res.status(404).json({
        error: 'User not found'
      })
    }

    const analyses = await Analysis.find({ userId: user._id })
      .sort({ createdAt: -1 })
      .limit(10)
      .lean()

    res.json({
      success: true,
      analyses: analyses.map((a: any) => ({
        id: a._id.toString(),
        userId: a.userId.toString(),
        imageUrl: a.imageUrl,
        beautyScore: a.beautyScore,
        skinType: a.skinType,
        metrics: JSON.parse(a.metrics as string),
        strengths: JSON.parse(a.strengths as string),
        concerns: JSON.parse(a.concerns as string),
        recommendations: JSON.parse(a.recommendations as string),
        explanation: a.explanation,
        createdAt: a.createdAt,
      })),
    })
  } catch (error: any) {
    console.error('Get analyses error:', error)
    res.status(500).json({
      error: 'Failed to fetch analyses',
      details: error.message
    })
  }
})

export default router

