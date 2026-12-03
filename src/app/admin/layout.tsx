import React from 'react';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { ArrowLeft, ShieldCheck } from 'lucide-react';
import { getAuthContext } from '@/lib/auth/session';
import { FounderFlowLogo } from '@/components/brand/FounderFlowLogo';

export const dynamic = 'force-dynamic';

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const ctx = await getAuthContext();
  if (!ctx) {
    redirect('/login');
  }
  if (ctx.role !== 'admin') {
    redirect('/dashboard');
  }

  return (
    <div className="min-h-screen bg-[#fbfbfa] text-zinc-900">
      <header className="border-b border-zinc-200/70 bg-white/85 backdrop-blur-md px-4 sm:px-8 py-3.5 sticky top-0 z-30">
        <div className="mx-auto max-w-7xl flex flex-wrap items-center justify-between gap-3 sm:gap-4">
          <div className="flex flex-wrap items-center gap-2.5 sm:gap-4 min-w-0">
            <Link href="/dashboard" className="shrink-0">
              <FounderFlowLogo size="sm" tone="light" />
            </Link>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-orange-200 bg-orange-50 px-3 py-1 text-xs font-semibold text-[#ff5a00] whitespace-nowrap">
              <ShieldCheck className="h-3.5 w-3.5" /> Admin Control Plane
            </span>
          </div>
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-1.5 rounded-full border border-zinc-200 bg-white px-3.5 py-1.5 text-xs font-medium text-zinc-700 hover:text-zinc-900 whitespace-nowrap"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Back to Dashboard
          </Link>
        </div>
      </header>
      <main className="mx-auto max-w-7xl px-4 sm:px-8 py-8">{children}</main>
    </div>
  );
}
