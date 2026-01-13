'use client'

import Link from 'next/link'
import { useState, useEffect, useCallback, useRef } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { useApiCall } from '@/hooks/use-api'
import Card from '@/components/ui/Card'
import Button from '@/components/ui/Button'
import Badge from '@/components/ui/Badge'

export default function DashboardPage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const { apiCall } = useApiCall()
  const [stats, setStats] = useState<any>(null)
  const [recentAnalyses, setRecentAnalyses] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [refreshing, setRefreshing] = useState(false)
  const hasLoadedOnceRef = useRef(false)
  const isRefreshingRef = useRef(false)

  // Redirect unauthenticated users to landing page
  useEffect(() => {
    if (status === 'unauthenticated') {
      router.replace('/')
    }
  }, [status, router])

  const loadDashboardData = useCallback(async () => {
    if (!session?.user?.email) {
      setLoading(false)
      return
    }

    // Always clear state before fetching
    setStats(null)
    setRecentAnalyses([])
    setError(null)
    setLoading(true)
    
    try {
      // Add cache busting to ensure fresh data
      const timestamp = Date.now()
      const data = await apiCall(`/api/dashboard?_t=${timestamp}`, {
        method: 'GET',
        cache: 'no-store',
        credentials: 'include',
      })
      if (data.success) {
        // Only set data if we got a successful response
        setStats(data.stats)
        setRecentAnalyses(data.recentAnalyses || [])
      } else {
        setError(data.error || 'Failed to load dashboard data')
      }
    } catch (err: any) {
      console.error('❌ Dashboard error:', err)
      setError(err.message || 'Failed to load dashboard data')
    } finally {
      setLoading(false)
    }
  }, [session, apiCall])

  const handleRefresh = async () => {
    if (!session?.user?.email) {
      console.warn('⚠️ No session found, cannot refresh')
      return
    }
    
    // Set refreshing flag to prevent useEffect from running
    isRefreshingRef.current = true
    
    // Clear all data immediately
    setStats(null)
    setRecentAnalyses([])
    setError(null)
    setRefreshing(true)
    
    // Clear any cached data
    if (typeof window !== 'undefined') {
      // Clear sessionStorage and localStorage
      sessionStorage.clear()
      localStorage.removeItem('dashboard-data')
      localStorage.removeItem('stats-cache')
    }
    
    // Small delay to show clearing effect, then reload page with cache busting
    setTimeout(() => {
      // Reset refs before reload so fresh data loads on reload
      isRefreshingRef.current = false
      hasLoadedOnceRef.current = false
      // Reload with cache busting parameter
      window.location.href = window.location.pathname + '?refresh=' + Date.now()
    }, 300)
  }

  useEffect(() => {
    // Always reset refs on mount to ensure fresh load
    hasLoadedOnceRef.current = false
    isRefreshingRef.current = false
    
    // IMMEDIATELY clear all data and set loading
    setStats(null)
    setRecentAnalyses([])
    setError(null)
    setLoading(true)
    
    // Don't proceed if no session
    if (!session?.user?.email) {
      if (session !== undefined) {
        // Session loaded but no user
        setLoading(false)
      }
      return
    }
    
    // Load data with a delay to ensure state is cleared and UI shows loading
    const timer = setTimeout(() => {
      hasLoadedOnceRef.current = true
      loadDashboardData()
    }, 150)
    
    return () => clearTimeout(timer)
    // Only depend on session?.user?.email
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [session?.user?.email, loadDashboardData])

  // Show loading/redirect state while checking authentication (after all hooks)
  if (status === 'loading' || status === 'unauthenticated') {
    return (
      <div className="min-h-screen bg-[#050505] flex items-center justify-center">
        <div className="text-white/60">
          {status === 'loading' ? 'Loading...' : 'Redirecting...'}
        </div>
      </div>
    )
  }

  // Skeleton loader component
  const SkeletonCard = () => (
    <div className="luxury-card p-8 animate-pulse">
      <div className="h-6 bg-white/10 rounded w-3/4 mb-4"></div>
      <div className="h-4 bg-white/10 rounded w-1/2 mb-2"></div>
      <div className="h-4 bg-white/10 rounded w-2/3"></div>
    </div>
  )

  if (loading) {
    return (
      <main className="min-h-screen bg-[#050505] py-16">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-7xl">
          {/* Header Skeleton */}
          <div className="mb-16">
            <div className="h-12 bg-white/10 rounded w-1/3 mb-4 animate-pulse"></div>
            <div className="h-6 bg-white/10 rounded w-1/4 animate-pulse"></div>
          </div>
          
          {/* Stats Grid Skeleton */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 mb-12">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="luxury-card p-8 animate-pulse">
                <div className="h-6 bg-white/10 rounded w-1/2 mb-6"></div>
                <div className="h-12 bg-white/10 rounded w-3/4 mb-2"></div>
                <div className="h-4 bg-white/10 rounded w-1/3"></div>
              </div>
            ))}
          </div>
          
          {/* Actions Skeleton */}
          <div className="mb-12">
            <div className="h-8 bg-white/10 rounded w-1/4 mb-8 animate-pulse"></div>
            <div className="grid md:grid-cols-3 gap-8">
              {[1, 2, 3].map((i) => (
                <SkeletonCard key={i} />
              ))}
            </div>
          </div>
          
          {/* Analyses Skeleton */}
          <div className="luxury-card p-10">
            <div className="h-8 bg-white/10 rounded w-1/3 mb-8 animate-pulse"></div>
            <div className="space-y-4">
              {[1, 2, 3].map((i) => (
                <div key={i} className="luxury-card p-6 animate-pulse">
                  <div className="flex items-center gap-5">
                    <div className="w-16 h-16 bg-white/10 rounded-xl"></div>
                    <div className="flex-1">
                      <div className="h-6 bg-white/10 rounded w-1/3 mb-2"></div>
                      <div className="h-4 bg-white/10 rounded w-1/2"></div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </main>
    )
  }

  if (!session?.user?.email) {
    return (
      <main className="min-h-screen bg-[#050505] py-16">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-2xl py-20">
          <div className="luxury-card p-12 text-center">
            <div className="w-16 h-16 bg-mind-violet/20 rounded-full flex items-center justify-center mx-auto mb-6 border border-mind-violet/30">
              <svg className="w-8 h-8 text-mind-violet-light" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
              </svg>
            </div>
            <h2 
              className="text-2xl font-bold text-white mb-4 tracking-tight"
              style={{ fontFamily: 'Cormorant Garamond, serif' }}
            >
              Sign In Required
            </h2>
            <p 
              className="text-white/60 mb-8 font-light"
              style={{ fontFamily: 'Inter, sans-serif' }}
            >
              Please sign in to view your personalized dashboard
            </p>
            <Button 
              href="/auth/signin" 
              size="lg" 
              className="bg-mind-violet hover:bg-mind-violet-dark text-white rounded-xl font-semibold tracking-wider uppercase"
              style={{ fontFamily: 'Inter, sans-serif', letterSpacing: '0.1em' }}
            >
              Sign In
            </Button>
          </div>
        </div>
      </main>
    )
  }

  const userStats = loading || !stats ? {
    totalAnalyses: 0,
    currentBeautyScore: 0,
    previousBeautyScore: 0,
    challengeProgress: 0,
    challengeDays: 14,
    savedProductsCount: 0,
  } : stats

  const scoreImprovement = userStats.currentBeautyScore - userStats.previousBeautyScore

  return (
    <main className="min-h-screen bg-[#050505] py-16">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-7xl">
        {/* Header Section */}
        <div className="mb-16">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6 mb-10">
            <div className="space-y-3">
              <h1 
                className="text-5xl sm:text-6xl font-bold text-white tracking-tight"
                style={{ fontFamily: 'Cormorant Garamond, serif' }}
              >
                Welcome back, {session?.user?.name || session?.user?.email?.split('@')[0]}! 👋
              </h1>
              <p 
                className="text-lg text-white/60 font-light"
                style={{ fontFamily: 'Inter, sans-serif', letterSpacing: '0.02em' }}
              >
                Your personalized beauty journey dashboard
              </p>
            </div>
            <button
              onClick={handleRefresh}
              disabled={refreshing || loading}
              className="px-5 py-2.5 luxury-card border-white/10 hover:border-mind-violet/30 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
            >
              <svg 
                className={`w-4 h-4 text-white/60 ${refreshing ? 'animate-spin' : ''}`} 
                fill="none" 
                stroke="currentColor" 
                viewBox="0 0 24 24"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
              </svg>
              <span 
                className="text-xs font-semibold text-white/80 tracking-wider uppercase"
                style={{ fontFamily: 'Inter, sans-serif', letterSpacing: '0.1em' }}
              >
                {refreshing ? 'Refreshing...' : 'Refresh'}
              </span>
            </button>
          </div>

          {/* Quick Stats & Welcome Section */}
          <div className="grid md:grid-cols-2 gap-6 mb-8">
            {/* Welcome Card */}
            <div className="luxury-card p-10">
              <div className="flex items-start justify-between mb-6">
                <div>
                  <h2 
                    className="text-2xl font-bold mb-3 tracking-tight"
                    style={{ fontFamily: 'Cormorant Garamond, serif' }}
                  >
                    Your Beauty Journey
                  </h2>
                  <p 
                    className="text-white/60 text-base font-light leading-relaxed"
                    style={{ fontFamily: 'Inter, sans-serif' }}
                  >
                    Track your progress and discover personalized skincare insights powered by AI
                  </p>
                </div>
                <div className="w-12 h-12 bg-mind-violet/20 rounded-full flex items-center justify-center flex-shrink-0 border border-mind-violet/30">
                  <svg className="w-5 h-5 text-mind-violet-light" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
              </div>
              <div className="flex flex-wrap gap-3 mt-8">
                <div className="px-4 py-2 luxury-card border-white/10">
                  <span 
                    className="text-xs font-semibold tracking-wider uppercase text-white/80"
                    style={{ fontFamily: 'Inter, sans-serif', letterSpacing: '0.1em' }}
                  >
                    ✨ AI-Powered
                  </span>
                </div>
                <div className="px-4 py-2 luxury-card border-white/10">
                  <span 
                    className="text-xs font-semibold tracking-wider uppercase text-white/80"
                    style={{ fontFamily: 'Inter, sans-serif', letterSpacing: '0.1em' }}
                  >
                    📊 Real-time Analysis
                  </span>
                </div>
                <div className="px-4 py-2 luxury-card border-white/10">
                  <span 
                    className="text-xs font-semibold tracking-wider uppercase text-white/80"
                    style={{ fontFamily: 'Inter, sans-serif', letterSpacing: '0.1em' }}
                  >
                    🎯 Personalized
                  </span>
                </div>
              </div>
            </div>

            {/* Quick Tips Card */}
            <div className="luxury-card p-10">
              <div className="flex items-center gap-4 mb-6">
                <div className="w-10 h-10 bg-mind-violet/20 rounded-full flex items-center justify-center border border-mind-violet/30">
                  <svg className="w-5 h-5 text-mind-violet-light" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M13 10V3L4 14h7v7l9-11h-7z" />
                  </svg>
                </div>
                <h3 
                  className="text-xl font-bold text-white tracking-tight"
                  style={{ fontFamily: 'Cormorant Garamond, serif' }}
                >
                  Quick Tips
                </h3>
              </div>
              <ul className="space-y-4">
                <li className="flex items-start gap-4">
                  <svg className="w-4 h-4 text-mind-violet-light mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M5 13l4 4L19 7" />
                  </svg>
                  <span 
                    className="text-white/60 font-light"
                    style={{ fontFamily: 'Inter, sans-serif' }}
                  >
                    Upload a new selfie weekly to track improvements
                  </span>
                </li>
                <li className="flex items-start gap-4">
                  <svg className="w-4 h-4 text-mind-violet-light mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M5 13l4 4L19 7" />
                  </svg>
                  <span 
                    className="text-white/60 font-light"
                    style={{ fontFamily: 'Inter, sans-serif' }}
                  >
                    Complete the 14-day challenge for best results
                  </span>
                </li>
                <li className="flex items-start gap-4">
                  <svg className="w-4 h-4 text-mind-violet-light mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M5 13l4 4L19 7" />
                  </svg>
                  <span 
                    className="text-white/60 font-light"
                    style={{ fontFamily: 'Inter, sans-serif' }}
                  >
                    Explore personalized product recommendations
                  </span>
                </li>
              </ul>
            </div>
          </div>
        </div>

        {/* Error Message */}
        {error && (
          <div className="mb-8 luxury-card border-l-4 border-red-400/50 p-6">
            <div className="flex items-center gap-4">
              <svg className="w-5 h-5 text-red-300 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <div className="flex-1">
                <p 
                  className="text-white font-semibold tracking-wide"
                  style={{ fontFamily: 'Inter, sans-serif' }}
                >
                  Error loading dashboard
                </p>
                <p 
                  className="text-white/60 text-sm mt-1 font-light"
                  style={{ fontFamily: 'Inter, sans-serif' }}
                >
                  {error}
                </p>
              </div>
              <button
                onClick={() => {
                  setError(null)
                  setLoading(true)
                  if (!isRefreshingRef.current) {
                    loadDashboardData()
                  }
                }}
                className="px-4 py-2 bg-mind-violet hover:bg-mind-violet-dark text-white rounded-xl transition-colors text-xs font-semibold tracking-wider uppercase"
                style={{ fontFamily: 'Inter, sans-serif', letterSpacing: '0.1em' }}
              >
                Retry
              </button>
            </div>
          </div>
        )}

        {/* Stats Grid - Modern Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 mb-12">
          <div className="luxury-card p-8 animate-fade-in-up">
            <div className="flex items-center justify-between mb-6">
              <h3 
                className="text-xs font-semibold text-white/60 uppercase tracking-wider"
                style={{ fontFamily: 'Inter, sans-serif', letterSpacing: '0.1em' }}
              >
                Health Score
              </h3>
              <div className="w-10 h-10 bg-mind-violet/20 rounded-full flex items-center justify-center border border-mind-violet/30 hover-scale-smooth">
                <svg className="w-5 h-5 text-mind-violet-light" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                </svg>
              </div>
            </div>
            <div 
              className="text-4xl font-bold text-white mb-3 tracking-tight"
              style={{ fontFamily: 'Cormorant Garamond, serif' }}
            >
              {userStats.currentBeautyScore || 0}
            </div>
            {scoreImprovement !== 0 && (
              <div className="text-xs">
                {scoreImprovement > 0 ? (
                  <span 
                    className="text-green-300 font-semibold"
                    style={{ fontFamily: 'Inter, sans-serif' }}
                  >
                    +{scoreImprovement} points ↗
                  </span>
                ) : (
                  <span 
                    className="text-white/40 font-light"
                    style={{ fontFamily: 'Inter, sans-serif' }}
                  >
                    {scoreImprovement} points ↘
                  </span>
                )}
              </div>
            )}
          </div>

          <div className="luxury-card p-8 animate-fade-in-up">
            <div className="flex items-center justify-between mb-6">
              <h3 
                className="text-xs font-semibold text-white/60 uppercase tracking-wider"
                style={{ fontFamily: 'Inter, sans-serif', letterSpacing: '0.1em' }}
              >
                Total Analyses
              </h3>
              <div className="w-10 h-10 bg-mind-violet/20 rounded-full flex items-center justify-center border border-mind-violet/30 hover-scale-smooth">
                <svg className="w-5 h-5 text-mind-violet-light" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
              </div>
            </div>
            <div 
              className="text-4xl font-bold text-white mb-2 tracking-tight"
              style={{ fontFamily: 'Cormorant Garamond, serif' }}
            >
              {userStats.totalAnalyses || 0}
            </div>
            <div 
              className="text-xs text-white/40 font-light uppercase tracking-wider"
              style={{ fontFamily: 'Inter, sans-serif', letterSpacing: '0.1em' }}
            >
              Completed
            </div>
          </div>

          <div className="luxury-card p-8 animate-fade-in-up">
            <div className="flex items-center justify-between mb-6">
              <h3 
                className="text-xs font-semibold text-white/60 uppercase tracking-wider"
                style={{ fontFamily: 'Inter, sans-serif', letterSpacing: '0.1em' }}
              >
                Challenge
              </h3>
              <div className="w-10 h-10 bg-mind-violet/20 rounded-full flex items-center justify-center border border-mind-violet/30 hover-scale-smooth">
                <svg className="w-5 h-5 text-mind-violet-light" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
            </div>
            <div 
              className="text-4xl font-bold text-white mb-4 tracking-tight"
              style={{ fontFamily: 'Cormorant Garamond, serif' }}
            >
              {userStats.challengeProgress || 0}/14
            </div>
            <div className="w-full bg-white/10 rounded-full h-1 overflow-hidden">
              <div
                className="bg-mind-violet h-1 rounded-full transition-all duration-500"
                style={{ width: `${Math.min(((userStats.challengeProgress || 0) / 7) * 100, 100)}%` }}
              />
            </div>
          </div>

          <div className="luxury-card p-8 animate-fade-in-up">
            <div className="flex items-center justify-between mb-6">
              <h3 
                className="text-xs font-semibold text-white/60 uppercase tracking-wider"
                style={{ fontFamily: 'Inter, sans-serif', letterSpacing: '0.1em' }}
              >
                Saved Products
              </h3>
              <div className="w-10 h-10 bg-mind-violet/20 rounded-full flex items-center justify-center border border-mind-violet/30 hover-scale-smooth">
                <svg className="w-5 h-5 text-mind-violet-light" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                </svg>
              </div>
            </div>
            <div 
              className="text-4xl font-bold text-white mb-2 tracking-tight"
              style={{ fontFamily: 'Cormorant Garamond, serif' }}
            >
              {userStats.savedProductsCount || 0}
            </div>
            <div 
              className="text-xs text-white/40 font-light uppercase tracking-wider"
              style={{ fontFamily: 'Inter, sans-serif', letterSpacing: '0.1em' }}
            >
              Favorites
            </div>
          </div>
        </div>

        {/* Main Actions - Modern CTA Cards */}
        <div className="mb-12">
          <h2 
            className="text-3xl font-bold text-white mb-8 tracking-tight"
            style={{ fontFamily: 'Cormorant Garamond, serif' }}
          >
            Get Started
          </h2>
          <div className="grid md:grid-cols-3 gap-8">
            <Link href="/upload" className="group">
              <div className="luxury-card p-8 hover:border-mind-violet/30 transition-all h-full animate-fade-in-up">
                <div className="flex items-center gap-5 mb-6">
                  <div className="w-12 h-12 bg-mind-violet rounded-xl flex items-center justify-center group-hover:scale-105 transition-transform">
                    <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <span 
                        className="text-xs font-semibold text-white/60 bg-white/10 px-2.5 py-1 rounded-xl"
                        style={{ fontFamily: 'Inter, sans-serif' }}
                      >
                        1
                      </span>
                      <h3 
                        className="text-xl font-bold text-white tracking-tight"
                        style={{ fontFamily: 'Cormorant Garamond, serif' }}
                      >
                        Analyze Skin
                      </h3>
                    </div>
                    <p 
                      className="text-sm text-white/60 font-light"
                      style={{ fontFamily: 'Inter, sans-serif' }}
                    >
                      Upload a selfie for AI analysis
                    </p>
                  </div>
                </div>
                <div className="pt-6 border-t border-white/10">
                  <span 
                    className="text-white/80 font-semibold text-sm group-hover:text-white flex items-center gap-2 transition-colors"
                    style={{ fontFamily: 'Inter, sans-serif' }}
                  >
                    Start Analysis
                    <svg className="w-4 h-4 group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 5l7 7-7 7" />
                    </svg>
                  </span>
                </div>
              </div>
            </Link>

            <Link href="/challenge" className="group">
              <div className="luxury-card p-8 hover:border-mind-violet/30 transition-all h-full animate-fade-in-up">
                <div className="flex items-center gap-5 mb-6">
                  <div className="w-12 h-12 bg-mind-violet/30 rounded-xl flex items-center justify-center group-hover:scale-105 transition-transform border border-mind-violet/30">
                    <svg className="w-6 h-6 text-mind-violet-light" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <span 
                        className="text-xs font-semibold text-white/60 bg-white/10 px-2.5 py-1 rounded-xl"
                        style={{ fontFamily: 'Inter, sans-serif' }}
                      >
                        2
                      </span>
                      <h3 
                        className="text-xl font-bold text-white tracking-tight"
                        style={{ fontFamily: 'Cormorant Garamond, serif' }}
                      >
                        Start Challenge
                      </h3>
                    </div>
                    <p 
                      className="text-sm text-white/60 font-light"
                      style={{ fontFamily: 'Inter, sans-serif' }}
                    >
                      Track your skincare progress
                    </p>
                  </div>
                </div>
                <div className="pt-6 border-t border-white/10">
                  <span 
                    className="text-white/80 font-semibold text-sm group-hover:text-white flex items-center gap-2 transition-colors"
                    style={{ fontFamily: 'Inter, sans-serif' }}
                  >
                    {userStats.challengeProgress > 0 ? 'Continue Challenge' : 'Start Challenge'}
                    <svg className="w-4 h-4 group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 5l7 7-7 7" />
                    </svg>
                  </span>
                </div>
              </div>
            </Link>
          </div>
        </div>

        {/* Recent Analyses */}
        <div className="luxury-card p-10">
          <div className="flex justify-between items-center mb-8">
            <div>
              <h2 
                className="text-2xl font-bold text-white mb-2 tracking-tight"
                style={{ fontFamily: 'Cormorant Garamond, serif' }}
              >
                Analysis History
              </h2>
              <p 
                className="text-sm text-white/60 font-light"
                style={{ fontFamily: 'Inter, sans-serif' }}
              >
                Your past skin analyses
              </p>
            </div>
            <Button 
              href="/upload" 
              variant="outline" 
              size="sm" 
              className="border-2 border-white/20 text-white hover:bg-white/10 rounded-xl font-semibold tracking-wider uppercase"
              style={{ fontFamily: 'Inter, sans-serif', letterSpacing: '0.1em' }}
            >
              New Analysis
            </Button>
          </div>
          <div className="space-y-4">
            {recentAnalyses.length > 0 ? (
              recentAnalyses.map((analysis) => (
                <Link
                  key={analysis.id}
                  href={`/results?id=${analysis.id}`}
                  className="flex items-center justify-between p-6 luxury-card hover:border-mind-violet/30 transition-all group"
                >
                  <div className="flex items-center gap-5">
                    {analysis.imageUrl ? (
                      <div className="w-16 h-16 rounded-xl overflow-hidden bg-[#1A1A1A] flex-shrink-0 border border-white/10">
                        <img
                          src={(() => {
                            const url = analysis.imageUrl
                            if (url.startsWith('http://') || url.startsWith('https://')) return url
                            if (url.startsWith('/uploads')) return url
                            return `/uploads/${url}`
                          })()}
                          alt="Analysis"
                          className="w-full h-full object-cover"
                          onError={(e) => {
                            const target = e.target as HTMLImageElement
                            target.style.display = 'none'
                            target.parentElement!.innerHTML = '<div class="w-full h-full bg-mind-violet/20 flex items-center justify-center"><span class="text-lg font-bold text-white">' + (analysis.beautyScore || 'N/A') + '</span></div>'
                          }}
                        />
                      </div>
                    ) : (
                      <div className="w-16 h-16 bg-mind-violet/20 rounded-xl flex items-center justify-center flex-shrink-0 border border-mind-violet/30">
                        <span 
                          className="text-lg font-bold text-white"
                          style={{ fontFamily: 'Cormorant Garamond, serif' }}
                        >
                          {analysis.beautyScore || 'N/A'}
                        </span>
                      </div>
                    )}
                    <div>
                      <h3 
                        className="font-bold text-white mb-2 tracking-tight"
                        style={{ fontFamily: 'Cormorant Garamond, serif' }}
                      >
                        Analysis #{analysis.id?.slice(0, 8) || 'N/A'}
                      </h3>
                      <p 
                        className="text-sm text-white/60 mb-2 font-light"
                        style={{ fontFamily: 'Inter, sans-serif' }}
                      >
                        {analysis.createdAt ? new Date(analysis.createdAt).toLocaleDateString('en-US', {
                          month: 'short',
                          day: 'numeric',
                          year: 'numeric',
                        }) : 'Date not available'}
                      </p>
                      {analysis.skinType && (
                        <span 
                          className="inline-block text-xs px-3 py-1 bg-mind-violet/20 text-mind-violet-light rounded-xl font-semibold border border-mind-violet/30"
                          style={{ fontFamily: 'Inter, sans-serif' }}
                        >
                          {analysis.skinType}
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-6">
                    <div className="text-right">
                      <div 
                        className="text-2xl font-bold text-white tracking-tight"
                        style={{ fontFamily: 'Cormorant Garamond, serif' }}
                      >
                        {analysis.beautyScore || 0}
                      </div>
                      <div 
                        className="text-xs text-white/40 font-light uppercase tracking-wider"
                        style={{ fontFamily: 'Inter, sans-serif', letterSpacing: '0.1em' }}
                      >
                        Score
                      </div>
                    </div>
                    <svg className="w-4 h-4 text-white/40 group-hover:text-white transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 5l7 7-7 7" />
                    </svg>
                  </div>
                </Link>
              ))
            ) : (
              <div className="text-center py-16">
                <div className="w-20 h-20 bg-mind-violet/20 rounded-full flex items-center justify-center mx-auto mb-6 border border-mind-violet/30">
                  <svg className="w-10 h-10 text-mind-violet-light" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                </div>
                <p 
                  className="text-white font-semibold mb-3 tracking-tight"
                  style={{ fontFamily: 'Cormorant Garamond, serif' }}
                >
                      <div className="text-center py-16">
                        <div className="w-32 h-32 mx-auto mb-8 bg-mind-violet/10 rounded-full flex items-center justify-center">
                          <svg className="w-20 h-20 text-mind-violet-light" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                          </svg>
                        </div>
                        <h3 
                          className="text-2xl font-semibold text-white mb-4"
                          style={{ fontFamily: 'Cormorant Garamond, serif' }}
                        >
                          No Analyses Yet
                        </h3>
                        <p 
                          className="text-white/60 mb-8 max-w-md mx-auto font-light text-base leading-relaxed"
                          style={{ fontFamily: 'Inter, sans-serif' }}
                        >
                          Start your beauty journey by uploading your first selfie. Get personalized insights and track your progress over time.
                        </p>
                        <Button
                          href="/upload"
                          size="lg"
                          className="bg-mind-violet hover:bg-mind-violet-dark text-white px-8 py-4 text-base font-semibold tracking-wider rounded-xl uppercase transition-all"
                          style={{ fontFamily: 'Inter, sans-serif', letterSpacing: '0.1em' }}
                        >
                          Upload Your First Photo
                        </Button>
                      </div>
                </p>
                <p 
                  className="text-white/60 text-sm mb-8 font-light"
                  style={{ fontFamily: 'Inter, sans-serif' }}
                >
                  Start by uploading a selfie to get your first analysis!
                </p>
                <Button 
                  href="/upload" 
                  className="bg-mind-violet hover:bg-mind-violet-dark text-white rounded-xl font-semibold tracking-wider uppercase"
                  style={{ fontFamily: 'Inter, sans-serif', letterSpacing: '0.1em' }}
                >
                  Upload Selfie
                </Button>
              </div>
            )}
          </div>
        </div>
      </div>
    </main>
  )
}