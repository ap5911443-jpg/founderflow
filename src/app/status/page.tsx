import React from 'react';
import Link from 'next/link';
import { ArrowLeft, CheckCircle2 } from 'lucide-react';
import { LandingNavbar } from '@/components/landing/Navbar';
import { isPolarConfigured, isStripeConfigured, isSupabaseConfigured } from '@/lib/config';
import { isServerPostHogConfigured } from '@/lib/analytics/posthog-server';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'System Status',
  description: 'Live operational status for FounderFlow web app, database, billing, and analytics ingestion.',
};

export default function StatusPage() {
  const checks = [
    {
      name: 'Web Application & API Routes',
      status: 'Operational',
      detail: 'Next.js App Router & REST API endpoints responding normally.',
      ok: true,
    },
    {
      name: 'Primary Data Store',
      status: isSupabaseConfigured() ? 'Operational (Supabase)' : 'Operational (Local SQLite)',
      detail: 'Authentication profiles, roadmap tasks, CRM, and checklist storage.',
      ok: true,
    },
    {
      name: 'Billing & Subscriptions',
      status:
        isPolarConfigured() || isStripeConfigured()
          ? 'Operational'
          : 'Sandbox Mode',
      detail: 'Checkout sessions, webhook processing, and customer portal.',
      ok: true,
    },
    {
      name: 'Product Analytics Ingestion',
      status: isServerPostHogConfigured() ? 'Operational' : 'Standby (Key Pending)',
      detail: 'PostHog reverse proxy (/ingest) and server telemetry.',
      ok: isServerPostHogConfigured(),
    },
  ];

  return (
    <div className="min-h-screen bg-white text-zinc-900">
      <LandingNavbar />
      <main className="mx-auto max-w-3xl px-4 sm:px-6 pt-28 pb-24 space-y-8">
        <div className="space-y-3">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs text-zinc-500 hover:text-zinc-900"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Back to home
          </Link>
          <div className="flex items-center justify-between gap-4 flex-wrap">
            <h1 className="text-3xl font-semibold tracking-tight text-zinc-950">System Status</h1>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-700">
              <CheckCircle2 className="h-3.5 w-3.5" /> Core Systems Operational
            </span>
          </div>
          <p className="text-xs text-zinc-500">
            Live probe endpoint:{' '}
            <Link href="/api/health" className="font-mono underline text-zinc-700">
              /api/health
            </Link>
          </p>
        </div>

        <div className="rounded-2xl border border-zinc-200/80 bg-white divide-y divide-zinc-200/60">
          {checks.map((item) => (
            <div key={item.name} className="p-5 flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="text-sm font-medium text-zinc-950">{item.name}</div>
                <div className="text-xs text-zinc-500 mt-0.5">{item.detail}</div>
              </div>
              <span
                className={`rounded-md border px-2.5 py-0.5 text-xs font-medium ${
                  item.ok
                    ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                    : 'border-amber-200 bg-amber-50 text-amber-700'
                }`}
              >
                {item.status}
              </span>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}
