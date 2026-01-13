'use client'

import { motion } from 'framer-motion'
import { useState } from 'react'

interface MetricCardProps {
  label: string
  value: string | number
  unit?: string
  icon: string
  delay?: number
}

function MetricCard({ label, value, unit, icon, delay = 0 }: MetricCardProps) {
  const [isHovered, setIsHovered] = useState(false)

  return (
    <motion.div
      className="relative group cursor-pointer"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.6 }}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      whileHover={{ 
        scale: 1.05,
        rotateY: 5,
        rotateX: 5,
      }}
      style={{ perspective: '1000px', transformStyle: 'preserve-3d' }}
    >
      <div className="relative h-full bg-black/40 backdrop-blur-xl border border-white/10 rounded-2xl p-6 overflow-hidden">
        {/* Rim Light Effect */}
        <div className="absolute inset-0 bg-gradient-to-br from-white/5 via-transparent to-transparent rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
        
        {/* Border Glow on Hover */}
        <motion.div
          className="absolute inset-0 rounded-2xl"
          style={{
            background: isHovered 
              ? 'linear-gradient(135deg, rgba(109, 40, 217, 0.3), rgba(229, 231, 235, 0.2))'
              : 'transparent',
          }}
          animate={{
            opacity: isHovered ? 1 : 0,
          }}
          transition={{ duration: 0.3 }}
        />

        {/* Content */}
        <div className="relative z-10">
          <div className="text-4xl mb-4">{icon}</div>
          <div 
            className="text-xs text-gray-400 mb-2 uppercase tracking-wider"
            style={{ fontFamily: 'Geist Sans, sans-serif' }}
          >
            {label}
          </div>
          <div className="flex items-baseline gap-2">
            <span 
              className="text-3xl font-bold text-white"
              style={{ fontFamily: 'JetBrains Mono, monospace' }}
            >
              {value}
            </span>
            {unit && (
              <span 
                className="text-sm text-gray-400"
                style={{ fontFamily: 'JetBrains Mono, monospace' }}
              >
                {unit}
              </span>
            )}
          </div>
        </div>

        {/* Deep Blur Effect - Blurs content behind */}
        <div className="absolute inset-0 backdrop-blur-[32px] -z-10" />
      </div>
    </motion.div>
  )
}

interface MindDashboardProps {
  metrics?: {
    hydration?: number
    elasticity?: number
    uvScore?: number
    phBalance?: number
  }
}

export default function MindDashboard({ metrics }: MindDashboardProps) {
  const defaultMetrics = {
    hydration: metrics?.hydration || 78,
    elasticity: metrics?.elasticity || 82,
    uvScore: metrics?.uvScore || 65,
    phBalance: metrics?.phBalance || 5.5,
  }

  return (
    <div className="w-full max-w-7xl mx-auto px-4 py-12">
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.8 }}
      >
        <h2 
          className="text-4xl md:text-5xl font-bold text-white mb-2 uppercase tracking-tight"
          style={{ fontFamily: 'Geist Sans, sans-serif', letterSpacing: '0.05em' }}
        >
          YOUR SKIN BLUEPRINT
        </h2>
        <p 
          className="text-gray-400 mb-8"
          style={{ fontFamily: 'Geist Sans, sans-serif' }}
        >
          Real-time neural synthesis of your digital twin
        </p>
      </motion.div>

      {/* Bento Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Large Card: Digital Twin */}
        <motion.div
          className="md:col-span-2 md:row-span-2"
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.6 }}
        >
          <div className="relative h-full min-h-[400px] bg-black/40 backdrop-blur-xl border border-white/10 rounded-2xl p-8 overflow-hidden group cursor-pointer">
            {/* Rim Light */}
            <div className="absolute inset-0 bg-gradient-to-br from-white/5 via-transparent to-transparent rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
            
            {/* Glowing Wireframe Face Icon */}
            <div className="flex items-center justify-center h-full">
              <motion.div
                className="relative"
                animate={{
                  rotate: [0, 5, -5, 0],
                }}
                transition={{
                  duration: 8,
                  repeat: Infinity,
                  ease: "easeInOut",
                }}
              >
                {/* Face Icon - Using SVG */}
                <svg
                  width="200"
                  height="200"
                  viewBox="0 0 200 200"
                  className="text-purple-400"
                >
                  {/* Face Outline */}
                  <circle
                    cx="100"
                    cy="100"
                    r="80"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    opacity="0.3"
                  />
                  {/* Eyes */}
                  <circle
                    cx="80"
                    cy="85"
                    r="8"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                  />
                  <circle
                    cx="120"
                    cy="85"
                    r="8"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                  />
                  {/* Nose */}
                  <path
                    d="M 100 100 L 95 110 L 105 110 Z"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                  />
                  {/* Mouth */}
                  <path
                    d="M 80 125 Q 100 135 120 125"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                  />
                </svg>
                
                {/* Glow Effect */}
                <motion.div
                  className="absolute inset-0 bg-purple-500/20 rounded-full blur-3xl"
                  animate={{
                    opacity: [0.3, 0.6, 0.3],
                    scale: [1, 1.2, 1],
                  }}
                  transition={{
                    duration: 3,
                    repeat: Infinity,
                    ease: "easeInOut",
                  }}
                />
              </motion.div>
            </div>

            {/* Label */}
            <div className="absolute bottom-8 left-8">
              <div 
                className="text-2xl font-bold text-white mb-1"
                style={{ fontFamily: 'Geist Sans, sans-serif' }}
              >
                THE DIGITAL TWIN
              </div>
              <div 
                className="text-sm text-gray-400"
                style={{ fontFamily: 'JetBrains Mono, monospace' }}
              >
                Neural Network ID: 0x7F3A2B
              </div>
            </div>
          </div>
        </motion.div>

        {/* Metric Cards */}
        <MetricCard
          label="Hydration"
          value={defaultMetrics.hydration}
          unit="%"
          icon="💧"
          delay={0.1}
        />
        <MetricCard
          label="Elasticity"
          value={defaultMetrics.elasticity}
          unit="%"
          icon="✨"
          delay={0.2}
        />
        <MetricCard
          label="UV Score"
          value={defaultMetrics.uvScore}
          unit="%"
          icon="☀️"
          delay={0.3}
        />
        <MetricCard
          label="pH Balance"
          value={defaultMetrics.phBalance}
          unit="pH"
          icon="⚗️"
          delay={0.4}
        />
      </div>
    </div>
  )
}

