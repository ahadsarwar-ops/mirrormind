'use client'

import { useState, useEffect } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import Button from '@/components/ui/Button'
import Card from '@/components/ui/Card'

export default function ProfilePage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/auth/signin')
    }
  }, [status, router])

  if (status === 'loading') {
    return (
      <main className="min-h-screen bg-[#050505] py-16">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-4xl">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-2 border-white/10 border-t-mind-violet mx-auto"></div>
            <p 
              className="mt-6 text-white/60 font-light"
              style={{ fontFamily: 'Inter, sans-serif' }}
            >
              Loading profile...
            </p>
          </div>
        </div>
      </main>
    )
  }

  if (!session?.user) {
    return null
  }

  return (
    <main className="min-h-screen bg-[#050505] py-16">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-4xl">
        {/* Header */}
        <div className="mb-12">
          <h1 
            className="text-4xl sm:text-5xl font-bold text-white mb-4 tracking-tight"
            style={{ fontFamily: 'Cormorant Garamond, serif' }}
          >
            Profile Settings
          </h1>
          <p 
            className="text-lg text-white/60 font-light"
            style={{ fontFamily: 'Inter, sans-serif', letterSpacing: '0.02em' }}
          >
            Manage your account information
          </p>
        </div>

        {/* Success Message */}
        {success && (
          <div className="mb-6 bg-green-400/20 border border-green-400/30 rounded-xl p-4">
            <div className="flex items-center gap-3">
              <svg className="w-5 h-5 text-green-300 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <p 
                className="text-green-300 font-light"
                style={{ fontFamily: 'Inter, sans-serif' }}
              >
                {success}
              </p>
            </div>
          </div>
        )}

        {/* Error Message */}
        {error && (
          <div className="mb-6 bg-red-400/20 border border-red-400/30 rounded-xl p-4">
            <div className="flex items-center gap-3">
              <svg className="w-5 h-5 text-red-300 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <p 
                className="text-red-300 font-light"
                style={{ fontFamily: 'Inter, sans-serif' }}
              >
                {error}
              </p>
            </div>
          </div>
        )}

        {/* Profile Information Card */}
        <div className="luxury-card mb-8">
          <div className="p-10 md:p-12">
            <h2 
              className="text-2xl font-bold text-white mb-8 tracking-tight"
              style={{ fontFamily: 'Cormorant Garamond, serif' }}
            >
              Account Information
            </h2>
            
            <div className="space-y-8">
              {/* Profile Picture */}
              <div className="flex items-center gap-6">
                <div className="w-20 h-20 rounded-full bg-mind-violet/20 flex items-center justify-center text-white text-2xl font-light border border-mind-violet/30">
                  {session.user?.name?.charAt(0).toUpperCase() || session.user?.email?.charAt(0).toUpperCase() || 'U'}
                </div>
                <div>
                  <h3 
                    className="text-xl font-light text-white tracking-tight"
                    style={{ fontFamily: 'Cormorant Garamond, serif' }}
                  >
                    {session.user?.name || 'User'}
                  </h3>
                  <p 
                    className="text-white/60 font-light"
                    style={{ fontFamily: 'Inter, sans-serif' }}
                  >
                    {session.user?.email}
                  </p>
                </div>
              </div>

              {/* User Details */}
              <div className="grid md:grid-cols-2 gap-8 pt-8 border-t border-white/10">
                <div>
                  <label 
                    className="block text-xs font-light text-white/60 mb-2 tracking-wide uppercase"
                    style={{ fontFamily: 'Inter, sans-serif', letterSpacing: '0.1em' }}
                  >
                    Full Name
                  </label>
                  <div 
                    className="px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white font-light"
                    style={{ fontFamily: 'Inter, sans-serif' }}
                  >
                    {session.user?.name || 'Not set'}
                  </div>
                </div>

                <div>
                  <label 
                    className="block text-xs font-light text-white/60 mb-2 tracking-wide uppercase"
                    style={{ fontFamily: 'Inter, sans-serif', letterSpacing: '0.1em' }}
                  >
                    Email Address
                  </label>
                  <div 
                    className="px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white font-light"
                    style={{ fontFamily: 'Inter, sans-serif' }}
                  >
                    {session.user?.email}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Account Actions Card */}
        <div className="luxury-card mb-8">
          <div className="p-10 md:p-12">
            <h2 
              className="text-2xl font-bold text-white mb-8 tracking-tight"
              style={{ fontFamily: 'Cormorant Garamond, serif' }}
            >
              Account Actions
            </h2>
            
            <div className="space-y-4">
              <div className="flex items-center justify-between p-6 bg-white/5 rounded-xl border border-white/10">
                <div>
                  <h3 
                    className="font-light text-white mb-1 tracking-tight"
                    style={{ fontFamily: 'Cormorant Garamond, serif' }}
                  >
                    Change Password
                  </h3>
                  <p 
                    className="text-sm text-white/60 font-light"
                    style={{ fontFamily: 'Inter, sans-serif' }}
                  >
                    Update your account password
                  </p>
                </div>
                <Button variant="outline" size="sm" disabled className="border-white/20 text-white/60 rounded-xl font-light tracking-wide">
                  Coming Soon
                </Button>
              </div>

              <div className="flex items-center justify-between p-6 bg-white/5 rounded-xl border border-white/10">
                <div>
                  <h3 
                    className="font-light text-white mb-1 tracking-tight"
                    style={{ fontFamily: 'Cormorant Garamond, serif' }}
                  >
                    Delete Account
                  </h3>
                  <p 
                    className="text-sm text-white/60 font-light"
                    style={{ fontFamily: 'Inter, sans-serif' }}
                  >
                    Permanently delete your account and all data
                  </p>
                </div>
                <Button variant="outline" size="sm" disabled className="border-white/20 text-white/60 rounded-xl font-light tracking-wide">
                  Coming Soon
                </Button>
              </div>
            </div>
          </div>
        </div>

        {/* Quick Links */}
        <div className="luxury-card">
          <div className="p-10 md:p-12">
            <h2 
              className="text-2xl font-bold text-white mb-8 tracking-tight"
              style={{ fontFamily: 'Cormorant Garamond, serif' }}
            >
              Quick Links
            </h2>
            
            <div className="grid md:grid-cols-2 gap-4">
              <Button href="/dashboard" variant="outline" className="justify-start border-white/20 text-white hover:bg-white/10 rounded-xl font-light tracking-wide">
                <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
                </svg>
                Dashboard
              </Button>

              <Button href="/upload" variant="outline" className="justify-start border-white/20 text-white hover:bg-white/10 rounded-xl font-light tracking-wide">
                <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
                New Analysis
              </Button>

              <Button href="/challenge" variant="outline" className="justify-start border-white/20 text-white hover:bg-white/10 rounded-xl font-light tracking-wide">
                <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                Challenge
              </Button>
            </div>
          </div>
        </div>
      </div>
    </main>
  )
}

