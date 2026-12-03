import React from 'react';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { FounderFlowLogo } from '@/components/brand/FounderFlowLogo';

export function AuthCardShell({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle: string;
  children: React.ReactNode;
}) {
  return (
    <div className="relative min-h-screen flex flex-col justify-center items-center px-4 py-12 bg-[#fbfbfa] text-zinc-900 overflow-hidden">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 ff-grain opacity-65" />

      <div className="relative z-10 w-full max-w-md">
        <div className="mb-8 flex items-center justify-between">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-xs font-medium text-zinc-500 hover:text-zinc-900 transition-colors"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to home
          </Link>
          <Link href="/">
            <FounderFlowLogo size="sm" tone="light" />
          </Link>
        </div>

        <div className="ff-card-elevated rounded-3xl p-7 sm:p-8">
          <h1 className="text-2xl font-semibold tracking-[-0.025em] text-zinc-900">{title}</h1>
          <p className="mt-1.5 text-sm text-zinc-500">{subtitle}</p>
          <div className="mt-6">{children}</div>
        </div>
      </div>
    </div>
  );
}
