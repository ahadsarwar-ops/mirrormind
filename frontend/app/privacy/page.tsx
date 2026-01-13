import Button from '@/components/ui/Button'
import Footer from '@/components/Footer'

export default function PrivacyPage() {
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
                Privacy Policy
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
                    Introduction
                  </h2>
                  <p 
                    className="text-white/70 leading-relaxed font-light"
                    style={{ fontFamily: 'Inter, sans-serif' }}
                  >
                    At MirrorMind, we take your privacy seriously. This Privacy Policy explains how we collect, 
                    use, disclose, and safeguard your information when you use our AI-powered beauty analysis platform.
                  </p>
                </section>

                <section>
                  <h2 
                    className="text-2xl font-light text-white mb-4 tracking-tight"
                    style={{ fontFamily: 'Inter, sans-serif' }}
                  >
                    Information We Collect
                  </h2>
                  <ul className="list-disc list-inside space-y-2 text-white/70 font-light" style={{ fontFamily: 'Inter, sans-serif' }}>
                    <li>Personal information (name, email address) when you create an account</li>
                    <li>Images you upload for skin analysis</li>
                    <li>Analysis results and beauty scores</li>
                    <li>Usage data and interaction with our platform</li>
                    <li>Device information and browser type</li>
                  </ul>
                </section>

                <section>
                  <h2 
                    className="text-2xl font-light text-white mb-4 tracking-tight"
                    style={{ fontFamily: 'Inter, sans-serif' }}
                  >
                    How We Use Your Information
                  </h2>
                  <ul className="list-disc list-inside space-y-2 text-white/70 font-light" style={{ fontFamily: 'Inter, sans-serif' }}>
                    <li>To provide AI-powered skin analysis and beauty scores</li>
                    <li>To generate personalized product recommendations</li>
                    <li>To track your progress in challenges</li>
                    <li>To improve our services and user experience</li>
                    <li>To communicate with you about your account and our services</li>
                  </ul>
                </section>

                <section>
                  <h2 
                    className="text-2xl font-light text-white mb-4 tracking-tight"
                    style={{ fontFamily: 'Inter, sans-serif' }}
                  >
                    Data Security
                  </h2>
                  <p 
                    className="text-white/70 leading-relaxed font-light"
                    style={{ fontFamily: 'Inter, sans-serif' }}
                  >
                    We implement industry-standard security measures to protect your personal information. 
                    All data is encrypted in transit and at rest. Images are stored securely and are never 
                    shared with third parties without your explicit consent.
                  </p>
                </section>

                <section>
                  <h2 
                    className="text-2xl font-light text-white mb-4 tracking-tight"
                    style={{ fontFamily: 'Inter, sans-serif' }}
                  >
                    Your Rights
                  </h2>
                  <ul className="list-disc list-inside space-y-2 text-white/70 font-light" style={{ fontFamily: 'Inter, sans-serif' }}>
                    <li>Access your personal data</li>
                    <li>Request correction of inaccurate data</li>
                    <li>Request deletion of your data</li>
                    <li>Opt-out of marketing communications</li>
                    <li>Export your data</li>
                  </ul>
                </section>

                <section>
                  <h2 
                    className="text-2xl font-light text-white mb-4 tracking-tight"
                    style={{ fontFamily: 'Inter, sans-serif' }}
                  >
                    Contact Us
                  </h2>
                  <p 
                    className="text-white/70 leading-relaxed font-light"
                    style={{ fontFamily: 'Inter, sans-serif' }}
                  >
                    If you have questions about this Privacy Policy, please contact us at{' '}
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


