'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'

const plans = [
  {
    id: 'free',
    name: 'Free',
    price: 0,
    features: ['1 playlist', 'Up to 10 channels', 'Manual validation', 'M3U export'],
    cta: 'Get Started',
    href: '/signup',
  },
  {
    id: 'basic',
    name: 'Basic',
    price: 10,
    features: ['5 playlists', 'Up to 200 channels each', 'Daily auto-validation', 'M3U export', 'Email support'],
    cta: 'Start Basic',
    href: null,
    highlight: false,
  },
  {
    id: 'premium',
    name: 'Premium',
    price: 20,
    features: ['Unlimited playlists', 'All 34,000+ channels', 'Instant + daily validation', 'API access', 'Priority support'],
    cta: 'Go Premium',
    href: null,
    highlight: true,
  },
]

export default function PricingTable() {
  const router = useRouter()
  const [loading, setLoading] = useState<string | null>(null)

  async function handleUpgrade(planId: string) {
    setLoading(planId)
    const res = await fetch('/api/stripe/checkout', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ plan: planId }),
    })
    const data = await res.json()
    if (data.url) {
      window.location.href = data.url
    } else if (res.status === 401) {
      router.push('/login')
    }
    setLoading(null)
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-4xl mx-auto">
      {plans.map((plan) => (
        <div
          key={plan.id}
          className={`rounded-2xl p-6 border flex flex-col gap-4 ${
            plan.highlight
              ? 'border-indigo-500 bg-indigo-950/40'
              : 'border-gray-700 bg-gray-900'
          }`}
        >
          {plan.highlight && (
            <span className="text-xs font-semibold text-indigo-300 uppercase tracking-wider">
              Most Popular
            </span>
          )}
          <div>
            <h3 className="text-xl font-bold">{plan.name}</h3>
            <p className="text-3xl font-bold mt-1">
              {plan.price === 0 ? 'Free' : `$${plan.price}`}
              {plan.price > 0 && <span className="text-base font-normal text-gray-400">/mo</span>}
            </p>
          </div>
          <ul className="flex flex-col gap-2 text-sm text-gray-300 flex-1">
            {plan.features.map((f) => (
              <li key={f} className="flex items-center gap-2">
                <span className="text-indigo-400">✓</span> {f}
              </li>
            ))}
          </ul>
          {plan.href ? (
            <a
              href={plan.href}
              className="block text-center py-2.5 rounded-xl font-medium bg-gray-700 hover:bg-gray-600 text-white"
            >
              {plan.cta}
            </a>
          ) : (
            <button
              onClick={() => handleUpgrade(plan.id)}
              disabled={loading === plan.id}
              className={`py-2.5 rounded-xl font-medium text-white transition-colors ${
                plan.highlight
                  ? 'bg-indigo-600 hover:bg-indigo-500'
                  : 'bg-gray-700 hover:bg-gray-600'
              } disabled:opacity-50`}
            >
              {loading === plan.id ? 'Loading...' : plan.cta}
            </button>
          )}
        </div>
      ))}
    </div>
  )
}
