/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // Disable automatic font optimization to prevent network timeouts
  optimizeFonts: false,
  async redirects() {
    return [
      {
        source: '/mirrorscan',
        destination: '/upload',
        permanent: true,
      },
    ]
  },
  webpack: (config, { isServer }) => {
    // Ensure proper module resolution for server-side packages
    if (isServer) {
      config.resolve.fallback = {
        ...config.resolve.fallback,
        fs: false,
      }
    }
    // Ensure abort-controller, event-target-shim, humanize-ms, and ms are properly resolved
    config.resolve.alias = {
      ...config.resolve.alias,
      'abort-controller': require.resolve('abort-controller'),
      'event-target-shim': require.resolve('event-target-shim'),
      'humanize-ms': require.resolve('humanize-ms'),
      'ms': require.resolve('ms'),
    }
    return config
  },
  images: {
    // Since we're scraping from various websites dynamically, we need to allow all domains
    // Next.js doesn't support wildcards in hostname, so we use unoptimized mode
    // This bypasses Next.js image optimization and allows images from any domain
    unoptimized: true,
    // Keep remotePatterns for specific known domains (optional, for optimization)
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'images.unsplash.com',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'source.unsplash.com',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: '**.amazonaws.com',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'cdn.shopify.com',
        pathname: '/**',
      },
    ],
  },
}

module.exports = nextConfig

