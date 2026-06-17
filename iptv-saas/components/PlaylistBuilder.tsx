'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { TIER_LIMITS } from '@/lib/stripe'

type Channel = {
  id: string
  title: string
  logo_url: string | null
  country_code: string | null
  category: string | null
}

type PlaylistChannel = {
  position: number
  channels: Channel | null
}

type Props = {
  playlist: { id: string; name: string; token: string }
  initialChannels: PlaylistChannel[]
  tier: keyof typeof TIER_LIMITS
}

export default function PlaylistBuilder({ playlist, initialChannels, tier }: Props) {
  const [channels, setChannels] = useState<PlaylistChannel[]>(initialChannels)
  const [search, setSearch] = useState('')
  const [results, setResults] = useState<Channel[]>([])
  const [searching, setSearching] = useState(false)
  const limit = TIER_LIMITS[tier].channelsPerPlaylist

  async function searchChannels(q: string) {
    setSearch(q)
    if (q.length < 2) { setResults([]); return }
    setSearching(true)
    const supabase = createClient()
    const { data } = await supabase
      .from('channels')
      .select('id, title, logo_url, country_code, category')
      .ilike('title', `%${q}%`)
      .eq('is_active', true)
      .limit(20)
    setResults(data ?? [])
    setSearching(false)
  }

  async function addChannel(ch: Channel) {
    if (channels.some((c) => c.channels?.id === ch.id)) return
    if (limit !== Infinity && channels.length >= limit) {
      alert(`Your ${tier} plan allows up to ${limit} channels. Upgrade to add more.`)
      return
    }
    const supabase = createClient()
    const position = channels.length
    await supabase.from('playlist_channels').insert({
      playlist_id: playlist.id,
      channel_id: ch.id,
      position,
    })
    setChannels([...channels, { position, channels: ch }])
  }

  async function removeChannel(channelId: string) {
    const supabase = createClient()
    await supabase
      .from('playlist_channels')
      .delete()
      .eq('playlist_id', playlist.id)
      .eq('channel_id', channelId)
    setChannels(channels.filter((c) => c.channels?.id !== channelId))
  }

  return (
    <div className="flex gap-6 h-full">
      {/* Left: channel search */}
      <div className="flex-1">
        <h2 className="text-lg font-bold mb-4">Add Channels</h2>
        <input
          value={search}
          onChange={(e) => searchChannels(e.target.value)}
          placeholder="Search 34,000+ channels..."
          className="w-full bg-gray-900 border border-gray-700 rounded-lg px-4 py-2.5 text-white placeholder-gray-500 focus:outline-none focus:border-indigo-500 mb-4"
        />
        {searching && <p className="text-gray-500 text-sm">Searching...</p>}
        <div className="flex flex-col gap-2">
          {results.map((ch) => (
            <div key={ch.id} className="bg-gray-900 border border-gray-800 rounded-lg p-3 flex items-center gap-3">
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium truncate">{ch.title}</p>
                <p className="text-xs text-gray-500">{ch.country_code} {ch.category && `· ${ch.category}`}</p>
              </div>
              <button
                onClick={() => addChannel(ch)}
                className="text-xs bg-indigo-600 hover:bg-indigo-500 text-white px-3 py-1.5 rounded"
              >
                Add
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Right: current playlist */}
      <div className="w-80 shrink-0">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold">{playlist.name}</h2>
          <span className="text-xs text-gray-500">
            {channels.length}{limit !== Infinity ? `/${limit}` : ''} channels
          </span>
        </div>
        <div className="flex flex-col gap-2">
          {channels.map((item) => {
            const ch = item.channels
            if (!ch) return null
            return (
              <div key={ch.id} className="bg-gray-900 border border-gray-800 rounded-lg p-3 flex items-center gap-3">
                <p className="flex-1 text-sm truncate">{ch.title}</p>
                <button
                  onClick={() => removeChannel(ch.id)}
                  className="text-gray-500 hover:text-red-400 text-xs"
                >
                  Remove
                </button>
              </div>
            )
          })}
        </div>
        {channels.length === 0 && (
          <p className="text-gray-600 text-sm text-center py-8">Search and add channels on the left.</p>
        )}
      </div>
    </div>
  )
}
