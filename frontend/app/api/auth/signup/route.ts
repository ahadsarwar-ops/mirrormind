import { NextRequest, NextResponse } from 'next/server'
import connectDB from '@/lib/mongodb'
import { User } from '@/lib/models'
import bcrypt from 'bcryptjs'
import { z } from 'zod'
import mongoose from 'mongoose'

const signUpSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
  name: z.string().optional(),
})

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const validatedData = signUpSchema.parse(body)

    console.log('[Signup] Starting signup process for:', validatedData.email)
    
    try {
      await connectDB()
      console.log('[Signup] MongoDB connection established')
      console.log('[Signup] Mongoose connection state:', mongoose.connection.readyState)
      
      // Verify User model is available
      if (!User) {
        throw new Error('User model is not available')
      }
      console.log('[Signup] User model is available')
    } catch (connError: any) {
      console.error('[Signup] MongoDB connection failed:', connError)
      return NextResponse.json(
        { 
          error: 'Database connection failed', 
          details: connError.message || 'Could not connect to database',
        },
        { status: 503 }
      )
    }

    // Check if database is available
    try {
      console.log('[Signup] Attempting to create user:', validatedData.email)
      
      // Check if user already exists
      const existingUser = await User.findOne({ email: validatedData.email })

      if (existingUser) {
        console.log('[Signup] User already exists:', validatedData.email)
        return NextResponse.json(
          { error: 'User with this email already exists' },
          { status: 400 }
        )
      }

      // Hash password
      console.log('[Signup] Hashing password for:', validatedData.email)
      const hashedPassword = await bcrypt.hash(validatedData.password, 10)

      // Create user
      console.log('[Signup] Creating user:', validatedData.email)
      console.log('[Signup] Database name:', mongoose.connection.db?.databaseName)
      console.log('[Signup] Connection ready state:', mongoose.connection.readyState)
      
      // Verify database connection is ready
      if (mongoose.connection.readyState !== 1) {
        throw new Error('Database connection is not ready. State: ' + mongoose.connection.readyState)
      }
      
      // Ensure database exists by checking if we can access it
      const db = mongoose.connection.db
      if (!db) {
        throw new Error('Database object is null - connection may have failed')
      }
      
      // Try to create the user with better error handling
      let user
      try {
        user = await User.create({
          email: validatedData.email,
          name: validatedData.name,
          password: hashedPassword,
        })
      } catch (createError: any) {
        console.error('[Signup] User creation error:', createError)
        console.error('[Signup] Error code:', createError.code)
        console.error('[Signup] Error name:', createError.name)
        console.error('[Signup] Error message:', createError.message)
        console.error('[Signup] Error stack:', createError.stack)
        
        // Check for specific MongoDB errors
        if (createError.name === 'MongoServerError') {
          console.error('[Signup] MongoDB Server Error detected')
          console.error('[Signup] Error code:', createError.code)
          console.error('[Signup] Error codeName:', createError.codeName)
          console.error('[Signup] Error details:', JSON.stringify({
            code: createError.code,
            codeName: createError.codeName,
            message: createError.message,
            errmsg: createError.errmsg
          }, null, 2))
          
          // Error code 13 = Unauthorized (permission denied)
          if (createError.code === 13 || createError.codeName === 'Unauthorized') {
            throw new Error('Database permission denied (Error 13). Please verify: 1) User "user_03" has "readWrite" role in MongoDB Atlas → Database Access, 2) Your IP address is whitelisted in MongoDB Atlas → Network Access (try "Allow Access from Anywhere" for development)')
          }
          
          // Error code 59 = Command not found (database doesn't exist)
          if (createError.code === 59 || createError.message?.includes('command insert not found')) {
            throw new Error('Database does not exist (Error 59). Please create the database "mirrormind" in MongoDB Atlas → Browse Collections → Create Database')
          }
          
          // Generic insert/permission errors
          if (createError.message?.includes('insert') || createError.message?.includes('not authorized') || createError.message?.includes('unauthorized')) {
            throw new Error('Database write permission denied. Please check: 1) User "user_03" has readWrite role, 2) IP is whitelisted, 3) Database exists in MongoDB Atlas')
          }
        }
        
        if (createError.code === 11000) {
          throw new Error('User with this email already exists')
        }
        
        // Re-throw with more context
        throw createError
      }

      console.log('[Signup] User created successfully:', user.email)

      return NextResponse.json({
        success: true,
        user: {
          id: user._id.toString(),
          email: user.email,
          name: user.name,
        },
      })
    } catch (dbError: any) {
      console.error('[Signup] Database error:', dbError)
      console.error('[Signup] Error details:', {
        message: dbError.message,
        name: dbError.name,
        code: dbError.code,
        stack: dbError.stack,
      })
      
      throw dbError
    }
  } catch (error: any) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Validation error', details: error.errors.map(e => `${e.path.join('.')}: ${e.message}`).join(', ') },
        { status: 400 }
      )
    }

    console.error('[Signup] Sign up error:', error)
    console.error('[Signup] Error type:', typeof error)
    console.error('[Signup] Error keys:', Object.keys(error))
    try {
      console.error('[Signup] Full error object:', JSON.stringify(error, Object.getOwnPropertyNames(error), 2))
    } catch (stringifyError) {
      console.error('[Signup] Could not stringify error:', stringifyError)
    }
    
    // Return detailed error information for debugging
    const errorResponse: any = {
      error: 'Failed to create account',
      details: error.message || 'Unknown error occurred. Please try again.',
    }
    
    if (error.name) errorResponse.errorName = error.name
    if (error.code) errorResponse.errorCode = error.code
    if (error.stack) errorResponse.stack = error.stack.split('\n').slice(0, 5).join('\n') // First 5 lines of stack
    
    console.error('[Signup] Returning error response:', errorResponse)
    
    return NextResponse.json(errorResponse, { status: 500 })
  }
}

