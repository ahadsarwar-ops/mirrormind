import { Router, Request, Response } from 'express'
import { findNearestStoreFromRequest } from '../utils/storeFinder'

const router = Router()

/**
 * GET /api/stores/nearest
 * Finds the nearest skincare store based on user's IP address
 */
router.get('/nearest', async (req: Request, res: Response) => {
  try {
    console.log(`\n🏪 Nearest Store Request`)
    const result = await findNearestStoreFromRequest(req)
    
    res.json({
      success: true,
      ...result
    })
  } catch (error: any) {
    console.error('Error finding nearest store:', error)
    res.status(500).json({
      success: false,
      error: 'Failed to find nearest store',
      message: error.message || 'An unexpected error occurred'
    })
  }
})

export default router

