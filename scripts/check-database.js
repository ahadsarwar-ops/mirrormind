const { PrismaClient } = require('@prisma/client')
const path = require('path')
require('dotenv').config({ path: path.join(__dirname, '../.env.local') })

async function checkDatabase() {
  const prisma = new PrismaClient()
  
  try {
    console.log('Checking database connection...')
    console.log('DATABASE_URL:', process.env.DATABASE_URL)
    
    // Try to query users table
    const userCount = await prisma.user.count()
    console.log(`✅ Users table exists! Count: ${userCount}`)
    
    // Try to get table structure
    const result = await prisma.$queryRaw`SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%' AND name NOT LIKE '_prisma_%'`
    console.log('\nTables in database:')
    console.log(result)
    
  } catch (error) {
    console.error('❌ Error:', error.message)
    console.error('Code:', error.code)
    if (error.meta) {
      console.error('Meta:', error.meta)
    }
  } finally {
    await prisma.$disconnect()
  }
}

checkDatabase()

