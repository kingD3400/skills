import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import PlaylistBuilder from '@/components/PlaylistBuilder'

export const dynamic = 'force-dynamic'

export default async function PlaylistEditorPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: playlist } = await supabase
    .from('playlists')
    .select('id, name, token')
    .eq('id', id)
    .eq('user_id', user.id)
    .single()

  if (!playlist) redirect('/playlists')

  const { data: playlistChannels } = await supabase
    .from('playlist_channels')
    .select('position, channels(id, title, logo_url, country_code, category)')
    .eq('playlist_id', id)
    .order('position')

  const { data: profile } = await supabase
    .from('profiles')
    .select('tier')
    .eq('id', user.id)
    .single()

  // Normalize Supabase's one-to-many join result to single object per row
  const normalizedChannels = (playlistChannels ?? []).map((row) => ({
    position: row.position,
    channels: Array.isArray(row.channels) ? (row.channels[0] ?? null) : row.channels,
  }))

  return (
    <PlaylistBuilder
      playlist={playlist}
      initialChannels={normalizedChannels}
      tier={(profile?.tier ?? 'free') as 'free' | 'basic' | 'premium'}
    />
  )
}
