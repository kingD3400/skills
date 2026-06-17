import { createClient } from '@supabase/supabase-js'
import { NextRequest, NextResponse } from 'next/server'
import { TIER_LIMITS } from '@/lib/stripe'

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
)

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  const token = req.nextUrl.searchParams.get('token')

  if (!token) {
    return new NextResponse('Missing token', { status: 401 })
  }

  // Verify token matches playlist
  const { data: playlist, error: playlistError } = await supabase
    .from('playlists')
    .select('id, user_id, name, token')
    .eq('id', id)
    .eq('token', token)
    .single()

  if (playlistError || !playlist) {
    return new NextResponse('Unauthorized', { status: 401 })
  }

  // Get user tier
  const { data: profile } = await supabase
    .from('profiles')
    .select('tier')
    .eq('id', playlist.user_id)
    .single()

  const tier = (profile?.tier ?? 'free') as keyof typeof TIER_LIMITS
  const limit = TIER_LIMITS[tier].channelsPerPlaylist

  // Fetch playlist channels ordered by position
  const { data: items, error: itemsError } = await supabase
    .from('playlist_channels')
    .select('position, channels(id, title, logo_url, stream_url, category)')
    .eq('playlist_id', id)
    .order('position')
    .limit(limit === Infinity ? 100000 : limit)

  if (itemsError) {
    return new NextResponse('Server error', { status: 500 })
  }

  // Build M3U
  const lines = ['#EXTM3U']
  for (const item of items ?? []) {
    const ch = (Array.isArray(item.channels) ? item.channels[0] : item.channels) as {
      id: string
      title: string
      logo_url: string | null
      stream_url: string
      category: string | null
    } | null
    if (!ch) continue
    const logo = ch.logo_url ? ` tvg-logo="${ch.logo_url}"` : ''
    const group = ch.category ? ` group-title="${ch.category}"` : ''
    lines.push(`#EXTINF:-1 tvg-id="${ch.id}"${logo}${group},${ch.title}`)
    lines.push(ch.stream_url)
  }

  return new NextResponse(lines.join('\n'), {
    headers: {
      'Content-Type': 'audio/x-mpegurl',
      'Content-Disposition': `attachment; filename="${playlist.name}.m3u"`,
      'Cache-Control': 'private, max-age=3600',
    },
  })
}
