// Test script to verify database and user creation
// Run with: npx tsx scripts/test-auth.ts

import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient({
  log: ['query', 'error', 'warn'],
})

async function testAuth() {
  try {
    console.log('🔍 Testing database connection...')
    await prisma.$connect()
    console.log('✅ Database connected')

    console.log('\n📊 Checking users in database...')
    const users = await prisma.user.findMany({
      select: {
        id: true,
        email: true,
        name: true,
        password: true,
      },
    })
    
    console.log(`Found ${users.length} users:`)
    users.forEach((user, index) => {
      console.log(`  ${index + 1}. Email: ${user.email}, Name: ${user.name || 'N/A'}, Has Password: ${!!user.password}`)
    })

    if (users.length === 0) {
      console.log('\n⚠️  No users found. Create an account first at /auth/signup')
      return
    }

    // Test password comparison for first user
    const testUser = users[0]
    if (testUser.password) {
      console.log(`\n🔐 Testing password comparison for: ${testUser.email}`)
      console.log('⚠️  Cannot test without knowing the actual password')
      console.log('   Make sure you use the exact password you used during signup')
    } else {
      console.log(`\n⚠️  User ${testUser.email} has no password (OAuth user)`)
    }

  } catch (error: any) {
    console.error('❌ Error:', error.message)
    console.error('Details:', error)
  } finally {
    await prisma.$disconnect()
  }
}

testAuth()

