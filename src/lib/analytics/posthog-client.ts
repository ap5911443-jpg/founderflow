'use client';

import posthog from 'posthog-js';

let initialized = false;

function getPostHogKey(): string {
  return (process.env.NEXT_PUBLIC_POSTHOG_KEY || '').trim();
}

function getPostHogUiHost(): string {
  const configured = (process.env.NEXT_PUBLIC_POSTHOG_HOST || '').trim();
  if (configured.includes('eu.')) {
    return 'https://eu.posthog.com';
  }
  return 'https://us.posthog.com';
}

export function isPostHogConfigured(): boolean {
  return Boolean(getPostHogKey());
}

export function initPostHog(): void {
  if (typeof window === 'undefined' || initialized) return;
  const key = getPostHogKey();
  if (!key) return;

  posthog.init(key, {
    api_host: '/ingest',
    ui_host: getPostHogUiHost(),
    person_profiles: 'identified_only',
    capture_pageview: false,
    capture_pageleave: true,
    session_recording: {
      maskAllInputs: true,
    },
  });

  initialized = true;
}

export function capturePageView(url: string): void {
  if (typeof window === 'undefined' || !isPostHogConfigured()) return;
  initPostHog();
  posthog.capture('$pageview', { $current_url: url });
}

export function captureEvent(
  event: string,
  properties?: Record<string, unknown>
): void {
  if (typeof window === 'undefined' || !isPostHogConfigured()) return;
  initPostHog();
  posthog.capture(event, properties);
}

export function identifyUser(
  distinctId: string,
  traits?: Record<string, unknown>
): void {
  if (typeof window === 'undefined' || !isPostHogConfigured() || !distinctId) return;
  initPostHog();
  posthog.identify(distinctId, traits);
}

export function resetPostHog(): void {
  if (typeof window === 'undefined' || !initialized) return;
  posthog.reset();
}

export function setPostHogConsent(granted: boolean): void {
  if (typeof window === 'undefined' || !isPostHogConfigured()) return;
  initPostHog();
  if (granted) {
    posthog.opt_in_capturing();
  } else {
    posthog.opt_out_capturing();
  }
}
