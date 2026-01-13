'use client'

import { useState, useEffect, Suspense } from 'react'
import { signIn } from 'next-auth/react'
import { useRouter, useSearchParams } from 'next/navigation'
import Link from 'next/link'

function SignInForm() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [loading, setLoading] = useState(false)
  const router = useRouter()
  const searchParams = useSearchParams()

  useEffect(() => {
    if (searchParams.get('registered') === 'true') {
      setSuccess('Account created successfully! Please sign in.')
    }
  }, [searchParams])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      const result = await signIn('credentials', {
        email,
        password,
        redirect: false,
      })

      if (result?.error) {
        if (result.error.includes('Database')) {
          setError('Database not set up. Please contact support.')
        } else {
          setError('Invalid email or password. Please check your credentials.')
        }
      } else if (result?.ok) {
        router.push('/dashboard')
        router.refresh()
      } else {
        setError('Sign in failed. Please try again.')
      }
    } catch (err: any) {
      setError(err.message || 'An unexpected error occurred.')
    } finally {
      setLoading(false)
    }
  }


  return (
    <main className="min-h-screen bg-[#050505] py-16 flex items-center">
      <div className="container mx-auto px-4 max-w-md w-full">
        <div className="luxury-card p-10 md:p-12">
          <div className="text-center mb-10">
            <Link href="/" className="inline-block mb-6">
              <h1 
                className="text-4xl font-bold text-white tracking-tight"
                style={{ fontFamily: 'Cormorant Garamond, serif' }}
              >
                MirrorMind
              </h1>
            </Link>
            <h2 
              className="text-3xl font-bold text-white mb-3 tracking-tight"
              style={{ fontFamily: 'Cormorant Garamond, serif' }}
            >
              Welcome Back
            </h2>
            <p 
              className="text-white/60 font-light"
              style={{ fontFamily: 'Inter, sans-serif', letterSpacing: '0.02em' }}
            >
              Sign in to continue your beauty journey
            </p>
          </div>

          {success && (
            <div className="mb-6 p-4 bg-green-400/20 border border-green-400/30 rounded-xl">
              <p 
                className="text-green-300 text-sm font-light"
                style={{ fontFamily: 'Inter, sans-serif' }}
              >
                {success}
              </p>
            </div>
          )}

          {error && (
            <div className="mb-6 p-4 bg-red-400/20 border border-red-400/30 rounded-xl">
              <p 
                className="text-red-300 text-sm font-light"
                style={{ fontFamily: 'Inter, sans-serif' }}
              >
                {error}
              </p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label 
                htmlFor="email" 
                className="block text-xs font-semibold text-white/80 mb-2 tracking-wider uppercase"
                style={{ fontFamily: 'Inter, sans-serif', letterSpacing: '0.1em' }}
              >
                Email Address
              </label>
              <input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="w-full px-4 py-3 border border-white/10 rounded-xl bg-[#1A1A1A] text-white placeholder:text-white/40 focus:outline-none focus:ring-2 focus:ring-mind-violet/50 focus:border-mind-violet/50 transition-all"
                style={{ fontFamily: 'Inter, sans-serif' }}
                placeholder="your@email.com"
              />
            </div>

            <div>
              <label 
                htmlFor="password" 
                className="block text-xs font-semibold text-white/80 mb-2 tracking-wider uppercase"
                style={{ fontFamily: 'Inter, sans-serif', letterSpacing: '0.1em' }}
              >
                Password
              </label>
              <input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="w-full px-4 py-3 border border-white/10 rounded-xl bg-[#1A1A1A] text-white placeholder:text-white/40 focus:outline-none focus:ring-2 focus:ring-mind-violet/50 focus:border-mind-violet/50 transition-all"
                style={{ fontFamily: 'Inter, sans-serif' }}
                placeholder="••••••••"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full px-6 py-4 bg-mind-violet hover:bg-mind-violet-dark text-white rounded-xl font-semibold tracking-wider uppercase transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              style={{ fontFamily: 'Inter, sans-serif', letterSpacing: '0.1em' }}
            >
              {loading ? 'Signing in...' : 'Sign In'}
            </button>
          </form>

          <div className="mt-8 text-center">
            <p 
              className="text-white/60 font-light"
              style={{ fontFamily: 'Inter, sans-serif' }}
            >
              Don't have an account?{' '}
              <Link 
                href="/auth/signup" 
                className="text-mind-violet-light hover:text-mind-violet font-semibold transition-colors"
              >
                Sign up
              </Link>
            </p>
          </div>
        </div>
      </div>
    </main>
  )
}

export default function SignInPage() {
  return (
    <Suspense fallback={
      <main className="min-h-screen bg-[#050505] py-16 flex items-center">
        <div className="container mx-auto px-4 max-w-md">
          <div className="luxury-card p-10">
            <div className="text-center">
              <div className="animate-spin rounded-full h-8 w-8 border-2 border-white/10 border-t-mind-violet mx-auto"></div>
              <p 
                className="mt-4 text-white/60 font-light"
                style={{ fontFamily: 'Inter, sans-serif' }}
              >
                Loading...
              </p>
            </div>
          </div>
        </div>
      </main>
    }>
      <SignInForm />
    </Suspense>
  )
}
