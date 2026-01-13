import Button from '@/components/ui/Button'
import Footer from '@/components/Footer'

export default function CookiesPage() {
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
                Cookie Policy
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
                    What Are Cookies
                  </h2>
                  <p 
                    className="text-white/70 leading-relaxed font-light"
                    style={{ fontFamily: 'Inter, sans-serif' }}
                  >
                    Cookies are small text files that are placed on your computer or mobile device when you visit 
                    a website. They are widely used to make websites work more efficiently and provide information 
                    to the website owners.
                  </p>
                </section>

                <section>
                  <h2 
                    className="text-2xl font-light text-white mb-4 tracking-tight"
                    style={{ fontFamily: 'Inter, sans-serif' }}
                  >
                    How We Use Cookies
                  </h2>
                  <p 
                    className="text-white/70 leading-relaxed font-light mb-4"
                    style={{ fontFamily: 'Inter, sans-serif' }}
                  >
                    MirrorMind uses cookies for the following purposes:
                  </p>
                  <ul className="list-disc list-inside space-y-2 text-white/70 font-light" style={{ fontFamily: 'Inter, sans-serif' }}>
                    <li><strong className="text-white">Essential Cookies:</strong> Required for the website to function properly, including authentication and security</li>
                    <li><strong className="text-white">Analytics Cookies:</strong> Help us understand how visitors interact with our website</li>
                    <li><strong className="text-white">Preference Cookies:</strong> Remember your settings and preferences</li>
                    <li><strong className="text-white">Session Cookies:</strong> Maintain your session while using our platform</li>
                  </ul>
                </section>

                <section>
                  <h2 
                    className="text-2xl font-light text-white mb-4 tracking-tight"
                    style={{ fontFamily: 'Inter, sans-serif' }}
                  >
                    Third-Party Cookies
                  </h2>
                  <p 
                    className="text-white/70 leading-relaxed font-light"
                    style={{ fontFamily: 'Inter, sans-serif' }}
                  >
                    We may use third-party services that set cookies on your device. These include analytics 
                    services and authentication providers. These cookies are subject to the respective third-party 
                    privacy policies.
                  </p>
                </section>

                <section>
                  <h2 
                    className="text-2xl font-light text-white mb-4 tracking-tight"
                    style={{ fontFamily: 'Inter, sans-serif' }}
                  >
                    Managing Cookies
                  </h2>
                  <p 
                    className="text-white/70 leading-relaxed font-light"
                    style={{ fontFamily: 'Inter, sans-serif' }}
                  >
                    You can control and manage cookies through your browser settings. However, disabling certain 
                    cookies may affect the functionality of our website. Most browsers allow you to refuse or 
                    accept cookies, and delete cookies that have already been set.
                  </p>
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
                    If you have questions about our use of cookies, please contact us at{' '}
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


