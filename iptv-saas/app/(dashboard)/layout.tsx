import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import Link from 'next/link'

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) redirect('/login')

  return (
    <div className="flex min-h-screen">
      {/* Sidebar */}
      <aside className="w-56 border-r border-gray-800 flex flex-col p-4 gap-1 shrink-0">
        <Link href="/" className="text-lg font-bold text-indigo-400 mb-4 px-2">StreamVault</Link>
        {[
          { href: '/channels', label: 'Browse Channels' },
          { href: '/playlists', label: 'My Playlists' },
          { href: '/account', label: 'Account' },
        ].map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className="text-gray-400 hover:text-white hover:bg-gray-800 rounded-lg px-3 py-2 text-sm transition-colors"
          >
            {item.label}
          </Link>
        ))}
      </aside>
      <main className="flex-1 p-8">{children}</main>
    </div>
  )
}
