import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import { stripe } from '@/lib/stripe'
import type Stripe from 'stripe'

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
)

export async function POST(req: NextRequest) {
  const body = await req.text()
  const sig = req.headers.get('stripe-signature')!

  let event: Stripe.Event
  try {
    event = stripe.webhooks.constructEvent(body, sig, process.env.STRIPE_WEBHOOK_SECRET!)
  } catch {
    return new NextResponse('Invalid signature', { status: 400 })
  }

  switch (event.type) {
    case 'checkout.session.completed': {
      const session = event.data.object as Stripe.Checkout.Session
      const uid = session.metadata?.supabase_uid
      const plan = session.metadata?.plan
      if (uid && plan) {
        await supabase
          .from('profiles')
          .update({ tier: plan, subscription_status: 'active' })
          .eq('id', uid)
      }
      break
    }
    case 'customer.subscription.updated': {
      const sub = event.data.object as Stripe.Subscription
      const customer = await stripe.customers.retrieve(sub.customer as string) as Stripe.Customer
      const uid = customer.metadata?.supabase_uid
      if (uid) {
        await supabase.from('profiles').update({
          subscription_status: sub.status === 'active' ? 'active' : 'inactive',
          subscription_period_end: new Date((sub as unknown as { current_period_end: number }).current_period_end * 1000).toISOString(),
        }).eq('id', uid)
      }
      break
    }
    case 'customer.subscription.deleted': {
      const sub = event.data.object as Stripe.Subscription
      const customer = await stripe.customers.retrieve(sub.customer as string) as Stripe.Customer
      const uid = customer.metadata?.supabase_uid
      if (uid) {
        await supabase
          .from('profiles')
          .update({ tier: 'free', subscription_status: 'canceled' })
          .eq('id', uid)
      }
      break
    }
  }

  return NextResponse.json({ received: true })
}
