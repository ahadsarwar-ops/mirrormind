import Button from '@/components/ui/Button'
import Footer from '@/components/Footer'

export default function TipsPage() {
  const tips = [
    {
      icon: '💧',
      title: 'Stay Hydrated',
      description: 'Drink at least 8 glasses of water daily. Hydrated skin starts from within, and proper hydration helps maintain your skin\'s natural moisture barrier.'
    },
    {
      icon: '☀️',
      title: 'Always Use Sunscreen',
      description: 'Apply SPF 30+ sunscreen every morning, even on cloudy days. UV protection is the most important step in preventing premature aging and skin damage.'
    },
    {
      icon: '🌙',
      title: 'Nighttime Routine',
      description: 'Clean your face before bed and use products that work while you sleep. Nighttime is when your skin repairs itself, so don\'t skip your evening routine.'
    },
    {
      icon: '🧴',
      title: 'Choose the Right Products',
      description: 'Use products tailored to your skin type. Our AI analysis helps identify your specific needs and recommends products that work best for you.'
    },
    {
      icon: '✨',
      title: 'Be Consistent',
      description: 'Consistency is key to seeing results. Stick to your skincare routine for at least 4-6 weeks before expecting significant changes.'
    },
    {
      icon: '🧼',
      title: 'Gentle Cleansing',
      description: 'Avoid over-cleansing or using harsh products. Gentle, pH-balanced cleansers help maintain your skin\'s natural barrier without stripping essential oils.'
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
                Skincare Tips
              </h1>
              <p 
                className="text-lg text-white/60 font-light"
                style={{ fontFamily: 'Inter, sans-serif' }}
              >
                Expert advice for healthy, glowing skin
              </p>
            </div>

            <div className="grid md:grid-cols-2 gap-8">
              {tips.map((tip, idx) => (
                <div
                  key={idx}
                  className="luxury-card p-10"
                >
                  <div className="text-4xl mb-6">{tip.icon}</div>
                  <h2 
                    className="text-xl md:text-2xl font-light text-white mb-4 tracking-tight"
                    style={{ fontFamily: 'Inter, sans-serif' }}
                  >
                    {tip.title}
                  </h2>
                  <p 
                    className="text-white/70 leading-relaxed font-light"
                    style={{ fontFamily: 'Inter, sans-serif' }}
                  >
                    {tip.description}
                  </p>
                </div>
              ))}
            </div>

            <div className="mt-16 text-center">
              <Button
                href="/upload"
                className="bg-mind-violet hover:bg-mind-violet-dark text-white px-8 py-4 rounded-xl font-semibold tracking-wider uppercase"
                style={{ fontFamily: 'Inter, sans-serif', letterSpacing: '0.1em' }}
              >
                Get Personalized Tips
              </Button>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </>
  )
}


