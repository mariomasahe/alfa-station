/** @type {import('next').NextConfig} */
const nextConfig = {
  typescript: {
    ignoreBuildErrors: true,
  },
  eslint: {
    ignoreDuringBuilds: true,
  },
  images: {
    unoptimized: true,
    remotePatterns: [
      {
        protocol: 'https',
        hostname: '**',
      },
      {
        protocol: 'http',
        hostname: '**',
      },
    ],
  },
  // Optimize for production
  swcMinify: true,
  reactStrictMode: true,
  // Netlify-specific optimizations
  output: 'standalone',
  poweredByHeader: false,
  compress: true,
  // Enable experimental features for better performance
  experimental: {
    turbopack: false,
    optimizeCss: true,
  },
}

export default nextConfig
