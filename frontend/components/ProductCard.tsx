'use client'

import { motion } from 'framer-motion'
import { useState } from 'react'
import { Star, ShoppingCart } from 'lucide-react'
import Image from 'next/image'

interface ProductCardProps {
  id: string
  name: string
  brand: string
  price: number
  imageUrl: string
  rating?: number
  compatibilityScore?: number
  onQuickAdd?: (id: string) => void
  index?: number
  affiliateUrl?: string
}

export default function ProductCard({
  id,
  name,
  brand,
  price,
  imageUrl,
  rating = 4.5,
  compatibilityScore = 92,
  onQuickAdd,
  index = 0,
  affiliateUrl,
}: ProductCardProps) {
  const [isHovered, setIsHovered] = useState(false)
  const [imageError, setImageError] = useState(false)

  const handleCardClick = () => {
    // Only open link if clicking on card (not on button)
    if (affiliateUrl) {
      window.open(affiliateUrl, '_blank', 'noopener,noreferrer')
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.1, duration: 0.5 }}
      className="group relative luxury-card overflow-hidden cursor-pointer"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onClick={handleCardClick}
      whileHover={{ y: -5 }}
    >
      {/* Product Image */}
      <div className="relative w-full h-64 overflow-hidden bg-luxury-dark-surface">
        {!imageError ? (
          <Image
            src={imageUrl}
            alt={name}
            fill
            className={`object-cover transition-transform duration-500 ${
              isHovered ? 'scale-110' : 'scale-100'
            }`}
            onError={() => setImageError(true)}
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-mind-violet/20 to-transparent">
            <div className="text-4xl">✨</div>
          </div>
        )}
        
        {/* Hover Overlay */}
        <motion.div
          className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent"
          initial={{ opacity: 0 }}
          animate={{ opacity: isHovered ? 1 : 0 }}
          transition={{ duration: 0.3 }}
        />
      </div>

      {/* Product Info */}
      <div className="p-4">
        {/* Brand */}
        <div 
          className="text-xs text-white/60 uppercase tracking-wider mb-1"
          style={{ fontFamily: 'Inter, sans-serif', letterSpacing: '0.1em' }}
        >
          {brand}
        </div>

        {/* Product Name */}
        <h3 
          className="text-lg font-semibold text-white mb-3 line-clamp-2"
          style={{ fontFamily: 'Cormorant Garamond, serif' }}
        >
          {name}
        </h3>

        {/* Rating & Compatibility */}
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-1">
            {[...Array(5)].map((_, i) => (
              <Star
                key={i}
                className={`w-3 h-3 ${
                  i < Math.floor(rating)
                    ? 'fill-yellow-400 text-yellow-400'
                    : 'text-white/20'
                }`}
              />
            ))}
            <span 
              className="text-xs text-white/60 ml-1"
              style={{ fontFamily: 'Inter, sans-serif' }}
            >
              {rating}
            </span>
          </div>
          
          {/* Compatibility Score Badge */}
          <div 
            className="px-2 py-1 bg-mind-violet/20 border border-mind-violet/30 rounded text-xs text-mind-violet-light"
            style={{ fontFamily: 'Inter, sans-serif' }}
          >
            {compatibilityScore}% Match
          </div>
        </div>

        {/* Price & Quick Add */}
        <div className="flex items-center justify-between">
          <div 
            className="text-xl font-semibold text-white"
            style={{ fontFamily: 'Inter, sans-serif', letterSpacing: '0.05em' }}
          >
            ${price > 0 ? price.toFixed(2) : '0.00'}
          </div>

          {/* View Product / Buy Button */}
          {affiliateUrl ? (
            <motion.a
              href={affiliateUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={(e) => {
                e.stopPropagation()
              }}
              className="inline-block px-4 py-2 bg-mind-violet hover:bg-mind-violet-dark text-white rounded-lg text-sm font-semibold transition-colors flex items-center gap-2 z-10 relative"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <ShoppingCart className="w-4 h-4" />
              <span>Buy Now</span>
            </motion.a>
          ) : (
            <motion.button
              onClick={(e) => {
                e.stopPropagation()
                onQuickAdd?.(id)
              }}
              className="px-4 py-2 bg-mind-violet hover:bg-mind-violet-dark text-white rounded-lg text-sm font-semibold transition-colors flex items-center gap-2 z-10 relative"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <ShoppingCart className="w-4 h-4" />
              <span>View Product</span>
            </motion.button>
          )}
        </div>
      </div>

      {/* Border Glow on Hover */}
      <motion.div
        className="absolute inset-0 rounded-xl pointer-events-none"
        style={{
          background: isHovered
            ? 'linear-gradient(135deg, rgba(138, 43, 226, 0.2), rgba(168, 85, 247, 0.1))'
            : 'transparent',
        }}
        animate={{
          opacity: isHovered ? 1 : 0,
        }}
        transition={{ duration: 0.3 }}
      />
    </motion.div>
  )
}

