import { createClient } from '@/lib/supabase/server'

export const dynamic = 'force-dynamic'

export default async function ChannelsPage({
  searchParams,
}: {
  searchParams: Promise<{ country?: string; category?: string; q?: string }>
}) {
  const { country, category, q } = await searchParams
  const supabase = await createClient()

  let query = supabase
    .from('channels')
    .select('id, title, country_code, category, quality, logo_url')
    .eq('is_active', true)
    .order('title')
    .limit(100)

  if (country) query = query.eq('country_code', country.toUpperCase())
  if (category) query = query.eq('category', category)
  if (q) query = query.ilike('title', `%${q}%`)

  const { data: channels } = await query

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Browse Channels</h1>

      {/* Filters */}
      <form className="flex gap-3 mb-6 flex-wrap">
        <input
          name="q"
          defaultValue={q}
          placeholder="Search channels..."
          className="bg-gray-900 border border-gray-700 rounded-lg px-3 py-2 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-indigo-500 w-48"
        />
        <input
          name="country"
          defaultValue={country}
          placeholder="Country code (e.g. US)"
          className="bg-gray-900 border border-gray-700 rounded-lg px-3 py-2 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-indigo-500 w-44"
        />
        <input
          name="category"
          defaultValue={category}
          placeholder="Category (e.g. Sports)"
          className="bg-gray-900 border border-gray-700 rounded-lg px-3 py-2 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-indigo-500 w-44"
        />
        <button
          type="submit"
          className="bg-indigo-600 hover:bg-indigo-500 text-white px-4 py-2 rounded-lg text-sm"
        >
          Filter
        </button>
      </form>

      {/* Results */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {channels?.map((ch) => (
          <div
            key={ch.id}
            className="bg-gray-900 border border-gray-800 rounded-xl p-4 flex items-center gap-3"
          >
            {ch.logo_url ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={ch.logo_url} alt="" className="w-10 h-10 object-contain rounded" />
            ) : (
              <div className="w-10 h-10 bg-gray-800 rounded flex items-center justify-center text-gray-500 text-xs">
                TV
              </div>
            )}
            <div className="flex-1 min-w-0">
              <p className="font-medium text-sm truncate">{ch.title}</p>
              <p className="text-gray-500 text-xs">
                {ch.country_code} {ch.category && `· ${ch.category}`} {ch.quality && `· ${ch.quality}`}
              </p>
            </div>
          </div>
        ))}
      </div>

      {channels?.length === 0 && (
        <p className="text-gray-500 text-center py-16">No channels found. Try different filters.</p>
      )}
    </div>
  )
}
