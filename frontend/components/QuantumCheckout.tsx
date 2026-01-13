'use client'

import { motion, AnimatePresence } from 'framer-motion'
import { useState } from 'react'

interface Product {
  id: string
  name: string
  brand: string
  price: number
  version: string
}

interface QuantumCheckoutProps {
  isOpen: boolean
  onClose: () => void
  products: Product[]
  onDeploy: () => void
}

export default function QuantumCheckout({ isOpen, onClose, products, onDeploy }: QuantumCheckoutProps) {
  const total = products.reduce((sum, p) => sum + p.price, 0)

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/80 backdrop-blur-sm z-40"
          />

          {/* Slide-out Panel */}
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="fixed right-0 top-0 h-full w-full max-w-lg bg-black/95 backdrop-blur-2xl border-l border-white/10 z-50 overflow-y-auto"
          >
            <div className="p-8">
              {/* Header */}
              <div className="flex items-center justify-between mb-8">
                <div>
                  <h2 
                    className="text-3xl font-bold text-white uppercase mb-2"
                    style={{ fontFamily: 'Geist Sans, sans-serif' }}
                  >
                    PRODUCTS MANIFEST
                  </h2>
                  <div 
                    className="text-sm text-gray-400"
                    style={{ fontFamily: 'JetBrains Mono, monospace' }}
                  >
                    Technical Manifest v1.0
                  </div>
                </div>
                <button
                  onClick={onClose}
                  className="w-10 h-10 flex items-center justify-center rounded-lg bg-black/40 border border-white/10 hover:bg-black/60 transition-colors text-white text-xl"
                >
                  ×
                </button>
              </div>

              {/* Products List */}
              <div className="space-y-4 mb-8">
                {products.map((product, index) => (
                  <motion.div
                    key={product.id}
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.1 }}
                    className="bg-black/40 backdrop-blur-xl border border-white/10 rounded-xl p-4"
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div 
                          className="text-sm text-gray-400 mb-1"
                          style={{ fontFamily: 'JetBrains Mono, monospace' }}
                        >
                          {product.brand}
                        </div>
                        <h3 
                          className="text-lg font-semibold text-white mb-2"
                          style={{ fontFamily: 'Geist Sans, sans-serif' }}
                        >
                          {product.name}
                        </h3>
                        <div 
                          className="text-xs text-purple-400"
                          style={{ fontFamily: 'JetBrains Mono, monospace' }}
                        >
                          Version: {product.version}
                        </div>
                      </div>
                      <div 
                        className="text-right"
                        style={{ fontFamily: 'JetBrains Mono, monospace' }}
                      >
                        <div className="text-xl font-bold text-white">
                          ${product.price.toFixed(2)}
                        </div>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>

              {/* Total */}
              <div className="border-t border-white/10 pt-6 mb-8">
                <div className="flex items-center justify-between">
                  <div 
                    className="text-lg text-gray-400 uppercase"
                    style={{ fontFamily: 'Geist Sans, sans-serif' }}
                  >
                    Total
                  </div>
                  <div 
                    className="text-3xl font-bold text-white"
                    style={{ fontFamily: 'JetBrains Mono, monospace' }}
                  >
                    ${total.toFixed(2)}
                  </div>
                </div>
              </div>

              {/* Deploy Button */}
              <motion.button
                onClick={onDeploy}
                className="w-full py-4 bg-gradient-to-r from-purple-600 to-purple-800 text-white rounded-lg font-semibold text-lg hover:from-purple-700 hover:to-purple-900 transition-all duration-300 shadow-lg shadow-purple-500/50 uppercase tracking-wider"
                style={{ fontFamily: 'Geist Sans, sans-serif' }}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                Deploy Products v1.0
              </motion.button>

              {/* Technical Details */}
              <div className="mt-8 pt-8 border-t border-white/10">
                <div 
                  className="text-xs text-gray-500 space-y-2"
                  style={{ fontFamily: 'JetBrains Mono, monospace' }}
                >
                  <div>Protocol: HTTPS/2.0</div>
                  <div>Encryption: AES-256</div>
                  <div>Payment Gateway: Secure</div>
                  <div>Manifest ID: 0x{Math.random().toString(16).substring(2, 10).toUpperCase()}</div>
                </div>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}

