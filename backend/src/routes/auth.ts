import { Router, Request, Response } from 'express'
import connectDB from '../utils/mongodb'
import { User, Analysis } from '../utils/models'
import bcrypt from 'bcryptjs'
import { z } from 'zod'
import { findNearestStoreFromRequest } from '../utils/storeFinder'
import { generateProductRecommendations, Product } from '../utils/productRecommendations'

const router = Router()

const signUpSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
  name: z.string().optional(),
})

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
})

router.post('/login', async (req: Request, res: Response) => {
  try {
    const validatedData = loginSchema.parse(req.body)
    await connectDB()

    try {
      // Find user by email
      const user = await User.findOne({ email: validatedData.email })

      if (!user) {
        return res.status(401).json({
          error: 'Invalid email or password',
          details: 'No account found with this email address'
        })
      }

      // Check if user has a password (might be OAuth-only user)
      if (!user.password) {
        return res.status(401).json({
          error: 'Invalid email or password',
          details: 'This account was created with Google sign-in. Please use Google to sign in.'
        })
      }

      // Verify password
      const passwordMatch = await bcrypt.compare(validatedData.password, user.password)

      if (!passwordMatch) {
        return res.status(401).json({
          error: 'Invalid email or password',
          details: 'The password you entered is incorrect'
        })
      }

      // Find nearest store based on user's IP address
      console.log(`\n🔐 Auth Request (Login) - Finding store for user`)
      let storeInfo = null
      try {
        storeInfo = await findNearestStoreFromRequest(req)
      } catch (storeError) {
        console.warn('Failed to find nearest store during login:', storeError)
        // Continue without store info - don't fail the login
      }

      // Get user's most recent skin analysis to personalize product recommendations
      let products: Product[] = []
      try {
        const recentAnalysis = await Analysis.findOne({ userId: user._id })
          .sort({ createdAt: -1 })
          .lean()

        if (recentAnalysis && !Array.isArray(recentAnalysis)) {
          // Parse analysis data
          const safeParse = (value: any, defaultValue: any = {}) => {
            if (!value) return defaultValue
            if (typeof value === 'object') return value
            try {
              return JSON.parse(value)
            } catch (e) {
              return defaultValue
            }
          }

          // Type assertion for lean() query result
          const analysis = recentAnalysis as any
          const metrics = safeParse(analysis.metrics, {})
          const concerns = safeParse(analysis.concerns, [])
          const skinType = analysis.skinType || 'normal'
          const strengths = safeParse(analysis.strengths, [])
          const aiRecommendations = safeParse(analysis.recommendations, [])

          // Generate REAL personalized product recommendations using Gemini AI
          products = await generateProductRecommendations(
            skinType, 
            concerns, 
            metrics,
            undefined, // userCountry
            strengths,
            aiRecommendations
          )
        } else {
          // No previous analysis - provide general skincare recommendations
          products = await generateProductRecommendations('normal', [], {
            hydration: 75,
            texture: 75,
            tone: 75,
            clarity: 75
          })
        }
      } catch (productError) {
        console.warn('Failed to generate product recommendations during login:', productError)
        // Provide basic recommendations as fallback
        products = await generateProductRecommendations('normal', [], {
          hydration: 75,
          texture: 75,
          tone: 75,
          clarity: 75
        })
      }

      // Return user data with nearest store and product recommendations
      res.json({
        success: true,
        user: {
          id: user._id.toString(),
          email: user.email,
          name: user.name,
          image: user.image,
        },
        nearestStore: storeInfo ? {
          userLocation: storeInfo.userLocation,
          store: storeInfo.nearestStore
        } : null,
        recommendedProducts: products.map(p => ({
          id: p.id,
          name: p.name,
          brand: p.brand,
          price: p.price,
          imageUrl: p.imageUrl,
          retailer: p.retailer,
          affiliateUrl: p.affiliateUrl,
          reason: p.reason,
          category: p.category
        })),
        message: 'Login successful'
      })
    } catch (dbError: any) {
      console.error('Database error:', dbError)
      throw dbError
    }
  } catch (error: any) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({
        error: 'Validation error',
        details: error.errors.map(e => `${e.path.join('.')}: ${e.message}`).join(', ')
      })
    }

    console.error('Login error:', error)
    res.status(500).json({
      error: 'Failed to login',
      details: error.message || 'Unknown error occurred'
    })
  }
})

router.post('/signup', async (req: Request, res: Response) => {
  try {
    const validatedData = signUpSchema.parse(req.body)
    await connectDB()

    try {
      const existingUser = await User.findOne({ email: validatedData.email })

      if (existingUser) {
        return res.status(400).json({
          error: 'User with this email already exists'
        })
      }

      const hashedPassword = await bcrypt.hash(validatedData.password, 10)

      const user = await User.create({
        email: validatedData.email,
        name: validatedData.name,
        password: hashedPassword,
      })

      // Find nearest store based on user's IP address
      console.log(`\n🔐 Auth Request (Signup) - Finding store for user`)
      let storeInfo = null
      try {
        storeInfo = await findNearestStoreFromRequest(req)
      } catch (storeError) {
        console.warn('Failed to find nearest store during signup:', storeError)
        // Continue without store info - don't fail the signup
      }

      // Provide general skincare recommendations for new users
      let products: Product[] = []
      try {
        products = await generateProductRecommendations('normal', [], {
          hydration: 75,
          texture: 75,
          tone: 75,
          clarity: 75
        })
      } catch (productError) {
        console.warn('Failed to generate product recommendations during signup:', productError)
      }

      res.json({
        success: true,
        user: {
          id: user._id.toString(),
          email: user.email,
          name: user.name,
        },
        nearestStore: storeInfo ? {
          userLocation: storeInfo.userLocation,
          store: storeInfo.nearestStore
        } : null,
        recommendedProducts: products.map(p => ({
          id: p.id,
          name: p.name,
          brand: p.brand,
          price: p.price,
          imageUrl: p.imageUrl,
          retailer: p.retailer,
          affiliateUrl: p.affiliateUrl,
          reason: p.reason,
          category: p.category
        })),
      })
    } catch (dbError: any) {
      console.error('Database error:', dbError)
      throw dbError
    }
  } catch (error: any) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({
        error: 'Validation error',
        details: error.errors.map(e => `${e.path.join('.')}: ${e.message}`).join(', ')
      })
    }

    console.error('Sign up error:', error)
    res.status(500).json({
      error: 'Failed to create account',
      details: error.message || 'Unknown error occurred'
    })
  }
})

export default router

