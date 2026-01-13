import express, { Express, Request, Response, NextFunction } from 'express'
import cors from 'cors'
import dotenv from 'dotenv'
import path from 'path'
import fs from 'fs'

// Load environment variables from root .env.local
// When compiled, __dirname points to backend/dist, so we need to go up 2 levels
// When in src, __dirname points to backend/src, so we need to go up 2 levels
// Try multiple paths to handle both development and production
const possibleRootPaths = [
  path.join(__dirname, '../..'), // From backend/dist or backend/src to project root
  path.join(__dirname, '../../..'), // Fallback: go up 3 levels
  path.resolve(process.cwd(), '..'), // From backend/ to project root
  process.cwd(), // Current working directory (might be project root)
]

let rootPath = possibleRootPaths[0]
let envPath = path.join(rootPath, '.env.local')

// Find the correct path by checking if .env.local exists
for (const possiblePath of possibleRootPaths) {
  const testPath = path.join(possiblePath, '.env.local')
  if (fs.existsSync(testPath)) {
    rootPath = possiblePath
    envPath = testPath
    break
  }
}

// Also try loading from current directory
dotenv.config({ path: envPath })

// Also load from backend/.env if it exists
dotenv.config({ path: path.join(__dirname, '../.env') })

// Log environment variable status
console.log('\n📋 Environment Variables Status:')
console.log(`   📁 .env.local path: ${envPath}`)
if (fs.existsSync(envPath)) {
  console.log(`   ✅ .env.local file found`)
} else {
  console.log(`   ⚠️  .env.local file not found at: ${envPath}`)
}

// Check Gemini API Key
if (process.env.GOOGLE_GEMINI_API_KEY) {
  const keyPrefix = process.env.GOOGLE_GEMINI_API_KEY.substring(0, 15)
  console.log(`   ✅ GOOGLE_GEMINI_API_KEY: ${keyPrefix}... (loaded)`)
} else {
  console.log(`   ❌ GOOGLE_GEMINI_API_KEY: Not found`)
}

// Check other important keys
if (process.env.REPLICATE_API_TOKEN) {
  console.log(`   ✅ REPLICATE_API_TOKEN: Loaded`)
} else {
  console.log(`   ⚠️  REPLICATE_API_TOKEN: Not configured`)
}

if (process.env.OPENAI_API_KEY) {
  console.log(`   ✅ OPENAI_API_KEY: Loaded`)
} else {
  console.log(`   ⚠️  OPENAI_API_KEY: Not configured`)
}

console.log('') // Empty line for readability

// Ensure DATABASE_URL is set
if (!process.env.DATABASE_URL) {
  // Try to resolve the database path relative to project root
  const dbPath = path.join(rootPath, 'prisma', 'dev.db')
  process.env.DATABASE_URL = `file:${dbPath}`
  console.log(`DATABASE_URL not found, using default: ${process.env.DATABASE_URL}`)
} else {
  // Ensure DATABASE_URL uses absolute path
  if (process.env.DATABASE_URL.startsWith('file:')) {
    let dbPath = process.env.DATABASE_URL.replace('file:', '')
    
    // If it's a relative path, resolve it
    if (dbPath.startsWith('./') || !path.isAbsolute(dbPath)) {
      dbPath = path.resolve(rootPath, dbPath)
    }
    
    // Normalize path separators for Windows (SQLite uses forward slashes in URLs)
    const normalizedPath = dbPath.replace(/\\/g, '/')
    
    // Ensure directory exists (use original path for file system)
    const dbDir = path.dirname(dbPath)
    if (!fs.existsSync(dbDir)) {
      fs.mkdirSync(dbDir, { recursive: true })
    }
    
    process.env.DATABASE_URL = `file:${normalizedPath}`
    console.log(`📦 Resolved DATABASE_URL: ${process.env.DATABASE_URL}`)
  }
}

// Import routes
import uploadRoutes from './routes/upload'
import analyzeRoutes from './routes/analyze'
import explainRoutes from './routes/explain'
import analysesRoutes from './routes/analyses'
import challengeRoutes from './routes/challenge'
import dashboardRoutes from './routes/dashboard'
import authRoutes from './routes/auth'
import paymentsRoutes from './routes/payments'
import storesRoutes from './routes/stores'
import productsRoutes from './routes/products'
import testScraperRoutes from './routes/test-scraper'
import diagnoseProductsRoutes from './routes/diagnose-products'
import scrapeSkincareRoutes from './routes/scrape-skincare'
import googleScrapeSkincareRoutes from './routes/google-scrape-skincare'

const app: Express = express()
const PORT = process.env.BACKEND_PORT || 3001

// ============================================================================
// BACKEND API SERVER - API ENDPOINTS ONLY
// This server does NOT serve frontend files. Frontend runs separately on port 3000.
// ============================================================================

// Middleware
app.use(cors({
  origin: [
    process.env.FRONTEND_URL || 'http://localhost:3000',
    'http://localhost:3000',
    'http://localhost:3002', // Allow port 3002 as well
    'http://localhost:3001',
  ],
  credentials: true,
}))

// Stripe webhook needs raw body - must be before JSON middleware
app.use('/api/payments/webhook', express.raw({ type: 'application/json' }))

app.use(express.json({ limit: '50mb' }))
app.use(express.urlencoded({ extended: true, limit: '50mb' }))

// Serve static files from backend/public/uploads directory ONLY
// Backend should NOT serve frontend files - keep them completely separate
const backendPublicPath = path.join(__dirname, '..', 'public', 'uploads')

let publicUploadsPath = backendPublicPath
let foundPath = false

// Check if backend public/uploads exists
if (fs.existsSync(backendPublicPath)) {
  foundPath = true
  console.log(`✅ Found backend uploads directory at: ${publicUploadsPath}`)
} else {
  // Create backend public/uploads directory if it doesn't exist
  try {
    fs.mkdirSync(backendPublicPath, { recursive: true })
    foundPath = true
    console.log(`📁 Created backend uploads directory at: ${publicUploadsPath}`)
  } catch (e) {
    console.error(`❌ Failed to create backend uploads directory: ${publicUploadsPath}`, e)
  }
}

console.log(`📁 Serving static files from: ${publicUploadsPath}`)
app.use('/uploads', express.static(publicUploadsPath, {
  etag: false,
  lastModified: false,
  setHeaders: (res, path) => {
    res.setHeader('Cache-Control', 'public, max-age=31536000')
  }
}))

// Health check
app.get('/health', (req: Request, res: Response) => {
  res.json({ status: 'ok', message: 'MirrorMind Backend API is running' })
})

// Test static file serving
app.get('/test-uploads', (req: Request, res: Response) => {
  try {
    const files = fs.readdirSync(publicUploadsPath)
    res.json({
      success: true,
      uploadsPath: publicUploadsPath,
      fileCount: files.length,
      files: files.slice(0, 10), // Show first 10 files
    })
  } catch (error: any) {
    res.status(500).json({
      error: 'Failed to read uploads directory',
      path: publicUploadsPath,
      details: error.message,
    })
  }
})

// API Routes
app.use('/api/upload', uploadRoutes)
app.use('/api/analyze', analyzeRoutes)
app.use('/api/explain', explainRoutes)
app.use('/api/analyses', analysesRoutes)
app.use('/api/challenge', challengeRoutes)
app.use('/api/dashboard', dashboardRoutes)
app.use('/api/auth', authRoutes)
app.use('/api/payments', paymentsRoutes)
app.use('/api/stores', storesRoutes)
app.use('/api/products', productsRoutes)
app.use('/api/test-scraper', testScraperRoutes)
app.use('/api/diagnose-products', diagnoseProductsRoutes)
app.use('/api/scrape-skincare', scrapeSkincareRoutes)
app.use('/api/google-scrape-skincare', googleScrapeSkincareRoutes)

// Test Gemini endpoint
app.get('/api/test-gemini', async (req: Request, res: Response) => {
  try {
    const { GoogleGenerativeAI } = await import('@google/generative-ai')
    const apiKey = process.env.GOOGLE_GEMINI_API_KEY
    
    if (!apiKey) {
      return res.status(400).json({
        error: 'API key not configured',
        message: 'GOOGLE_GEMINI_API_KEY is not set in .env.local'
      })
    }

    const genAI = new GoogleGenerativeAI(apiKey)
    const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' })
    const result = await model.generateContent('Say "API test successful"')
    const response = await result.response
    const text = response.text()
    
    res.json({
      success: true,
      message: 'Gemini API key is valid and working!',
      response: text,
      apiKeyPrefix: apiKey.substring(0, 10) + '...'
    })
  } catch (error: any) {
    res.status(500).json({
      error: 'Gemini API call failed',
      message: error.message,
      details: error.toString(),
      hint: 'Check if the API key is valid at https://makersuite.google.com/app/apikey'
    })
  }
})

// Error handling middleware - must be after routes
app.use((err: any, req: Request, res: Response, next: NextFunction) => {
  // Check if it's a JSON parsing error from express.json()
  // Express adds 'status' and 'body' properties to SyntaxError for JSON parsing errors
  if (err instanceof SyntaxError && (err as any).status === 400 && 'body' in err) {
    return res.status(400).json({
      error: 'Invalid JSON',
      message: 'Request body contains invalid JSON',
      details: err.message
    })
  }
  
  // Check if it's a JSON parsing error (Express 4.x format)
  if (err.type === 'entity.parse.failed' || (err instanceof SyntaxError && err.message.includes('JSON'))) {
    return res.status(400).json({
      error: 'Invalid JSON',
      message: 'Request body contains invalid JSON',
      details: err.message
    })
  }
  
  // Check if it's a multer error (file upload)
  if (err.name === 'MulterError') {
    return res.status(400).json({
      error: 'File upload error',
      message: err.message
    })
  }
  
  console.error('Error:', err)
  res.status(500).json({
    error: 'Internal server error',
    message: process.env.NODE_ENV === 'development' ? err.message : 'Something went wrong'
  })
})

// 404 handler
app.use((req: Request, res: Response) => {
  res.status(404).json({ error: 'Route not found' })
})

app.listen(PORT, () => {
  console.log(`🚀 MirrorMind Backend Server running on http://localhost:${PORT}`)
  console.log(`📝 Environment: ${process.env.NODE_ENV || 'development'}`)
})

