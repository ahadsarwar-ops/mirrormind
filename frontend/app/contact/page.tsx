'use client'

import { useState } from 'react'
import Button from '@/components/ui/Button'
import Footer from '@/components/Footer'

export default function ContactPage() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    message: ''
  })
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitStatus, setSubmitStatus] = useState<'idle' | 'success' | 'error'>('idle')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)
    setSubmitStatus('idle')

    // Simulate form submission
    setTimeout(() => {
      setIsSubmitting(false)
      setSubmitStatus('success')
      setFormData({ name: '', email: '', subject: '', message: '' })
    }, 1000)
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    })
  }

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
                Contact Us
              </h1>
              <p 
                className="text-lg text-white/60 font-light"
                style={{ fontFamily: 'Inter, sans-serif' }}
              >
                We'd love to hear from you. Send us a message and we'll respond as soon as possible.
              </p>
            </div>

            <div className="grid md:grid-cols-2 gap-12">
              <div>
                <h2 
                  className="text-2xl font-light text-white mb-6 tracking-tight"
                  style={{ fontFamily: 'Inter, sans-serif' }}
                >
                  Get in Touch
                </h2>
                <p 
                  className="text-white/70 leading-relaxed font-light mb-8"
                  style={{ fontFamily: 'Inter, sans-serif' }}
                >
                  Have questions about MirrorMind? Need help with your account? Want to provide feedback? 
                  We're here to help!
                </p>

                <div className="space-y-6">
                  <div className="flex items-start gap-4">
                    <div className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center border border-white/20">
                      <svg className="w-5 h-5 text-white/80" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                      </svg>
                    </div>
                    <div>
                      <h3 
                        className="font-light text-white mb-1"
                        style={{ fontFamily: 'Inter, sans-serif' }}
                      >
                        Email
                      </h3>
                      <p 
                        className="text-white/60 font-light text-sm"
                        style={{ fontFamily: 'Inter, sans-serif' }}
                      >
                        support@mirrormind.com
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-4">
                    <div className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center border border-white/20">
                      <svg className="w-5 h-5 text-white/80" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                    </div>
                    <div>
                      <h3 
                        className="font-light text-white mb-1"
                        style={{ fontFamily: 'Inter, sans-serif' }}
                      >
                        Response Time
                      </h3>
                      <p 
                        className="text-white/60 font-light text-sm"
                        style={{ fontFamily: 'Inter, sans-serif' }}
                      >
                        We typically respond within 24 hours
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="luxury-card p-10">
                <form onSubmit={handleSubmit} className="space-y-6">
                  <div>
                    <label 
                      htmlFor="name" 
                      className="block text-sm font-light text-white/80 mb-2"
                      style={{ fontFamily: 'Inter, sans-serif' }}
                    >
                      Name
                    </label>
                    <input
                      type="text"
                      id="name"
                      name="name"
                      value={formData.name}
                      onChange={handleChange}
                      required
                      className="w-full px-4 py-3 bg-white/5 border border-white/20 rounded-sm focus:outline-none focus:ring-2 focus:ring-mind-violet focus:border-transparent font-light text-white placeholder-white/40"
                      style={{ fontFamily: 'Inter, sans-serif' }}
                    />
                  </div>

                  <div>
                    <label 
                      htmlFor="email" 
                      className="block text-sm font-light text-white/80 mb-2"
                      style={{ fontFamily: 'Inter, sans-serif' }}
                    >
                      Email
                    </label>
                    <input
                      type="email"
                      id="email"
                      name="email"
                      value={formData.email}
                      onChange={handleChange}
                      required
                      className="w-full px-4 py-3 bg-white/5 border border-white/20 rounded-sm focus:outline-none focus:ring-2 focus:ring-mind-violet focus:border-transparent font-light text-white placeholder-white/40"
                      style={{ fontFamily: 'Inter, sans-serif' }}
                    />
                  </div>

                  <div>
                    <label 
                      htmlFor="subject" 
                      className="block text-sm font-light text-white/80 mb-2"
                      style={{ fontFamily: 'Inter, sans-serif' }}
                    >
                      Subject
                    </label>
                    <input
                      type="text"
                      id="subject"
                      name="subject"
                      value={formData.subject}
                      onChange={handleChange}
                      required
                      className="w-full px-4 py-3 bg-white/5 border border-white/20 rounded-sm focus:outline-none focus:ring-2 focus:ring-mind-violet focus:border-transparent font-light text-white placeholder-white/40"
                      style={{ fontFamily: 'Inter, sans-serif' }}
                    />
                  </div>

                  <div>
                    <label 
                      htmlFor="message" 
                      className="block text-sm font-light text-white/80 mb-2"
                      style={{ fontFamily: 'Inter, sans-serif' }}
                    >
                      Message
                    </label>
                    <textarea
                      id="message"
                      name="message"
                      value={formData.message}
                      onChange={handleChange}
                      required
                      rows={5}
                      className="w-full px-4 py-3 bg-white/5 border border-white/20 rounded-sm focus:outline-none focus:ring-2 focus:ring-mind-violet focus:border-transparent font-light resize-none text-white placeholder-white/40"
                      style={{ fontFamily: 'Inter, sans-serif' }}
                    />
                  </div>

                  {submitStatus === 'success' && (
                    <div className="p-4 bg-mind-violet/20 border border-mind-violet/30 rounded-sm">
                      <p 
                        className="text-sm text-white font-light"
                        style={{ fontFamily: 'Inter, sans-serif' }}
                      >
                        Thank you! Your message has been sent. We'll get back to you soon.
                      </p>
                    </div>
                  )}

                  <Button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full bg-mind-violet hover:bg-mind-violet-dark text-white px-8 py-4 disabled:opacity-50 rounded-xl font-semibold tracking-wider uppercase"
                    style={{ fontFamily: 'Inter, sans-serif', letterSpacing: '0.1em' }}
                  >
                    {isSubmitting ? 'Sending...' : 'Send Message'}
                  </Button>
                </form>
              </div>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </>
  )
}


