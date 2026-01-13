import { NextRequest, NextResponse } from 'next/server'
import connectDB from '@/lib/mongodb'
import { User } from '@/lib/models'
import mongoose from 'mongoose'

/**
 * API route to initialize database
 * Call this once: GET /api/init-db
 */
export async function GET(request: NextRequest) {
  try {
    console.log('🔌 Initializing database...')
    await connectDB()
    
    const db = mongoose.connection.db
    if (!db) {
      return NextResponse.json(
        { error: 'Database connection failed' },
        { status: 500 }
      )
    }
    
    console.log('📊 Database:', db.databaseName)
    
    // List existing collections
    const collections = await db.listCollections().toArray()
    console.log('📊 Existing collections:', collections.map((c: any) => c.name).join(', ') || 'none')
    
    // Try to create a test document to verify write permissions
    try {
      const testCollection = db.collection('_init_test')
      await testCollection.insertOne({ 
        test: true, 
        timestamp: new Date(),
        message: 'Database initialization test'
      })
      await testCollection.deleteOne({ test: true })
      
      return NextResponse.json({
        success: true,
        message: 'Database initialized successfully',
        database: db.databaseName,
        collections: collections.map((c: any) => c.name),
        writePermissions: 'verified'
      })
    } catch (writeError: any) {
      console.error('❌ Write test failed:', writeError)
      
      return NextResponse.json({
        success: false,
        error: 'Write permissions test failed',
        details: writeError.message,
        errorName: writeError.name,
        errorCode: writeError.code,
        suggestions: [
          'Verify database user has "readWrite" role',
          'Check IP whitelist in MongoDB Atlas',
          'Ensure database exists (create it manually if needed)',
          'Try creating a collection manually in MongoDB Atlas'
        ]
      }, { status: 500 })
    }
  } catch (error: any) {
    console.error('❌ Database initialization error:', error)
    
    return NextResponse.json({
      success: false,
      error: 'Database initialization failed',
      details: error.message,
      errorName: error.name,
      errorCode: error.code
    }, { status: 500 })
  }
}


