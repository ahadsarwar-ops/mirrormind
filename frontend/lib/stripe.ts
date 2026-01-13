import Stripe from 'stripe'

if (!process.env.STRIPE_SECRET_KEY) {
  throw new Error('STRIPE_SECRET_KEY is not set in environment variables')
}

export const stripe = new Stripe(process.env.STRIPE_SECRET_KEY, {
  apiVersion: '2023-10-16',
  typescript: true,
})

// Subscription plans
export const PLANS = {
  FREE: {
    name: 'Free',
    price: 0,
    features: [
      '3 skin analyses per month',
      'Basic beauty score',
      'Product recommendations',
      '7-Day Glow Challenge',
    ],
    limits: {
      analysesPerMonth: 3,
    },
  },
  PREMIUM: {
    name: 'Premium',
    priceId: process.env.STRIPE_PREMIUM_PRICE_ID || '',
    price: 9.99,
    interval: 'month',
    features: [
      'Unlimited skin analyses',
      'Advanced beauty score breakdown',
      'Personalized product recommendations',
      '7-Day Glow Challenge',
      'Before/After comparisons',
      'Progress tracking & analytics',
      'Priority support',
    ],
    limits: {
      analysesPerMonth: -1, // unlimited
    },
  },
  PRO: {
    name: 'Pro',
    priceId: process.env.STRIPE_PRO_PRICE_ID || '',
    price: 19.99,
    interval: 'month',
    features: [
      'Everything in Premium',
      'AI chat assistant',
      'Custom skincare routines',
      'Ingredient analysis',
      'Product compatibility checker',
      'Export reports',
      'Advanced analytics',
    ],
    limits: {
      analysesPerMonth: -1,
    },
  },
}

export async function createCheckoutSession(
  priceId: string,
  customerEmail: string,
  userId: string
) {
  return await stripe.checkout.sessions.create({
    payment_method_types: ['card'],
    line_items: [
      {
        price: priceId,
        quantity: 1,
      },
    ],
    mode: 'subscription',
    customer_email: customerEmail,
    metadata: {
      userId,
    },
    success_url: `${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/dashboard?success=true`,
    cancel_url: `${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/dashboard?canceled=true`,
  })
}

export async function createPortalSession(customerId: string) {
  return await stripe.billingPortal.sessions.create({
    customer: customerId,
    return_url: `${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/dashboard`,
  })
}

