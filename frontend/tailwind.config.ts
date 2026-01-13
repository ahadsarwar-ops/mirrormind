import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  safelist: [
    // AI analysis colors - ensure these are always included
    'text-pink-600',
    'text-pink-700',
    'bg-pink-100',
    'bg-pink-600',
    'bg-pink-700',
    'border-pink-600',
    'text-purple-600',
    'text-purple-700',
    'bg-purple-100',
    'text-green-600',
    'bg-green-100',
    'text-yellow-600',
    'bg-yellow-100',
    'text-yellow-50',
    'bg-yellow-50',
    'text-orange-50',
    'bg-orange-50',
    'text-red-600',
    'bg-red-100',
    // Professional theme colors
    'text-primary-500',
    'text-primary-600',
    'text-primary-700',
    'bg-primary-50',
    'bg-primary-100',
    'bg-primary-500',
    'bg-primary-600',
    'border-primary-200',
    'border-primary-300',
    // Accent colors
    'text-accent-500',
    'text-accent-600',
    'bg-accent-50',
    'bg-accent-100',
    // Professional colors
    'text-professional-500',
    'text-professional-600',
    'bg-professional-50',
    'bg-professional-100',
    // Luxury colors
    'text-luxury-600',
    'text-luxury-700',
    'bg-luxury-50',
    'bg-luxury-100',
    // Built-in Tailwind colors
    'text-blue-50',
    'text-blue-700',
    'bg-blue-50',
    'bg-blue-700',
    'border-blue-200',
    'bg-indigo-100',
    'bg-indigo-200',
    'text-indigo-600',
    'bg-sky-400',
    'text-sky-400',
    // Gradient utilities
    'from-primary-500',
    'to-primary-600',
    'via-accent-500',
    'from-pink-100',
    'to-purple-100',
    'from-pink-600',
    'to-purple-600',
    'from-pink-700',
    'to-purple-700',
    'from-yellow-50',
    'via-orange-50',
    'to-purple-50',
    // Border utilities
    'border-b-2',
  ],
  theme: {
    extend: {
      colors: {
        background: 'var(--background)',
        foreground: 'var(--foreground)',
        // Luxury Dark Theme
        'luxury-dark': {
          bg: '#050505',
          surface: '#1A1A1A',
          text: '#FFFFFF',
          'text-muted': 'rgba(255, 255, 255, 0.6)',
        },
        'mind-violet': {
          DEFAULT: '#8A2BE2',
          light: '#A855F7',
          dark: '#6D28D9',
          glow: 'rgba(138, 43, 226, 0.2)',
        },
        // Skincare-themed colors
        primary: {
          50: '#fff5f0',
          100: '#ffe4e1',
          200: '#ffd1cc',
          300: '#ffb8b0',
          400: '#ff9f94',
          500: '#fbb7b7', // Main skincare pink
          600: '#f59e9e',
          700: '#e88585',
          800: '#d16b6b',
          900: '#ba5252',
          950: '#a33939',
        },
        // Cream and beige tones
        cream: {
          50: '#fef7f0',
          100: '#fef3e7',
          200: '#fef0e7',
          300: '#fde8d8',
          400: '#fce0c9',
          500: '#fbd8ba',
          600: '#fad0ab',
          700: '#f9c89c',
          800: '#f8c08d',
          900: '#f7b87e',
        },
        // Rose tones
        rose: {
          50: '#fff1f2',
          100: '#ffe4e6',
          200: '#ffd1d5',
          300: '#ffb8bd',
          400: '#ff9fa6',
          500: '#ff858f',
          600: '#ff6b78',
          700: '#ff5161',
          800: '#ff374a',
          900: '#ff1d33',
        },
        // Premium skincare color palette
        ivory: {
          50: '#fefcfb',
          100: '#faf8f6',
          200: '#f5f2ef',
          300: '#f0ece7',
          400: '#ebe6df',
          500: '#e6e0d7',
        },
        blush: {
          50: '#fef5f5',
          100: '#fce8e8',
          200: '#f9d1d1',
          300: '#f6baba',
          400: '#f4c2c2', // Main blush
          500: '#e8a8a8',
          600: '#dc8e8e',
          700: '#d07474',
        },
        beige: {
          50: '#fefaf8',
          100: '#fdf5f0',
          200: '#faf0e8',
          300: '#f7ebe0',
          400: '#f5ebe0', // Main beige
          500: '#ede0d4',
          600: '#e5d5c8',
        },
        // Minimalist organic palette
        'pastel-green': {
          50: '#f1f8f4',
          100: '#e8f5eb',
          200: '#c8e6c9',
          300: '#a5d6a7',
          400: '#81c784',
          500: '#66bb6a',
        },
        'soft-beige': {
          50: '#fafafa',
          100: '#f5f5f5',
          200: '#f5ebe0',
          300: '#e8ddd4',
          400: '#d4c4b8',
        },
        'marble': {
          50: '#fafafa',
          100: '#f5f5f5',
          200: '#f0f0f0',
        },
        charcoal: {
          50: '#f5f5f5',
          100: '#e5e5e5',
          200: '#cccccc',
          300: '#999999',
          400: '#666666',
          500: '#4d4d4d',
          600: '#333333',
          700: '#1f1f1f', // Main charcoal
          800: '#1a1a1a',
          900: '#0f0f0f',
        },
      },
      fontFamily: {
        sans: ['Inter', 'var(--font-inter)', 'system-ui', 'sans-serif'],
        display: ['var(--font-display)', 'system-ui', 'sans-serif'],
        serif: ['Cormorant Garamond', 'Georgia', 'serif'],
      },
      animation: {
        'fade-in': 'fadeIn 0.8s ease-out',
        'slide-up': 'slideUp 0.8s ease-out',
        'slide-down': 'slideDown 0.8s ease-out',
        'scale-in': 'scaleIn 0.6s ease-out',
        'float': 'float 8s ease-in-out infinite',
        'shimmer': 'shimmer 2s linear infinite',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { transform: 'translateY(40px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
        slideDown: {
          '0%': { transform: 'translateY(-40px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
        scaleIn: {
          '0%': { transform: 'scale(0.9)', opacity: '0' },
          '100%': { transform: 'scale(1)', opacity: '1' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-24px)' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-1000px 0' },
          '100%': { backgroundPosition: '1000px 0' },
        },
      },
      boxShadow: {
        'soft': '0 2px 8px rgba(31, 31, 31, 0.06), 0 1px 3px rgba(31, 31, 31, 0.04)',
        'soft-md': '0 4px 16px rgba(31, 31, 31, 0.08), 0 2px 6px rgba(31, 31, 31, 0.05)',
        'soft-lg': '0 8px 24px rgba(31, 31, 31, 0.1), 0 4px 12px rgba(31, 31, 31, 0.06)',
        'soft-xl': '0 12px 32px rgba(31, 31, 31, 0.12), 0 6px 16px rgba(31, 31, 31, 0.08)',
      },
      borderRadius: {
        'xl': '1rem',
        '2xl': '1.5rem',
        '3xl': '2rem',
      },
      spacing: {
        '18': '4.5rem',
        '88': '22rem',
        '128': '32rem',
      },
    },
  },
  plugins: [],
}
export default config
