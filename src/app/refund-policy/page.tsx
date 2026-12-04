import React from 'react';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { LandingNavbar } from '@/components/landing/Navbar';

export default function RefundPolicyPage() {
  return (
    <div className="min-h-screen bg-white text-zinc-900">
      <LandingNavbar />
      <main className="mx-auto max-w-3xl px-6 py-16 md:py-24 space-y-6">
        <Link href="/" className="inline-flex items-center gap-2 text-xs text-zinc-500 hover:text-zinc-900">
          <ArrowLeft className="h-3.5 w-3.5" /> Back to home
        </Link>
        <h1 className="text-3xl font-semibold tracking-tight text-zinc-900">Refund Policy</h1>
        <p className="text-sm text-zinc-500">Last updated: 2026</p>
        <div className="space-y-4 text-sm text-zinc-600 leading-relaxed">
          <p>
            You can cancel your FounderFlow Starter or Pro subscription anytime from Dashboard → Billing or via the Stripe Customer Portal. Cancellations take effect at the end of your current billing period so you retain access through the time already paid.
          </p>
          <p>
            If you experience a billing error, duplicate charge, or would like to request a refund within 7 days of an initial subscription purchase, contact support@founder-flow.in with your account email and invoice reference.
          </p>
        </div>
      </main>
    </div>
  );
}
