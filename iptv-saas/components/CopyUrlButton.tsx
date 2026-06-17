'use client'

export default function CopyUrlButton({ text }: { text: string }) {
  return (
    <button
      onClick={() => navigator.clipboard.writeText(text)}
      className="bg-gray-700 hover:bg-gray-600 text-xs text-white px-3 py-1.5 rounded shrink-0"
    >
      Copy
    </button>
  )
}
