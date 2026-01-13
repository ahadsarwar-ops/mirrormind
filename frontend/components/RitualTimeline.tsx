'use client'

import { motion } from 'framer-motion'
import { useState } from 'react'

interface RitualStep {
  time: 'AM' | 'PM'
  step: number
  product: string
  activeIngredient: string
  concentration: string
  ph: string
  duration: string
}

const defaultRitual: RitualStep[] = [
  {
    time: 'AM',
    step: 1,
    product: 'Gentle Cleanser',
    activeIngredient: 'Hyaluronic Acid',
    concentration: '2.5%',
    ph: '5.5',
    duration: '60s',
  },
  {
    time: 'AM',
    step: 2,
    product: 'Vitamin C Serum',
    activeIngredient: 'L-Ascorbic Acid',
    concentration: '15%',
    ph: '3.2',
    duration: 'Wait 5min',
  },
  {
    time: 'AM',
    step: 3,
    product: 'Moisturizer SPF 30',
    activeIngredient: 'Zinc Oxide',
    concentration: '12%',
    ph: '6.0',
    duration: 'Apply liberally',
  },
  {
    time: 'PM',
    step: 1,
    product: 'Oil Cleanser',
    activeIngredient: 'Jojoba Oil',
    concentration: '100%',
    ph: '7.0',
    duration: '90s',
  },
  {
    time: 'PM',
    step: 2,
    product: 'Retinol Treatment',
    activeIngredient: 'Retinol',
    concentration: '0.5%',
    ph: '6.5',
    duration: 'Wait 20min',
  },
  {
    time: 'PM',
    step: 3,
    product: 'Night Repair Cream',
    activeIngredient: 'Peptides',
    concentration: '5%',
    ph: '5.8',
    duration: 'Massage 2min',
  },
]

interface RitualTimelineProps {
  ritual?: RitualStep[]
  version?: string
}

export default function RitualTimeline({ ritual = defaultRitual, version = '1.0' }: RitualTimelineProps) {
  const [selectedTime, setSelectedTime] = useState<'AM' | 'PM'>('AM')

  const filteredRitual = ritual.filter(step => step.time === selectedTime)

  return (
    <div className="w-full max-w-4xl mx-auto px-4 py-12">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="mb-8"
      >
        <div className="flex items-center justify-between mb-4">
          <h2 
            className="text-4xl font-bold text-white uppercase tracking-tight"
            style={{ fontFamily: 'Geist Sans, sans-serif' }}
          >
            PRODUCTS TIMELINE
          </h2>
          <div 
            className="text-sm text-gray-400"
            style={{ fontFamily: 'JetBrains Mono, monospace' }}
          >
            v{version}
          </div>
        </div>

        {/* Time Selector */}
        <div className="flex gap-4 mb-8">
          <button
            onClick={() => setSelectedTime('AM')}
            className={`px-6 py-3 rounded-lg font-semibold transition-all ${
              selectedTime === 'AM'
                ? 'bg-purple-600 text-white'
                : 'bg-black/40 text-gray-400 border border-white/10'
            }`}
            style={{ fontFamily: 'Geist Sans, sans-serif' }}
          >
            AM ROUTINE
          </button>
          <button
            onClick={() => setSelectedTime('PM')}
            className={`px-6 py-3 rounded-lg font-semibold transition-all ${
              selectedTime === 'PM'
                ? 'bg-purple-600 text-white'
                : 'bg-black/40 text-gray-400 border border-white/10'
            }`}
            style={{ fontFamily: 'Geist Sans, sans-serif' }}
          >
            PM ROUTINE
          </button>
        </div>
      </motion.div>

      {/* Stepper */}
      <div className="relative">
        {/* Vertical Line */}
        <div className="absolute left-8 top-0 bottom-0 w-0.5 bg-gradient-to-b from-purple-500/50 via-purple-400/30 to-transparent" />

        {/* Steps */}
        <div className="space-y-8">
          {filteredRitual.map((step, index) => (
            <motion.div
              key={`${step.time}-${step.step}`}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.1, duration: 0.5 }}
              className="relative flex items-start gap-6"
            >
              {/* Step Circle */}
              <div className="relative z-10 flex-shrink-0">
                <div className="w-16 h-16 rounded-full bg-black/40 backdrop-blur-xl border-2 border-purple-500/50 flex items-center justify-center">
                  <span 
                    className="text-xl font-bold text-white"
                    style={{ fontFamily: 'JetBrains Mono, monospace' }}
                  >
                    {step.step}
                  </span>
                </div>
                {/* Glow */}
                <motion.div
                  className="absolute inset-0 rounded-full bg-purple-500/30 blur-xl"
                  animate={{
                    opacity: [0.3, 0.6, 0.3],
                    scale: [1, 1.2, 1],
                  }}
                  transition={{
                    duration: 2,
                    repeat: Infinity,
                    ease: "easeInOut",
                  }}
                />
              </div>

              {/* Step Content */}
              <div className="flex-1 bg-black/40 backdrop-blur-xl border border-white/10 rounded-xl p-6">
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h3 
                      className="text-xl font-semibold text-white mb-2"
                      style={{ fontFamily: 'Geist Sans, sans-serif' }}
                    >
                      {step.product}
                    </h3>
                    <div 
                      className="text-sm text-gray-400"
                      style={{ fontFamily: 'JetBrains Mono, monospace' }}
                    >
                      Active: {step.activeIngredient}
                    </div>
                  </div>
                  <div 
                    className="text-right text-sm"
                    style={{ fontFamily: 'JetBrains Mono, monospace' }}
                  >
                    <div className="text-purple-400">{step.concentration}</div>
                    <div className="text-gray-500">pH {step.ph}</div>
                  </div>
                </div>
                
                <div className="flex items-center gap-4 text-xs text-gray-500">
                  <span style={{ fontFamily: 'JetBrains Mono, monospace' }}>
                    Duration: {step.duration}
                  </span>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  )
}

