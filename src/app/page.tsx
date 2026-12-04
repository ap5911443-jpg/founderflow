import React from 'react';
import { LandingNavbar } from '@/components/landing/Navbar';
import { HeroSection } from '@/components/landing/HeroSection';
import { TrustAndProblemSection } from '@/components/landing/TrustAndProblemSection';
import { HowItWorksAndFeatures } from '@/components/landing/HowItWorksAndFeatures';
import { RoadmapAndChannels } from '@/components/landing/RoadmapAndChannels';
import { DashboardPreviewAndPricing } from '@/components/landing/DashboardPreviewAndPricing';
import { getAppUrl } from '@/lib/config';

export default function HomePage() {
  const appUrl = getAppUrl();
  const structuredData = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Organization',
        name: 'FounderFlow',
        url: appUrl,
        logo: `${appUrl}/apple-icon`,
      },
      {
        '@type': 'SoftwareApplication',
        name: 'FounderFlow',
        applicationCategory: 'BusinessApplication',
        operatingSystem: 'Web',
        url: appUrl,
        description:
          'Post-build SaaS growth command center featuring a 14-phase roadmap, 15+ launch directories, 18 marketing playbooks, and a 68-point pre-ship checklist.',
        offers: {
          '@type': 'Offer',
          price: '5.99',
          priceCurrency: 'USD',
        },
      },
      {
        '@type': 'FAQPage',
        mainEntity: [
          {
            '@type': 'Question',
            name: 'What does FounderFlow include after my SaaS product is built?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: 'FounderFlow includes a 14-phase execution roadmap, a 68-point pre-ship launch checklist, 15+ launch directory playbooks, 18 marketing strategy guides, a CRM pipeline, and experiment/analytics tracking.',
            },
          },
          {
            '@type': 'Question',
            name: 'Can I preview FounderFlow before subscribing?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: 'Yes. Free accounts can explore Phase 1 of the roadmap, 3 launch directories with guides, 1 full marketing playbook, and Category 1 of the 68-point launch checklist.',
            },
          },
        ],
      },
    ],
  };

  return (
    <div className="min-h-screen bg-white text-zinc-900">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />
      <LandingNavbar />
      <main>
        <HeroSection />
        <TrustAndProblemSection />
        <HowItWorksAndFeatures />
        <RoadmapAndChannels />
        <DashboardPreviewAndPricing />
      </main>
    </div>
  );
}
