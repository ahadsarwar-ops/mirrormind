import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function createDatabase() {
  try {
    console.log('Connecting to database...')
    await prisma.$connect()
    console.log('✅ Database connected!')
    
    // Try a simple query to ensure database is working
    const userCount = await prisma.user.count()
    console.log(`✅ Database is working! Found ${userCount} users.`)
    
    await prisma.$disconnect()
    console.log('✅ Disconnected')
  } catch (error: any) {
    console.error('❌ Error:', error.message)
    console.error('Details:', error)
    process.exit(1)
  }
}

createDatabase()

