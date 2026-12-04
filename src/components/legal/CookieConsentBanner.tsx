'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { setPostHogConsent } from '@/lib/analytics/posthog-client';

const CONSENT_STORAGE_KEY = 'founderflow_cookie_consent';

export function CookieConsentBanner() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(CONSENT_STORAGE_KEY);
      if (saved === 'accepted') {
        setPostHogConsent(true);
        return;
      }
      if (saved === 'essential') {
        setPostHogConsent(false);
        return;
      }
      setVisible(true);
    } catch {
      setVisible(false);
    }
  }, []);

  function chooseConsent(choice: 'accepted' | 'essential') {
    try {
      window.localStorage.setItem(CONSENT_STORAGE_KEY, choice);
    } catch {
      // Ignore storage failures in private browsing
    }
    setPostHogConsent(choice === 'accepted');
    setVisible(false);
  }

  if (!visible) return null;

  return (
    <div
      role="dialog"
      aria-label="Cookie preferences"
      className="fixed bottom-4 right-4 z-50 max-w-sm rounded-2xl border border-zinc-200/90 bg-white/95 backdrop-blur-md p-4 shadow-lg"
    >
      <p className="text-xs text-zinc-600 leading-relaxed">
        We use essential cookies for authentication and optional analytics to improve FounderFlow. See our{' '}
        <Link href="/privacy" className="underline text-zinc-900 hover:text-[#ff5a00]">
          Privacy Policy
        </Link>
        .
      </p>
      <div className="mt-3 flex items-center justify-end gap-2">
        <button
          type="button"
          onClick={() => chooseConsent('essential')}
          className="rounded-lg border border-zinc-200 px-3 py-1.5 text-[11px] font-medium text-zinc-700 hover:bg-zinc-50 cursor-pointer"
        >
          Essential only
        </button>
        <button
          type="button"
          onClick={() => chooseConsent('accepted')}
          className="rounded-lg bg-zinc-950 px-3 py-1.5 text-[11px] font-medium text-white hover:bg-zinc-800 cursor-pointer"
        >
          Accept all
        </button>
      </div>
    </div>
  );
}
