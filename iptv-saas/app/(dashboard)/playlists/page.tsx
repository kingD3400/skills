import { createClient } from '@/lib/supabase/server'
import Link from 'next/link'
import { redirect } from 'next/navigation'
import CopyUrlButton from '@/components/CopyUrlButton'

export const dynamic = 'force-dynamic'

export default async function PlaylistsPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: playlists } = await supabase
    .from('playlists')
    .select('id, name, token, created_at')
    .eq('user_id', user.id)
    .order('created_at', { ascending: false })

  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? ''

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">My Playlists</h1>
        <form action="/api/playlists/create" method="POST">
          <button
            type="submit"
            className="bg-indigo-600 hover:bg-indigo-500 text-white px-4 py-2 rounded-lg text-sm"
          >
            + New Playlist
          </button>
        </form>
      </div>

      {playlists?.length === 0 && (
        <div className="text-center py-16 text-gray-500">
          <p className="mb-4">No playlists yet.</p>
        </div>
      )}

      <div className="flex flex-col gap-4">
        {playlists?.map((pl) => {
          const m3uUrl = `${appUrl}/api/playlists/${pl.id}?token=${pl.token}`
          return (
            <div key={pl.id} className="bg-gray-900 border border-gray-800 rounded-xl p-5">
              <div className="flex items-center justify-between">
                <h3 className="font-semibold">{pl.name}</h3>
                <Link
                  href={`/playlists/${pl.id}`}
                  className="text-indigo-400 hover:text-indigo-300 text-sm"
                >
                  Edit channels
                </Link>
              </div>
              <div className="mt-3 flex items-center gap-2">
                <code className="bg-gray-800 text-gray-300 text-xs px-3 py-1.5 rounded flex-1 truncate">
                  {m3uUrl}
                </code>
                <CopyUrlButton text={m3uUrl} />
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

