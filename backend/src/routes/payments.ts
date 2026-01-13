import { Router, Request, Response } from 'express'
import connectDB from '../utils/mongodb'
import { User } from '../utils/models'
import Stripe from 'stripe'

const router = Router()

// Initialize Stripe
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || '', {
  apiVersion: '2023-10-16',
})

// Get pricing plans
router.get('/plans', (req: Request, res: Response) => {
  const PLANS = {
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

  res.json({
    success: true,
    plans: PLANS,
  })
})

// Create checkout session
router.post('/checkout', async (req: Request, res: Response) => {
  try {
    const { priceId, userEmail, userId } = req.body

    if (!priceId || !userEmail || !userId) {
      return res.status(400).json({
        error: 'Missing required fields: priceId, userEmail, userId',
      })
    }

    if (!process.env.STRIPE_SECRET_KEY) {
      return res.status(500).json({
        error: 'Stripe not configured',
        details: 'STRIPE_SECRET_KEY is not set',
      })
    }

    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      line_items: [
        {
          price: priceId,
          quantity: 1,
        },
      ],
      mode: 'subscription',
      customer_email: userEmail,
      metadata: {
        userId,
      },
      success_url: `${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/dashboard?success=true`,
      cancel_url: `${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/dashboard?canceled=true`,
    })

    res.json({
      success: true,
      sessionId: session.id,
      url: session.url,
    })
  } catch (error: any) {
    console.error('Checkout error:', error)
    res.status(500).json({
      error: 'Failed to create checkout session',
      details: error.message,
    })
  }
})

// Create billing portal session
router.post('/portal', async (req: Request, res: Response) => {
  try {
    const { customerId } = req.body

    if (!customerId) {
      return res.status(400).json({
        error: 'Missing customerId',
      })
    }

    if (!process.env.STRIPE_SECRET_KEY) {
      return res.status(500).json({
        error: 'Stripe not configured',
      })
    }

    const session = await stripe.billingPortal.sessions.create({
      customer: customerId,
      return_url: `${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/dashboard`,
    })

    res.json({
      success: true,
      url: session.url,
    })
  } catch (error: any) {
    console.error('Portal error:', error)
    res.status(500).json({
      error: 'Failed to create portal session',
      details: error.message,
    })
  }
})

// Webhook handler for Stripe events
router.post('/webhook', async (req: Request, res: Response) => {
  await connectDB()

  const sig = req.headers['stripe-signature']
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET

  if (!sig || !webhookSecret) {
    return res.status(400).json({ error: 'Missing webhook signature or secret' })
  }

  try {
    const event = stripe.webhooks.constructEvent(req.body, sig, webhookSecret)

    // Handle the event
    switch (event.type) {
      case 'checkout.session.completed': {
        const session = event.data.object as Stripe.Checkout.Session
        const userId = session.metadata?.userId

        if (userId) {
          await User.findByIdAndUpdate(userId, {
            stripeCustomerId: session.customer as string,
            subscriptionStatus: 'active',
            subscriptionPlan: 'PREMIUM', // or determine from priceId
          })
        }
        break
      }

      case 'customer.subscription.created':
      case 'customer.subscription.updated': {
        const subscription = event.data.object as Stripe.Subscription
        const customerId = subscription.customer as string

        const user = await User.findOne({ stripeCustomerId: customerId })

        if (user) {
          await User.findByIdAndUpdate(user._id, {
            stripeSubscriptionId: subscription.id,
            subscriptionStatus: subscription.status,
            subscriptionEndsAt: new Date(subscription.current_period_end * 1000),
          })
        }
        break
      }

      case 'customer.subscription.deleted': {
        const subscription = event.data.object as Stripe.Subscription
        const customerId = subscription.customer as string

        const user = await User.findOne({ stripeCustomerId: customerId })

        if (user) {
          await User.findByIdAndUpdate(user._id, {
            subscriptionStatus: 'canceled',
            subscriptionPlan: 'FREE',
            subscriptionEndsAt: null,
          })
        }
        break
      }

      default:
        console.log(`Unhandled event type: ${event.type}`)
    }

    res.json({ received: true })
  } catch (error: any) {
    console.error('Webhook error:', error)
    res.status(400).json({
      error: 'Webhook handler failed',
      details: error.message,
    })
  }
})

export default router

