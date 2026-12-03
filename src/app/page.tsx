import React from 'react';
import { LandingNavbar } from '@/components/landing/Navbar';
import { HeroSection } from '@/components/landing/HeroSection';
import { TrustAndProblemSection } from '@/components/landing/TrustAndProblemSection';
import { HowItWorksAndFeatures } from '@/components/landing/HowItWorksAndFeatures';
import { RoadmapAndChannels } from '@/components/landing/RoadmapAndChannels';
import { DashboardPreviewAndPricing } from '@/components/landing/DashboardPreviewAndPricing';

export default function HomePage() {
  return (
    <div className="min-h-screen bg-white text-zinc-900">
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
