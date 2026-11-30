import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      { protocol: 'https', hostname: 'ddragon.leagueoflegends.com', pathname: '/cdn/**' },
    ],
  },
  // Old profile URLs had a literal /region/ segment.
  async redirects() {
    return [{ source: '/region/:summoner', destination: '/na/:summoner', permanent: true }]
  },
  // SVG files imported from JS become React components (Turbopack is the default bundler in Next 16).
  turbopack: {
    rules: {
      '*.svg': { loaders: ['@svgr/webpack'], as: '*.js' },
    },
  },
}

export default nextConfig
