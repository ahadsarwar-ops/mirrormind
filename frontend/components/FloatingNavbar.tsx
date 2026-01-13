'use client'

import { motion } from 'framer-motion'
import Link from 'next/link'
import { useState, useEffect } from 'react'

export default function FloatingNavbar() {
  const [isScrolled, setIsScrolled] = useState(false)

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50)
    }

    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  return (
    <motion.nav
      initial={{ y: -100, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.6 }}
      className={`fixed top-4 left-1/2 transform -translate-x-1/2 z-50 transition-all duration-300 ${
        isScrolled ? 'w-full max-w-6xl' : 'w-auto'
      }`}
    >
      <div className="bg-black/60 backdrop-blur-2xl border border-white/10 rounded-2xl px-6 py-4 shadow-2xl">
        <div className="flex items-center justify-between">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2">
            <div 
              className="text-2xl font-bold text-white uppercase tracking-tight"
              style={{ fontFamily: 'Geist Sans, sans-serif' }}
            >
              MIRRORMIND
            </div>
            <div 
              className="text-xs text-gray-400"
              style={{ fontFamily: 'JetBrains Mono, monospace' }}
            >
              v1.0
            </div>
          </Link>

          {/* Navigation Links */}
          <div className="hidden md:flex items-center gap-8">
            <Link
              href="/"
              className="text-gray-300 hover:text-white transition-colors text-sm uppercase tracking-wider"
              style={{ fontFamily: 'Geist Sans, sans-serif' }}
            >
              Home
            </Link>
            <Link
              href="/upload"
              className="text-gray-300 hover:text-white transition-colors text-sm uppercase tracking-wider"
              style={{ fontFamily: 'Geist Sans, sans-serif' }}
            >
              The Mirror
            </Link>
            <Link
              href="/dashboard"
              className="text-gray-300 hover:text-white transition-colors text-sm uppercase tracking-wider"
              style={{ fontFamily: 'Geist Sans, sans-serif' }}
            >
              Dashboard
            </Link>
            <Link
              href="/nearby-stores"
              className="text-gray-300 hover:text-white transition-colors text-sm uppercase tracking-wider"
              style={{ fontFamily: 'Geist Sans, sans-serif' }}
            >
              Shops
            </Link>
          </div>

          {/* CTA Button */}
          <motion.button
            className="px-4 py-2 bg-gradient-to-r from-purple-600 to-purple-800 text-white rounded-lg text-sm font-semibold uppercase tracking-wider"
            style={{ fontFamily: 'Geist Sans, sans-serif' }}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            Start Scan
          </motion.button>
        </div>
      </div>
    </motion.nav>
  )
}

