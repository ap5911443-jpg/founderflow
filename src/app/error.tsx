'use client';

import React, { useEffect } from 'react';
import Link from 'next/link';
import { RefreshCw } from 'lucide-react';
import { captureEvent } from '@/lib/analytics/posthog-client';

export default function AppError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    captureEvent('$exception', {
      $exception_message: error.message,
      $exception_digest: error.digest,
      source: 'app_error_boundary',
    });
  }, [error]);

  return (
    <main className="min-h-screen bg-white text-zinc-900 flex items-center justify-center px-6">
      <div className="max-w-md w-full rounded-2xl border border-zinc-200 bg-white p-8 text-center space-y-4">
        <span className="inline-block rounded-md border border-rose-200 bg-rose-50 px-2.5 py-0.5 font-mono text-[11px] text-rose-700">
          Unexpected Error
        </span>
        <h1 className="text-lg font-semibold text-zinc-950">Something went wrong</h1>
        <p className="text-xs text-zinc-500 leading-relaxed">
          We ran into a temporary issue rendering this view. Try refreshing or returning to your dashboard.
        </p>
        <div className="flex items-center justify-center gap-2.5 pt-2">
          <button
            type="button"
            onClick={reset}
            className="inline-flex items-center gap-1.5 rounded-lg bg-zinc-950 px-4 py-2 text-xs font-medium text-white hover:bg-zinc-800 cursor-pointer"
          >
            <RefreshCw className="h-3.5 w-3.5" /> Try again
          </button>
          <Link
            href="/dashboard"
            className="rounded-lg border border-zinc-200 px-4 py-2 text-xs font-medium text-zinc-700 hover:bg-zinc-50"
          >
            Dashboard
          </Link>
        </div>
      </div>
    </main>
  );
}
