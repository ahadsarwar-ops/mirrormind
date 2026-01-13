'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Store } from '@/lib/store-finder-client'
import CitySelector from './CitySelector'

interface NearestStoreProps {
  store: Store & {
    distanceKm: number
    distanceMiles: number
  } | null
  isLoading?: boolean
  error?: string | null
  onRetry?: () => void
}

/**
 * NearestStore Component
 * Displays the nearest physical skincare store with distance and details
 * 
 * IMPORTANT: This component only displays store information.
 * Products should be fetched separately using the Google scraper API.
 * NO hardcoded products are displayed by this component.
 */
export default function NearestStore({ store, isLoading, error, onRetry }: NearestStoreProps) {
  const [showCitySelector, setShowCitySelector] = useState(false)
  const [selectedStore, setSelectedStore] = useState<Store & { distanceKm: number; distanceMiles: number } | null>(store)

  // Update selected store when store prop changes
  useEffect(() => {
    if (store) {
      setSelectedStore(store)
    }
  }, [store])

  if (isLoading) {
    return (
      <section className="relative py-8 px-4 sm:px-6 lg:px-8">
        <div className="container mx-auto max-w-7xl relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="luxury-card border-mind-violet/30 p-6"
          >
            <div className="flex items-center gap-4">
              <div className="inline-block animate-spin rounded-full h-8 w-8 border-2 border-white/10 border-t-mind-violet"></div>
              <div>
                <h2 
                  className="text-2xl font-bold text-white mb-1"
                  style={{ fontFamily: 'Cormorant Garamond, serif' }}
                >
                  Finding Nearest Store...
                </h2>
                <p 
                  className="text-white/60 text-sm"
                  style={{ fontFamily: 'Inter, sans-serif' }}
                >
                  Detecting your location
                </p>
              </div>
            </div>
          </motion.div>
        </div>
      </section>
    )
  }

  if (error && !selectedStore) {
    return (
      <section className="relative py-8 px-4 sm:px-6 lg:px-8">
        <div className="container mx-auto max-w-7xl relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="space-y-4"
          >
            <div className="luxury-card border-red-500/30 p-6">
              <div className="flex items-start gap-4">
                <span className="text-3xl">⚠️</span>
                <div className="flex-1">
                  <h2 
                    className="text-2xl font-bold text-white mb-2"
                    style={{ fontFamily: 'Cormorant Garamond, serif' }}
                  >
                    Location Access Required
                  </h2>
                  <p 
                    className="text-white/80 mb-4"
                    style={{ fontFamily: 'Inter, sans-serif' }}
                  >
                    {error}
                  </p>
                  <div className="flex gap-3">
                    {onRetry && (
                      <button
                        onClick={onRetry}
                        className="px-6 py-3 bg-mind-violet hover:bg-mind-violet-dark text-white rounded-lg font-semibold transition-colors"
                        style={{ fontFamily: 'Inter, sans-serif' }}
                      >
                        Try Again
                      </button>
                    )}
                    <button
                      onClick={() => setShowCitySelector(!showCitySelector)}
                      className="px-6 py-3 bg-white/10 hover:bg-white/20 text-white rounded-lg font-semibold transition-colors border border-white/20"
                      style={{ fontFamily: 'Inter, sans-serif' }}
                    >
                      {showCitySelector ? 'Cancel' : 'Select City Manually'}
                    </button>
                  </div>
                </div>
              </div>
            </div>
            {showCitySelector && (
              <CitySelector
                onStoreSelected={(store) => {
                  setSelectedStore(store)
                  setShowCitySelector(false)
                }}
              />
            )}
          </motion.div>
        </div>
      </section>
    )
  }

  if (!selectedStore) {
    return null
  }

  return (
    <section className="relative py-8 px-4 sm:px-6 lg:px-8">
      <div className="container mx-auto max-w-7xl relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="luxury-card border-mind-violet/30 p-6 mb-8"
        >
          <h2 
            className="text-2xl font-bold text-white mb-4"
            style={{ fontFamily: 'Cormorant Garamond, serif' }}
          >
            {selectedStore.emoji || '🏬'} Nearest Store
          </h2>
          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <h3 
                className="text-xl font-semibold text-white mb-2"
                style={{ fontFamily: 'Cormorant Garamond, serif' }}
              >
                {selectedStore.name}
              </h3>
              <div className="space-y-2 text-white/80" style={{ fontFamily: 'Inter, sans-serif' }}>
                {selectedStore.address && (
                  <p><strong>Address:</strong> {selectedStore.address}</p>
                )}
                {selectedStore.city && (
                  <p><strong>City:</strong> {selectedStore.city}</p>
                )}
                {selectedStore.country && (
                  <p><strong>Country:</strong> {selectedStore.country}</p>
                )}
                {selectedStore.retailer && (
                  <p><strong>Retailer:</strong> {selectedStore.retailer}</p>
                )}
                <p className="text-mind-violet-light font-semibold">
                  <strong>Distance:</strong> {selectedStore.distanceKm} km ({selectedStore.distanceMiles} miles)
                </p>
              </div>
              {selectedStore.websiteUrl ? (
                <a
                  href={selectedStore.websiteUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-block mt-4 px-6 py-3 bg-mind-violet hover:bg-mind-violet-dark text-white rounded-lg font-semibold transition-colors"
                  style={{ fontFamily: 'Inter, sans-serif' }}
                >
                  Visit Website →
                </a>
              ) : selectedStore.latitude && selectedStore.longitude ? (
                <a
                  href={`https://www.google.com/maps/search/?api=1&query=${selectedStore.latitude},${selectedStore.longitude}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-block mt-4 px-6 py-3 bg-mind-violet hover:bg-mind-violet-dark text-white rounded-lg font-semibold transition-colors"
                  style={{ fontFamily: 'Inter, sans-serif' }}
                >
                  View on Map →
                </a>
              ) : null}
            </div>
            {selectedStore.imageUrl && (
              <div className="aspect-video rounded-lg overflow-hidden bg-white/5">
                <img
                  src={selectedStore.imageUrl}
                  alt={selectedStore.name}
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=800&h=600&fit=crop&q=80'
                  }}
                />
              </div>
            )}
          </div>
        </motion.div>
      </div>
    </section>
  )
}

