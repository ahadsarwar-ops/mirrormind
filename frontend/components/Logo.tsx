import Link from 'next/link'

interface LogoProps {
  className?: string
  size?: 'sm' | 'md' | 'lg'
}

export default function Logo({ className = '', size = 'md' }: LogoProps) {
  const sizeClasses = {
    sm: 'w-8 h-8',
    md: 'w-10 h-10',
    lg: 'w-12 h-12'
  }

  return (
    <Link href="/" className={`flex items-center gap-3 group smooth-transition ${className}`}>
      <div className={`${sizeClasses[size]} relative flex items-center justify-center hover-scale-smooth animate-fade-in`}>
        {/* MirrorMind Logo - Skincare Serum Dropper with AI Analysis */}
        <svg 
          viewBox="0 0 100 100" 
          className="w-full h-full"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            <linearGradient id="serumGradient" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#8b5cf6" />
              <stop offset="100%" stopColor="#6366f1" />
            </linearGradient>
            <linearGradient id="serumGradientHover" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#a78bfa" />
              <stop offset="100%" stopColor="#818cf8" />
            </linearGradient>
          </defs>
          
          {/* Serum Dropper Bottle */}
          <rect 
            x="35" 
            y="25" 
            width="30" 
            height="50" 
            rx="4" 
            fill="url(#serumGradient)" 
            className="group-hover:fill-[url(#serumGradientHover)] transition-all opacity-90"
          />
          
          {/* Dropper Cap */}
          <rect 
            x="42" 
            y="18" 
            width="16" 
            height="10" 
            rx="2" 
            fill="#ffffff" 
            className="opacity-80 group-hover:opacity-100 transition-opacity"
          />
          
          {/* Dropper Tip */}
          <path 
            d="M 48 18 L 52 18 L 50 12 Z" 
            fill="#ffffff" 
            className="opacity-90"
          />
          
          {/* Serum Liquid Level */}
          <rect 
            x="37" 
            y="50" 
            width="26" 
            height="22" 
            rx="3" 
            fill="#ffffff" 
            className="opacity-30 group-hover:opacity-40 transition-opacity"
          />
          
          {/* AI Scan Lines - Skin Analysis */}
          <line x1="30" y1="40" x2="70" y2="40" stroke="#a78bfa" strokeWidth="1.5" className="opacity-60 animate-pulse" />
          <line x1="30" y1="55" x2="70" y2="55" stroke="#a78bfa" strokeWidth="1.5" className="opacity-60 animate-pulse" style={{ animationDelay: '0.5s' }} />
          
          {/* Skin Analysis Dots */}
          <circle cx="28" cy="48" r="2" fill="#a78bfa" className="opacity-70 animate-pulse" />
          <circle cx="72" cy="48" r="2" fill="#a78bfa" className="opacity-70 animate-pulse" style={{ animationDelay: '0.3s' }} />
          
          {/* Glow Effect */}
          <circle 
            cx="50" 
            cy="50" 
            r="35" 
            fill="none" 
            stroke="#a78bfa" 
            strokeWidth="1" 
            className="opacity-20 group-hover:opacity-30 transition-opacity"
          />
          
          {/* Beauty Sparkles */}
          <path d="M 20 30 L 20 32 M 20 30 L 18 30 M 20 30 L 22 30" stroke="#a78bfa" strokeWidth="1.5" className="opacity-50" />
          <path d="M 80 30 L 80 32 M 80 30 L 78 30 M 80 30 L 82 30" stroke="#a78bfa" strokeWidth="1.5" className="opacity-50" />
          <path d="M 20 70 L 20 72 M 20 70 L 18 70 M 20 70 L 22 70" stroke="#a78bfa" strokeWidth="1.5" className="opacity-50" />
          <path d="M 80 75 L 80 77 M 80 75 L 78 75 M 80 75 L 82 75" stroke="#a78bfa" strokeWidth="1.5" className="opacity-50" />
        </svg>
      </div>
      <span className={`font-display font-light text-white group-hover:text-white/80 smooth-transition tracking-tight ${
        size === 'sm' ? 'text-lg' : size === 'md' ? 'text-xl md:text-2xl' : 'text-2xl md:text-3xl'
      }`} style={{ fontFamily: 'Cormorant Garamond, serif' }}>
        MirrorMind
      </span>
    </Link>
  )
}
