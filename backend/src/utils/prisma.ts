import { PrismaClient } from '@prisma/client'
import path from 'path'
import fs from 'fs'

let prismaClient: PrismaClient | null = null

export function getPrismaClient(): PrismaClient | null {
  if (prismaClient) {
    return prismaClient
  }

  try {
    // Ensure DATABASE_URL is set
    if (!process.env.DATABASE_URL) {
      // Try to load from root .env.local
      // Try multiple possible paths
      const possibleRootPaths = [
        path.join(__dirname, '../..'), // From backend/dist/utils or backend/src/utils
        path.join(__dirname, '../../..'), // Fallback: go up 3 levels
        path.resolve(process.cwd(), '..'), // From backend/ to project root
        process.cwd(), // Current working directory (might be project root)
      ]
      
      let envPath = ''
      for (const rootPath of possibleRootPaths) {
        const testPath = path.join(rootPath, '.env.local')
        if (fs.existsSync(testPath)) {
          envPath = testPath
          break
        }
      }
      
      if (!envPath) {
        envPath = path.join(__dirname, '../../..', '.env.local') // Final fallback
      }
      try {
        const dotenv = require('dotenv')
        dotenv.config({ path: envPath })
      } catch (e) {
        console.warn('Could not load .env.local:', e)
      }
    }
    
    // Resolve DATABASE_URL to absolute path
    let databaseUrl = process.env.DATABASE_URL || ''
    
    if (!databaseUrl) {
      // Set default - use prisma/dev.db relative to project root
      const projectRoot = path.join(__dirname, '../../..')
      const dbPath = path.join(projectRoot, 'prisma', 'dev.db')
      databaseUrl = `file:${dbPath}`
    } else if (databaseUrl.startsWith('file:')) {
      // Resolve relative paths to absolute
      let dbPath = databaseUrl.replace('file:', '')
      
      // Normalize forward slashes to backslashes for Windows path checking
      const normalizedForCheck = dbPath.replace(/\//g, path.sep)
      
      // If it's a relative path or not recognized as absolute, resolve it relative to project root
      // Windows paths can start with C:/ or C:\ - check both
      const isAbsolute = path.isAbsolute(normalizedForCheck) || /^[A-Za-z]:[\/\\]/.test(dbPath)
      
      if (dbPath.startsWith('./') || !isAbsolute) {
        const projectRoot = path.join(__dirname, '../../..')
        dbPath = path.resolve(projectRoot, dbPath.replace(/\//g, path.sep))
      } else {
        // Already absolute, but normalize separators
        dbPath = normalizedForCheck
      }
      
      // For SQLite file:// URLs, use forward slashes
      const normalizedPath = dbPath.replace(/\\/g, '/')
      
      // Ensure the directory exists (use normalized path for file system)
      const dbDir = path.dirname(dbPath)
      if (!fs.existsSync(dbDir)) {
        fs.mkdirSync(dbDir, { recursive: true })
      }
      
      // Use normalized path for DATABASE_URL (SQLite expects forward slashes)
      databaseUrl = `file:${normalizedPath}`
    }
    
    // Set the resolved DATABASE_URL
    process.env.DATABASE_URL = databaseUrl
    
    console.log(`📦 Prisma DATABASE_URL: ${databaseUrl}`)
    
    // Verify the database file exists or can be created
    // Convert forward slashes to backslashes for Windows file system, but normalize first
    let dbPathForCheck = databaseUrl.replace('file:', '')
    // Normalize all separators to forward slashes first
    dbPathForCheck = dbPathForCheck.replace(/\\/g, '/')
    // Then convert to platform-specific separator
    dbPathForCheck = dbPathForCheck.replace(/\//g, path.sep)
    // Remove any double separators
    dbPathForCheck = dbPathForCheck.replace(new RegExp(`\\${path.sep}+`, 'g'), path.sep)
    
    if (!fs.existsSync(dbPathForCheck)) {
      console.warn(`⚠️ Database file does not exist: ${dbPathForCheck}`)
      console.warn(`⚠️ Expected path: ${dbPathForCheck}`)
      console.warn('⚠️ Run: npx prisma db push --schema=prisma/schema.prisma')
    } else {
      console.log(`✅ Database file found: ${dbPathForCheck}`)
    }
    
    // Initialize Prisma Client with minimal logging to avoid engine loading issues
    prismaClient = new PrismaClient({
      log: ['error'],
      errorFormat: 'minimal',
    })
    
    // Don't call $connect() immediately - let it connect lazily
    // This avoids the engine loading error on startup
    
    return prismaClient
  } catch (error: any) {
    console.error('Failed to initialize Prisma Client:', error)
    console.error('Error details:', error.message)
    return null
  }
}

export default getPrismaClient()


