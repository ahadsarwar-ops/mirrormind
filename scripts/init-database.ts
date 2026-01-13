/**
 * Script to initialize MongoDB database
 * Run this once to create the database and verify permissions
 */

import mongoose from 'mongoose'
import connectDB from '../lib/mongodb'
import { User } from '../lib/models'

async function initDatabase() {
  try {
    console.log('🔌 Connecting to MongoDB...')
    await connectDB()
    
    console.log('📊 Database:', mongoose.connection.db?.databaseName)
    console.log('🔌 Connection state:', mongoose.connection.readyState)
    
    // Try to create a test user to verify write permissions
    console.log('\n🧪 Testing write permissions...')
    
    const testEmail = `test_${Date.now()}@example.com`
    const testUser = await User.create({
      email: testEmail,
      name: 'Test User',
      password: 'test_password_hash',
    })
    
    console.log('✅ Write test successful! User created:', testUser._id.toString())
    
    // Clean up test user
    await User.deleteOne({ _id: testUser._id })
    console.log('✅ Test user cleaned up')
    
    console.log('\n✅ Database initialization successful!')
    console.log('✅ Write permissions verified')
    console.log('✅ You can now use the application')
    
    process.exit(0)
  } catch (error: any) {
    console.error('\n❌ Database initialization failed:')
    console.error('Error:', error.message)
    console.error('Error name:', error.name)
    console.error('Error code:', error.code)
    
    if (error.message?.includes('insert') || error.message?.includes('command insert not found')) {
      console.error('\n💡 Possible solutions:')
      console.error('1. Verify database user has "readWrite" role in MongoDB Atlas')
      console.error('2. Check that your IP address is whitelisted in MongoDB Atlas')
      console.error('3. Ensure the database name "mirrormind" exists (create a collection manually if needed)')
      console.error('4. Try creating a collection manually in MongoDB Atlas Compass or web interface')
    }
    
    process.exit(1)
  }
}

initDatabase()


