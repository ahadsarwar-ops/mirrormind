import mongoose, { Schema, Model } from 'mongoose'

// User Schema
const UserSchema = new Schema({
  email: { type: String, required: true, unique: true },
  name: String,
  password: String,
  image: String,
  emailVerified: Date,
  stripeCustomerId: { type: String, unique: true, sparse: true },
  stripeSubscriptionId: { type: String, unique: true, sparse: true },
  subscriptionStatus: String,
  subscriptionPlan: String,
  subscriptionEndsAt: Date,
}, {
  timestamps: true,
  collection: 'users'
})

// Note: Email index is automatically created by unique: true, no need for separate index definition

// Create indexes on connection
UserSchema.on('index', (error) => {
  if (error) {
    console.error('❌ User schema index error:', error)
  } else {
    console.log('✅ User schema indexes created')
  }
})

// Account Schema
const AccountSchema = new Schema({
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  type: { type: String, required: true },
  provider: { type: String, required: true },
  providerAccountId: { type: String, required: true },
  refresh_token: String,
  access_token: String,
  expires_at: Number,
  token_type: String,
  scope: String,
  id_token: String,
  session_state: String,
}, {
  collection: 'accounts'
})

AccountSchema.index({ provider: 1, providerAccountId: 1 }, { unique: true })

// Session Schema
const SessionSchema = new Schema({
  sessionToken: { type: String, required: true, unique: true },
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  expires: { type: Date, required: true },
}, {
  collection: 'sessions'
})

// VerificationToken Schema
const VerificationTokenSchema = new Schema({
  identifier: { type: String, required: true },
  token: { type: String, required: true, unique: true },
  expires: { type: Date, required: true },
}, {
  collection: 'verification_tokens'
})

VerificationTokenSchema.index({ identifier: 1, token: 1 }, { unique: true })

// Analysis Schema
const AnalysisSchema = new Schema({
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  imageUrl: { type: String, required: true },
  beautyScore: { type: Number, required: true },
  skinType: { type: String, required: true },
  metrics: { type: String, required: true }, // JSON stored as string
  strengths: { type: String, required: true }, // JSON array stored as string
  concerns: { type: String, required: true }, // JSON array stored as string
  recommendations: { type: String, required: true }, // JSON array stored as string
  explanation: String,
}, {
  timestamps: { createdAt: 'createdAt', updatedAt: false },
  collection: 'analyses'
})

// Challenge Schema
const ChallengeSchema = new Schema({
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  startDate: { type: Date, required: true },
  endDate: { type: Date, required: true },
  currentDay: { type: Number, default: 1 },
  completed: { type: Boolean, default: false },
  progress: { type: String, required: true }, // JSON stored as string
}, {
  timestamps: true,
  collection: 'challenges'
})

// ChallengePhoto Schema
const ChallengePhotoSchema = new Schema({
  challengeId: { type: Schema.Types.ObjectId, ref: 'Challenge', required: true },
  day: { type: Number, required: true },
  photoUrl: { type: String, required: true },
  uploadedAt: { type: Date, default: Date.now },
}, {
  collection: 'challenge_photos'
})

// SavedProduct Schema
const SavedProductSchema = new Schema({
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  productId: { type: String, required: true },
  productName: { type: String, required: true },
  brand: String,
  price: Number,
  imageUrl: String,
  retailer: { type: String, required: true },
  affiliateUrl: { type: String, required: true },
  savedAt: { type: Date, default: Date.now },
}, {
  collection: 'saved_products'
})

// ProductRecommendation Schema
const ProductRecommendationSchema = new Schema({
  analysisId: { type: String, required: true },
  productId: { type: String, required: true },
  productName: { type: String, required: true },
  brand: { type: String, required: true },
  price: { type: Number, required: true },
  imageUrl: { type: String, required: true },
  retailer: { type: String, required: true },
  affiliateUrl: { type: String, required: true },
  reason: String,
}, {
  timestamps: { createdAt: 'createdAt', updatedAt: false },
  collection: 'product_recommendations'
})

// Export models
export const User = mongoose.models.User || mongoose.model('User', UserSchema)
export const Account = mongoose.models.Account || mongoose.model('Account', AccountSchema)
export const Session = mongoose.models.Session || mongoose.model('Session', SessionSchema)
export const VerificationToken = mongoose.models.VerificationToken || mongoose.model('VerificationToken', VerificationTokenSchema)
export const Analysis = mongoose.models.Analysis || mongoose.model('Analysis', AnalysisSchema)
export const Challenge = mongoose.models.Challenge || mongoose.model('Challenge', ChallengeSchema)
export const ChallengePhoto = mongoose.models.ChallengePhoto || mongoose.model('ChallengePhoto', ChallengePhotoSchema)
export const SavedProduct = mongoose.models.SavedProduct || mongoose.model('SavedProduct', SavedProductSchema)
export const ProductRecommendation = mongoose.models.ProductRecommendation || mongoose.model('ProductRecommendation', ProductRecommendationSchema)

