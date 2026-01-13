'use client'

import { motion } from 'framer-motion'
import { useState, useEffect } from 'react'

interface MirrorHeroProps {
  onScanStart?: () => void
}

export default function MirrorHero({ onScanStart }: MirrorHeroProps) {
  const [isScanning, setIsScanning] = useState(false)

  return (
    <div className="relative min-h-screen flex items-center justify-between px-8 md:px-16 lg:px-24 overflow-hidden">
      {/* Left: Big Serif Text */}
      <motion.div
        initial={{ opacity: 0, x: -50 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.8, ease: "easeOut" }}
        className="flex-1 z-10"
      >
        <motion.h1
          className="text-6xl md:text-8xl lg:text-9xl font-serif text-white leading-tight mb-8"
          style={{ fontFamily: 'Cormorant Garamond, serif' }}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.8 }}
        >
          UPGRADE
          <br />
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-gray-300">
            YOUR
          </span>
          <br />
          REFLECTION
        </motion.h1>
        
        <motion.p
          className="text-lg md:text-xl text-gray-400 mb-8 max-w-md"
          style={{ fontFamily: 'Geist Sans, sans-serif' }}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5, duration: 0.8 }}
        >
          Privacy-First AI Camera Scan. Your skin, analyzed in real-time with neural precision.
        </motion.p>

        <motion.button
          onClick={() => {
            setIsScanning(true)
            onScanStart?.()
          }}
          className="px-8 py-4 bg-gradient-to-r from-purple-600 to-purple-800 text-white rounded-lg font-semibold text-lg hover:from-purple-700 hover:to-purple-900 transition-all duration-300 shadow-lg shadow-purple-500/50"
          style={{ fontFamily: 'Geist Sans, sans-serif' }}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.7, duration: 0.8 }}
        >
          {isScanning ? 'SCANNING...' : 'START THE MIRROR'}
        </motion.button>
      </motion.div>

      {/* Right: 3D Glass Product Bottle Placeholder */}
      <motion.div
        className="flex-1 flex items-center justify-center z-10"
        initial={{ opacity: 0, x: 50 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.8, ease: "easeOut" }}
      >
        <motion.div
          className="relative w-64 h-96 md:w-80 md:h-[500px]"
          whileHover={{ rotateY: 15, rotateX: 5 }}
          style={{ perspective: '1000px', transformStyle: 'preserve-3d' }}
        >
          {/* Glass Bottle Container */}
          <div className="absolute inset-0 bg-gradient-to-b from-purple-500/20 to-transparent rounded-3xl border border-white/10 backdrop-blur-xl shadow-2xl">
            {/* Glass Reflection Effect */}
            <div className="absolute inset-0 bg-gradient-to-br from-white/10 via-transparent to-transparent rounded-3xl" />
            
            {/* Bottle Shape */}
            <div className="absolute inset-4 bg-gradient-to-b from-purple-600/30 to-purple-800/20 rounded-2xl border border-white/5">
              {/* Liquid Fill Effect */}
              <motion.div
                className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-purple-600/40 to-purple-400/20 rounded-b-2xl"
                initial={{ height: '0%' }}
                animate={{ height: '60%' }}
                transition={{ delay: 1, duration: 1.5, ease: "easeOut" }}
              />
              
              {/* Label Area */}
              <div className="absolute top-1/4 left-1/2 transform -translate-x-1/2 text-center">
                <div className="text-white/80 text-sm font-mono" style={{ fontFamily: 'JetBrains Mono, monospace' }}>
                  MIRRORMIND
                </div>
                <div className="text-white/60 text-xs font-mono mt-1">
                  v1.0
                </div>
              </div>
            </div>

            {/* Glow Effect */}
            <motion.div
              className="absolute -inset-4 bg-purple-500/20 rounded-3xl blur-2xl"
              animate={{
                opacity: [0.3, 0.6, 0.3],
                scale: [1, 1.1, 1],
              }}
              transition={{
                duration: 3,
                repeat: Infinity,
                ease: "easeInOut",
              }}
            />
          </div>
        </motion.div>
      </motion.div>
    </div>
  )
}

