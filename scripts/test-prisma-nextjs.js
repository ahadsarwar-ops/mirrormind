// Test script to verify Prisma client works in Next.js context
const { PrismaClient } = require('@prisma/client')
const path = require('path')
require('dotenv').config({ path: path.join(__dirname, '../.env.local') })

async function testPrisma() {
  console.log('Testing Prisma client initialization...')
  console.log('DATABASE_URL:', process.env.DATABASE_URL)
  
  try {
    const prisma = new PrismaClient({
      log: ['error', 'warn'],
    })
    
    console.log('Prisma client created')
    console.log('Has user model?', typeof prisma.user !== 'undefined')
    
    // Test connection
    await prisma.$connect()
    console.log('✅ Connected to database')
    
    // Test query
    const userCount = await prisma.user.count()
    console.log(`✅ Users table accessible, count: ${userCount}`)
    
    await prisma.$disconnect()
    console.log('✅ Test completed successfully')
  } catch (error) {
    console.error('❌ Test failed:', error.message)
    console.error('Error code:', error.code)
    if (error.meta) {
      console.error('Error meta:', error.meta)
    }
    process.exit(1)
  }
}

testPrisma()

