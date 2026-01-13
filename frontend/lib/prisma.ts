import { PrismaClient } from '@prisma/client'
import path from 'path'
import fs from 'fs'

let prisma: PrismaClient

declare global {
  var __prisma: PrismaClient | undefined
}

function getDatabaseUrl(): string {
  // If DATABASE_URL is already set and absolute, use it
  if (process.env.DATABASE_URL && process.env.DATABASE_URL.startsWith('file:')) {
    let dbPath = process.env.DATABASE_URL.replace('file:', '')
    
    // Normalize path separators
    const normalizedForCheck = dbPath.replace(/\//g, path.sep)
    const isAbsolute = path.isAbsolute(normalizedForCheck) || /^[A-Za-z]:[\/\\]/.test(dbPath)
    
    // If relative, resolve to absolute path (from project root, not frontend dir)
    if (dbPath.startsWith('./') || !isAbsolute) {
      const projectRoot = path.resolve(process.cwd(), '..')
      dbPath = path.resolve(projectRoot, dbPath.replace(/\//g, path.sep))
    } else {
      dbPath = normalizedForCheck
    }
    
    // Ensure directory exists
    const dbDir = path.dirname(dbPath)
    if (!fs.existsSync(dbDir)) {
      fs.mkdirSync(dbDir, { recursive: true })
    }
    
    // Use forward slashes for SQLite URL
    const normalizedPath = dbPath.replace(/\\/g, '/')
    return `file:${normalizedPath}`
  }
  
  // Default: use prisma/dev.db relative to project root (parent directory)
  const projectRoot = path.resolve(process.cwd(), '..')
  const dbPath = path.join(projectRoot, 'prisma', 'dev.db')
  const normalizedPath = dbPath.replace(/\\/g, '/')
  return `file:${normalizedPath}`
}

if (process.env.NODE_ENV === 'production') {
  const databaseUrl = getDatabaseUrl()
  process.env.DATABASE_URL = databaseUrl
  console.log(`📦 Prisma DATABASE_URL: ${databaseUrl}`)
  
  prisma = new PrismaClient({
    log: ['error'],
  })
} else {
  if (!global.__prisma) {
    try {
      const databaseUrl = getDatabaseUrl()
      process.env.DATABASE_URL = databaseUrl
      console.log(`📦 Prisma DATABASE_URL: ${databaseUrl}`)
      
      // Verify database file exists
      const dbPath = databaseUrl.replace('file:', '').replace(/\//g, path.sep)
      if (!fs.existsSync(dbPath)) {
        console.warn(`⚠️ Database file does not exist: ${dbPath}`)
        console.warn('⚠️ Run: npx prisma migrate dev')
      } else {
        console.log(`✅ Database file found: ${dbPath}`)
      }
      
      global.__prisma = new PrismaClient({
        log: process.env.NODE_ENV === 'development' ? ['error', 'warn'] : ['error'],
      })
      
      // Test connection - but don't block initialization
      global.__prisma.$connect()
        .then(() => {
          console.log('✅ Prisma client connected successfully')
        })
        .catch((err: any) => {
          console.error('❌ Prisma connection error:', err)
          console.error('This may indicate the Prisma client needs regeneration')
        })
    } catch (error: any) {
      console.error('Failed to initialize Prisma Client:', error)
      console.error('Error details:', error.message)
      // Create a mock object that will fail gracefully
      global.__prisma = {} as PrismaClient
    }
  }
  prisma = global.__prisma
}

export default prisma

