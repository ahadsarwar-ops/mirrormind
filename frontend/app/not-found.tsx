import Link from 'next/link'

export default function NotFound() {
  return (
    <main className="min-h-screen bg-[#050505] flex items-center justify-center px-4">
      <div className="text-center max-w-md">
        <h1 
          className="text-6xl font-bold text-white mb-4"
          style={{ fontFamily: 'Cormorant Garamond, serif' }}
        >
          404
        </h1>
        <h2 
          className="text-2xl font-semibold text-white mb-4"
          style={{ fontFamily: 'Cormorant Garamond, serif' }}
        >
          Page Not Found
        </h2>
        <p className="text-white/60 mb-8" style={{ fontFamily: 'Inter, sans-serif' }}>
          The page you're looking for doesn't exist or has been moved.
        </p>
        <Link
          href="/"
          className="inline-block px-6 py-3 bg-mind-violet hover:bg-mind-violet-dark text-white rounded-xl transition-colors uppercase tracking-wider"
          style={{ fontFamily: 'Inter, sans-serif', letterSpacing: '0.1em' }}
        >
          Go Home
        </Link>
      </div>
    </main>
  )
}

