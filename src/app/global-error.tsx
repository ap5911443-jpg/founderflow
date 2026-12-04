'use client';

import React, { useEffect } from 'react';
import { captureEvent } from '@/lib/analytics/posthog-client';

export default function GlobalError({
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
      source: 'global_error_boundary',
    });
  }, [error]);

  return (
    <html lang="en">
      <body className="min-h-screen bg-white text-zinc-900 flex items-center justify-center px-6">
        <div className="max-w-md w-full rounded-2xl border border-zinc-200 bg-white p-8 text-center space-y-4">
          <h1 className="text-lg font-semibold text-zinc-950">Something went wrong</h1>
          <p className="text-xs text-zinc-500">
            A critical application error occurred. Reload to recover.
          </p>
          <button
            type="button"
            onClick={reset}
            className="rounded-lg bg-zinc-950 px-4 py-2 text-xs font-medium text-white hover:bg-zinc-800 cursor-pointer"
          >
            Reload FounderFlow
          </button>
        </div>
      </body>
    </html>
  );
}
