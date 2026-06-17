#!/usr/bin/env tsx
/**
 * One-time seed script: parses all .m3u files from ../iptv/streams/
 * and upserts them into the Supabase channels table.
 *
 * Usage: npx tsx scripts/import-channels.ts
 */
import { createClient } from '@supabase/supabase-js'
import { parseStreamsDir } from '../lib/iptv/importer'
import * as dotenv from 'fs'

// Load .env.local manually when running as a script
const envPath = new URL('../.env.local', import.meta.url).pathname
try {
  const env = dotenv.readFileSync(envPath, 'utf-8')
  for (const line of env.split('\n')) {
    const [key, ...rest] = line.split('=')
    if (key && rest.length) process.env[key.trim()] = rest.join('=').trim()
  }
} catch {
  // .env.local not found, assume env vars are already set
}

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
)

const BATCH_SIZE = 500

async function main() {
  console.log('Parsing stream files...')
  const channels = parseStreamsDir()
  console.log(`Found ${channels.length} channels`)

  let inserted = 0
  for (let i = 0; i < channels.length; i += BATCH_SIZE) {
    const batch = channels.slice(i, i + BATCH_SIZE)
    const { error } = await supabase
      .from('channels')
      .upsert(batch, { onConflict: 'id', ignoreDuplicates: false })

    if (error) {
      console.error(`Batch ${i / BATCH_SIZE + 1} error:`, error.message)
    } else {
      inserted += batch.length
      process.stdout.write(`\rImported ${inserted}/${channels.length}`)
    }
  }
  console.log('\nDone.')
}

main().catch(console.error)
