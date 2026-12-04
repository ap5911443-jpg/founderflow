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
import { captureEvent } from '@/lib/analytics/posthog-client';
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
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [cancelReason, setCancelReason] = useState('Too expensive for current stage');
  const [cancelFeedback, setCancelFeedback] = useState('');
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
        captureEvent('checkout_started', {
          plan,
          interval,
          mode: 'hosted',
        });
        window.location.href = json.url;
        return;
      }
      if (json.mode === 'dev_sandbox') {
        captureEvent('checkout_started', {
          plan,
          interval,
          mode: 'dev_sandbox',
        });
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
      captureEvent('billing_portal_opened');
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
      const res = await fetch('/api/billing/cancel', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          reason: cancelReason,
          feedback: cancelFeedback.trim() || undefined,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error || 'Could not cancel subscription.');
        return;
      }
      setShowCancelModal(false);
      setCancelFeedback('');
      setMessage('Subscription cancellation scheduled / processed.');
      await loadBilling();
    } finally {
      setActionLoading(null);
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20 text-zinc-500">
        <Loader2 className="h-4 w-4 animate-spin mr-2 text-zinc-900" /> Loading billing...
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
        <h1 className="text-xl font-semibold tracking-tight text-zinc-950">Billing</h1>

        <div className="inline-flex items-center gap-1 rounded-lg border border-zinc-200 bg-zinc-50 p-1">
          <button
            type="button"
            onClick={() => setInterval('month')}
            className={`rounded-md px-3 py-1 text-xs font-medium cursor-pointer transition-colors ${
              interval === 'month' ? 'bg-zinc-950 text-white' : 'text-zinc-500 hover:text-zinc-900'
            }`}
          >
            Monthly
          </button>
          <button
            type="button"
            onClick={() => setInterval('year')}
            className={`rounded-md px-3 py-1 text-xs font-medium cursor-pointer transition-colors ${
              interval === 'year' ? 'bg-zinc-950 text-white' : 'text-zinc-500 hover:text-zinc-900'
            }`}
          >
            Annual (-17%)
          </button>
        </div>
      </div>

      {isPastDue && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 p-3.5 flex flex-wrap items-center justify-between gap-3 text-xs text-rose-800">
          <div className="flex items-center gap-2">
            <AlertTriangle className="h-4 w-4 text-rose-600 shrink-0" />
            <span>Payment failed. Update your payment method to keep access.</span>
          </div>
          <button
            type="button"
            onClick={openPortal}
            className="rounded-lg bg-rose-600 px-3 py-1.5 font-medium text-white cursor-pointer"
          >
            Update Payment Method
          </button>
        </div>
      )}

      {!gatewayConfigured && (
        <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-3.5 text-xs text-zinc-600 flex items-center gap-2.5">
          <AlertTriangle className="h-4 w-4 text-zinc-500 shrink-0" />
          <span>Payment gateway keys not configured. Use sandbox activation below to test plans locally.</span>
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

      <div className="rounded-xl border border-zinc-200/80 bg-white p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-zinc-100 text-zinc-900">
            <CreditCard className="h-4 w-4" />
          </div>
          <div>
            <div className="text-[11px] text-zinc-500">Current Plan</div>
            <div className="text-sm font-semibold text-zinc-950">
              {effectivePlan === 'free' ? 'No Active Subscription' : `${effectivePlan.toUpperCase()} (${subscription?.billingInterval === 'year' ? 'Annual' : 'Monthly'})`}
            </div>
            {subscription?.currentPeriodEnd && (
              <div className="text-[11px] text-zinc-500">
                {subscription.cancelAtPeriodEnd ? 'Cancels' : 'Renews'} {formatDateShort(subscription.currentPeriodEnd)}
              </div>
            )}
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          {canOpenPortal && (
            <button
              type="button"
              onClick={openPortal}
              disabled={actionLoading === 'portal'}
              className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-3.5 py-2 text-xs font-medium text-zinc-900 hover:bg-zinc-50 cursor-pointer"
            >
              Customer Portal <ExternalLink className="h-3.5 w-3.5" />
            </button>
          )}
          {effectivePlan !== 'free' && !subscription?.cancelAtPeriodEnd && (
            <button
              type="button"
              onClick={() => setShowCancelModal((prev) => !prev)}
              disabled={actionLoading === 'cancel'}
              className="rounded-lg border border-zinc-200 bg-white px-3.5 py-2 text-xs font-medium text-rose-600 hover:bg-rose-50 cursor-pointer"
            >
              Cancel Subscription
            </button>
          )}
        </div>
      </div>

      {showCancelModal && (
        <div className="rounded-xl border border-rose-200 bg-rose-50/50 p-5 space-y-3">
          <div className="text-xs font-semibold text-zinc-950">
            Before you cancel — what could we improve? (Optional)
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <select
              value={cancelReason}
              onChange={(e) => setCancelReason(e.target.value)}
              className="rounded-lg border border-zinc-200 bg-white px-3 py-2 text-xs text-zinc-900"
            >
              <option value="Too expensive for current stage">Too expensive for current stage</option>
              <option value="Missing a feature or directory">Missing a feature or directory</option>
              <option value="Paused startup / launch delayed">Paused startup / launch delayed</option>
              <option value="Switched to another workflow">Switched to another workflow</option>
              <option value="Other">Other</option>
            </select>
            <input
              type="text"
              value={cancelFeedback}
              onChange={(e) => setCancelFeedback(e.target.value)}
              placeholder="Optional feedback..."
              className="rounded-lg border border-zinc-200 bg-white px-3 py-2 text-xs text-zinc-900"
            />
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={cancelSubscription}
              disabled={actionLoading === 'cancel'}
              className="rounded-lg bg-rose-600 px-3.5 py-2 text-xs font-medium text-white hover:bg-rose-700 disabled:opacity-50 cursor-pointer"
            >
              {actionLoading === 'cancel' ? 'Canceling...' : 'Confirm Cancellation'}
            </button>
            <button
              type="button"
              onClick={() => setShowCancelModal(false)}
              className="rounded-lg border border-zinc-200 bg-white px-3.5 py-2 text-xs font-medium text-zinc-700 hover:bg-zinc-50 cursor-pointer"
            >
              Keep Plan
            </button>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {(['starter', 'pro'] as const).map((planId) => {
          const cfg = PLAN_CONFIGS[planId];
          const price = interval === 'year' ? cfg.annualPrice : cfg.monthlyPrice;
          const isCurrent = effectivePlan === planId;
          const isPro = Boolean(cfg.recommended);

          return (
            <div
              key={planId}
              className={`rounded-2xl border p-6 flex flex-col justify-between bg-white ${
                isPro ? 'border-zinc-950 ring-1 ring-zinc-950/5' : 'border-zinc-200/80'
              }`}
            >
              <div>
                <div className="flex items-center justify-between">
                  <h2 className="text-lg font-semibold text-zinc-950">{cfg.name}</h2>
                  {cfg.recommended && (
                    <span className="inline-flex items-center gap-1 rounded-md bg-zinc-950 px-2 py-0.5 text-[10px] font-medium text-white">
                      <Sparkles className="h-3 w-3" /> Recommended
                    </span>
                  )}
                </div>
                <p className="mt-1 text-xs text-zinc-500">{cfg.tagline}</p>
                <div className="mt-4 flex items-baseline gap-1">
                  <span className="text-3xl font-semibold tracking-tight text-zinc-950">${price}</span>
                  <span className="text-xs text-zinc-500">
                    /{interval === 'year' ? 'year' : 'month'}
                  </span>
                </div>
                <ul className="mt-5 space-y-2">
                  {cfg.features.map((f) => (
                    <li key={f} className="flex items-start gap-2 text-xs text-zinc-700">
                      <Check className="h-3.5 w-3.5 shrink-0 mt-0.5 text-zinc-900" />
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-6">
                {gatewayConfigured ? (
                  <button
                    type="button"
                    disabled={isCurrent || Boolean(actionLoading)}
                    onClick={() => startCheckout(planId, false)}
                    className={`w-full rounded-lg py-2.5 text-xs font-medium disabled:opacity-50 cursor-pointer transition-colors ${
                      isPro ? 'bg-zinc-950 text-white hover:bg-zinc-800' : 'border border-zinc-200 bg-white text-zinc-900 hover:bg-zinc-50'
                    }`}
                  >
                    {isCurrent ? 'Current Plan' : `Subscribe to ${cfg.name}`}
                  </button>
                ) : (
                  <button
                    type="button"
                    disabled={isCurrent || Boolean(actionLoading)}
                    onClick={() => startCheckout(planId, true)}
                    className={`w-full rounded-lg py-2.5 text-xs font-medium disabled:opacity-50 cursor-pointer transition-colors ${
                      isPro ? 'bg-zinc-950 text-white hover:bg-zinc-800' : 'border border-zinc-200 bg-white text-zinc-900 hover:bg-zinc-50'
                    }`}
                  >
                    {isCurrent ? 'Current Plan' : `Activate ${cfg.name} (${interval})`}
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      <div className="rounded-xl border border-zinc-200/80 bg-white p-5">
        <h2 className="text-sm font-semibold text-zinc-950 mb-3">Billing History</h2>
        {events.length === 0 ? (
          <p className="text-xs text-zinc-500">No invoices yet.</p>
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
                    <td className="py-2.5 px-3 uppercase font-mono text-zinc-900">{ev.plan || '—'}</td>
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
