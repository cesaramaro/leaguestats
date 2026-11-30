/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    remotePatterns: [
      { protocol: 'https', hostname: 'ddragon.leagueoflegends.com', pathname: '/cdn/**' },
    ],
  },
  // SVG files imported from JS become React components (Turbopack is the default bundler in Next 16).
  turbopack: {
    rules: {
      '*.svg': { loaders: ['@svgr/webpack'], as: '*.js' },
    },
  },
}

module.exports = nextConfig
