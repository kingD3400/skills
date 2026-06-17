import Link from 'next/link'
import PricingTable from '@/components/PricingTable'

export default function LandingPage() {
  return (
    <div className="flex flex-col min-h-screen">
      {/* Nav */}
      <nav className="border-b border-gray-800 px-6 py-4 flex items-center justify-between">
        <span className="text-xl font-bold text-indigo-400">StreamVault</span>
        <div className="flex gap-4">
          <Link href="/channels" className="text-gray-400 hover:text-white text-sm">Browse Channels</Link>
          <Link href="/login" className="text-gray-400 hover:text-white text-sm">Log in</Link>
          <Link href="/signup" className="bg-indigo-600 hover:bg-indigo-500 text-white text-sm px-4 py-1.5 rounded-lg">
            Get Started
          </Link>
        </div>
      </nav>

      {/* Hero */}
      <section className="flex-1 flex flex-col items-center justify-center text-center px-6 py-24 gap-6">
        <h1 className="text-5xl font-bold tracking-tight max-w-2xl">
          34,000+ Live TV Channels.<br />
          <span className="text-indigo-400">One personal playlist URL.</span>
        </h1>
        <p className="text-gray-400 text-lg max-w-xl">
          Build curated playlists from global live TV streams. Validated daily.
          Paste your personal M3U URL into VLC, Kodi, or Plex and you're live.
        </p>
        <div className="flex gap-4">
          <Link href="/signup" className="bg-indigo-600 hover:bg-indigo-500 text-white px-6 py-3 rounded-xl font-medium">
            Start Free
          </Link>
          <Link href="/channels" className="border border-gray-700 hover:border-gray-500 text-gray-300 px-6 py-3 rounded-xl font-medium">
            Browse Channels
          </Link>
        </div>
      </section>

      {/* Features */}
      <section className="py-16 px-6 border-t border-gray-800 grid grid-cols-1 md:grid-cols-3 gap-8 max-w-5xl mx-auto w-full">
        {[
          { title: 'Daily Validation', desc: 'Dead streams automatically removed every 24 hours.' },
          { title: 'Works Everywhere', desc: 'One URL, works in VLC, Kodi, Plex, Jellyfin, Emby.' },
          { title: '150+ Countries', desc: 'Sports, news, entertainment from around the world.' },
        ].map((f) => (
          <div key={f.title} className="bg-gray-900 rounded-xl p-6 border border-gray-800">
            <h3 className="font-semibold text-white mb-2">{f.title}</h3>
            <p className="text-gray-400 text-sm">{f.desc}</p>
          </div>
        ))}
      </section>

      {/* Pricing */}
      <section className="py-16 px-6 border-t border-gray-800">
        <h2 className="text-3xl font-bold text-center mb-12">Simple Pricing</h2>
        <PricingTable />
      </section>

      <footer className="border-t border-gray-800 px-6 py-8 text-center text-gray-500 text-sm">
        StreamVault — streams sourced from publicly available IPTV data
      </footer>
    </div>
  )
}
