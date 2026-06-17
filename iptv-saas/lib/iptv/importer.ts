import { readFileSync, readdirSync } from 'fs'
import { join, basename } from 'path'
import parser from 'iptv-playlist-parser'

const STREAMS_DIR = join(__dirname, '../../..', '../iptv/streams')

export interface ChannelRow {
  id: string
  title: string
  country_code: string | null
  category: string | null
  quality: string | null
  logo_url: string | null
  stream_url: string
}

function parseQuality(title: string): { cleanTitle: string; quality: string | null } {
  const match = title.match(/\s*\((\d+[pi])\)\s*(?:\[.*?\])?$/)
  if (match) {
    return {
      cleanTitle: title.replace(/\s*\(\d+[pi]\)\s*(?:\[.*?\])?$/, '').trim(),
      quality: match[1],
    }
  }
  return { cleanTitle: title.replace(/\s*\[.*?\]$/, '').trim(), quality: null }
}

export function parseStreamsDir(): ChannelRow[] {
  const files = readdirSync(STREAMS_DIR).filter((f) => f.endsWith('.m3u'))
  const channels: ChannelRow[] = []

  for (const file of files) {
    const countryCode = basename(file, '.m3u').split('_')[0].toUpperCase()
    const content = readFileSync(join(STREAMS_DIR, file), 'utf-8')

    let playlist: ReturnType<typeof parser.parse>
    try {
      playlist = parser.parse(content)
    } catch {
      continue
    }

    for (const item of playlist.items) {
      if (!item.url || !item.name) continue

      const tvgId = item.tvg?.id || `${item.name.replace(/\s+/g, '')}.${countryCode.toLowerCase()}`
      const { cleanTitle, quality } = parseQuality(item.name)

      channels.push({
        id: tvgId,
        title: cleanTitle,
        country_code: countryCode.length === 2 ? countryCode : null,
        category: item.group?.title || null,
        quality,
        logo_url: item.tvg?.logo || null,
        stream_url: item.url,
      })
    }
  }

  return channels
}
