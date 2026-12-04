import path from 'node:path';
import type { NextConfig } from 'next';

const rawPostHogHost = (process.env.NEXT_PUBLIC_POSTHOG_HOST || 'https://us.i.posthog.com').trim();
const isEuPostHog = rawPostHogHost.includes('eu.');
const posthogIngestHost = isEuPostHog ? 'https://eu.i.posthog.com' : 'https://us.i.posthog.com';
const posthogAssetsHost = isEuPostHog
  ? 'https://eu-assets.i.posthog.com'
  : 'https://us-assets.i.posthog.com';

const nextConfig: NextConfig = {
  outputFileTracingRoot: path.resolve(__dirname),
  images: {
    unoptimized: true,
  },
  serverExternalPackages: ['node:sqlite'],
  skipTrailingSlashRedirect: true,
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
