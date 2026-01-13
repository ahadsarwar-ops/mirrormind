import { Adapter } from 'next-auth/adapters'
import connectDB from '@/lib/mongodb'
import { User, Account, Session, VerificationToken } from '@/lib/models'
import mongoose from 'mongoose'

export function MongooseAdapter(): Adapter {
  return {
    async createUser(user: any) {
      await connectDB()
      const newUser = await User.create({
        email: user.email,
        name: user.name,
        image: user.image,
        emailVerified: user.emailVerified,
      })
      return {
        id: newUser._id.toString(),
        email: newUser.email!,
        name: newUser.name || null,
        image: newUser.image || null,
        emailVerified: newUser.emailVerified || null,
      }
    },
    async getUser(id: string) {
      await connectDB()
      const user = await User.findById(id)
      if (!user) return null
      return {
        id: user._id.toString(),
        email: user.email!,
        name: user.name || null,
        image: user.image || null,
        emailVerified: user.emailVerified || null,
      }
    },
    async getUserByEmail(email: string) {
      await connectDB()
      const user = await User.findOne({ email })
      if (!user) return null
      return {
        id: user._id.toString(),
        email: user.email!,
        name: user.name || null,
        image: user.image || null,
        emailVerified: user.emailVerified || null,
      }
    },
    async getUserByAccount({ providerAccountId, provider }: { providerAccountId: string; provider: string }) {
      await connectDB()
      const account = await Account.findOne({ provider, providerAccountId }).populate('userId')
      if (!account || !account.userId) return null
      const user = account.userId as any
      return {
        id: user._id.toString(),
        email: user.email!,
        name: user.name || null,
        image: user.image || null,
        emailVerified: user.emailVerified || null,
      }
    },
    async updateUser(user: any) {
      await connectDB()
      const updatedUser = await User.findByIdAndUpdate(
        user.id,
        {
          email: user.email,
          name: user.name,
          image: user.image,
          emailVerified: user.emailVerified,
        },
        { new: true }
      )
      if (!updatedUser) throw new Error('User not found')
      return {
        id: updatedUser._id.toString(),
        email: updatedUser.email!,
        name: updatedUser.name || null,
        image: updatedUser.image || null,
        emailVerified: updatedUser.emailVerified || null,
      }
    },
    async linkAccount(account: any) {
      await connectDB()
      await Account.create({
        userId: new mongoose.Types.ObjectId(account.userId),
        type: account.type,
        provider: account.provider,
        providerAccountId: account.providerAccountId,
        refresh_token: account.refresh_token,
        access_token: account.access_token,
        expires_at: account.expires_at,
        token_type: account.token_type,
        scope: account.scope,
        id_token: account.id_token,
        session_state: account.session_state,
      })
      return account
    },
    async createSession({ sessionToken, userId, expires }: { sessionToken: string; userId: string; expires: Date }) {
      await connectDB()
      const session = await Session.create({
        sessionToken,
        userId: new mongoose.Types.ObjectId(userId),
        expires,
      })
      return {
        sessionToken: session.sessionToken,
        userId: session.userId.toString(),
        expires: session.expires,
      }
    },
    async getSessionAndUser(sessionToken: string) {
      await connectDB()
      const session = await Session.findOne({ sessionToken }).populate('userId')
      if (!session || !session.userId) return null
      const user = session.userId as any
      return {
        session: {
          sessionToken: session.sessionToken,
          userId: session.userId.toString(),
          expires: session.expires,
        },
        user: {
          id: user._id.toString(),
          email: user.email!,
          name: user.name || null,
          image: user.image || null,
          emailVerified: user.emailVerified || null,
        },
      }
    },
    async updateSession(sessionData: any) {
      const { sessionToken, expires } = sessionData
      await connectDB()
      const updatedSession = await Session.findOneAndUpdate(
        { sessionToken },
        { expires },
        { new: true }
      )
      if (!updatedSession) return null
      return {
        sessionToken: updatedSession.sessionToken,
        userId: updatedSession.userId.toString(),
        expires: updatedSession.expires,
      }
    },
    async deleteSession(sessionToken: string) {
      await connectDB()
      await Session.deleteOne({ sessionToken })
    },
    async createVerificationToken({ identifier, expires, token }: { identifier: string; expires: Date; token: string }) {
      await connectDB()
      const verificationToken = await VerificationToken.create({
        identifier,
        token,
        expires,
      })
      return {
        identifier: verificationToken.identifier,
        token: verificationToken.token,
        expires: verificationToken.expires,
      }
    },
    async useVerificationToken({ identifier, token }: { identifier: string; token: string }) {
      await connectDB()
      const verificationToken = await VerificationToken.findOneAndDelete({
        identifier,
        token,
      })
      if (!verificationToken) return null
      return {
        identifier: verificationToken.identifier,
        token: verificationToken.token,
        expires: verificationToken.expires,
      }
    },
  }
}

