import Button from '@/components/ui/Button'
import Footer from '@/components/Footer'

export default function BlogPage() {
  const blogPosts = [
    {
      title: 'Understanding Your Skin Type: A Complete Guide',
      excerpt: 'Learn how to identify your skin type and choose the right products for optimal skincare results.',
      date: 'December 15, 2024',
      category: 'Skincare Basics'
    },
    {
      title: 'The Science Behind AI-Powered Skin Analysis',
      excerpt: 'Discover how advanced AI technology analyzes your skin to provide personalized beauty insights.',
      date: 'December 10, 2024',
      category: 'Technology'
    },
    {
      title: '7-Day Glow Challenge: Transform Your Skin',
      excerpt: 'Join thousands of users who have transformed their skin with our proven 7-day challenge program.',
      date: 'December 5, 2024',
      category: 'Challenges'
    },
    {
      title: 'Top 10 Skincare Products for 2024',
      excerpt: 'Our curated list of the best skincare products based on AI analysis and user reviews.',
      date: 'November 28, 2024',
      category: 'Product Reviews'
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
                Beauty Blog
              </h1>
              <p 
                className="text-lg text-white/60 font-light"
              >
                Expert insights, tips, and guides for your skincare journey
              </p>
            </div>

            <div className="space-y-12">
              {blogPosts.map((post, idx) => (
                <article 
                  key={idx}
                  className="luxury-card p-10"
                >
                  <div className="flex items-center gap-3 mb-4">
                    <span 
                      className="text-xs font-light text-white/60 tracking-wide uppercase"
                    >
                      {post.category}
                    </span>
                    <span className="text-white/30">•</span>
                    <span 
                      className="text-xs font-light text-white/60"
                    >
                      {post.date}
                    </span>
                  </div>
                  <h2 
                    className="text-2xl md:text-3xl font-light text-white mb-4 tracking-tight"
                  >
                    {post.title}
                  </h2>
                  <p 
                    className="text-white/70 leading-relaxed font-light mb-6"
                  >
                    {post.excerpt}
                  </p>
                  <Button
                    href="#"
                    variant="outline"
                    className="border-2 border-white/20 text-white hover:bg-white/10 px-6 py-3 font-sans"
                  >
                    Read More
                  </Button>
                </article>
              ))}
            </div>

            <div className="mt-16 text-center">
              <p 
                className="text-white/60 font-light mb-6"
              >
                More articles coming soon!
              </p>
              <Button
                href="/"
                variant="outline"
                className="border-2 border-white/20 text-white hover:bg-white/10 px-8 py-3"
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


