import React from 'react';
import Link from 'next/link';
import { ArrowLeft, BookOpen, CheckCircle2, Compass, CreditCard, Plug } from 'lucide-react';
import { LandingNavbar } from '@/components/landing/Navbar';

export const metadata = {
  title: 'Help Center',
  description: 'Quickstart documentation, analytics setup, billing guide, and FAQs for FounderFlow.',
};

const GUIDES = [
  {
    icon: Compass,
    title: '1. Complete Onboarding & Roadmap',
    body: 'Sign up, enter your SaaS stage and growth goals, and FounderFlow automatically seeds your 14-phase execution roadmap.',
    href: '/onboarding',
    cta: 'Open onboarding',
  },
  {
    icon: CheckCircle2,
    title: '2. Run the Pre-Ship Launch Checklist',
    body: 'Open Dashboard -> Checklist -> Pre-Ship Launch to check all Must-Have requirements across analytics, SEO, security, email, and billing before launch day.',
    href: '/dashboard/checklist',
    cta: 'Open checklist',
  },
  {
    icon: Plug,
    title: '3. Connect Stripe, Polar, or PostHog',
    body: 'Inside Dashboard -> Analytics or Customer Retention, use Connected Tools to pull live customer counts, MRR, churn signals, and retention tasks.',
    href: '/dashboard/analytics',
    cta: 'Open analytics',
  },
  {
    icon: CreditCard,
    title: '4. Plans, Billing Portal & Cancellation',
    body: 'Starter ($5.99/mo) unlocks directories, playbooks, and checklists; Pro ($12.99/mo) unlocks competitor intel, analytics, and retention workflows. Cancel anytime in Billing.',
    href: '/dashboard/billing',
    cta: 'Manage billing',
  },
];

export default function HelpPage() {
  return (
    <div className="min-h-screen bg-white text-zinc-900">
      <LandingNavbar />
      <main className="mx-auto max-w-4xl px-4 sm:px-6 pt-28 pb-24 space-y-10">
        <div className="space-y-3">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs text-zinc-500 hover:text-zinc-900"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Back to home
          </Link>
          <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-widest text-[#ff5a00]">
            <BookOpen className="h-3.5 w-3.5" /> Documentation
          </div>
          <h1 className="text-3xl font-semibold tracking-tight text-zinc-950">Help Center</h1>
          <p className="text-sm text-zinc-500 max-w-2xl">
            Everything you need to set up FounderFlow, connect your tools, and execute your SaaS launch cleanly.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {GUIDES.map((g) => {
            const Icon = g.icon;
            return (
              <div
                key={g.title}
                className="rounded-2xl border border-zinc-200/80 bg-white p-6 flex flex-col justify-between gap-4"
              >
                <div className="space-y-2">
                  <div className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-zinc-950 text-white">
                    <Icon className="h-4 w-4" />
                  </div>
                  <h2 className="text-sm font-semibold text-zinc-950">{g.title}</h2>
                  <p className="text-xs text-zinc-500 leading-relaxed">{g.body}</p>
                </div>
                <Link
                  href={g.href}
                  className="text-xs font-medium text-zinc-950 hover:text-[#ff5a00]"
                >
                  {g.cta} →
                </Link>
              </div>
            );
          })}
        </div>

        <section className="rounded-2xl border border-zinc-200/80 bg-zinc-50/70 p-6 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-sm font-semibold text-zinc-950">Need direct assistance?</h2>
            <p className="text-xs text-zinc-500 mt-0.5">
              Reach our support team or submit feedback anytime.
            </p>
          </div>
          <div className="flex items-center gap-2.5">
            <Link
              href="/status"
              className="rounded-lg border border-zinc-200 bg-white px-3.5 py-2 text-xs font-medium text-zinc-800 hover:bg-zinc-50"
            >
              System Status
            </Link>
            <Link
              href="/contact"
              className="rounded-lg bg-zinc-950 px-3.5 py-2 text-xs font-medium text-white hover:bg-zinc-800"
            >
              Contact Support
            </Link>
          </div>
        </section>
      </main>
    </div>
  );
}
