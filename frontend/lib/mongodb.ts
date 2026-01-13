import mongoose from 'mongoose'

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
  console.error('❌ MONGODB_URI is not defined in environment variables')
  console.error('Please set MONGODB_URI or DATABASE_URL in .env.local')
  throw new Error('Please define the MONGODB_URI environment variable inside .env.local')
}

// Validate connection string format
if (!MONGODB_URI.startsWith('mongodb://') && !MONGODB_URI.startsWith('mongodb+srv://')) {
  console.error('❌ Invalid MongoDB connection string format')
  console.error('Connection string should start with mongodb:// or mongodb+srv://')
  throw new Error('Invalid MongoDB connection string format')
}

// Encode the URI to handle special characters in username/password
MONGODB_URI = encodeMongoDBURI(MONGODB_URI)

console.log('🔗 MongoDB URI found:', MONGODB_URI.replace(/:[^:@]+@/, ':****@')) // Hide password in logs
console.log('🔗 Hostname:', MONGODB_URI.match(/@([^/]+)/)?.[1] || 'unknown')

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
    console.log('✅ Using cached MongoDB connection')
    return cached.conn
  }

  if (!cached.promise) {
    const opts = {
      bufferCommands: false,
      serverSelectionTimeoutMS: 30000, // Increased from 10s to 30s for DNS resolution
      socketTimeoutMS: 45000, // Close sockets after 45s of inactivity
      connectTimeoutMS: 30000, // Increased from 10s to 30s for connection
      maxPoolSize: 10, // Maintain up to 10 socket connections
      minPoolSize: 1, // Maintain at least 1 socket connection
      maxIdleTimeMS: 30000, // Close connections after 30s of inactivity
      retryWrites: true,
      retryReads: true,
      // Ensure we're using the correct database
      // Extract database name from connection string (after the last / and before ?)
      dbName: (() => {
        const match = MONGODB_URI.match(/mongodb\+srv:\/\/[^/]+\/([^?]+)/) || MONGODB_URI.match(/mongodb:\/\/[^/]+\/([^?]+)/)
        return match ? match[1] : undefined
      })(),
    }

    console.log('🔌 Attempting to connect to MongoDB...')
    console.log('🔗 Connection string (masked):', MONGODB_URI.replace(/:[^:@]+@/, ':****@'))
    console.log('🔗 Database name:', opts.dbName || 'default')

    cached.promise = mongoose.connect(MONGODB_URI, opts).then(async (mongoose) => {
      console.log('✅ MongoDB connected successfully')
      console.log('📊 Database:', mongoose.connection.db?.databaseName)
      console.log('🔌 Connection state:', mongoose.connection.readyState)
      console.log('📊 Host:', mongoose.connection.host)
      console.log('📊 Port:', mongoose.connection.port)
      
      // Verify database exists and is accessible
      try {
        const db = mongoose.connection.db
        if (!db) {
          throw new Error('Database object is null')
        }
        
        // List collections to verify database access
        const collections = await db.listCollections().toArray()
        console.log('📊 Existing collections:', collections.map((c: any) => c.name).join(', ') || 'none')
        
        // Ensure database exists by creating a collection if none exist
        // MongoDB Atlas requires at least one collection to exist
        if (collections.length === 0) {
          console.log('📊 No collections found - database will be created on first insert')
        }
        
        // Test write permissions by attempting a simple operation
        try {
          const testCollection = db.collection('_test_write_permissions')
          const testDoc = { test: true, timestamp: new Date() }
          
          // Try insert with explicit error handling
          let insertResult
          try {
            insertResult = await testCollection.insertOne(testDoc)
            console.log('✅ Write test: Insert successful, _id:', insertResult.insertedId)
          } catch (insertError: any) {
            // If insert fails with code 59, database likely doesn't exist
            if (insertError.code === 59 || insertError.message?.includes('command insert not found')) {
              console.error('\n❌ Database does not exist!')
              console.error('❌ MongoDB Atlas requires you to create the database manually.')
              console.error('❌ Solution:')
              console.error('   1. Go to MongoDB Atlas → Browse Collections')
              console.error('   2. Click "Create Database"')
              console.error('   3. Database Name: mirrormind')
              console.error('   4. Collection Name: users (or any name)')
              console.error('   5. Click "Create"')
              console.error('   6. Then restart your server')
              throw insertError
            }
            throw insertError
          }
          
          await testCollection.deleteOne({ _id: insertResult.insertedId })
          console.log('✅ Write test: Delete successful')
          console.log('✅ Write permissions verified')
        } catch (writeError: any) {
          console.error('❌ Write permissions test failed:', writeError.message)
          console.error('❌ Error name:', writeError.name)
          console.error('❌ Error code:', writeError.code)
          
          if (writeError.code === 59 || writeError.message?.includes('insert') || writeError.message?.includes('command insert not found')) {
            console.error('\n❌ INSERT command not found (Error Code 59)')
            console.error('❌ This usually means the database does not exist.')
            console.error('❌ MongoDB Atlas does NOT auto-create databases.')
            console.error('\n📋 MANUAL FIX REQUIRED:')
            console.error('   1. Go to: https://cloud.mongodb.com')
            console.error('   2. Click "Browse Collections" in your cluster')
            console.error('   3. Click "Create Database" button')
            console.error('   4. Database Name: mirrormind')
            console.error('   5. Collection Name: users (or any name)')
            console.error('   6. Click "Create"')
            console.error('   7. Restart your Next.js server')
            console.error('\n   OR visit: http://localhost:3000/api/create-db')
          }
          // Don't throw - let the actual operation show the error
        }
      } catch (permError: any) {
        console.error('❌ Database access error:', permError.message)
        console.error('❌ Error name:', permError.name)
        console.error('❌ Error code:', permError.code)
      }
      
      return mongoose
    }).catch((error) => {
      console.error('❌ MongoDB connection error:', error)
      console.error('❌ Error name:', error.name)
      console.error('❌ Error message:', error.message)
      console.error('❌ Error code:', error.code)
      if (error.message?.includes('authentication') || error.message?.includes('bad auth') || error.message?.includes('Authentication failed')) {
        console.error('\n❌ MONGODB AUTHENTICATION FAILED')
        console.error('❌ Error:', error.message)
        console.error('\n📋 TROUBLESHOOTING STEPS:')
        console.error('   1. Verify your MongoDB Atlas credentials:')
        console.error('      → Go to: https://cloud.mongodb.com')
        console.error('      → Navigate to: Database Access')
        console.error('      → Check username and password')
        console.error('\n   2. If password contains special characters, they need URL encoding:')
        console.error('      → Special chars: @ # $ % & + = ? / \\')
        console.error('      → Example: Password@123 → Password%40123')
        console.error('      → Use: encodeURIComponent(password)')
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
      if (error.message?.includes('timeout') || error.message?.includes('server selection')) {
        if (!error.message?.includes('querySrv')) {
          console.error('❌ Connection timeout - IP address likely not whitelisted')
          console.error('\n📋 FIX IP WHITELIST ERROR:')
          console.error('   1. Go to: https://cloud.mongodb.com')
          console.error('   2. Click "Network Access" in left sidebar')
          console.error('   3. Click "Add IP Address"')
          console.error('   4. For development: Click "Allow Access from Anywhere" (adds 0.0.0.0/0)')
          console.error('   5. Or add your specific IP: https://api.ipify.org')
          console.error('   6. Wait 1-2 minutes for changes to apply')
          console.error('   7. Restart your server')
          console.error('\n💡 Quick check your IP:')
          console.error('   PowerShell: (Invoke-WebRequest -Uri "https://api.ipify.org").Content')
          console.error('   Browser: https://api.ipify.org')
        } else {
          console.error('   → Increased timeout to 30 seconds')
          console.error('   → If issue persists, check MongoDB Atlas network access')
        }
      }
      if (error.message?.includes('IP') || error.message?.includes('whitelist') || error.message?.includes('not authorized')) {
        console.error('\n❌ IP ADDRESS NOT WHITELISTED')
        console.error('❌ Your IP address is not on the MongoDB Atlas whitelist')
        console.error('\n📋 QUICK FIX:')
        console.error('   1. Visit: https://cloud.mongodb.com/v2#/security/network/whitelist')
        console.error('   2. Click "Add IP Address"')
        console.error('   3. Click "Allow Access from Anywhere" (for development)')
        console.error('   4. Or check your IP: https://api.ipify.org and add it specifically')
        console.error('   5. Wait 1-2 minutes, then restart server')
      }
      if (error.message?.includes('insert') || error.message?.includes('command insert not found')) {
        console.error('❌ INSERT command not found - check database user permissions')
        console.error('❌ The database user may not have write permissions')
        console.error('❌ Go to MongoDB Atlas → Database Access → Edit user → Add "readWrite" role')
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

