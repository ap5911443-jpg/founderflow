import React from 'react';
import Link from 'next/link';
import { ArrowLeft, Compass, Home, LayoutDashboard } from 'lucide-react';
import { FounderFlowLogo } from '@/components/brand/FounderFlowLogo';

export default function NotFoundPage() {
  return (
    <main className="min-h-screen bg-white text-zinc-900 flex flex-col items-center justify-center px-6 py-16">
      <div className="max-w-md w-full text-center space-y-6">
        <div className="flex justify-center">
          <FounderFlowLogo size="md" tone="light" />
        </div>

        <div className="space-y-2">
          <span className="inline-flex items-center rounded-md border border-zinc-200 bg-zinc-50 px-2.5 py-0.5 font-mono text-xs text-zinc-500">
            404 · Page not found
          </span>
          <h1 className="text-2xl font-semibold tracking-tight text-zinc-950">
            This route isn&apos;t on the roadmap.
          </h1>
          <p className="text-sm text-zinc-500 leading-relaxed">
            The page you requested may have moved or never existed. Jump back to your command center or explore FounderFlow&apos;s home page.
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-lg bg-zinc-950 px-4 py-2 text-xs font-medium text-white hover:bg-zinc-800 transition-colors"
          >
            <Home className="h-3.5 w-3.5" /> Home
          </Link>
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-2 rounded-lg border border-zinc-200 bg-white px-4 py-2 text-xs font-medium text-zinc-800 hover:bg-zinc-50 transition-colors"
          >
            <LayoutDashboard className="h-3.5 w-3.5" /> Dashboard
          </Link>
          <Link
            href="/dashboard/checklist"
            className="inline-flex items-center gap-2 rounded-lg border border-zinc-200 bg-white px-4 py-2 text-xs font-medium text-zinc-800 hover:bg-zinc-50 transition-colors"
          >
            <Compass className="h-3.5 w-3.5" /> Launch Checklist
          </Link>
        </div>

        <div className="pt-4">
          <Link
            href="/contact"
            className="inline-flex items-center gap-1 text-xs text-zinc-500 hover:text-zinc-900"
          >
            <ArrowLeft className="h-3 w-3" /> Report a broken link
          </Link>
        </div>
      </div>
    </main>
  );
}
