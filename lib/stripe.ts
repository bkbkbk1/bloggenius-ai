import Stripe from 'stripe'

export const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || '', {
  apiVersion: '2023-10-16',
  typescript: true,
})

export const PLANS = {
  free: {
    name: 'Free',
    price: 0,
    credits: 3,
    features: ['3 blog posts', 'Basic tones', 'English & Korean'],
  },
  pro: {
    name: 'Pro',
    price: 15,
    credits: -1, // unlimited
    features: ['Unlimited posts', 'All writing tones', 'English & Korean', 'Priority support', 'Post history'],
  },
}
