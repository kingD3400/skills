import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import PricingTable from '@/components/PricingTable'

export const dynamic = 'force-dynamic'

export default async function AccountPage({
  searchParams,
}: {
  searchParams: Promise<{ upgraded?: string }>
}) {
  const { upgraded } = await searchParams
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: profile } = await supabase
    .from('profiles')
    .select('tier, subscription_status, subscription_period_end')
    .eq('id', user.id)
    .single()

  const tier = profile?.tier ?? 'free'

  return (
    <div className="max-w-2xl">
      <h1 className="text-2xl font-bold mb-6">Account</h1>

      {upgraded && (
        <div className="bg-green-900/40 border border-green-700 rounded-xl p-4 mb-6 text-green-300 text-sm">
          Subscription activated! Enjoy your upgraded plan.
        </div>
      )}

      <div className="bg-gray-900 border border-gray-800 rounded-xl p-6 mb-8">
        <p className="text-gray-400 text-sm mb-1">Email</p>
        <p className="font-medium mb-4">{user.email}</p>
        <p className="text-gray-400 text-sm mb-1">Current plan</p>
        <p className="font-semibold capitalize text-lg text-indigo-400">{tier}</p>
        {profile?.subscription_period_end && tier !== 'free' && (
          <p className="text-gray-500 text-xs mt-1">
            Renews {new Date(profile.subscription_period_end).toLocaleDateString()}
          </p>
        )}
      </div>

      {tier === 'free' && (
        <div>
          <h2 className="text-lg font-semibold mb-4">Upgrade your plan</h2>
          <PricingTable />
        </div>
      )}
    </div>
  )
}
