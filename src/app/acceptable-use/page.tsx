import React from 'react';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { LandingNavbar } from '@/components/landing/Navbar';

export const metadata = {
  title: 'Acceptable Use Policy',
  description: 'Acceptable Use Policy for FounderFlow accounts, outreach, and launch operations.',
};

export default function AcceptableUsePage() {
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
            Acceptable Use Policy
          </h1>
          <p className="text-xs text-zinc-500">Effective Date: December 2026</p>
          <p className="text-sm text-zinc-600 leading-relaxed">
            FounderFlow is designed to help software founders plan legitimate product launches and customer acquisition workflows.
          </p>
          <h2 className="text-base font-semibold text-zinc-900 pt-2">
            Prohibited Activities
          </h2>
          <ul className="list-disc pl-5 text-sm text-zinc-600 space-y-1.5">
            <li>Automated scraping, credential stuffing, or bypassing API rate limits.</li>
            <li>Storing or processing unlawful content, spam lists, or unauthorized personal data.</li>
            <li>Misrepresenting products when submitting to third-party launch directories.</li>
          </ul>
          <p className="text-sm text-zinc-600 leading-relaxed pt-2">
            Violations may result in workspace suspension. Report abuse via{' '}
            <Link href="/contact" className="underline text-zinc-900">
              Contact
            </Link>
            .
          </p>
        </div>
      </main>
    </div>
  );
}
