'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'

export default function SignUpPage() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
  })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const router = useRouter()

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    })
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')

    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match')
      return
    }

    if (formData.password.length < 8) {
      setError('Password must be at least 8 characters')
      return
    }

    setLoading(true)

    try {
      const response = await fetch('/api/auth/signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: formData.email,
          password: formData.password,
          name: formData.name,
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        // Show detailed error information
        const errorMessage = data.details || data.error || 'Failed to create account'
        const errorInfo = data.errorName ? ` (${data.errorName})` : ''
        throw new Error(`${errorMessage}${errorInfo}`)
      }

      router.push('/auth/signin?registered=true')
    } catch (err: any) {
      // Display detailed error message
      const errorMessage = err.message || 'An error occurred. Please try again.'
      console.error('Signup error:', err)
      setError(errorMessage)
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
              Create Account
            </h2>
            <p 
              className="text-white/60 font-light"
              style={{ fontFamily: 'Inter, sans-serif', letterSpacing: '0.02em' }}
            >
              Join MirrorMind and start your beauty journey
            </p>
          </div>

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
                htmlFor="name" 
                className="block text-xs font-semibold text-white/80 mb-2 tracking-wider uppercase"
                style={{ fontFamily: 'Inter, sans-serif', letterSpacing: '0.1em' }}
              >
                Full Name (Optional)
              </label>
              <input
                id="name"
                name="name"
                type="text"
                value={formData.name}
                onChange={handleChange}
                className="w-full px-4 py-3 border border-white/10 rounded-xl bg-[#1A1A1A] text-white placeholder:text-white/40 focus:outline-none focus:ring-2 focus:ring-mind-violet/50 focus:border-mind-violet/50 transition-all"
                style={{ fontFamily: 'Inter, sans-serif' }}
                placeholder="Your name"
              />
            </div>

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
                name="email"
                type="email"
                value={formData.email}
                onChange={handleChange}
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
                name="password"
                type="password"
                value={formData.password}
                onChange={handleChange}
                required
                minLength={8}
                className="w-full px-4 py-3 border border-white/10 rounded-xl bg-[#1A1A1A] text-white placeholder:text-white/40 focus:outline-none focus:ring-2 focus:ring-mind-violet/50 focus:border-mind-violet/50 transition-all"
                style={{ fontFamily: 'Inter, sans-serif' }}
                placeholder="••••••••"
              />
              <p 
                className="mt-1 text-xs text-white/40 font-light"
                style={{ fontFamily: 'Inter, sans-serif' }}
              >
                Must be at least 8 characters
              </p>
            </div>

            <div>
              <label 
                htmlFor="confirmPassword" 
                className="block text-xs font-semibold text-white/80 mb-2 tracking-wider uppercase"
                style={{ fontFamily: 'Inter, sans-serif', letterSpacing: '0.1em' }}
              >
                Confirm Password
              </label>
              <input
                id="confirmPassword"
                name="confirmPassword"
                type="password"
                value={formData.confirmPassword}
                onChange={handleChange}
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
              {loading ? 'Creating account...' : 'Create Account'}
            </button>
          </form>

          <div className="mt-8 text-center">
            <p 
              className="text-white/60 font-light"
              style={{ fontFamily: 'Inter, sans-serif' }}
            >
              Already have an account?{' '}
              <Link 
                href="/auth/signin" 
                className="text-mind-violet-light hover:text-mind-violet font-semibold transition-colors"
              >
                Sign in
              </Link>
            </p>
          </div>
        </div>
      </div>
    </main>
  )
}
