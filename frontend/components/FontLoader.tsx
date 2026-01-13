'use client'

import { useEffect } from 'react'

export default function FontLoader() {
  useEffect(() => {
    // Update CSS variables with fonts (works even if Google Fonts fail)
    const updateFonts = () => {
      document.documentElement.style.setProperty(
        '--font-inter',
        "'Inter', system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto', 'Oxygen', 'Ubuntu', 'Cantarell', sans-serif"
      )
      document.documentElement.style.setProperty(
        '--font-display',
        "'Poppins', system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto', 'Oxygen', 'Ubuntu', 'Cantarell', sans-serif"
      )
    }
    
    // Initialize fonts immediately (system fonts will be used until Google Fonts load)
    updateFonts()
    
    // Check if fonts are already loaded
    const existingLink = document.querySelector('link[href*="fonts.googleapis.com"]')
    if (existingLink) {
      return // Fonts already loading/loaded
    }

    // Load Google Fonts asynchronously after page load - won't block build
    const link = document.createElement('link')
    link.href = 'https://fonts.googleapis.com/css2?family=Inter:wght@100..900&family=Poppins:wght@400;500;600;700;800&display=swap'
    link.rel = 'stylesheet'
    link.media = 'print'
    
    // Add timeout to handle cases where fonts don't load (proxy issues, network problems, etc.)
    const timeout = setTimeout(() => {
      if (link.media === 'print') {
        // Font didn't load in time - likely proxy/network issue
        console.warn('⚠️ Google Fonts load timeout - using system fonts')
        try {
          link.remove()
        } catch (e) {
          // Ignore removal errors
        }
      }
    }, 5000) // 5 second timeout
    
    // Handle successful load
    link.onload = () => {
      clearTimeout(timeout)
      link.media = 'all'
    }
    
    // Handle load errors gracefully (proxy issues, network problems, etc.)
    // Note: onerror may not fire for all network errors, so timeout is backup
    link.onerror = () => {
      clearTimeout(timeout)
      // Silently fail - use system fonts as fallback
      console.warn('⚠️ Google Fonts failed to load - using system fonts')
      try {
        link.remove() // Remove failed link
      } catch (e) {
        // Ignore removal errors
      }
    }
    
    document.head.appendChild(link)
  }, [])

  return null
}


