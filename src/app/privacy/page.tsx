import React from 'react';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { LandingNavbar } from '@/components/landing/Navbar';

export default function PrivacyPage() {
  return (
    <div className="min-h-screen bg-white text-zinc-900">
      <LandingNavbar />
      <main className="mx-auto max-w-3xl px-6 py-16 md:py-24 space-y-6">
        <Link href="/" className="inline-flex items-center gap-2 text-xs text-zinc-500 hover:text-zinc-900">
          <ArrowLeft className="h-3.5 w-3.5" /> Back to home
        </Link>
        <h1 className="text-3xl font-semibold tracking-tight text-zinc-900">Privacy Policy</h1>
        <p className="text-sm text-zinc-500">Last updated: 2026</p>
        <div className="space-y-4 text-sm text-zinc-600 leading-relaxed">
          <p>
            FounderFlow collects only the account, startup, and workspace information you actively provide when creating an account, completing onboarding, logging marketing experiments, managing CRM contacts, or subscribing to a paid plan.
          </p>
          <p>
            Your startup data, tasks, CRM leads, experiments, and analytics snapshots are isolated to your authenticated account using strict server-side authorization and Row Level Security. We never sell your workspace data or share private startup metrics with third parties.
          </p>
          <p>
            Payment details are processed securely by Stripe; FounderFlow stores only subscription status, customer identifiers, and billing history records needed to enforce plan entitlements. You can export your complete workspace data or permanently delete your account anytime inside Settings.
          </p>
        </div>
      </main>
    </div>
  );
}
