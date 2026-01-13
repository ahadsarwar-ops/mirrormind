import { PrismaClient } from '@prisma/client'
import * as fs from 'fs'
import * as path from 'path'

const prisma = new PrismaClient()

async function ensureDatabase() {
  try {
    const dbPath = path.resolve('./dev.db')
    console.log('Database path:', dbPath)
    
    // Connect to database (this should create the file)
    await prisma.$connect()
    console.log('✅ Connected to database')
    
    // Try to create a test user to ensure database is writable
    try {
      const testUser = await prisma.user.create({
        data: {
          email: 'test@example.com',
          password: 'test123',
          name: 'Test User',
        },
      })
      console.log('✅ Test user created:', testUser.email)
      
      // Delete test user
      await prisma.user.delete({
        where: { id: testUser.id },
      })
      console.log('✅ Test user deleted')
    } catch (e: any) {
      if (e.code === 'P2002') {
        // User already exists, that's fine
        console.log('ℹ️  Test user already exists')
      } else {
        throw e
      }
    }
    
    // Check if file exists now
    if (fs.existsSync(dbPath)) {
      const stats = fs.statSync(dbPath)
      console.log('✅ Database file exists!')
      console.log('   Size:', stats.size, 'bytes')
      console.log('   Created:', stats.birthtime)
    } else {
      console.log('⚠️  Database file not found, but connection works (might be in-memory)')
    }
    
    await prisma.$disconnect()
    console.log('✅ Disconnected')
  } catch (error: any) {
    console.error('❌ Error:', error.message)
    console.error('Details:', error)
    process.exit(1)
  }
}

ensureDatabase()

