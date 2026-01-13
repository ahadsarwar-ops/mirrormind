'use client'

import { motion } from 'framer-motion'
import { useState } from 'react'
import Image from 'next/image'

interface Category {
  id: string
  name: string
  imageUrl: string
  count: number
}

const categories: Category[] = [
  { id: 'cleansers', name: 'Cleansers', imageUrl: 'https://images.unsplash.com/photo-1556228578-0d85b1a4d571?w=400&h=400&fit=crop&q=80', count: 24 },
  { id: 'serums', name: 'Serums', imageUrl: 'https://images.unsplash.com/photo-1608571423902-eed4a5ad8108?w=400&h=400&fit=crop&q=80', count: 18 },
  { id: 'toners', name: 'Toners', imageUrl: 'https://images.unsplash.com/photo-1571875257727-256c39da42af?w=400&h=400&fit=crop&q=80', count: 15 },
  { id: 'moisturizers', name: 'Moisturizers', imageUrl: 'https://images.unsplash.com/photo-1612817288484-6f916006741a?w=400&h=400&fit=crop&q=80', count: 32 },
  { id: 'sunscreens', name: 'Sunscreens', imageUrl: 'https://images.unsplash.com/photo-1556228578-0d85b1a4d571?w=400&h=400&fit=crop&q=80', count: 12 },
  { id: 'treatments', name: 'Treatments', imageUrl: 'https://images.unsplash.com/photo-1608571423902-eed4a5ad8108?w=400&h=400&fit=crop&q=80', count: 28 },
]

export default function CategoryExplorer() {
  const [hoveredCategory, setHoveredCategory] = useState<string | null>(null)

  return (
    <section className="w-full py-16 px-4">
      <div className="max-w-7xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="mb-12"
        >
          <h2 
            className="text-4xl md:text-5xl font-bold text-white mb-4"
            style={{ fontFamily: 'Cormorant Garamond, serif' }}
          >
            Category Explorer
          </h2>
          <p 
            className="text-white/60 text-lg"
            style={{ fontFamily: 'Inter, sans-serif' }}
          >
            Discover products by category
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {categories.map((category, index) => (
            <motion.div
              key={category.id}
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.1, duration: 0.5 }}
              className="relative group"
              onMouseEnter={() => setHoveredCategory(category.id)}
              onMouseLeave={() => setHoveredCategory(null)}
            >
              <div className="flex items-center justify-between luxury-card p-6 cursor-pointer hover:border-mind-violet/30 transition-all">
                {/* Category Info */}
                <div className="flex-1">
                  <h3 
                    className="text-2xl font-semibold text-white mb-2"
                    style={{ fontFamily: 'Cormorant Garamond, serif' }}
                  >
                    {category.name}
                  </h3>
                  <p 
                    className="text-sm text-white/60"
                    style={{ fontFamily: 'Inter, sans-serif' }}
                  >
                    {category.count} products
                  </p>
                </div>

                {/* Thumbnail Image (reveals on hover) */}
                <motion.div
                  className="relative w-24 h-24 rounded-lg overflow-hidden ml-4"
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{
                    opacity: hoveredCategory === category.id ? 1 : 0,
                    scale: hoveredCategory === category.id ? 1 : 0.8,
                  }}
                  transition={{ duration: 0.3 }}
                >
                  <Image
                    src={category.imageUrl}
                    alt={category.name}
                    fill
                    className="object-cover"
                  />
                </motion.div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}

