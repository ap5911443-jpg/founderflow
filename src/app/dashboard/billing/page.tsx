'use client';

import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  Check,
  CreditCard,
  ExternalLink,
  Loader2,
  Sparkles,
} from 'lucide-react';
import { PLAN_CONFIGS } from '@/lib/entitlements';
import { formatCurrencyCents, formatDateShort } from '@/lib/utils';
import type { BillingEvent, BillingInterval, SubscriptionPlan, UserSubscription } from '@/types/domain';

export default function BillingPage() {
  const [subscription, setSubscription] = useState<UserSubscription | null>(null);
  const [effectivePlan, setEffectivePlan] = useState<SubscriptionPlan>('free');
  const [events, setEvents] = useState<BillingEvent[]>([]);
  const [polarConfigured, setPolarConfigured] = useState(false);
  const [stripeConfigured, setStripeConfigured] = useState(false);
  const [interval, setInterval] = useState<BillingInterval>('month');
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  async function loadBilling() {
    setLoading(true);
    try {
      const res = await fetch('/api/billing');
      const data = await res.json();
      setSubscription(data.subscription || null);
      setEffectivePlan(data.effectivePlan || 'free');
      setEvents(data.events || []);
      setPolarConfigured(Boolean(data.polarConfigured));
      setStripeConfigured(Boolean(data.stripeConfigured));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadBilling();
  }, []);

  async function startCheckout(plan: 'starter' | 'pro', devSandboxConfirm = false) {
    setError('');
    setMessage('');
    setActionLoading(`${plan}-${devSandboxConfirm ? 'dev' : 'stripe'}`);
    try {
      const res = await fetch('/api/billing/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ plan, interval, devSandboxConfirm }),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error || 'Checkout failed.');
        return;
      }
      if (json.url) {
        window.location.href = json.url;
        return;
      }
      if (json.mode === 'dev_sandbox') {
        setMessage(`Dev Sandbox: ${plan.toUpperCase()} (${interval}) activated locally for testing.`);
        await loadBilling();
      }
    } finally {
      setActionLoading(null);
    }
  }

  async function openPortal() {
    setError('');
    setActionLoading('portal');
    try {
      const res = await fetch('/api/billing/portal', { method: 'POST' });
      const json = await res.json();
      if (!res.ok || !json.url) {
        setError(json.error || 'Could not open billing portal.');
        return;
      }
      window.location.href = json.url;
    } finally {
      setActionLoading(null);
    }
  }

  async function cancelSubscription() {
    setError('');
    setMessage('');
    setActionLoading('cancel');
    try {
      const res = await fetch('/api/billing/cancel', { method: 'POST' });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error || 'Could not cancel subscription.');
        return;
      }
      setMessage('Subscription cancellation scheduled / processed.');
      await loadBilling();
    } finally {
      setActionLoading(null);
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20 text-zinc-500">
        <Loader2 className="h-5 w-5 animate-spin mr-2 text-[#ff5a00]" /> Loading billing...
      </div>
    );
  }

  const isPastDue = subscription?.status === 'past_due';
  const gatewayConfigured = polarConfigured || stripeConfigured;
  const canOpenPortal =
    (polarConfigured && Boolean(subscription?.polarCustomerId)) ||
    (stripeConfigured && Boolean(subscription?.stripeCustomerId));

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-zinc-900">Subscription &amp; Billing</h1>
          <p className="text-xs text-zinc-500">
            Manage your FounderFlow plan, billing cycle, invoices, and payment methods.
          </p>
        </div>

        <div className="inline-flex items-center gap-1 rounded-full border border-zinc-200 bg-white p-1">
          <button
            type="button"
            onClick={() => setInterval('month')}
            className={`rounded-full px-3.5 py-1.5 text-xs font-semibold cursor-pointer ${
              interval === 'month' ? 'bg-zinc-900 text-white' : 'text-zinc-500'
            }`}
          >
            Monthly
          </button>
          <button
            type="button"
            onClick={() => setInterval('year')}
            className={`rounded-full px-3.5 py-1.5 text-xs font-semibold cursor-pointer ${
              interval === 'year' ? 'bg-zinc-900 text-white' : 'text-zinc-500'
            }`}
          >
            Annual (Save ~17%)
          </button>
        </div>
      </div>

      {isPastDue && (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 p-4 flex flex-wrap items-center justify-between gap-3 text-xs text-rose-800">
          <div className="flex items-center gap-2.5">
            <AlertTriangle className="h-5 w-5 text-rose-600 shrink-0" />
            <span>
              <strong>Payment Failed:</strong> Your latest invoice failed. Update your card in the Billing Portal to keep full access.
            </span>
          </div>
          <button
            type="button"
            onClick={openPortal}
            className="rounded-full bg-rose-600 px-4 py-2 font-semibold text-white cursor-pointer"
          >
            Update Payment Method
          </button>
        </div>
      )}

      {!gatewayConfigured && (
        <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-900 flex items-start gap-2.5">
          <AlertTriangle className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" />
          <div>
            <strong>Payment gateway keys not connected in .env.local:</strong> Live Checkout requires{' '}
            <code className="font-semibold text-zinc-900">POLAR_ACCESS_TOKEN</code>, <code className="font-semibold text-zinc-900">POLAR_WEBHOOK_SECRET</code>, and Polar product IDs (or Stripe keys). In local development, you can use the explicit <em>Dev Sandbox Test Activation</em> buttons below to test server-side Starter &amp; Pro entitlements.
          </div>
        </div>
      )}

      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-700">
          {error}
        </div>
      )}
      {message && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs text-emerald-800">
          {message}
        </div>
      )}

      <div className="ff-card rounded-2xl p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-zinc-900 text-white">
            <CreditCard className="h-5 w-5 text-[#ff5a00]" />
          </div>
          <div>
            <div className="text-xs text-zinc-500">Current Subscription</div>
            <div className="text-lg font-semibold text-zinc-900">
              {effectivePlan === 'free' ? 'Free Preview (Inactive)' : `${effectivePlan.toUpperCase()} (${subscription?.billingInterval === 'year' ? 'Annual' : 'Monthly'})`}
            </div>
            {subscription?.currentPeriodEnd && (
              <div className="text-[11px] text-zinc-500">
                {subscription.cancelAtPeriodEnd ? 'Cancels on' : 'Renews on'} {formatDateShort(subscription.currentPeriodEnd)}
              </div>
            )}
          </div>
        </div>

        <div className="flex flex-wrap gap-2.5">
          {canOpenPortal && (
            <button
              type="button"
              onClick={openPortal}
              disabled={actionLoading === 'portal'}
              className="inline-flex items-center gap-1.5 rounded-full border border-zinc-200 bg-white px-4 py-2 text-xs font-semibold text-zinc-900 hover:bg-zinc-50 cursor-pointer"
            >
              Customer Portal <ExternalLink className="h-3.5 w-3.5" />
            </button>
          )}
          {effectivePlan !== 'free' && !subscription?.cancelAtPeriodEnd && (
            <button
              type="button"
              onClick={cancelSubscription}
              disabled={actionLoading === 'cancel'}
              className="rounded-full border border-rose-200 bg-rose-50 px-4 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-100 cursor-pointer"
            >
              Cancel Subscription
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {(['starter', 'pro'] as const).map((planId) => {
          const cfg = PLAN_CONFIGS[planId];
          const price = interval === 'year' ? cfg.annualPrice : cfg.monthlyPrice;
          const isCurrent = effectivePlan === planId;
          const isPro = Boolean(cfg.recommended);

          return (
            <div
              key={planId}
              className={`rounded-3xl p-6 flex flex-col justify-between ${
                isPro ? 'ff-dark-panel text-white' : 'ff-card text-zinc-900'
              }`}
            >
              <div>
                <div className="flex items-center justify-between">
                  <h2 className={`text-xl font-semibold ${isPro ? 'text-white' : 'text-zinc-900'}`}>{cfg.name}</h2>
                  {cfg.recommended && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#ff5a00] px-2.5 py-0.5 text-[10px] font-semibold text-white">
                      <Sparkles className="h-3 w-3" /> Recommended
                    </span>
                  )}
                </div>
                <p className={`mt-1 text-xs ${isPro ? 'text-zinc-300' : 'text-zinc-500'}`}>{cfg.tagline}</p>
                <div className="mt-4 flex items-baseline gap-1">
                  <span className={`text-3xl font-bold ${isPro ? 'text-white' : 'text-zinc-900'}`}>${price}</span>
                  <span className={`text-xs ${isPro ? 'text-zinc-400' : 'text-zinc-500'}`}>
                    /{interval === 'year' ? 'year' : 'month'}
                  </span>
                </div>
                <ul className="mt-5 space-y-2.5">
                  {cfg.features.map((f) => (
                    <li key={f} className={`flex items-start gap-2 text-xs ${isPro ? 'text-zinc-200' : 'text-zinc-700'}`}>
                      <Check className={`h-3.5 w-3.5 shrink-0 mt-0.5 ${isPro ? 'text-[#ff5a00]' : 'text-zinc-900'}`} />
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-6 space-y-2">
                {gatewayConfigured ? (
                  <button
                    type="button"
                    disabled={isCurrent || Boolean(actionLoading)}
                    onClick={() => startCheckout(planId, false)}
                    className={`w-full rounded-full py-2.5 text-xs font-semibold disabled:opacity-50 cursor-pointer ${
                      isPro ? 'bg-white text-zinc-950 hover:bg-zinc-200' : 'bg-zinc-900 text-white hover:bg-zinc-800'
                    }`}
                  >
                    {isCurrent ? 'Current Active Plan' : `Subscribe to ${cfg.name}`}
                  </button>
                ) : (
                  <button
                    type="button"
                    disabled={isCurrent || Boolean(actionLoading)}
                    onClick={() => startCheckout(planId, true)}
                    className={`w-full rounded-full py-2.5 text-xs font-semibold disabled:opacity-50 cursor-pointer ${
                      isPro ? 'bg-[#ff5a00] text-white hover:bg-[#e55100]' : 'bg-zinc-900 text-white hover:bg-zinc-800'
                    }`}
                  >
                    {isCurrent
                      ? 'Current Active Plan'
                      : `Dev Sandbox: Activate ${cfg.name} (${interval})`}
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      <div className="ff-card rounded-2xl p-5">
        <h2 className="text-base font-semibold text-zinc-900 mb-3">Billing History</h2>
        {events.length === 0 ? (
          <p className="text-xs text-zinc-500">No billing events recorded yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-zinc-200/80 text-[11px] uppercase text-zinc-500">
                  <th className="py-2.5 px-3">Date</th>
                  <th className="py-2.5 px-3">Event</th>
                  <th className="py-2.5 px-3">Plan</th>
                  <th className="py-2.5 px-3">Amount</th>
                  <th className="py-2.5 px-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-200/60">
                {events.map((ev) => (
                  <tr key={ev.id}>
                    <td className="py-2.5 px-3 font-mono text-zinc-500">{formatDateShort(ev.createdAt)}</td>
                    <td className="py-2.5 px-3 text-zinc-800">{ev.eventType}</td>
                    <td className="py-2.5 px-3 uppercase font-mono text-[#ff5a00]">{ev.plan || '—'}</td>
                    <td className="py-2.5 px-3 font-mono text-zinc-900">{formatCurrencyCents(ev.amountCents)}</td>
                    <td className="py-2.5 px-3 capitalize text-emerald-700 font-medium">{ev.status}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
