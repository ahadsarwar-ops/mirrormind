import Button from '@/components/ui/Button'
import Footer from '@/components/Footer'

export default function CommunityPage() {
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
                Community
              </h1>
              <p 
                className="text-lg text-white/60 font-light"
                style={{ fontFamily: 'Inter, sans-serif' }}
              >
                Join thousands of beauty enthusiasts on their skincare journey
              </p>
            </div>

            <div className="luxury-card p-12 text-center">
              <div className="text-6xl mb-8">👥</div>
              <h2 
                className="text-3xl font-light text-white mb-6 tracking-tight"
                style={{ fontFamily: 'Inter, sans-serif' }}
              >
                Coming Soon
              </h2>
              <p 
                className="text-white/70 leading-relaxed font-light mb-8 max-w-2xl mx-auto"
                style={{ fontFamily: 'Inter, sans-serif' }}
              >
                We're building an amazing community space where you can share your skincare journey, 
                connect with others, participate in challenges, and get support from fellow beauty enthusiasts.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Button
                  href="/challenge"
                  className="bg-mind-violet hover:bg-mind-violet-dark text-white px-8 py-4 rounded-xl font-semibold tracking-wider uppercase"
                  style={{ fontFamily: 'Inter, sans-serif', letterSpacing: '0.1em' }}
                >
                  Start Challenge
                </Button>
                <Button
                  href="/contact"
                  variant="outline"
                  className="border-2 border-white/20 text-white hover:bg-white/10 px-8 py-4"
                  style={{ fontFamily: 'Inter, sans-serif' }}
                >
                  Get Notified
                </Button>
              </div>
            </div>

            <div className="mt-16 grid md:grid-cols-3 gap-8">
              <div className="text-center">
                <div className="text-4xl mb-4">💬</div>
                <h3 
                  className="text-xl font-light text-white mb-2"
                  style={{ fontFamily: 'Inter, sans-serif' }}
                >
                  Share & Learn
                </h3>
                <p 
                  className="text-white/60 font-light text-sm"
                  style={{ fontFamily: 'Inter, sans-serif' }}
                >
                  Share your progress and learn from others
                </p>
              </div>
              <div className="text-center">
                <div className="text-4xl mb-4">🏆</div>
                <h3 
                  className="text-xl font-light text-white mb-2"
                  style={{ fontFamily: 'Inter, sans-serif' }}
                >
                  Challenges
                </h3>
                <p 
                  className="text-white/60 font-light text-sm"
                  style={{ fontFamily: 'Inter, sans-serif' }}
                >
                  Participate in community challenges
                </p>
              </div>
              <div className="text-center">
                <div className="text-4xl mb-4">🤝</div>
                <h3 
                  className="text-xl font-light text-white mb-2"
                  style={{ fontFamily: 'Inter, sans-serif' }}
                >
                  Support
                </h3>
                <p 
                  className="text-white/60 font-light text-sm"
                  style={{ fontFamily: 'Inter, sans-serif' }}
                >
                  Get help and support from the community
                </p>
              </div>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </>
  )
}


