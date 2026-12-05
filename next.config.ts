import path from 'node:path';
import type { NextConfig } from 'next';

const rawPostHogHost = (process.env.NEXT_PUBLIC_POSTHOG_HOST || 'https://us.i.posthog.com').trim();
const isEuPostHog = rawPostHogHost.includes('eu.');
const posthogIngestHost = isEuPostHog ? 'https://eu.i.posthog.com' : 'https://us.i.posthog.com';
const posthogAssetsHost = isEuPostHog
  ? 'https://eu-assets.i.posthog.com'
  : 'https://us-assets.i.posthog.com';

const cspHeader = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline' 'unsafe-eval' https://us-assets.i.posthog.com https://eu-assets.i.posthog.com https://va.vercel-scripts.com",
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
  "font-src 'self' data: https://fonts.gstatic.com",
  "img-src 'self' data: blob: https:",
  "connect-src 'self' https://*.supabase.co https://us.i.posthog.com https://eu.i.posthog.com https://us-assets.i.posthog.com https://eu-assets.i.posthog.com https://api.polar.sh https://sandbox-api.polar.sh https://va.vercel-scripts.com",
  "frame-ancestors 'none'",
  "base-uri 'self'",
  "form-action 'self' https://checkout.polar.sh https://checkout.stripe.com",
].join('; ');

const nextConfig: NextConfig = {
  outputFileTracingRoot: path.resolve(__dirname),
  poweredByHeader: false,
  images: {
    unoptimized: true,
  },
  serverExternalPackages: ['node:sqlite'],
  skipTrailingSlashRedirect: true,
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          {
            key: 'Strict-Transport-Security',
            value: 'max-age=63072000; includeSubDomains; preload',
          },
          {
            key: 'X-Frame-Options',
            value: 'DENY',
          },
          {
            key: 'X-Content-Type-Options',
            value: 'nosniff',
          },
          {
            key: 'Referrer-Policy',
            value: 'strict-origin-when-cross-origin',
          },
          {
            key: 'Permissions-Policy',
            value: 'camera=(), microphone=(), geolocation=()',
          },
          {
            key: 'Content-Security-Policy',
            value: cspHeader,
          },
        ],
      },
    ];
  },
  async rewrites() {
    return [
      {
        source: '/ingest/static/:path*',
        destination: `${posthogAssetsHost}/static/:path*`,
      },
      {
        source: '/ingest/decide',
        destination: `${posthogIngestHost}/decide`,
      },
      {
        source: '/ingest/:path*',
        destination: `${posthogIngestHost}/:path*`,
      },
    ];
  },
};

export default nextConfig;
