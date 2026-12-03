import React from 'react';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { LandingNavbar } from '@/components/landing/Navbar';

export default function TermsPage() {
  return (
    <div className="min-h-screen bg-white text-zinc-900">
      <LandingNavbar />
      <main className="mx-auto max-w-3xl px-6 py-16 md:py-24 space-y-6">
        <Link href="/" className="inline-flex items-center gap-2 text-xs text-zinc-500 hover:text-zinc-900">
          <ArrowLeft className="h-3.5 w-3.5" /> Back to home
        </Link>
        <h1 className="text-3xl font-semibold tracking-tight text-zinc-900">Terms of Service</h1>
        <p className="text-sm text-zinc-500">Last updated: 2026</p>
        <div className="space-y-4 text-sm text-zinc-600 leading-relaxed">
          <p>
            By accessing or using FounderFlow, you agree to maintain accurate account credentials, refrain from unauthorized access or scraping, and respect third-party platform rules when submitting your SaaS to external launch directories.
          </p>
          <p>
            Paid plans (Starter and Pro) renew automatically on a monthly or annual basis until canceled. Feature access is governed by your active subscription tier as verified by our billing webhooks.
          </p>
          <p>
            External directory listings and marketing playbooks are provided for educational and workflow guidance; external platform policies and pricing remain controlled by their respective operators.
          </p>
        </div>
      </main>
    </div>
  );
}
