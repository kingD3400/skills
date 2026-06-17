import Stripe from 'stripe'

export const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!)

export const PLANS = {
  basic: {
    priceId: process.env.NEXT_PUBLIC_STRIPE_BASIC_PRICE_ID!,
    name: 'Basic',
    price: 10,
    playlists: 5,
    channelsPerPlaylist: 200,
  },
  premium: {
    priceId: process.env.NEXT_PUBLIC_STRIPE_PREMIUM_PRICE_ID!,
    name: 'Premium',
    price: 20,
    playlists: Infinity,
    channelsPerPlaylist: Infinity,
  },
} as const

export const TIER_LIMITS = {
  free: { playlists: 1, channelsPerPlaylist: 10 },
  basic: { playlists: 5, channelsPerPlaylist: 200 },
  premium: { playlists: Infinity, channelsPerPlaylist: Infinity },
} as const
