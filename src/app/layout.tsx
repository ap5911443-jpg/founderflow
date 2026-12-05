import type { Metadata } from 'next';
import { Analytics } from '@vercel/analytics/next';
import { PostHogProvider } from '@/components/analytics/PostHogProvider';
import { CookieConsentBanner } from '@/components/legal/CookieConsentBanner';
import './globals.css';

const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';
const googleVerification = process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION?.trim();
const bingVerification = process.env.NEXT_PUBLIC_BING_SITE_VERIFICATION?.trim();

export const metadata: Metadata = {
  metadataBase: new URL(appUrl),
  alternates: {
    canonical: '/',
  },
  ...(googleVerification || bingVerification
    ? {
        verification: {
          ...(googleVerification ? { google: googleVerification } : {}),
          ...(bingVerification ? { other: { 'msvalidate.01': bingVerification } } : {}),
        },
      }
    : {}),
  title: {
    default: 'FounderFlow — Your SaaS is built. Now let’s grow it.',
    template: '%s | FounderFlow',
  },
  description:
    'Everything you need to launch, market, acquire customers, and scale your SaaS business after finishing product development — all in one command center.',
  keywords: [
    'SaaS growth platform',
    'SaaS launch roadmap',
    'founder marketing playbook',
    'startup launch directory',
    'customer acquisition CRM',
    'marketing experiment tracker',
  ],
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: appUrl,
    siteName: 'FounderFlow',
    title: 'FounderFlow — SaaS Founder Growth Command Center',
    description:
      'Follow a proven 14-phase chronological roadmap, discover launch directories, run marketing experiments, and track customer acquisition in one platform.',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'FounderFlow — Your SaaS is built. Now let’s grow it.',
    description:
      'Turn an overwhelming post-launch journey into a clear, actionable, and measurable SaaS growth roadmap.',
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,400..700;1,9..144,400..700&family=Funnel+Sans:wght@400;500;600;700;800&family=JetBrains+Mono:wght@400;500;600&display=swap"
        />
      </head>
      <body className="min-h-screen bg-white text-zinc-900 antialiased selection:bg-[#ff5a00]/15 selection:text-zinc-900">
        <PostHogProvider>
          {children}
          <CookieConsentBanner />
        </PostHogProvider>
        <Analytics />
      </body>
    </html>
  );
}
