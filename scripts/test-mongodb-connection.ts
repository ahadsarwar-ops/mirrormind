import mongoose from 'mongoose'
import dotenv from 'dotenv'
import path from 'path'

// Load environment variables
dotenv.config({ path: path.join(process.cwd(), '.env.local') })

const MONGODB_URI = (process.env.MONGODB_URI || process.env.DATABASE_URL || '').trim()

console.log('🧪 MongoDB Connection Test Script')
console.log('=====================================\n')

if (!MONGODB_URI) {
  console.error('❌ MONGODB_URI not found in .env.local')
  process.exit(1)
}

// Parse connection string
const uriMatch = MONGODB_URI.match(/mongodb\+srv:\/\/([^:]+):([^@]+)@([^/]+)\/([^?]+)/)
if (!uriMatch) {
  console.error('❌ Invalid connection string format')
  process.exit(1)
}

const [, username, password, host, database] = uriMatch

console.log('📋 Connection Details:')
console.log(`  Username: ${username}`)
console.log(`  Password: ${password.substring(0, 4)}**** (hidden)`)
console.log(`  Host: ${host}`)
console.log(`  Database: ${database}`)
console.log('')

// Test connection
async function testConnection() {
  try {
    console.log('🔌 Attempting to connect to MongoDB...')
    
    const opts = {
      serverSelectionTimeoutMS: 10000,
      socketTimeoutMS: 45000,
      connectTimeoutMS: 10000,
    }

    await mongoose.connect(MONGODB_URI, opts)
    
    console.log('✅ MongoDB connected successfully!')
    console.log(`📊 Database: ${mongoose.connection.db?.databaseName}`)
    console.log(`🔌 Connection state: ${mongoose.connection.readyState}`)
    
    // Test write permissions
    const db = mongoose.connection.db
    if (db) {
      console.log('\n🧪 Testing write permissions...')
      const testCollection = db.collection('_connection_test')
      
      const testDoc = { test: true, timestamp: new Date() }
      const insertResult = await testCollection.insertOne(testDoc)
      console.log('✅ Write test: Insert successful')
      
      await testCollection.deleteOne({ _id: insertResult.insertedId })
      console.log('✅ Write test: Delete successful')
      console.log('✅ Write permissions verified!')
      
      // List collections
      const collections = await db.listCollections().toArray()
      console.log(`\n📊 Existing collections: ${collections.map((c: any) => c.name).join(', ') || 'none'}`)
    }
    
    console.log('\n✅ All tests passed! Connection is working correctly.')
    process.exit(0)
    
  } catch (error: any) {
    console.error('\n❌ Connection test failed!')
    console.error(`Error: ${error.message}`)
    console.error(`Error name: ${error.name}`)
    console.error(`Error code: ${error.code}`)
    
    if (error.message?.includes('authentication') || error.message?.includes('bad auth')) {
      console.error('\n🔧 AUTHENTICATION ERROR FIX:')
      console.error('The password in MongoDB Atlas does NOT match your .env.local file!')
      console.error('')
      console.error('OPTION 1: Reset Password in MongoDB Atlas')
      console.error(`1. Go to MongoDB Atlas → Database Access`)
      console.error(`2. Find user: ${username}`)
      console.error(`3. Edit → Edit Password`)
      console.error(`4. Set password to EXACTLY: ${password}`)
      console.error('   - No spaces before/after')
      console.error('   - Case-sensitive (must match exactly)')
      console.error(`5. Update User`)
      console.error('6. Wait 30 seconds')
      console.error('7. Run this test again: npm run test:db')
      console.error('')
      console.error('OPTION 2: Create New User (RECOMMENDED)')
      console.error('1. Database Access → Add New Database User')
      console.error('2. Username: mirrormind_user')
      console.error('3. Password: MirrorMind2024! (or any password - SAVE IT!)')
      console.error('4. Role: readWrite')
      console.error('5. Add User')
      console.error('6. Share new credentials - I will update .env.local')
      console.error('7. Run test again: npm run test:db')
    }
    
    if (error.code === 13 || error.message?.includes('not authorized')) {
      console.error('\n🔧 PERMISSION ERROR FIX:')
      console.error('1. Go to MongoDB Atlas → Database Access')
      console.error(`2. Find user: ${username}`)
      console.error('3. Edit → Verify role is "readWrite" or "readWriteAnyDatabase"')
    }
    
    if (error.code === 59 || error.message?.includes('command insert not found')) {
      console.error('\n🔧 DATABASE ERROR FIX:')
      console.error('1. Go to MongoDB Atlas → Browse Collections')
      console.error(`2. Create database: ${database}`)
      console.error('3. Create collection: users')
    }
    
    process.exit(1)
  }
}

testConnection()

