/** @type {import('next').NextConfig} */
const nextConfig = {
  async rewrites() {
    return [
      {
        source: '/api/predictions/:path*',
        destination: 'http://localhost:8000/predictions/:path*'
      },
      {
        source: '/api/stats/:path*',
        destination: 'http://localhost:8000/stats/:path*'
      }
    ]
  }
}

module.exports = nextConfig