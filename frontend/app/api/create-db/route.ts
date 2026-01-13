import { NextRequest, NextResponse } from 'next/server'
import connectDB from '@/lib/mongodb'
import mongoose from 'mongoose'

/**
 * API route to create database and verify setup
 * Call this once: GET /api/create-db
 */
export async function GET(request: NextRequest) {
  try {
    console.log('🔌 Creating/verifying database...')
    await connectDB()
    
    const db = mongoose.connection.db
    if (!db) {
      return NextResponse.json(
        { error: 'Database connection failed' },
        { status: 500 }
      )
    }
    
    console.log('📊 Database:', db.databaseName)
    
    // Try to create a collection to ensure database exists
    try {
      // Create a test collection with a document
      const testCollection = db.collection('_database_init')
      await testCollection.insertOne({ 
        initialized: true,
        timestamp: new Date(),
        message: 'Database initialized successfully'
      })
      
      // List all collections
      const collections = await db.listCollections().toArray()
      
      // Delete the test document but keep the collection
      await testCollection.deleteOne({ initialized: true })
      
      return NextResponse.json({
        success: true,
        message: 'Database created and verified successfully',
        database: db.databaseName,
        collections: collections.map((c: any) => c.name),
        writePermissions: 'verified'
      })
    } catch (writeError: any) {
      console.error('❌ Database creation failed:', writeError)
      
      // Provide specific guidance based on error
      let solution = 'Unknown error'
      if (writeError.code === 59 || writeError.message?.includes('command insert not found')) {
        solution = `
MANUAL FIX REQUIRED:
1. Go to MongoDB Atlas: https://cloud.mongodb.com
2. Click "Browse Collections" in your cluster
3. Click "Create Database"
4. Database Name: mirrormind
5. Collection Name: users (or any name)
6. Click "Create"
7. Then try again

The database must exist before you can insert documents.
        `.trim()
      }
      
      return NextResponse.json({
        success: false,
        error: 'Database creation failed',
        details: writeError.message,
        errorName: writeError.name,
        errorCode: writeError.code,
        solution: solution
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


