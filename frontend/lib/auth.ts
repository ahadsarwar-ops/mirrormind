import { NextAuthOptions } from 'next-auth'
import CredentialsProvider from 'next-auth/providers/credentials'
import GoogleProvider from 'next-auth/providers/google'
import bcrypt from 'bcryptjs'
import connectDB from '@/lib/mongodb'
import { User } from '@/lib/models'
import { MongooseAdapter } from '@/lib/mongoose-adapter'

// Only use adapter if Google OAuth is configured
// Credentials provider doesn't use adapter with JWT strategy
const hasGoogleOAuth = !!(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET)

export const authOptions: NextAuthOptions = {
  // Only include adapter if we have OAuth providers
  // Credentials provider works without adapter when using JWT strategy
  ...(hasGoogleOAuth ? { adapter: MongooseAdapter() } : {}),
  providers: [
    ...(hasGoogleOAuth ? [
      GoogleProvider({
        clientId: process.env.GOOGLE_CLIENT_ID!,
        clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
      }),
    ] : []),
    CredentialsProvider({
      name: 'Credentials',
      id: 'credentials',
      credentials: {
        email: { label: 'Email', type: 'email' },
        password: { label: 'Password', type: 'password' },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          console.error('[NextAuth] Missing credentials')
          return null
        }

        try {
          await connectDB()
          console.log('[NextAuth] Looking up user:', credentials.email)
          
          const user = await User.findOne({ email: credentials.email })

          if (!user) {
            console.error('[NextAuth] User not found:', credentials.email)
            return null
          }

          console.log('[NextAuth] User found:', { id: user._id.toString(), email: user.email, hasPassword: !!user.password })

          if (!user.password) {
            console.error('[NextAuth] User has no password (may be OAuth user):', credentials.email)
            return null
          }

          console.log('[NextAuth] Comparing password for user:', credentials.email)
          const isPasswordValid = await bcrypt.compare(
            credentials.password,
            user.password
          )

          console.log('[NextAuth] Password comparison result:', isPasswordValid)

          if (!isPasswordValid) {
            console.error('[NextAuth] Invalid password for user:', credentials.email)
            return null
          }

          console.log('[NextAuth] Authentication successful for user:', credentials.email)
          return {
            id: user._id.toString(),
            email: user.email!,
            name: user.name || null,
            image: user.image || null,
          }
        } catch (error: any) {
          console.error('[NextAuth] Database error in authorize:', error)
          console.error('[NextAuth] Error details:', {
            message: error.message,
            stack: error.stack,
          })
          
          // For other errors, return null to show generic "Invalid credentials" message
          console.error('[NextAuth] Authentication error details:', error.message)
          return null
        }
      },
    }),
  ],
  session: {
    strategy: 'jwt',
  },
  pages: {
    signIn: '/auth/signin',
  },
  callbacks: {
    async signIn({ user, account }) {
      // Credentials provider doesn't use adapter - return true immediately
      if (account?.provider === 'credentials') {
        return true
      }
      // OAuth providers will use the adapter automatically
      return true
    },
    async jwt({ token, user, account }) {
      // Only update token if user is provided (from credentials or OAuth)
      if (user) {
        token.id = user.id
      }
      // Don't use adapter for credentials provider
      if (account?.provider === 'credentials') {
        return token
      }
      return token
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.id as string
      }
      return session
    },
  },
  secret: process.env.NEXTAUTH_SECRET,
  debug: process.env.NODE_ENV === 'development',
}

