import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { TIER_LIMITS } from '@/lib/stripe'
import { redirect } from 'next/navigation'

export async function POST() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { data: profile } = await supabase
    .from('profiles')
    .select('tier')
    .eq('id', user.id)
    .single()

  const tier = (profile?.tier ?? 'free') as keyof typeof TIER_LIMITS
  const limit = TIER_LIMITS[tier].playlists

  const { count } = await supabase
    .from('playlists')
    .select('id', { count: 'exact', head: true })
    .eq('user_id', user.id)

  if (limit !== Infinity && (count ?? 0) >= limit) {
    return NextResponse.json(
      { error: `Your ${tier} plan allows up to ${limit} playlists. Upgrade to create more.` },
      { status: 403 }
    )
  }

  const name = `My Playlist ${(count ?? 0) + 1}`
  const { data: playlist, error } = await supabase
    .from('playlists')
    .insert({ user_id: user.id, name })
    .select('id')
    .single()

  if (error || !playlist) {
    return NextResponse.json({ error: 'Failed to create playlist' }, { status: 500 })
  }

  return NextResponse.redirect(
    new URL(`/playlists/${playlist.id}`, process.env.NEXT_PUBLIC_APP_URL!)
  )
}
