'use client'

import { useState } from 'react'
import Button from '@/components/ui/Button'
import Footer from '@/components/Footer'

export default function FAQPage() {
  const [openIndex, setOpenIndex] = useState<number | null>(0)

  const faqs = [
    {
      question: 'How does the AI skin analysis work?',
      answer: 'Our advanced AI technology analyzes your uploaded selfie using Google Gemini Vision API. It evaluates multiple factors including symmetry, clarity, glow, hydration, texture, and tone to provide a comprehensive beauty score and personalized recommendations.'
    },
    {
      question: 'Is my data private and secure?',
      answer: 'Yes, absolutely. We take your privacy seriously. All images and personal data are encrypted and stored securely. We never share your information with third parties without your explicit consent.'
    },
    {
      question: 'How accurate is the beauty score?',
      answer: 'Our AI analysis provides a detailed assessment based on multiple skin metrics. While it\'s a helpful tool for understanding your skin, it\'s not a replacement for professional dermatological advice. The score is meant to guide your skincare journey.'
    },
    {
      question: 'Can I use the service without creating an account?',
      answer: 'You can try our skin analysis feature without an account, but creating an account allows you to save your analysis history, track your progress, participate in challenges, and access personalized product recommendations.'
    },
    {
      question: 'What is the 7-Day Glow Challenge?',
      answer: 'The 7-Day Glow Challenge is a gamified skincare program that guides you through daily tasks and progress tracking. Upload photos daily to track your skin\'s transformation over the week.'
    },
    {
      question: 'How do product recommendations work?',
      answer: 'Our AI analyzes your skin type, concerns, and strengths to recommend personalized skincare products. We use Gemini AI to match products that address your specific needs, and provide affiliate links to trusted retailers.'
    },
    {
      question: 'Is there a mobile app?',
      answer: 'Currently, MirrorMind is available as a web application that works seamlessly on mobile browsers. We\'re working on native mobile apps for iOS and Android.'
    },
    {
      question: 'How much does it cost?',
      answer: 'MirrorMind offers a free tier with all core features including AI skin analysis, beauty scores, and the 7-Day Glow Challenge. All features are available at no cost.'
    }
  ]

  return (
    <>
      <main className="min-h-screen bg-[#050505] py-16">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-7xl">
          <div className="max-w-4xl mx-auto">
            <div className="text-center mb-16">
              <h1 
                className="text-5xl md:text-6xl font-bold text-white mb-4 tracking-tight"
                style={{ fontFamily: 'Cormorant Garamond, serif' }}
              >
                Frequently Asked Questions
              </h1>
              <p 
                className="text-lg text-white/60 font-light"
                style={{ fontFamily: 'Inter, sans-serif' }}
              >
                Everything you need to know about MirrorMind
              </p>
            </div>

            <div className="space-y-4">
              {faqs.map((faq, idx) => (
                <div
                  key={idx}
                  className="luxury-card overflow-hidden"
                >
                  <button
                    onClick={() => setOpenIndex(openIndex === idx ? null : idx)}
                    className="w-full px-10 py-6 text-left flex items-center justify-between hover:bg-white/5 transition-colors"
                  >
                    <h2 
                      className="text-lg md:text-xl font-light text-white tracking-tight pr-4"
                      style={{ fontFamily: 'Inter, sans-serif' }}
                    >
                      {faq.question}
                    </h2>
                    <svg
                      className={`w-5 h-5 text-white/60 flex-shrink-0 transition-transform ${
                        openIndex === idx ? 'rotate-180' : ''
                      }`}
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 9l-7 7-7-7" />
                    </svg>
                  </button>
                  {openIndex === idx && (
                    <div className="px-10 pb-6">
                      <p 
                        className="text-white/70 leading-relaxed font-light"
                        style={{ fontFamily: 'Inter, sans-serif' }}
                      >
                        {faq.answer}
                      </p>
                    </div>
                  )}
                </div>
              ))}
            </div>

            <div className="mt-16 text-center">
              <p 
                className="text-white/60 font-light mb-6"
                style={{ fontFamily: 'Inter, sans-serif' }}
              >
                Still have questions?
              </p>
              <Button
                href="/contact"
                variant="outline"
                className="border-2 border-white/20 text-white hover:bg-white/10 px-8 py-3"
                style={{ fontFamily: 'Inter, sans-serif' }}
              >
                Contact Us
              </Button>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </>
  )
}

