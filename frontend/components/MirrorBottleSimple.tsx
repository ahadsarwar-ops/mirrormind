'use client'

import { motion } from 'framer-motion'

export default function MirrorBottleSimple() {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 1, ease: "easeOut" }}
      className="relative w-full h-full flex items-center justify-center"
    >
      {/* Skincare Serum Bottle with Dropper */}
      <div className="relative w-64 h-96 perspective-1000">
        <motion.div
          className="relative w-full h-full"
          animate={{
            rotateY: [0, 3, -3, 0],
            rotateX: [0, 1, -1, 0],
          }}
          transition={{
            duration: 6,
            repeat: Infinity,
            ease: "easeInOut",
          }}
          style={{ transformStyle: 'preserve-3d' }}
        >
          {/* Serum Bottle Container - Glass Effect */}
          <div className="absolute inset-0 bg-gradient-to-b from-mind-violet/30 via-mind-violet/20 to-transparent rounded-3xl border border-white/20 backdrop-blur-xl shadow-2xl">
            {/* Glass Reflection - Skincare Product Style */}
            <motion.div 
              className="absolute inset-0 bg-gradient-to-br from-white/20 via-transparent to-transparent rounded-3xl"
              animate={{
                opacity: [0.2, 0.4, 0.2],
              }}
              transition={{
                duration: 4,
                repeat: Infinity,
                ease: "easeInOut",
              }}
            />
            
            {/* Bottle Shape - Serum Container */}
            <div className="absolute inset-4 bg-gradient-to-b from-mind-violet/40 via-mind-violet/30 to-mind-violet/20 rounded-2xl border border-white/10">
              {/* Serum Liquid - Glowing Effect */}
              <motion.div
                className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-mind-violet/60 via-mind-violet-light/40 to-mind-violet/30 rounded-b-2xl"
                initial={{ height: '0%' }}
                animate={{ height: '65%' }}
                transition={{ delay: 1, duration: 2, ease: "easeOut" }}
              >
                {/* Bubbles in Serum */}
                <motion.div
                  className="absolute top-1/4 left-1/4 w-2 h-2 bg-white/30 rounded-full"
                  animate={{
                    y: [0, -10, 0],
                    opacity: [0.3, 0.6, 0.3],
                  }}
                  transition={{
                    duration: 3,
                    repeat: Infinity,
                    ease: "easeInOut",
                  }}
                />
                <motion.div
                  className="absolute top-1/3 right-1/4 w-1.5 h-1.5 bg-white/40 rounded-full"
                  animate={{
                    y: [0, -8, 0],
                    opacity: [0.4, 0.7, 0.4],
                  }}
                  transition={{
                    duration: 2.5,
                    repeat: Infinity,
                    ease: "easeInOut",
                    delay: 0.5,
                  }}
                />
              </motion.div>
              
              {/* Product Label */}
              <div className="absolute top-1/3 left-1/2 transform -translate-x-1/2 text-center z-10">
                <div className="text-white/90 text-xs font-semibold tracking-widest uppercase mb-1" style={{ fontFamily: 'Inter, sans-serif', letterSpacing: '0.15em' }}>
                  MIRRORMIND
                </div>
                <div className="text-white/70 text-[10px] font-light tracking-wide" style={{ fontFamily: 'Inter, sans-serif' }}>
                  Advanced Serum
                </div>
                <div className="mt-2 w-16 h-0.5 bg-mind-violet-light/50 mx-auto" />
              </div>
            </div>

            {/* Dropper Cap - Skincare Product Style */}
            <motion.div 
              className="absolute top-0 left-1/2 transform -translate-x-1/2 -translate-y-3 w-12 h-6 bg-white/30 rounded-t-full border border-white/20 backdrop-blur-sm"
              animate={{
                y: [-3, -5, -3],
              }}
              transition={{
                duration: 2,
                repeat: Infinity,
                ease: "easeInOut",
              }}
            >
              {/* Dropper Tip */}
              <div className="absolute top-0 left-1/2 transform -translate-x-1/2 -translate-y-1 w-3 h-3 bg-white/40 rounded-full" />
            </motion.div>

            {/* Skincare Glow Effect - Soft Violet Glow */}
            <motion.div
              className="absolute -inset-8 bg-mind-violet/30 rounded-3xl blur-3xl"
              animate={{
                opacity: [0.2, 0.5, 0.2],
                scale: [1, 1.15, 1],
              }}
              transition={{
                duration: 4,
                repeat: Infinity,
                ease: "easeInOut",
              }}
            />

            {/* AI Scan Lines - Representing Skin Analysis */}
            <motion.div
              className="absolute inset-0 rounded-3xl"
              animate={{
                opacity: [0.3, 0.6, 0.3],
              }}
              transition={{
                duration: 3,
                repeat: Infinity,
                ease: "easeInOut",
              }}
            >
              <div className="absolute top-1/4 left-0 right-0 h-px bg-gradient-to-r from-transparent via-mind-violet-light/50 to-transparent" />
              <div className="absolute top-1/2 left-0 right-0 h-px bg-gradient-to-r from-transparent via-mind-violet-light/50 to-transparent" />
              <div className="absolute top-3/4 left-0 right-0 h-px bg-gradient-to-r from-transparent via-mind-violet-light/50 to-transparent" />
            </motion.div>
          </div>
        </motion.div>
      </div>
    </motion.div>
  )
}

