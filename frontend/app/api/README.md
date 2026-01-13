// Backend API Index - All API routes summary

/**
 * BACKEND API ROUTES
 * 
 * All APIs are server-side routes located in /app/api/
 * These handle backend logic, database operations, and external integrations
 */

// ============================================
// AUTHENTICATION APIs
// ============================================

/**
 * POST /api/auth/signup
 * - User registration
 * - Validates input, hashes password, creates user
 * - Returns: { success: true, user: {...} }
 */

/**
 * GET/POST /api/auth/[...nextauth]
 * - NextAuth authentication handler
 * - Handles: sign in, sign out, OAuth callbacks
 * - Supports: Email/Password, Google OAuth
 */

// ============================================
// IMAGE & ANALYSIS APIs
// ============================================

/**
 * POST /api/upload
 * - Upload selfie image
 * - Validates file type/size
 * - Saves to S3 or local storage
 * - Returns: { success: true, imageUrl: "..." }
 */

/**
 * POST /api/analyze
 * - AI-powered skin analysis
 * - Uses Replicate API for image analysis
 * - Falls back to mock data if Replicate unavailable
 * - Returns: { success: true, analysis: {...} }
 */

/**
 * POST /api/explain
 * - Generate AI explanations
 * - Uses Gemini 2.5 (primary) or GPT-4 (fallback)
 * - Returns: { success: true, explanation: "...", provider: "gemini" }
 */

/**
 * POST /api/analyses
 * - Save analysis to database
 * - Requires authentication
 * - Returns: { success: true, analysis: {...} }
 */

/**
 * GET /api/analyses
 * - Get user's analysis history
 * - Requires authentication
 * - Returns: { success: true, analyses: [...] }
 */

// ============================================
// PRODUCT APIs
// ============================================

/**
 * GET /api/products
 * - Get product recommendations
 * - Query params: category, skinType, retailer
 * - Integrates with Amazon/Sephora APIs
 * - Returns: { success: true, products: [...] }
 */

/**
 * POST /api/products
 * - Save product to favorites
 * - Requires authentication
 * - Returns: { success: true, product: {...} }
 */

// ============================================
// CHALLENGE APIs
// ============================================

/**
 * POST /api/challenge
 * - Start new 7-day challenge
 * - Requires authentication
 * - Returns: { success: true, challenge: {...} }
 */

/**
 * GET /api/challenge
 * - Get active challenge
 * - Requires authentication
 * - Returns: { success: true, challenge: {...} }
 */

/**
 * PATCH /api/challenge
 * - Update challenge progress
 * - Requires authentication
 * - Returns: { success: true, challenge: {...} }
 */

// ============================================
// DASHBOARD API
// ============================================

/**
 * GET /api/dashboard
 * - Get user dashboard statistics
 * - Requires authentication
 * - Returns: { success: true, stats: {...}, recentAnalyses: [...], ... }
 */

// ============================================
// BACKEND INTEGRATIONS
// ============================================

/**
 * External APIs Used:
 * - Replicate API: Image analysis
 * - Google Gemini 2.5: Natural language explanations
 * - OpenAI GPT-4: Fallback explanations
 * - Amazon Product Advertising API: Product data
 * - Sephora API: Beauty product data
 * 
 * Database:
 * - Prisma ORM with SQLite/PostgreSQL
 * - Models: User, Analysis, Challenge, SavedProduct, etc.
 * 
 * Authentication:
 * - NextAuth.js with JWT sessions
 * - Email/Password and Google OAuth
 */

export {}

