import Button from '@/components/ui/Button'
import Footer from '@/components/Footer'

export default function TermsPage() {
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
                Terms of Service
              </h1>
              <p 
                className="text-lg text-white/60 font-light"
                style={{ fontFamily: 'Inter, sans-serif' }}
              >
                Last updated: December 2024
              </p>
            </div>

            <div className="prose prose-gray max-w-none">
              <div className="luxury-card p-10 space-y-8">
                <section>
                  <h2 
                    className="text-2xl font-light text-white mb-4 tracking-tight"
                    style={{ fontFamily: 'Inter, sans-serif' }}
                  >
                    Acceptance of Terms
                  </h2>
                  <p 
                    className="text-white/70 leading-relaxed font-light"
                    style={{ fontFamily: 'Inter, sans-serif' }}
                  >
                    By accessing and using MirrorMind, you accept and agree to be bound by the terms and 
                    provision of this agreement. If you do not agree to these terms, please do not use our service.
                  </p>
                </section>

                <section>
                  <h2 
                    className="text-2xl font-light text-white mb-4 tracking-tight"
                    style={{ fontFamily: 'Inter, sans-serif' }}
                  >
                    Use License
                  </h2>
                  <p 
                    className="text-white/70 leading-relaxed font-light"
                    style={{ fontFamily: 'Inter, sans-serif' }}
                  >
                    Permission is granted to temporarily use MirrorMind for personal, non-commercial use. 
                    This is the grant of a license, not a transfer of title, and under this license you may not:
                  </p>
                  <ul className="list-disc list-inside space-y-2 text-white/70 font-light mt-4" style={{ fontFamily: 'Inter, sans-serif' }}>
                    <li>Modify or copy the materials</li>
                    <li>Use the materials for any commercial purpose</li>
                    <li>Attempt to reverse engineer any software</li>
                    <li>Remove any copyright or proprietary notations</li>
                  </ul>
                </section>

                <section>
                  <h2 
                    className="text-2xl font-light text-white mb-4 tracking-tight"
                    style={{ fontFamily: 'Inter, sans-serif' }}
                  >
                    Disclaimer
                  </h2>
                  <p 
                    className="text-white/70 leading-relaxed font-light"
                    style={{ fontFamily: 'Inter, sans-serif' }}
                  >
                    The AI-powered skin analysis provided by MirrorMind is for informational purposes only 
                    and is not intended to replace professional medical or dermatological advice. Always consult 
                    with a qualified healthcare provider for medical concerns.
                  </p>
                </section>

                <section>
                  <h2 
                    className="text-2xl font-light text-white mb-4 tracking-tight"
                    style={{ fontFamily: 'Inter, sans-serif' }}
                  >
                    Limitations
                  </h2>
                  <p 
                    className="text-white/70 leading-relaxed font-light"
                    style={{ fontFamily: 'Inter, sans-serif' }}
                  >
                    In no event shall MirrorMind or its suppliers be liable for any damages (including, without 
                    limitation, damages for loss of data or profit, or due to business interruption) arising out 
                    of the use or inability to use the materials on MirrorMind.
                  </p>
                </section>

                <section>
                  <h2 
                    className="text-2xl font-light text-white mb-4 tracking-tight"
                    style={{ fontFamily: 'Inter, sans-serif' }}
                  >
                    User Content
                  </h2>
                  <p 
                    className="text-white/70 leading-relaxed font-light"
                    style={{ fontFamily: 'Inter, sans-serif' }}
                  >
                    You retain ownership of any images and content you upload. By uploading content, you grant 
                    MirrorMind a license to use, store, and process your content solely for the purpose of 
                    providing our services.
                  </p>
                </section>

                <section>
                  <h2 
                    className="text-2xl font-light text-white mb-4 tracking-tight"
                    style={{ fontFamily: 'Inter, sans-serif' }}
                  >
                    Contact Information
                  </h2>
                  <p 
                    className="text-white/70 leading-relaxed font-light"
                    style={{ fontFamily: 'Inter, sans-serif' }}
                  >
                    For questions about these Terms of Service, please contact us at{' '}
                    <a href="/contact" className="text-mind-violet-light hover:text-mind-violet underline">our contact page</a>.
                  </p>
                </section>
              </div>
            </div>

            <div className="mt-12 text-center">
              <Button
                href="/"
                variant="outline"
                className="border-2 border-white/20 text-white hover:bg-white/10 px-8 py-3"
                style={{ fontFamily: 'Inter, sans-serif' }}
              >
                Back to Home
              </Button>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </>
  )
}


