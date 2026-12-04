import React from 'react';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { LandingNavbar } from '@/components/landing/Navbar';

export const metadata = {
  title: 'Data Processing Agreement',
  description: 'Standard Data Processing Agreement (DPA) terms for B2B FounderFlow workspaces.',
};

export default function DpaPage() {
  return (
    <div className="min-h-screen bg-[#fbfbfa] text-zinc-900">
      <LandingNavbar />
      <main className="mx-auto max-w-3xl px-6 py-16 md:py-24 space-y-6">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-xs text-zinc-500 hover:text-zinc-900"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Back to home
        </Link>
        <div className="ff-card-elevated rounded-3xl p-8 space-y-4">
          <h1 className="text-3xl font-semibold tracking-tight text-zinc-900">
            Data Processing Agreement (DPA)
          </h1>
          <p className="text-xs text-zinc-500">Effective Date: December 2026</p>
          <p className="text-sm text-zinc-600 leading-relaxed">
            This Data Processing Agreement governs FounderFlow&apos;s processing of business and contact data uploaded by B2B workspace owners under GDPR and applicable data protection laws.
          </p>
          <h2 className="text-base font-semibold text-zinc-900 pt-2">
            1. Scope & Sub-processors
          </h2>
          <p className="text-sm text-zinc-600 leading-relaxed">
            FounderFlow processes workspace data solely to deliver roadmap management, analytics, CRM, and billing features. Infrastructure sub-processors include Supabase (database & auth), Polar/Stripe (payments), PostHog (optional consented product analytics), and Resend (transactional email).
          </p>
          <h2 className="text-base font-semibold text-zinc-900 pt-2">
            2. Security & Data Portability
          </h2>
          <p className="text-sm text-zinc-600 leading-relaxed">
            Data is transmitted exclusively over TLS, scoped by user row-level isolation, and exportable or deletable at any time via Dashboard -&gt; Settings.
          </p>
        </div>
      </main>
    </div>
  );
}
