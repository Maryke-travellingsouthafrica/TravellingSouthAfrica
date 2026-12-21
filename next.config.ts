import type {NextConfig} from 'next';

const nextConfig: NextConfig = {
  /* config options here */
  output: 'standalone',
  typescript: {
    ignoreBuildErrors: true,
  },
  eslint: {
    ignoreDuringBuilds: true,
  },
  async redirects() {
    // Old duplicates of pages the site links to under /service-providers. statusCode
    // rather than `permanent`, because `permanent: true` sends a 308, not a 301.
    return [
      { source: '/currency-converter', destination: '/service-providers/currency-converter', statusCode: 301 },
      { source: '/tools/currency-converter', destination: '/service-providers/currency-converter', statusCode: 301 },
      { source: '/tools/slang', destination: '/service-providers/slang', statusCode: 301 },
      { source: '/directions', destination: '/service-providers/directions', statusCode: 301 },
      { source: '/tools/directions', destination: '/service-providers/directions', statusCode: 301 },
      // Same category (Car Hire & Transport) as /service-providers/car-hire.
      { source: '/service-providers/vehicles', destination: '/service-providers/car-hire', statusCode: 301 },
      // The Airlines category was renamed Activities (scripts/migrate-airlines-to-activities.ts).
      { source: '/service-providers/airlines', destination: '/service-providers/activities', statusCode: 301 },
      // "Guide" is no longer a category a listing can choose; attractions and guides now list under Activities.
      { source: '/service-providers/attractions', destination: '/service-providers/activities', statusCode: 301 },
      // The blog used to live here.
      { source: '/instagram', destination: '/blog', statusCode: 301 },
      // December 2026 town amendments (scripts/migrate-town-amendments.ts).
      // Renamed towns go to their new slug.
      { source: '/towns/blouberg', destination: '/towns/bloubergstrand', statusCode: 301 },
      { source: '/towns/mothibastad', destination: '/towns/mathibestad', statusCode: 301 },
      { source: '/towns/epumalanga', destination: '/towns/mpumalanga', statusCode: 301 },
      { source: '/towns/lochie', destination: '/towns/lochiel', statusCode: 301 },
      { source: '/towns/kurland-estate', destination: '/towns/kurland', statusCode: 301 },
      // Removed towns go to their province page.
      { source: '/towns/bhongweni', destination: '/provinces/gauteng', statusCode: 301 },
      { source: '/towns/botha-ah', destination: '/provinces/gauteng', statusCode: 301 },
      { source: '/towns/middelvlei-ah', destination: '/provinces/gauteng', statusCode: 301 },
      { source: '/towns/millside', destination: '/provinces/gauteng', statusCode: 301 },
    ];
  },
  images: {
    // Images are served straight from their origin (Unsplash, Firebase Storage, the
    // Instagram/Facebook CDNs) instead of going through the Next.js image optimizer.
    // The host's optimizer quota was exhausted, which made every uncached image
    // return 402 OPTIMIZED_IMAGE_REQUEST_PAYMENT_REQUIRED. Re-enabling optimization
    // means restoring that quota first.
    unoptimized: true,
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'placehold.co',
        port: '',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'images.unsplash.com',
        port: '',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'picsum.photos',
        port: '',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'i.ibb.co',
        port: '',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'ibb.co',
        port: '',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'firebasestorage.googleapis.com',
        port: '',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: '**.cdninstagram.com',
        port: '',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: '**.fbcdn.net',
        port: '',
        pathname: '/**',
      },
    ],
  },
};

export default nextConfig;
