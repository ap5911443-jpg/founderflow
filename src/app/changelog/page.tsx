import React from 'react';
import Link from 'next/link';
import { ArrowLeft, CheckCircle2 } from 'lucide-react';
import { LandingNavbar } from '@/components/landing/Navbar';

export const metadata = {
  title: 'Changelog',
  description: 'Latest FounderFlow product updates, playbooks, and infrastructure releases.',
};

const RELEASES = [
  {
    date: 'December 2026',
    version: 'v1.4',
    title: '68-Point Pre-Ship SaaS Launch Checklist & Production Readiness',
    items: [
      'Added the complete 68-item, 10-category SaaS Pre-Ship Launch Checklist inside Master Checklist with Must-Have gating and Roadmap sync.',
      'Configured PostHog product telemetry, /ingest reverse proxy, funnel events, and GDPR cookie consent.',
      'Hardened HTTP security headers, auth rate limiting, security.txt, dynamic OG/Twitter images, JSON-LD schema, and /api/health.',
    ],
  },
  {
    date: 'December 2026',
    version: 'v1.3',
    title: 'Directory Launch Playbooks & External Analytics Sync',
    items: [
      'Added 20-part SaaS Directory Launch Playbooks covering Product Hunt, Hacker News, BetaList, Uneed, Peerlist, and G2.',
      'Connected live Stripe, Polar, PostHog, GA4, Resend, and Intercom integrations to Analytics & Customer Retention.',
      'Introduced Starter Taste interactive preview across Roadmap, Directory, Playbook, and Pre-Ship Checklist.',
    ],
  },
  {
    date: 'December 2026',
    version: 'v1.2',
    title: '18-Playbook SaaS Marketing Library & Polar Billing',
    items: [
      'Added 17 channel execution playbooks plus a 30-day starter execution plan.',
      'Integrated Polar live checkout, billing portal, and idempotent webhook processing.',
    ],
  },
];

export default function ChangelogPage() {
  return (
    <div className="min-h-screen bg-white text-zinc-900">
      <LandingNavbar />
      <main className="mx-auto max-w-3xl px-4 sm:px-6 pt-28 pb-24 space-y-10">
        <div className="space-y-3">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs text-zinc-500 hover:text-zinc-900"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Back to home
          </Link>
          <h1 className="text-3xl font-semibold tracking-tight text-zinc-950">Changelog</h1>
          <p className="text-sm text-zinc-500">
            Recent releases and improvements to the FounderFlow growth command center.
          </p>
        </div>

        <div className="space-y-6">
          {RELEASES.map((release) => (
            <section
              key={release.version}
              className="rounded-2xl border border-zinc-200/80 bg-white p-6 space-y-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="rounded-md bg-zinc-950 px-2.5 py-0.5 font-mono text-xs font-medium text-white">
                  {release.version}
                </span>
                <span className="text-xs text-zinc-500">{release.date}</span>
              </div>
              <h2 className="text-lg font-semibold text-zinc-950">{release.title}</h2>
              <ul className="space-y-2">
                {release.items.map((item) => (
                  <li key={item} className="flex items-start gap-2.5 text-xs sm:text-sm text-zinc-600">
                    <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      </main>
    </div>
  );
}
