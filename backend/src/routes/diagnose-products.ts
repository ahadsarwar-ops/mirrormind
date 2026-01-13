import { Router, Request, Response } from 'express'
import { generateProductRecommendations } from '../utils/productRecommendations'
import * as path from 'path'
import * as fs from 'fs'

const router = Router()

/**
 * GET /api/diagnose-products
 * Diagnostic endpoint to test product recommendation system
 */
router.get('/', async (req: Request, res: Response) => {
  try {
    const diagnostics: any = {
      timestamp: new Date().toISOString(),
      tests: []
    }

    // Test 1: Check scraper import
    const possiblePaths = [
      path.resolve(__dirname, '../../../../lib/scraper/scraper'),
      path.resolve(__dirname, '../../../lib/scraper/scraper'),
      path.resolve(process.cwd(), 'lib/scraper/scraper'),
      path.resolve(process.cwd(), '../lib/scraper/scraper'),
    ]
    
    let scraperFound = false
    let scraperPath = ''
    for (const scraperPathTest of possiblePaths) {
      if (fs.existsSync(scraperPathTest + '.js') || fs.existsSync(scraperPathTest + '.ts')) {
        scraperFound = true
        scraperPath = scraperPathTest
        break
      }
    }
    
    const configPath = scraperPath.replace('/scraper', '/config')
    const configExists = fs.existsSync(configPath + '.js') || fs.existsSync(configPath + '.ts')
    
    diagnostics.tests.push({
      name: 'Scraper Files Check',
      passed: scraperFound && configExists,
      details: {
        scraperPath,
        scraperExists: scraperFound,
        configPath,
        configExists,
        triedPaths: possiblePaths
      }
    })

    // Test 2: Check Puppeteer
    let puppeteerAvailable = false
    let puppeteerType = 'none'
    try {
      require('puppeteer')
      puppeteerAvailable = true
      puppeteerType = 'puppeteer'
    } catch (e) {
      try {
        require('puppeteer-core')
        puppeteerAvailable = true
        puppeteerType = 'puppeteer-core'
      } catch (e2) {
        puppeteerAvailable = false
      }
    }
    
    diagnostics.tests.push({
      name: 'Puppeteer Check',
      passed: puppeteerAvailable,
      details: {
        message: puppeteerAvailable 
          ? `Puppeteer is installed (${puppeteerType})` 
          : 'Puppeteer is NOT installed. Run: npm install puppeteer',
        type: puppeteerType
      }
    })

    // Test 3: Check Gemini API Key
    const geminiKey = process.env.GOOGLE_GEMINI_API_KEY
    diagnostics.tests.push({
      name: 'Gemini API Key Check',
      passed: !!geminiKey,
      details: {
        keyExists: !!geminiKey,
        keyLength: geminiKey ? geminiKey.length : 0,
        keyPrefix: geminiKey ? geminiKey.substring(0, 10) + '...' : 'N/A'
      }
    })

    // Test 4: Try to generate products
    try {
      const testProducts = await generateProductRecommendations(
        'normal',
        ['acne'],
        { hydration: 75, texture: 75, tone: 75, clarity: 75 },
        'United States'
      )
      
      diagnostics.tests.push({
        name: 'Product Generation Test',
        passed: testProducts.length > 0,
        details: {
          productsGenerated: testProducts.length,
          products: testProducts.slice(0, 3).map(p => ({
            name: p.name,
            brand: p.brand,
            retailer: p.retailer
          }))
        }
      })
    } catch (error: any) {
      diagnostics.tests.push({
        name: 'Product Generation Test',
        passed: false,
        details: {
          error: error.message,
          stack: error.stack?.split('\n').slice(0, 5)
        }
      })
    }

    const allPassed = diagnostics.tests.every((t: any) => t.passed)
    
    res.json({
      success: allPassed,
      diagnostics,
      summary: {
        totalTests: diagnostics.tests.length,
        passed: diagnostics.tests.filter((t: any) => t.passed).length,
        failed: diagnostics.tests.filter((t: any) => !t.passed).length
      }
    })
  } catch (error: any) {
    res.status(500).json({
      success: false,
      error: error.message
    })
  }
})

export default router

