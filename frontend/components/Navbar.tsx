'use client'

import Link from 'next/link'
import { useSession, signOut } from 'next-auth/react'
import { useState } from 'react'
import Logo from './Logo'

export default function Navbar() {
  const { data: session, status } = useSession()
  const isLoading = status === 'loading'
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [userMenuOpen, setUserMenuOpen] = useState(false)

  const handleSignOut = async () => {
    await signOut({ callbackUrl: '/' })
  }

  return (
    <nav className="sticky top-0 z-50 bg-[#050505]/95 backdrop-blur-xl border-b border-white/10">
      <div className="container mx-auto px-6">
        <div className="flex justify-between items-center h-20">
          {/* Logo */}
          <Logo size="md" />
          
          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center gap-1">
            {isLoading ? (
              <div className="px-4 py-2 text-white/60">Loading...</div>
            ) : session ? (
              <>
                <Link 
                  href="/upload" 
                  className="px-5 py-2.5 text-white/80 hover:text-white smooth-transition font-normal text-sm tracking-wider uppercase"
                  style={{ fontFamily: 'Inter, sans-serif', letterSpacing: '0.1em' }}
                >
                  MirrorScan
                </Link>
                <Link 
                  href="/nearby-stores" 
                  className="px-5 py-2.5 text-white/80 hover:text-white smooth-transition font-normal text-sm tracking-wider uppercase"
                  style={{ fontFamily: 'Inter, sans-serif', letterSpacing: '0.1em' }}
                >
                  Shops
                </Link>
                <Link 
                  href="/products" 
                  className="px-5 py-2.5 text-white/80 hover:text-white smooth-transition font-normal text-sm tracking-wider uppercase"
                  style={{ fontFamily: 'Inter, sans-serif', letterSpacing: '0.1em' }}
                >
                  Products
                </Link>
                <Link 
                  href="/doctors" 
                  className="px-5 py-2.5 text-white/80 hover:text-white smooth-transition font-normal text-sm tracking-wider uppercase"
                  style={{ fontFamily: 'Inter, sans-serif', letterSpacing: '0.1em' }}
                >
                  Doctors
                </Link>
                <div className="relative">
                  <button 
                    onClick={() => setUserMenuOpen(!userMenuOpen)}
                    className="flex items-center gap-2 px-3 py-2 text-white/80 hover:text-white smooth-transition rounded-sm hover:bg-white/10"
                  >
                    <div className="w-8 h-8 rounded-full bg-mind-violet/20 flex items-center justify-center text-white text-xs font-light border border-mind-violet/30">
                      {session.user?.name?.charAt(0).toUpperCase() || session.user?.email?.charAt(0).toUpperCase() || 'U'}
                    </div>
                    <span className="hidden lg:inline font-light text-sm">{session.user?.name || session.user?.email?.split('@')[0]}</span>
                    <svg className={`w-4 h-4 transition-transform smooth-transition ${userMenuOpen ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 9l-7 7-7-7" />
                    </svg>
                  </button>
                  {userMenuOpen && (
                    <div className="absolute right-0 mt-2 w-56 luxury-card border border-white/10 overflow-hidden animate-slide-down">
                      <div className="py-2">
                        <div className="px-4 py-3 border-b border-white/10">
                          <p className="text-sm font-light text-white">{session.user?.name || 'User'}</p>
                          <p className="text-xs text-white/60 truncate mt-1 font-light">{session.user?.email}</p>
                        </div>
                        <Link
                          href="/dashboard"
                          onClick={() => setUserMenuOpen(false)}
                          className="block px-4 py-3 text-sm text-white/80 hover:bg-white/10 hover:text-white smooth-transition font-light"
                        >
                          <div className="flex items-center gap-3">
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
                            </svg>
                            Dashboard
                          </div>
                        </Link>
                        <Link
                          href="/profile"
                          onClick={() => setUserMenuOpen(false)}
                          className="block px-4 py-3 text-sm text-white/80 hover:bg-white/10 hover:text-white smooth-transition font-light"
                        >
                          <div className="flex items-center gap-3">
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                            </svg>
                            Profile Settings
                          </div>
                        </Link>
                        <button
                          onClick={() => {
                            setUserMenuOpen(false)
                            handleSignOut()
                          }}
                          className="w-full text-left px-4 py-3 text-sm text-white/60 hover:bg-white/10 hover:text-white smooth-transition font-light"
                        >
                          <div className="flex items-center gap-3">
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                            </svg>
                            Sign Out
                          </div>
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </>
            ) : (
              <>
                <Link 
                  href="/auth/signin" 
                  className="px-5 py-2.5 text-white/80 hover:text-white smooth-transition font-normal text-sm tracking-wider uppercase"
                  style={{ fontFamily: 'Inter, sans-serif', letterSpacing: '0.1em' }}
                >
                  Sign In
                </Link>
                <Link 
                  href="/auth/signup" 
                  className="px-6 py-2.5 bg-mind-violet hover:bg-mind-violet-dark text-white rounded-xl smooth-transition font-semibold tracking-wider text-sm uppercase"
                  style={{ fontFamily: 'Inter, sans-serif', letterSpacing: '0.1em' }}
                >
                  Get Started
                </Link>
              </>
            )}
          </div>
          
          {/* Mobile Menu Button */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden p-2 text-white/80 hover:text-white smooth-transition rounded-sm hover:bg-white/10"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              {mobileMenuOpen ? (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              ) : (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              )}
            </svg>
          </button>
        </div>
        
        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div className="md:hidden py-4 border-t border-white/10 animate-slide-down">
            <div className="flex flex-col gap-1">
              {session ? (
                <>
                  <Link 
                    href="/dashboard" 
                    onClick={() => setMobileMenuOpen(false)}
                    className="px-4 py-3 text-white/80 hover:text-white hover:bg-white/10 rounded-sm smooth-transition font-light"
                  >
                    Dashboard
                  </Link>
                  <Link 
                    href="/upload" 
                    onClick={() => setMobileMenuOpen(false)}
                    className="px-4 py-3 text-white/80 hover:text-white hover:bg-white/10 rounded-sm smooth-transition font-light"
                  >
                    MirrorScan
                  </Link>
                  <Link 
                    href="/nearby-stores" 
                    onClick={() => setMobileMenuOpen(false)}
                    className="px-4 py-3 text-white/80 hover:text-white hover:bg-white/10 rounded-sm smooth-transition font-light"
                  >
                    Shops
                  </Link>
                  <Link 
                    href="/products" 
                    onClick={() => setMobileMenuOpen(false)}
                    className="px-4 py-3 text-white/80 hover:text-white hover:bg-white/10 rounded-sm smooth-transition font-light"
                  >
                    Products
                  </Link>
                  <Link 
                    href="/doctors" 
                    onClick={() => setMobileMenuOpen(false)}
                    className="px-4 py-3 text-white/80 hover:text-white hover:bg-white/10 rounded-sm smooth-transition font-light"
                  >
                    Doctors
                  </Link>
                </>
              ) : (
                <>
                  <Link 
                    href="/auth/signin" 
                    onClick={() => setMobileMenuOpen(false)}
                    className="px-4 py-3 text-white/80 hover:text-white hover:bg-white/10 rounded-sm smooth-transition font-light"
                  >
                    Sign In
                  </Link>
                  <Link 
                    href="/auth/signup" 
                    onClick={() => setMobileMenuOpen(false)}
                    className="px-4 py-3 bg-mind-violet hover:bg-mind-violet-dark text-white rounded-sm font-light tracking-wide text-center transition-colors"
                  >
                    Sign Up
                  </Link>
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </nav>
  )
}
