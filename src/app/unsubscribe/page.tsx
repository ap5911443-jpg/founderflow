'use client';

import React, { Suspense, useEffect, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { CheckCircle2, Loader2 } from 'lucide-react';
import { FounderFlowLogo } from '@/components/brand/FounderFlowLogo';

function UnsubscribeContent() {
  const searchParams = useSearchParams();
  const token = searchParams.get('token') || '';
  const [status, setStatus] = useState<'loading' | 'done' | 'error'>(
    token ? 'loading' : 'error'
  );

  useEffect(() => {
    if (!token) return;
    fetch('/api/email/unsubscribe', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ token }),
    })
      .then((res) => {
        setStatus(res.ok ? 'done' : 'error');
      })
      .catch(() => setStatus('error'));
  }, [token]);

  return (
    <div className="max-w-md w-full rounded-2xl border border-zinc-200 bg-white p-8 text-center space-y-4">
      <div className="flex justify-center">
        <FounderFlowLogo size="sm" tone="light" />
      </div>

      {status === 'loading' && (
        <div className="flex items-center justify-center gap-2 text-xs text-zinc-500 py-4">
          <Loader2 className="h-4 w-4 animate-spin" /> Updating email preferences...
        </div>
      )}

      {status === 'done' && (
        <>
          <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
            <CheckCircle2 className="h-5 w-5" />
          </div>
          <h1 className="text-lg font-semibold text-zinc-950">You&apos;re unsubscribed</h1>
          <p className="text-xs text-zinc-500 leading-relaxed">
            Marketing and product update emails have been turned off for your account. Essential security and billing notices remain active.
          </p>
        </>
      )}

      {status === 'error' && (
        <>
          <h1 className="text-lg font-semibold text-zinc-950">Manage email preferences</h1>
          <p className="text-xs text-zinc-500 leading-relaxed">
            This unsubscribe link is missing or invalid. You can update notification preferences directly inside Settings.
          </p>
        </>
      )}

      <div className="pt-2">
        <Link
          href="/dashboard/settings"
          className="inline-flex rounded-lg bg-zinc-950 px-4 py-2 text-xs font-medium text-white hover:bg-zinc-800"
        >
          Open Settings
        </Link>
      </div>
    </div>
  );
}

export default function UnsubscribePage() {
  return (
    <main className="min-h-screen bg-white text-zinc-900 flex items-center justify-center px-6">
      <Suspense fallback={null}>
        <UnsubscribeContent />
      </Suspense>
    </main>
  );
}
