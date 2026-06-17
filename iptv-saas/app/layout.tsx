import type { Metadata } from "next";
import { Geist } from "next/font/google";
import "./globals.css";

const geist = Geist({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "StreamVault — Premium IPTV Playlist Manager",
  description: "Curated, validated live TV playlists for VLC, Kodi, Plex and more.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${geist.className} h-full`}>
      <body className="min-h-full bg-gray-950 text-gray-100 antialiased">{children}</body>
    </html>
  );
}
