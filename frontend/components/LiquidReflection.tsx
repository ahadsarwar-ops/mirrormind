'use client'

import { motion } from 'framer-motion'

export default function LiquidReflection() {
  return (
    <div className="fixed inset-0 overflow-hidden pointer-events-none z-0">
      {/* Mind Violet Blob */}
      <motion.div
        className="absolute w-[600px] h-[600px] bg-purple-600/10 rounded-full blur-[120px]"
        style={{
          background: 'radial-gradient(circle, rgba(109, 40, 217, 0.15) 0%, transparent 70%)',
        }}
        animate={{
          x: [0, 100, 0],
          y: [0, 150, 0],
          scale: [1, 1.2, 1],
        }}
        transition={{
          duration: 20,
          repeat: Infinity,
          ease: "easeInOut",
        }}
      />

      {/* Mirror Silver Blob */}
      <motion.div
        className="absolute w-[500px] h-[500px] bg-gray-300/5 rounded-full blur-[100px]"
        style={{
          background: 'radial-gradient(circle, rgba(229, 231, 235, 0.1) 0%, transparent 70%)',
          right: '10%',
          top: '20%',
        }}
        animate={{
          x: [0, -80, 0],
          y: [0, -100, 0],
          scale: [1, 1.3, 1],
        }}
        transition={{
          duration: 25,
          repeat: Infinity,
          ease: "easeInOut",
          delay: 2,
        }}
      />

      {/* Additional Accent Blob */}
      <motion.div
        className="absolute w-[400px] h-[400px] bg-purple-400/5 rounded-full blur-[80px]"
        style={{
          background: 'radial-gradient(circle, rgba(192, 132, 252, 0.1) 0%, transparent 70%)',
          left: '50%',
          bottom: '10%',
        }}
        animate={{
          x: [0, 50, 0],
          y: [0, -80, 0],
          scale: [1, 1.1, 1],
        }}
        transition={{
          duration: 18,
          repeat: Infinity,
          ease: "easeInOut",
          delay: 1,
        }}
      />
    </div>
  )
}

