import mongoose from 'mongoose'
import path from 'path'
import dotenv from 'dotenv'
import fs from 'fs'

// Load environment variables from root .env.local
// Try multiple possible paths to handle both development and production
const possibleRootPaths = [
  path.join(__dirname, '../..'), // From backend/dist/utils or backend/src/utils
  path.join(__dirname, '../../..'), // Fallback: go up 3 levels
  path.resolve(process.cwd(), '..'), // From backend/ to project root
  process.cwd(), // Current working directory (might be project root)
]

let envPath = ''
for (const rootPath of possibleRootPaths) {
  const testPath = path.join(rootPath, '.env.local')
  if (fs.existsSync(testPath)) {
    envPath = testPath
    break
  }
}

if (!envPath) {
  envPath = path.join(__dirname, '../../..', '.env.local') // Final fallback
}

dotenv.config({ path: envPath })

// Also load from backend/.env if it exists
dotenv.config({ path: path.join(__dirname, '../.env') })

// Helper function to properly encode MongoDB connection string
function encodeMongoDBURI(uri: string): string {
  try {
    // Check if it's a mongodb+srv:// or mongodb:// connection string
    if (uri.startsWith('mongodb+srv://') || uri.startsWith('mongodb://')) {
      // Extract parts of the connection string
      const parts = uri.match(/^(mongodb\+?srv?:\/\/)([^:]+):([^@]+)@(.+)$/)
      
      if (parts) {
        const protocol = parts[1]
        const username = encodeURIComponent(parts[2])
        const password = encodeURIComponent(parts[3])
        const rest = parts[4]
        
        // Reconstruct with encoded username and password
        return `${protocol}${username}:${password}@${rest}`
      }
    }
    
    // If parsing fails, return original URI
    return uri
  } catch (error) {
    console.warn('⚠️ Failed to encode MongoDB URI, using original:', error)
    return uri
  }
}

let MONGODB_URI = (process.env.MONGODB_URI || process.env.DATABASE_URL || '').trim()

if (!MONGODB_URI) {
  console.warn('⚠️ MONGODB_URI not found in environment variables')
}

// Validate connection string format
if (MONGODB_URI && !MONGODB_URI.startsWith('mongodb://') && !MONGODB_URI.startsWith('mongodb+srv://')) {
  console.warn('⚠️ Invalid MongoDB connection string format')
  console.warn('Connection string should start with mongodb:// or mongodb+srv://')
}

// Encode the URI to handle special characters in username/password
if (MONGODB_URI) {
  MONGODB_URI = encodeMongoDBURI(MONGODB_URI)
}

if (MONGODB_URI) {
  console.log('🔗 MongoDB URI found (Backend):', MONGODB_URI.replace(/:[^:@]+@/, ':****@'))
  console.log('🔗 Hostname:', MONGODB_URI.match(/@([^/]+)/)?.[1] || 'unknown')
}

interface MongooseCache {
  conn: typeof mongoose | null
  promise: Promise<typeof mongoose> | null
}

declare global {
  var mongoose: MongooseCache | undefined
}

let cached: MongooseCache = global.mongoose || { conn: null, promise: null }

if (!global.mongoose) {
  global.mongoose = cached
}

async function connectDB(): Promise<typeof mongoose> {
  if (cached.conn) {
    console.log('✅ Using cached MongoDB connection (Backend)')
    return cached.conn
  }

  if (!cached.promise) {
    if (!MONGODB_URI) {
      throw new Error('MONGODB_URI is not defined. Please set it in .env.local')
    }

    const opts = {
      bufferCommands: false,
      serverSelectionTimeoutMS: 30000, // Increased from 10s to 30s for DNS resolution
      socketTimeoutMS: 45000,
      connectTimeoutMS: 30000, // Increased from 10s to 30s for connection
      maxPoolSize: 10,
      minPoolSize: 1,
      maxIdleTimeMS: 30000,
      retryWrites: true,
      retryReads: true,
    }

    console.log('🔌 Attempting to connect to MongoDB (Backend)...')
    console.log('🔗 Connection string (masked):', MONGODB_URI.replace(/:[^:@]+@/, ':****@'))

    cached.promise = mongoose.connect(MONGODB_URI, opts).then((mongooseConnection) => {
      console.log('✅ MongoDB connected successfully (Backend)')
      console.log('📊 Database:', mongooseConnection.connection.db?.databaseName)
      console.log('🔌 Connection state:', mongooseConnection.connection.readyState)
      return mongooseConnection
    }).catch((error: any) => {
      console.error('❌ MongoDB connection error (Backend):', error)
      console.error('❌ Error name:', error.name)
      console.error('❌ Error message:', error.message)
      console.error('❌ Error code:', error.code)
      if (error.message?.includes('authentication') || error.message?.includes('bad auth') || error.message?.includes('Authentication failed')) {
        console.error('\n❌ MONGODB AUTHENTICATION FAILED (Backend)')
        console.error('❌ Error:', error.message)
        console.error('\n📋 TROUBLESHOOTING STEPS:')
        console.error('   1. Verify your MongoDB Atlas credentials:')
        console.error('      → Go to: https://cloud.mongodb.com')
        console.error('      → Navigate to: Database Access')
        console.error('      → Check username and password')
        console.error('\n   2. If password contains special characters, they need URL encoding:')
        console.error('      → Special chars: @ # $ % & + = ? / \\')
        console.error('      → Example: Password@123 → Password%40123')
        console.error('      → The code now auto-encodes passwords, but verify your .env.local')
        console.error('\n   3. Reset database user password if needed:')
        console.error('      → Database Access → Edit User → Change Password')
        console.error('      → Use a password without special characters for easier setup')
        console.error('\n   4. Verify connection string format in .env.local:')
        console.error('      → Format: mongodb+srv://USERNAME:PASSWORD@cluster.mongodb.net/DATABASE')
        console.error('      → Make sure there are no extra spaces or quotes')
        console.error('\n   5. Check IP Whitelist:')
        console.error('      → Network Access → Add IP Address')
        console.error('      → Add 0.0.0.0/0 for development (allows all IPs)')
        console.error('      → Or add your specific IP address')
        console.error('\n   6. Verify database user has proper roles:')
        console.error('      → Database Access → Edit User')
        console.error('      → Ensure user has "Atlas admin" or "readWrite" role')
        console.error('\n💡 Quick Fix: Create a new database user with a simple password (no special chars)')
      }
      if (error.message?.includes('ENOTFOUND') || error.message?.includes('getaddrinfo') || error.message?.includes('querySrv') || error.code === 'ETIMEOUT') {
        console.error('❌ DNS resolution failed or timed out - check network/DNS settings')
        console.error('❌ Hostname:', MONGODB_URI.match(/@([^/]+)/)?.[1])
        console.error('\n📋 DNS TIMEOUT TROUBLESHOOTING:')
        console.error('   1. Check your internet connection')
        console.error('   2. Try flushing DNS cache:')
        console.error('      → Windows: ipconfig /flushdns')
        console.error('      → Mac/Linux: sudo dscacheutil -flushcache')
        console.error('   3. Check if MongoDB Atlas is accessible:')
        console.error('      → Try accessing: https://cloud.mongodb.com')
        console.error('   4. Check firewall/antivirus settings')
        console.error('      → Ensure port 27017 is not blocked')
        console.error('   5. Try using a different DNS server (e.g., 8.8.8.8)')
        console.error('   6. If using VPN, try disconnecting and reconnecting')
        console.error('\n💡 The connection will retry automatically on next request')
      }
      if (error.message?.includes('timeout') && !error.message?.includes('querySrv')) {
        console.error('❌ Connection timeout - check network/firewall settings')
        console.error('   → Increased timeout to 30 seconds')
        console.error('   → If issue persists, check MongoDB Atlas network access')
      }
      cached.promise = null
      throw error
    })
  }

  try {
    cached.conn = await cached.promise
  } catch (e) {
    cached.promise = null
    throw e
  }

  return cached.conn
}

export default connectDB

