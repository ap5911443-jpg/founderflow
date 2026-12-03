'use client';

import React, { Suspense, useEffect, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { CheckCircle2, Loader2, XCircle } from 'lucide-react';
import { AuthCardShell } from '@/components/auth/AuthCardShell';

function VerifyEmailInner() {
  const params = useSearchParams();
  const token = params.get('token');
  const [status, setStatus] = useState<'loading' | 'verified' | 'error'>('loading');

  useEffect(() => {
    if (!token) {
      setStatus('error');
      return;
    }
    fetch(`/api/auth/verify-email?token=${encodeURIComponent(token)}`)
      .then((res) => res.json())
      .then((data) => {
        setStatus(data.verified ? 'verified' : 'error');
      })
      .catch(() => setStatus('error'));
  }, [token]);

  return (
    <AuthCardShell title="Email verification" subtitle="Confirming your FounderFlow email address.">
      {status === 'loading' && (
        <div className="flex items-center gap-3 text-sm text-zinc-600">
          <Loader2 className="h-5 w-5 animate-spin text-[#ff5a00]" />
          Verifying your email...
        </div>
      )}
      {status === 'verified' && (
        <div className="space-y-4">
          <div className="flex items-center gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800">
            <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0" />
            Your email has been verified.
          </div>
          <Link
            href="/dashboard"
            className="block w-full text-center rounded-full bg-zinc-900 py-2.5 text-sm font-medium text-white"
          >
            Continue to Dashboard
          </Link>
        </div>
      )}
      {status === 'error' && (
        <div className="space-y-4">
          <div className="flex items-center gap-3 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
            <XCircle className="h-5 w-5 text-rose-600 shrink-0" />
            Invalid or expired verification link.
          </div>
          <Link
            href="/login"
            className="block w-full text-center rounded-full border border-zinc-200 py-2.5 text-sm font-medium text-zinc-800"
          >
            Return to login
          </Link>
        </div>
      )}
    </AuthCardShell>
  );
}

export default function VerifyEmailPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#fbfbfa]" />}>
      <VerifyEmailInner />
    </Suspense>
  );
}
