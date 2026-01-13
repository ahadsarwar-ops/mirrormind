'use client'

import { useState } from 'react'

interface ShareData {
  title: string
  text: string
  url: string
  imageUrl?: string
}

interface SocialShareProps {
  analysisId?: string
  beautyScore?: number
  challengeDay?: number
  type: 'analysis' | 'challenge' | 'progress'
}

export default function SocialShare({ analysisId, beautyScore, challengeDay, type }: SocialShareProps) {
  const [copied, setCopied] = useState(false)

  const getShareData = (): ShareData => {
    const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'
    
    switch (type) {
      case 'analysis':
        return {
          title: `My MirrorMind Beauty Score: ${beautyScore || 0}/100! ✨`,
          text: `I just analyzed my skin with MirrorMind AI and got a beauty score of ${beautyScore || 0}/100! Check out my personalized skincare recommendations.`,
          url: `${baseUrl}/results?id=${analysisId}`,
        }
      case 'challenge':
        return {
          title: `Day ${challengeDay || 1} of my 7-Day Glow Challenge! 🌟`,
          text: `I'm on Day ${challengeDay || 1} of my MirrorMind 7-Day Glow Challenge! Follow my skincare journey and see the transformation.`,
          url: `${baseUrl}/challenge`,
        }
      case 'progress':
        return {
          title: 'My MirrorMind Skincare Journey 📸',
          text: 'Check out my skincare transformation with MirrorMind AI! Personalized analysis and product recommendations.',
          url: `${baseUrl}/dashboard`,
        }
      default:
        return {
          title: 'MirrorMind - AI Beauty Companion',
          text: 'Discover your personalized skincare routine with AI-powered analysis.',
          url: baseUrl,
        }
    }
  }

  const shareData = getShareData()

  const shareToTwitter = () => {
    const url = `https://twitter.com/intent/tweet?text=${encodeURIComponent(shareData.text)}&url=${encodeURIComponent(shareData.url)}`
    window.open(url, '_blank', 'width=550,height=420')
  }

  const shareToFacebook = () => {
    const url = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareData.url)}&quote=${encodeURIComponent(shareData.text)}`
    window.open(url, '_blank', 'width=550,height=420')
  }

  const shareToInstagram = () => {
    // Instagram doesn't support direct sharing via URL
    // Copy text to clipboard for manual sharing
    copyToClipboard(`${shareData.text} ${shareData.url}`)
    alert('Text copied! Open Instagram and paste it in your story/post.')
  }

  const shareToTikTok = () => {
    // TikTok doesn't support direct sharing via URL
    copyToClipboard(`${shareData.text} ${shareData.url}`)
    alert('Text copied! Open TikTok and paste it in your video description.')
  }

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const shareNative = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: shareData.title,
          text: shareData.text,
          url: shareData.url,
        })
      } catch (err) {
        // User cancelled or error
        console.log('Share cancelled')
      }
    } else {
      // Fallback to copy
      copyToClipboard(`${shareData.text} ${shareData.url}`)
    }
  }

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <h3 className="text-lg font-semibold text-luxury-900 mb-4">Share Your Results</h3>
      
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {/* Twitter */}
        <button
          onClick={shareToTwitter}
          className="flex flex-col items-center justify-center p-4 border-2 border-luxury-200 rounded-lg hover:border-blue-400 hover:bg-blue-50 transition-colors"
        >
          <svg className="w-8 h-8 text-blue-400 mb-2" fill="currentColor" viewBox="0 0 24 24">
            <path d="M23.953 4.57a10 10 0 01-2.825.775 4.958 4.958 0 002.163-2.723c-.951.555-2.005.959-3.127 1.184a4.92 4.92 0 00-8.384 4.482C7.69 8.095 4.067 6.13 1.64 3.162a4.822 4.822 0 00-.666 2.475c0 1.71.87 3.213 2.188 4.096a4.904 4.904 0 01-2.228-.616v.06a4.923 4.923 0 003.946 4.827 4.996 4.996 0 01-2.212.085 4.936 4.936 0 004.604 3.417 9.867 9.867 0 01-6.102 2.105c-.39 0-.779-.023-1.17-.067a13.995 13.995 0 007.557 2.209c9.053 0 13.998-7.496 13.998-13.985 0-.21 0-.42-.015-.63A9.935 9.935 0 0024 4.59z"/>
          </svg>
          <span className="text-sm font-medium text-luxury-700">Twitter</span>
        </button>

        {/* Facebook */}
        <button
          onClick={shareToFacebook}
          className="flex flex-col items-center justify-center p-4 border-2 border-luxury-200 rounded-lg hover:border-blue-600 hover:bg-blue-50 transition-colors"
        >
          <svg className="w-8 h-8 text-blue-600 mb-2" fill="currentColor" viewBox="0 0 24 24">
            <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
          </svg>
          <span className="text-sm font-medium text-luxury-700">Facebook</span>
        </button>

        {/* Instagram */}
        <button
          onClick={shareToInstagram}
          className="flex flex-col items-center justify-center p-4 border-2 border-luxury-200 rounded-lg hover:border-pink-500 hover:bg-pink-50 transition-colors"
        >
          <svg className="w-8 h-8 text-pink-500 mb-2" fill="currentColor" viewBox="0 0 24 24">
            <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/>
          </svg>
          <span className="text-sm font-medium text-luxury-700">Instagram</span>
        </button>

        {/* TikTok */}
        <button
          onClick={shareToTikTok}
          className="flex flex-col items-center justify-center p-4 border-2 border-luxury-200 rounded-lg hover:border-black hover:bg-luxury-50 transition-colors"
        >
          <svg className="w-8 h-8 text-black mb-2" fill="currentColor" viewBox="0 0 24 24">
            <path d="M19.59 6.69a4.83 4.83 0 01-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 01-5.2 1.74 2.89 2.89 0 012.31-4.64 2.93 2.93 0 01.88.13V9.4a6.84 6.84 0 00-1-.05A6.33 6.33 0 005 20.1a6.34 6.34 0 0010.86-4.43v-7a8.16 8.16 0 004.77 1.52v-3.4a4.85 4.85 0 01-1-.1z"/>
          </svg>
          <span className="text-sm font-medium text-luxury-700">TikTok</span>
        </button>
      </div>

      {/* Native Share / Copy Link */}
      <div className="mt-4 pt-4 border-t border-luxury-200">
        {typeof navigator !== 'undefined' && typeof navigator.share === 'function' ? (
          <button
            onClick={shareNative}
            className="w-full px-4 py-2 bg-gradient-to-r from-primary-600 to-primary-700 text-white rounded-lg font-semibold hover:from-primary-700 hover:to-primary-800 transition-colors"
          >
            Share via...
          </button>
        ) : (
          <button
            onClick={() => copyToClipboard(`${shareData.text} ${shareData.url}`)}
            className="w-full px-4 py-2 bg-luxury-100 text-luxury-700 rounded-lg font-semibold hover:bg-luxury-200 transition-colors"
          >
            {copied ? '✓ Copied!' : 'Copy Link'}
          </button>
        )}
      </div>
    </div>
  )
}

