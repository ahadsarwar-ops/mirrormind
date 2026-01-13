'use client'

import { motion } from 'framer-motion'
import { useState, useEffect } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import Button from '@/components/ui/Button'
import Badge from '@/components/ui/Badge'
import Footer from '@/components/Footer'
import MirrorBottleSimple from '@/components/MirrorBottleSimple'
import ProductCard from '@/components/ProductCard'
import CategoryExplorer from '@/components/CategoryExplorer'

export default function Home() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [quickAddItems, setQuickAddItems] = useState<string[]>([])
  const [sessionTimeout, setSessionTimeout] = useState(false)
  
  // Add timeout for session loading to prevent infinite loading
  useEffect(() => {
    if (status === 'loading') {
      const timeout = setTimeout(() => {
        console.warn('⚠️ Session loading timeout - proceeding without session')
        setSessionTimeout(true)
      }, 3000) // 3 second timeout
      
      return () => clearTimeout(timeout)
    } else {
      setSessionTimeout(false)
    }
  }, [status])

  // Redirect authenticated users to dashboard
  useEffect(() => {
    if (status === 'authenticated' && session) {
      router.replace('/dashboard')
    }
  }, [status, session, router])

  // Show loading state while checking authentication or redirecting (with timeout)
  const isLoading = status === 'loading' && !sessionTimeout
  if (isLoading || (status === 'authenticated' && session)) {
    return (
      <div className="min-h-screen bg-[#050505] flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-2 border-white/10 border-t-mind-violet mb-4"></div>
          <div className="text-white/60">Loading...</div>
        </div>
      </div>
    )
  }

  const handleQuickAdd = (id: string) => {
    setQuickAddItems([...quickAddItems, id])
    // You can add toast notification here
  }

  const featuredProducts = [
    {
      id: '1',
      name: 'Hydration Boost Serum',
      brand: 'MirrorMind',
      price: 49.99,
      imageUrl: 'https://images.unsplash.com/photo-1608571423902-eed4a5ad8108?w=400&h=400&fit=crop&q=80',
      rating: 4.8,
      compatibilityScore: 95,
    },
    {
      id: '2',
      name: 'Vitamin C Complex',
      brand: 'MirrorMind',
      price: 59.99,
      imageUrl: 'https://images.unsplash.com/photo-1571875257727-256c39da42af?w=400&h=400&fit=crop&q=80',
      rating: 4.6,
      compatibilityScore: 92,
    },
    {
      id: '3',
      name: 'Night Repair Elixir',
      brand: 'MirrorMind',
      price: 79.99,
      imageUrl: 'https://images.unsplash.com/photo-1612817288484-6f916006741a?w=400&h=400&fit=crop&q=80',
      rating: 4.9,
      compatibilityScore: 98,
    },
    {
      id: '4',
      name: 'Gentle Cleanser',
      brand: 'MirrorMind',
      price: 34.99,
      imageUrl: 'https://images.unsplash.com/photo-1556228578-0d85b1a4d571?w=400&h=400&fit=crop&q=80',
      rating: 4.7,
      compatibilityScore: 90,
    },
  ]

  return (
    <>
      <main className="min-h-screen bg-[#050505]">
        {/* Hero Section */}
        <section className="relative min-h-screen flex items-center px-4 sm:px-6 lg:px-8 overflow-hidden">
          {/* Background Gradient - Skincare Theme */}
          <div className="absolute inset-0 bg-gradient-to-br from-mind-violet/10 via-transparent to-transparent" />
          
          {/* Animated Background Blobs - Skincare Theme */}
          <motion.div
            className="absolute top-20 right-20 w-96 h-96 bg-mind-violet/10 rounded-full blur-3xl"
            animate={{
              scale: [1, 1.2, 1],
              opacity: [0.3, 0.5, 0.3],
              x: [0, 30, 0],
              y: [0, 20, 0],
            }}
            transition={{
              duration: 8,
              repeat: Infinity,
              ease: "easeInOut",
            }}
          />
          <motion.div
            className="absolute bottom-20 left-20 w-80 h-80 bg-mind-violet-light/10 rounded-full blur-3xl"
            animate={{
              scale: [1, 1.3, 1],
              opacity: [0.2, 0.4, 0.2],
              x: [0, -20, 0],
              y: [0, -30, 0],
            }}
            transition={{
              duration: 10,
              repeat: Infinity,
              ease: "easeInOut",
            }}
          />
          
          <div className="container mx-auto max-w-7xl relative z-10">
            <div className="grid md:grid-cols-2 gap-12 items-center">
              {/* Left: Cyber Week Announcement */}
              <motion.div
                initial={{ opacity: 0, x: -50 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.8, ease: "easeOut" }}
              >
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2, duration: 0.8 }}
                  className="inline-block mb-6"
                >
                  <Badge className="text-xs px-4 py-1.5 bg-mind-violet/20 border border-mind-violet/30 text-mind-violet-light font-normal tracking-wider uppercase">
                    AI-Powered Skin Analysis
                  </Badge>
                </motion.div>
                
                <motion.h1
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3, duration: 0.8 }}
                  className="text-5xl md:text-6xl lg:text-7xl font-bold text-white mb-6 leading-tight"
                  style={{ fontFamily: 'Cormorant Garamond, serif' }}
                >
                  Discover Your
                  <br />
                  <span className="text-transparent bg-clip-text bg-gradient-to-r from-mind-violet-light to-mind-violet">
                    Skin's True
                  </span>
                  <br />
                  Potential
                </motion.h1>
                
                <motion.p
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.4, duration: 0.8 }}
                  className="text-lg md:text-xl text-white/60 mb-8 max-w-md leading-relaxed"
                  style={{ fontFamily: 'Inter, sans-serif', letterSpacing: '0.02em' }}
                >
                  Advanced AI technology analyzes your skin to deliver personalized insights, beauty scores, and curated product recommendations.
                </motion.p>

                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.5, duration: 0.8 }}
                  className="flex flex-col sm:flex-row gap-4"
                >
                  <Button 
                    href="/auth/signup" 
                    size="lg" 
                    className="bg-mind-violet hover:bg-mind-violet-dark text-white px-10 py-4 text-base font-semibold tracking-wider rounded-xl transition-all uppercase"
                    style={{ fontFamily: 'Inter, sans-serif', letterSpacing: '0.1em' }}
                  >
                    Get Started
                  </Button>
                </motion.div>
              </motion.div>

              {/* Right: MirrorBottle Scene */}
              <motion.div
                initial={{ opacity: 0, x: 50 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.8, ease: "easeOut" }}
                className="relative h-[500px] md:h-[600px]"
              >
                <MirrorBottleSimple />
              </motion.div>
            </div>
          </div>
        </section>

        {/* Neural Recommendations Section */}
        <section className="py-20 px-4 sm:px-6 lg:px-8">
          <div className="container mx-auto max-w-7xl">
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
                Neural Recommendations
              </h2>
              <p 
                className="text-white/60 text-lg"
                style={{ fontFamily: 'Inter, sans-serif', letterSpacing: '0.02em' }}
              >
                AI-powered product suggestions tailored to your skin
              </p>
            </motion.div>

            {/* 4-Column Product Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {featuredProducts.map((product, index) => (
                <ProductCard
                  key={product.id}
                  {...product}
                  index={index}
                  onQuickAdd={handleQuickAdd}
                />
              ))}
            </div>
          </div>
        </section>

        {/* Category Explorer */}
        <CategoryExplorer />

        {/* Trust Indicators */}
        <section className="py-16 px-4 sm:px-6 lg:px-8 border-t border-white/10">
          <div className="container mx-auto max-w-7xl">
            <div className="flex flex-wrap items-center justify-center gap-12 md:gap-16">
              {[
                { icon: '🔒', text: '100% Private' },
                { icon: '⭐', text: '10K+ Users' },
                { icon: '🤖', text: 'AI-Powered' },
              ].map((item, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.1, duration: 0.5 }}
                  className="flex items-center gap-3 text-white/60 uppercase tracking-wider text-sm"
                  style={{ fontFamily: 'Inter, sans-serif', letterSpacing: '0.1em' }}
                >
                  <span className="text-2xl">{item.icon}</span>
                  <span>{item.text}</span>
                </motion.div>
              ))}
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  )
}
